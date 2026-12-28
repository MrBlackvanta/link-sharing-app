import type { Database } from "./env";
import { fail } from "./http";

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

type Limit = { key: string; max: number; windowMs: number };

export const loginLimits = (address: string, email: string): Limit[] => [
  { key: `login:${address}`, max: 30, windowMs: 15 * MINUTE },
  { key: loginKey(email), max: 10, windowMs: 15 * MINUTE },
];

export const newAccountLimits = (address: string): Limit[] => [
  { key: `account:${address}`, max: 10, windowMs: DAY },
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
  const [, ...counted] = await db.batch<{ count: number }>([
    db.prepare("delete from attempts where resets_at <= ?1").bind(now),
    ...limits.map(({ key, windowMs }) =>
      db
        .prepare(
          `insert into attempts (key, count, resets_at) values (?1, 1, ?2)
           on conflict (key) do update set count = count + 1
           returning count`,
        )
        .bind(key, now + windowMs),
    ),
  ]);
  const isOver = limits.some(
    ({ max }, index) => counted[index].results[0].count > max,
  );
  if (isOver) fail(429, "Too many tries. Wait a while, then try again");
}

export async function forgetLoginAttempts(db: Database, email: string) {
  await db
    .prepare("delete from attempts where key = ?1")
    .bind(loginKey(email))
    .run();
}
