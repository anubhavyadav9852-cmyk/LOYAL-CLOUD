import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  PathError,
  resolveInside,
  secretsMatch,
  signJwt,
  verifyJwt,
} from "./security.ts";

async function makeRoot() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "wings-test-"));
  const root = path.join(dir, "server");
  await fs.mkdir(path.join(root, "plugins"), { recursive: true });
  await fs.writeFile(path.join(root, "server.properties"), "a=b");
  return { dir, root };
}

test("resolveInside allows normal paths", async () => {
  const { root } = await makeRoot();
  assert.equal(await resolveInside(root, ""), root);
  assert.equal(await resolveInside(root, "/plugins"), path.join(root, "plugins"));
  assert.equal(
    await resolveInside(root, "plugins/new/dir/file.yml"),
    path.join(root, "plugins/new/dir/file.yml"),
  );
});

test("resolveInside blocks .. traversal", async () => {
  const { root } = await makeRoot();
  await assert.rejects(resolveInside(root, "../server2"), PathError);
  await assert.rejects(resolveInside(root, "plugins/../../etc/passwd"), PathError);
  await assert.rejects(resolveInside(root, "/../.."), PathError);
  await assert.rejects(resolveInside(root, "a\0b"), PathError);
});

test("resolveInside blocks symlinks that point outside", async () => {
  const { dir, root } = await makeRoot();
  const outside = path.join(dir, "outside");
  await fs.mkdir(outside);
  await fs.writeFile(path.join(outside, "secret.txt"), "x");
  await fs.symlink(outside, path.join(root, "link"));

  await assert.rejects(resolveInside(root, "link"), PathError);
  await assert.rejects(resolveInside(root, "link/secret.txt"), PathError);
  await assert.rejects(resolveInside(root, "link/new-file.txt"), PathError);
});

test("jwt round trip, tampering and expiry", () => {
  const secret = "s".repeat(48);
  const token = signJwt({ sid: "abc", scope: "console" }, secret, 60);

  const payload = verifyJwt(token, secret);
  assert.equal(payload?.sid, "abc");
  assert.equal(payload?.scope, "console");

  assert.equal(verifyJwt(token, "other-secret".repeat(4)), null);

  const [h, , s] = token.split(".");
  const forged = Buffer.from(JSON.stringify({ sid: "evil", exp: 9999999999 })).toString("base64url");
  assert.equal(verifyJwt(`${h}.${forged}.${s}`, secret), null);

  assert.equal(verifyJwt(token, secret, Date.now() + 120_000), null);
  assert.equal(verifyJwt("not.a.token", secret), null);
  assert.equal(verifyJwt("garbage", secret), null);
});

test("secretsMatch", () => {
  assert.equal(secretsMatch("abc", "abc"), true);
  assert.equal(secretsMatch("abc", "abd"), false);
  assert.equal(secretsMatch("", "abc"), false);
});
