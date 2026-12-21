import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";
import { getState } from "./docker.js";
import { HttpError } from "./errors.js";
import { backupDir, chownTree, serverDir } from "./storage.js";

const NAME_PATTERN = /^backup-\d{8}-\d{6}\.tar\.gz$/;

function run(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (d: Buffer) => (stderr += d.toString().slice(0, 2000)));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(stderr.trim() || `${cmd} exited with ${code}`)),
    );
  });
}

function stamp(date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(date.getUTCDate())}` +
    `-${p(date.getUTCHours())}${p(date.getUTCMinutes())}${p(date.getUTCSeconds())}`
  );
}

export function assertBackupName(name: string): string {
  if (!NAME_PATTERN.test(name)) throw new HttpError(400, "Invalid backup name.");
  return name;
}

export async function listBackups(id: string) {
  let names: string[];
  try {
    names = await fs.readdir(backupDir(id));
  } catch {
    return [];
  }

  const items = await Promise.all(
    names
      .filter((n) => NAME_PATTERN.test(n))
      .map(async (name) => {
        const stat = await fs.stat(path.join(backupDir(id), name));
        return { name, size: stat.size, createdAt: stat.mtime.toISOString() };
      }),
  );

  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createBackup(id: string) {
  const existing = await listBackups(id);
  if (existing.length >= config.maxBackups) {
    throw new HttpError(409, `Backup limit reached (${config.maxBackups}). Delete an old backup first.`);
  }

  const dir = serverDir(id);
  await fs.access(dir).catch(() => {
    throw new HttpError(404, "Server files not found.");
  });

  await fs.mkdir(backupDir(id), { recursive: true });

  const name = `backup-${stamp()}.tar.gz`;
  const target = path.join(backupDir(id), name);

  try {
    // The server may keep writing while we archive; tar exit code 1 only means "files changed".
    await run("tar", ["-czf", target, "--warning=no-file-changed", "-C", dir, "."]);
  } catch (err) {
    await fs.rm(target, { force: true });
    throw new HttpError(500, `Backup failed: ${(err as Error).message}`);
  }

  const stat = await fs.stat(target);
  return { name, size: stat.size, createdAt: stat.mtime.toISOString() };
}

export async function restoreBackup(id: string, name: string) {
  assertBackupName(name);

  if ((await getState(id)) !== "offline" && (await getState(id)) !== "missing") {
    throw new HttpError(409, "Stop the server before restoring a backup.");
  }

  const archive = path.join(backupDir(id), name);
  await fs.access(archive).catch(() => {
    throw new HttpError(404, "Backup not found.");
  });

  const dir = serverDir(id);
  const staging = `${dir}.restoring`;

  await fs.rm(staging, { recursive: true, force: true });
  await fs.mkdir(staging, { recursive: true });

  try {
    // Extract first so a broken archive never destroys the current files.
    // --no-same-owner / no absolute paths: tar strips leading "/" and refuses ".." by default.
    await run("tar", ["-xzf", archive, "--no-same-owner", "-C", staging]);
    await chownTree(staging);

    await fs.rm(dir, { recursive: true, force: true });
    await fs.rename(staging, dir);
  } catch (err) {
    await fs.rm(staging, { recursive: true, force: true });
    throw new HttpError(500, `Restore failed: ${(err as Error).message}`);
  }
}

export async function deleteBackup(id: string, name: string) {
  assertBackupName(name);
  await fs.rm(path.join(backupDir(id), name), { force: true });
}
