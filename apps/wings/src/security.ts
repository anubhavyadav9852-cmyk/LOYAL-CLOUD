import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

/** Thrown when a requested path would leave the server directory. */
export class PathError extends Error {}

/**
 * Resolves `rel` inside `root` and guarantees the result cannot escape it,
 * neither through ".." segments nor through symlinks.
 */
export async function resolveInside(root: string, rel: string): Promise<string> {
  if (rel.includes("\0")) throw new PathError("Invalid path.");

  const base = path.resolve(root);
  const target = path.resolve(path.join(base, rel));

  if (target !== base && !target.startsWith(base + path.sep)) {
    throw new PathError("Path is outside the server directory.");
  }

  // Follow symlinks on the closest part of the path that already exists.
  const realBase = await fs.realpath(base);
  let probe = target;

  for (;;) {
    try {
      const real = await fs.realpath(probe);
      if (real !== realBase && !real.startsWith(realBase + path.sep)) {
        throw new PathError("Path is outside the server directory.");
      }
      break;
    } catch (err) {
      if (err instanceof PathError) throw err;
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "ENOENT" && code !== "ENOTDIR") throw err;
      const parent = path.dirname(probe);
      if (parent === probe) break;
      probe = parent;
    }
  }

  return target;
}

/** Constant-time comparison of two secrets (hashes first so lengths do not leak). */
export function secretsMatch(provided: string, expected: string): boolean {
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function signJwt(
  payload: Record<string, unknown>,
  secret: string,
  ttlSeconds: number,
  nowMs: number = Date.now(),
): string {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");

  const header = encode({ alg: "HS256", typ: "JWT" });
  const body = encode({ ...payload, exp: Math.floor(nowMs / 1000) + ttlSeconds });
  const signature = createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");

  return `${header}.${body}.${signature}`;
}

/** Returns the payload of a valid, unexpired HS256 token, otherwise null. */
export function verifyJwt(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
): Record<string, unknown> | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const expected = createHmac("sha256", secret)
    .update(`${header}.${body}`)
    .digest("base64url");

  if (!secretsMatch(signature, expected)) return null;

  try {
    const head = JSON.parse(Buffer.from(header, "base64url").toString("utf8"));
    if (head.alg !== "HS256") return null;

    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof payload.exp !== "number" || payload.exp * 1000 < nowMs) return null;

    return payload as Record<string, unknown>;
  } catch {
    return null;
  }
}
