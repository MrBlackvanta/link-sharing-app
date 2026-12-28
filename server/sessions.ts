import type { Account } from "./accounts";
import type { Database } from "./env";
import { toHex } from "./hex";
import { fail } from "./http";

const COOKIE = "__Host-devlinks";
const ATTRIBUTES = "Path=/; Secure; HttpOnly; SameSite=Lax";
const LIFETIME_S = 30 * 24 * 60 * 60;
const TOKEN_BYTES = 32;

export const endedSessionCookie = `${COOKIE}=; Max-Age=0; ${ATTRIBUTES}`;

function readToken(request: Request) {
  const cookies = request.headers.get("cookie")?.split("; ") ?? [];
  const cookie = cookies.find((pair) => pair.startsWith(`${COOKIE}=`));
  return cookie?.slice(COOKIE.length + 1);
}

async function hashToken(token: string) {
  const bytes = new TextEncoder().encode(token);
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
}

export async function startSession(db: Database, accountId: number) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(TOKEN_BYTES)));
  const now = Date.now();
  await db.batch([
    db.prepare("delete from sessions where expires_at <= ?1").bind(now),
    db
      .prepare(
        "insert into sessions (token_hash, account_id, expires_at) values (?1, ?2, ?3)",
      )
      .bind(await hashToken(token), accountId, now + LIFETIME_S * 1000),
  ]);
  return `${COOKIE}=${token}; Max-Age=${LIFETIME_S}; ${ATTRIBUTES}`;
}

export async function findSessionAccount(db: Database, request: Request) {
  const token = readToken(request);
  if (!token) return null;
  return db
    .prepare(
      `select accounts.* from accounts
       join sessions on sessions.account_id = accounts.id
       where sessions.token_hash = ?1 and sessions.expires_at > ?2`,
    )
    .bind(await hashToken(token), Date.now())
    .first<Account>();
}

export async function requireAccount(db: Database, request: Request) {
  const account = await findSessionAccount(db, request);
  return account ?? fail(401, "Log in first");
}

export async function endSession(db: Database, request: Request) {
  const token = readToken(request);
  if (!token) return;
  await db
    .prepare("delete from sessions where token_hash = ?1")
    .bind(await hashToken(token))
    .run();
}
