import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { HttpError } from "./errors.js";
import { chownPath, serverDir } from "./storage.js";

const MAX_PLUGIN_BYTES = 150 * 1024 * 1024;

/** Only these hosts may be used as plugin download sources. */
const ALLOWED_HOSTS = new Set(["cdn.modrinth.com"]);

export function safeJarName(name: string): string {
  if (!/^[A-Za-z0-9._+() -]{1,100}\.jar$/.test(name) || name.includes("..")) {
    throw new HttpError(400, "Invalid plugin file name.");
  }
  return name;
}

const pluginsDir = (id: string) => path.join(serverDir(id), "plugins");

export async function listPlugins(id: string) {
  let entries;
  try {
    entries = await fs.readdir(pluginsDir(id), { withFileTypes: true });
  } catch {
    return [];
  }

  const jars = entries.filter((e) => e.isFile() && e.name.endsWith(".jar"));
  const result = await Promise.all(
    jars.map(async (e) => ({
      name: e.name,
      size: (await fs.stat(path.join(pluginsDir(id), e.name))).size,
    })),
  );
  return result.sort((a, b) => a.name.localeCompare(b.name));
}

export async function installPlugin(id: string, url: string, filename: string) {
  const name = safeJarName(filename);

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new HttpError(400, "Invalid download URL.");
  }
  if (parsed.protocol !== "https:" || !ALLOWED_HOSTS.has(parsed.hostname)) {
    throw new HttpError(400, "Plugins can only be downloaded from cdn.modrinth.com.");
  }

  const dir = pluginsDir(id);
  await fs.mkdir(dir, { recursive: true });
  await chownPath(dir);

  // redirect: "manual" so a redirect cannot lead to a host outside the allow-list.
  const res = await fetch(parsed, { redirect: "manual", signal: AbortSignal.timeout(120_000) });
  if (!res.ok || !res.body) throw new HttpError(502, "Download failed.");

  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > MAX_PLUGIN_BYTES) throw new HttpError(413, "Plugin file is too large.");

  const target = path.join(dir, name);
  const tmp = `${target}.part`;
  let size = 0;

  const source = Readable.fromWeb(res.body as never);
  source.on("data", (chunk: Buffer) => {
    size += chunk.length;
    if (size > MAX_PLUGIN_BYTES) source.destroy(new HttpError(413, "Plugin file is too large."));
  });

  try {
    await pipeline(source, createWriteStream(tmp, { mode: 0o644 }));
    await fs.rename(tmp, target);
  } catch (err) {
    await fs.rm(tmp, { force: true });
    if (err instanceof HttpError) throw err;
    throw new HttpError(502, "Download failed.");
  }

  await chownPath(target);
  return { name, size };
}

export async function deletePlugin(id: string, filename: string) {
  const name = safeJarName(filename);
  await fs.rm(path.join(pluginsDir(id), name), { force: true });
}
