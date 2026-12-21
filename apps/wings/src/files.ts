import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import type { Readable } from "node:stream";
import { HttpError } from "./errors.js";
import { PathError, resolveInside } from "./security.js";
import { chownPath, serverDir } from "./storage.js";

export const MAX_EDIT_BYTES = 2 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024;

async function inside(id: string, rel: string): Promise<string> {
  try {
    return await resolveInside(serverDir(id), rel);
  } catch (err) {
    if (err instanceof PathError) throw new HttpError(400, err.message);
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      throw new HttpError(404, "Server files not found.");
    }
    throw err;
  }
}

export async function listFiles(id: string, rel: string) {
  const dir = await inside(id, rel);

  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") throw new HttpError(404, "Folder not found.");
    if (code === "ENOTDIR") throw new HttpError(400, "Not a folder.");
    throw err;
  }

  const result = await Promise.all(
    entries
      .filter((e) => !e.isSymbolicLink())
      .map(async (e) => {
        const stat = await fs.stat(path.join(dir, e.name)).catch(() => null);
        return {
          name: e.name,
          type: e.isDirectory() ? ("dir" as const) : ("file" as const),
          size: e.isDirectory() ? 0 : (stat?.size ?? 0),
          modified: (stat?.mtime ?? new Date(0)).toISOString(),
        };
      }),
  );

  // Folders first, then alphabetical.
  return result.sort((a, b) =>
    a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1,
  );
}

export async function readFileText(id: string, rel: string): Promise<string> {
  const file = await inside(id, rel);
  const stat = await fs.stat(file).catch(() => null);

  if (!stat) throw new HttpError(404, "File not found.");
  if (!stat.isFile()) throw new HttpError(400, "Not a file.");
  if (stat.size > MAX_EDIT_BYTES) {
    throw new HttpError(413, "File is too large to edit in the browser (max 2 MB).");
  }

  const buf = await fs.readFile(file);
  if (buf.includes(0)) throw new HttpError(400, "Binary files cannot be edited.");
  return buf.toString("utf8");
}

/** Writes a request body to a file, refusing anything larger than `limit` bytes. */
export async function writeFileStream(
  id: string,
  rel: string,
  body: Readable,
  limit = MAX_UPLOAD_BYTES,
): Promise<void> {
  const file = await inside(id, rel);

  if (file === path.resolve(serverDir(id))) throw new HttpError(400, "Invalid file path.");

  const existing = await fs.lstat(file).catch(() => null);
  if (existing?.isDirectory()) throw new HttpError(400, "A folder with that name already exists.");

  await fs.mkdir(path.dirname(file), { recursive: true });

  const tmp = `${file}.loyallp-upload`;
  let size = 0;

  body.on("data", (chunk: Buffer) => {
    size += chunk.length;
    if (size > limit) body.destroy(new HttpError(413, "File is too large."));
  });

  try {
    await pipeline(body, createWriteStream(tmp, { mode: 0o644 }));
    await fs.rename(tmp, file);
  } catch (err) {
    await fs.rm(tmp, { force: true });
    if (err instanceof HttpError) throw err;
    throw new HttpError(400, "Upload failed.");
  }

  await chownPath(file);
}

export async function makeDir(id: string, rel: string): Promise<void> {
  const dir = await inside(id, rel);
  await fs.mkdir(dir, { recursive: true });
  await chownPath(dir);
}

export async function deletePath(id: string, rel: string): Promise<void> {
  const target = await inside(id, rel);
  if (target === path.resolve(serverDir(id))) {
    throw new HttpError(400, "You cannot delete the server root.");
  }
  await fs.rm(target, { recursive: true, force: true });
}

export async function renamePath(id: string, from: string, to: string): Promise<void> {
  const source = await inside(id, from);
  const dest = await inside(id, to);
  const root = path.resolve(serverDir(id));

  if (source === root || dest === root) throw new HttpError(400, "Invalid path.");
  if (!(await fs.lstat(source).catch(() => null))) throw new HttpError(404, "Source not found.");
  if (await fs.lstat(dest).catch(() => null)) throw new HttpError(409, "Target already exists.");

  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.rename(source, dest);
}
