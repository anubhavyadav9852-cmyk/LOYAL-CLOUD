import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import fs from "node:fs/promises";
import os from "node:os";
import { attachConsole } from "./console.js";
import { assertConfig, config } from "./config.js";
import {
  createBackup,
  deleteBackup,
  listBackups,
  restoreBackup,
} from "./backups.js";
import {
  getState,
  getStats,
  power,
  prefetchImages,
  recreateContainer,
  removeServer,
} from "./docker.js";
import { HttpError } from "./errors.js";
import {
  deletePath,
  listFiles,
  makeDir,
  readFileText,
  renamePath,
  writeFileStream,
} from "./files.js";
import { deletePlugin, installPlugin, listPlugins } from "./plugins.js";
import { secretsMatch } from "./security.js";
import {
  assertValidId,
  ensureBaseDirs,
  parseMeta,
  readMeta,
  requireMeta,
  writeMeta,
} from "./storage.js";
import { POWER_ACTIONS, type PowerAction } from "./types.js";

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const text = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(text),
  });
  res.end(text);
}

async function readBody(req: IncomingMessage, limit = 64 * 1024): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > limit) throw new HttpError(413, "Request body is too large.");
    chunks.push(chunk as Buffer);
  }

  if (size === 0) return {};

  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    return parsed as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Invalid JSON body.");
  }
}

function str(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  if (typeof value !== "string") throw new HttpError(400, `Missing "${key}".`);
  return value;
}

async function nodeInfo() {
  let diskTotal = 0;
  let diskFree = 0;
  try {
    const s = await fs.statfs(config.dataDir);
    diskTotal = s.blocks * s.bsize;
    diskFree = s.bavail * s.bsize;
  } catch {
    // ignore
  }

  const cpus = os.cpus().length;
  return {
    ok: true,
    version: "0.3.0",
    cpuCount: cpus,
    /** 1-minute load as a percentage of all cores */
    cpuPercent: Math.min(100, Math.round((os.loadavg()[0] / cpus) * 100)),
    memoryTotal: os.totalmem(),
    memoryUsed: os.totalmem() - os.freemem(),
    diskTotal,
    diskUsed: diskTotal - diskFree,
  };
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://localhost");
  const method = req.method ?? "GET";

  const header = req.headers.authorization ?? "";
  const provided = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!secretsMatch(provided, config.token)) throw new HttpError(401, "Unauthorized.");

  if (url.pathname === "/api/system" && method === "GET") {
    return sendJson(res, 200, await nodeInfo());
  }

  const match = url.pathname.match(/^\/api\/servers\/([^/]+)(?:\/(.*))?$/);
  if (!match) throw new HttpError(404, "Not found.");

  const id = assertValidId(match[1]);
  const sub = match[2] ?? "";
  const rel = url.searchParams.get("path") ?? "";

  // ----- server lifecycle -----
  if (sub === "") {
    if (method === "POST") {
      // Create: refuse if it already exists.
      if (await readMeta(id)) throw new HttpError(409, "Server already exists on this node.");
      const meta = parseMeta(id, await readBody(req));
      await writeMeta(meta);
      try {
        await recreateContainer(meta);
      } catch (err) {
        await removeServer(id);
        throw err;
      }
      return sendJson(res, 201, { ok: true });
    }

    if (method === "PUT") {
      // Update settings: the container is rebuilt, so the server must be stopped.
      await requireMeta(id);
      const state = await getState(id);
      if (state !== "offline" && state !== "missing") {
        throw new HttpError(409, "Stop the server before changing its settings.");
      }
      const meta = parseMeta(id, await readBody(req));
      await writeMeta(meta);
      await recreateContainer(meta);
      return sendJson(res, 200, { ok: true });
    }

    if (method === "DELETE") {
      await removeServer(id);
      return sendJson(res, 200, { ok: true });
    }
  }

  await requireMeta(id);

  if (sub === "state" && method === "GET") {
    return sendJson(res, 200, { state: await getState(id) });
  }

  if (sub === "stats" && method === "GET") {
    return sendJson(res, 200, await getStats(id));
  }

  if (sub === "power" && method === "POST") {
    const action = str(await readBody(req), "action");
    if (!(POWER_ACTIONS as readonly string[]).includes(action)) {
      throw new HttpError(400, "Unknown power action.");
    }
    await power(id, action as PowerAction);
    return sendJson(res, 200, { ok: true });
  }

  // ----- files -----
  if (sub === "files" && method === "GET") {
    return sendJson(res, 200, { files: await listFiles(id, rel) });
  }

  if (sub === "files/content") {
    if (method === "GET") return sendJson(res, 200, { content: await readFileText(id, rel) });
    if (method === "PUT") {
      await writeFileStream(id, rel, req);
      return sendJson(res, 200, { ok: true });
    }
  }

  if (sub === "files/mkdir" && method === "POST") {
    await makeDir(id, str(await readBody(req), "path"));
    return sendJson(res, 200, { ok: true });
  }

  if (sub === "files/delete" && method === "POST") {
    await deletePath(id, str(await readBody(req), "path"));
    return sendJson(res, 200, { ok: true });
  }

  if (sub === "files/rename" && method === "POST") {
    const body = await readBody(req);
    await renamePath(id, str(body, "from"), str(body, "to"));
    return sendJson(res, 200, { ok: true });
  }

  // ----- plugins -----
  if (sub === "plugins") {
    if (method === "GET") return sendJson(res, 200, { plugins: await listPlugins(id) });
    if (method === "POST") {
      const body = await readBody(req);
      const plugin = await installPlugin(id, str(body, "url"), str(body, "filename"));
      return sendJson(res, 201, { plugin });
    }
    if (method === "DELETE") {
      await deletePlugin(id, str(await readBody(req), "name"));
      return sendJson(res, 200, { ok: true });
    }
  }

  // ----- backups -----
  if (sub === "backups") {
    if (method === "GET") return sendJson(res, 200, { backups: await listBackups(id) });
    if (method === "POST") return sendJson(res, 201, { backup: await createBackup(id) });
    if (method === "DELETE") {
      await deleteBackup(id, str(await readBody(req), "name"));
      return sendJson(res, 200, { ok: true });
    }
  }

  if (sub === "backups/restore" && method === "POST") {
    await restoreBackup(id, str(await readBody(req), "name"));
    return sendJson(res, 200, { ok: true });
  }

  throw new HttpError(404, "Not found.");
}

async function main() {
  assertConfig();
  await ensureBaseDirs();

  const server = createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      if (err instanceof HttpError) return sendJson(res, err.status, { error: err.message });
      console.error("[wings] unexpected error:", err);
      sendJson(res, 500, { error: "Internal error." });
    });
  });

  attachConsole(server);

  server.listen(config.port, config.host, () => {
    console.log(`[wings] listening on ${config.host}:${config.port}`);
    console.log(`[wings] data directory: ${config.dataDir}`);
  });

  prefetchImages();
}

main().catch((err) => {
  console.error(`[wings] ${(err as Error).message}`);
  process.exit(1);
});
