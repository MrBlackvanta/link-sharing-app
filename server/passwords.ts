import { fromHex, toHex } from "./hex";

const MOST_ROUNDS_WORKERS_ALLOW = 100_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;

const NO_ACCOUNT = [
  MOST_ROUNDS_WORKERS_ALLOW,
  "00".repeat(SALT_BYTES),
  "00".repeat(HASH_BYTES),
].join(".");

async function derive(password: string, salt: BufferSource, rounds: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds },
    key,
    HASH_BYTES * 8,
  );
  return new Uint8Array(bits);
}

function isSame(first: Uint8Array, second: Uint8Array) {
  let difference = first.length ^ second.length;
  for (const [index, byte] of first.entries()) {
    difference |= byte ^ second[index];
  }
  return difference === 0;
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await derive(password, salt, MOST_ROUNDS_WORKERS_ALLOW);
  return [MOST_ROUNDS_WORKERS_ALLOW, toHex(salt), toHex(hash)].join(".");
}

export async function verifyPassword(password: string, stored = NO_ACCOUNT) {
  const [rounds, salt, hash] = stored.split(".");
  const derived = await derive(password, fromHex(salt), Number(rounds));
  return isSame(derived, fromHex(hash));
}
