import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";
import { HttpError } from "./errors.js";
import { SERVER_TYPES, type ServerMeta } from "./types.js";

const ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

export function assertValidId(id: string): string {
  if (!ID_PATTERN.test(id)) throw new HttpError(400, "Invalid server id.");
  return id;
}

export const serverDir = (id: string) => path.join(config.dataDir, "servers", id);
export const backupDir = (id: string) => path.join(config.dataDir, "backups", id);
const metaPath = (id: string) => path.join(config.dataDir, "meta", `${id}.json`);

export async function ensureBaseDirs(): Promise<void> {
  for (const sub of ["servers", "backups", "meta"]) {
    await fs.mkdir(path.join(config.dataDir, sub), { recursive: true });
  }
}

/** Validates untrusted input into server settings. */
export function parseMeta(id: string, raw: Record<string, unknown>): ServerMeta {
  const type = raw.type;
  const version = raw.version ?? "LATEST";
  const memory = Number(raw.memory);
  const cpu = Number(raw.cpu ?? 0);
  const port = Number(raw.port);

  if (typeof type !== "string" || !(SERVER_TYPES as readonly string[]).includes(type)) {
    throw new HttpError(400, "Unknown server type.");
  }
  if (typeof version !== "string" || !/^[A-Za-z0-9._-]{1,32}$/.test(version)) {
    throw new HttpError(400, "Invalid version.");
  }
  if (!Number.isInteger(memory) || memory < 256 || memory > 262_144) {
    throw new HttpError(400, "Invalid memory value.");
  }
  if (!Number.isInteger(cpu) || cpu < 0 || cpu > 6400) {
    throw new HttpError(400, "Invalid CPU value.");
  }
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new HttpError(400, "Invalid port.");
  }

  return { id, type: type as ServerMeta["type"], version, memory, cpu, port };
}

export async function readMeta(id: string): Promise<ServerMeta | null> {
  try {
    return JSON.parse(await fs.readFile(metaPath(id), "utf8")) as ServerMeta;
  } catch {
    return null;
  }
}

export async function requireMeta(id: string): Promise<ServerMeta> {
  const meta = await readMeta(id);
  if (!meta) throw new HttpError(404, "Server not found on this node.");
  return meta;
}

export async function writeMeta(meta: ServerMeta): Promise<void> {
  await fs.writeFile(metaPath(meta.id), JSON.stringify(meta, null, 2));
}

export async function deleteMeta(id: string): Promise<void> {
  await fs.rm(metaPath(id), { force: true });
}

/** Best-effort chown so the Minecraft container user can use the file. */
export async function chownPath(target: string): Promise<void> {
  try {
    await fs.chown(target, config.uid, config.gid);
  } catch {
    // Not fatal (for example when not running as root).
  }
}

export async function chownTree(target: string): Promise<void> {
  await chownPath(target);
  let entries;
  try {
    entries = await fs.readdir(target, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) await chownTree(full);
    else if (!entry.isSymbolicLink()) await chownPath(full);
  }
}
