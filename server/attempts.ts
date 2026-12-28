import type { Database } from "./env";
import { fail } from "./http";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

type Limit = { key: string; max: number; windowMs: number };

export const loginLimits = (network: string, email: string): Limit[] => [
  { key: `login:${network}`, max: 30, windowMs: 15 * MINUTE },
  { key: loginKey(email), max: 10, windowMs: 15 * MINUTE },
];

export const newAccountLimits = (network: string): Limit[] => [
  { key: `account:${network}`, max: 10, windowMs: DAY },
  { key: "account", max: 300, windowMs: DAY },
];

export const saveLimits = (accountId: number): Limit[] => [
  { key: `save:${accountId}`, max: 100, windowMs: 15 * MINUTE },
];

function loginKey(email: string) {
  return `login:${email}`;
}

export async function countAttempt(db: Database, limits: Limit[]) {
  const now = Date.now();
  for (const { key, max, windowMs } of limits) {
    const [, counted] = await db.batch([
      db.prepare("delete from attempts where resets_at <= ?1").bind(now),
      db
        .prepare(
          `insert into attempts (key, count, resets_at) values (?1, 1, ?2)
           on conflict (key) do update set count = count + 1 where count < ?3
           returning count`,
        )
        .bind(key, now + windowMs, max),
    ]);
    if (counted.results.length === 0) {
      fail(429, "Too many tries. Wait a while, then try again");
    }
  }
}

export async function forgetLoginAttempts(db: Database, email: string) {
  await db
    .prepare("delete from attempts where key = ?1")
    .bind(loginKey(email))
    .run();
}
