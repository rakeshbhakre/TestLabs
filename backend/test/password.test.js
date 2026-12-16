import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../src/utils/password.js";

test("hashPassword produces a scrypt hash with salt", () => {
  const stored = hashPassword("s3cret");
  const [scheme, salt, hash] = stored.split(":");
  assert.equal(scheme, "scrypt");
  assert.ok(salt.length >= 32);
  assert.ok(hash.length >= 64);
});

test("verifyPassword accepts the correct password", () => {
  const stored = hashPassword("s3cret");
  assert.equal(verifyPassword("s3cret", stored), true);
});

test("verifyPassword rejects wrong or malformed input", () => {
  const stored = hashPassword("s3cret");
  assert.equal(verifyPassword("wrong", stored), false);
  assert.equal(verifyPassword("s3cret", "plaintext"), false);
  assert.equal(verifyPassword("s3cret", ""), false);
  assert.equal(verifyPassword("s3cret", null), false);
});

test("hashPassword salts each hash uniquely", () => {
  const a = hashPassword("same");
  const b = hashPassword("same");
  assert.notEqual(a, b);
  assert.equal(verifyPassword("same", a), true);
  assert.equal(verifyPassword("same", b), true);
});
