import crypto from "crypto";

const SCHEME = "scrypt";
const KEY_LENGTH = 64;

/**
 * Hash a password with scrypt and a random salt.
 * Stored format: `scrypt:<salt-hex>:<hash-hex>`
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, KEY_LENGTH).toString("hex");
  return `${SCHEME}:${salt}:${hash}`;
}

/**
 * Verify a password against a stored `scrypt:salt:hash` string.
 * Uses a timing-safe comparison.
 */
export function verifyPassword(password, stored) {
  try {
    const [scheme, salt, hash] = String(stored || "").split(":");
    if (scheme !== SCHEME || !salt || !hash) return false;

    const candidate = crypto.scryptSync(String(password), salt, KEY_LENGTH);
    const expected = Buffer.from(hash, "hex");
    return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
  } catch {
    return false;
  }
}
