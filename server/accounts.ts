import { toPage, type AccountDetails, type Page } from "@/lib";
import type { Database } from "./env";
import { newHandle } from "./handle";

const HANDLE_TRIES = 5;

export type Account = {
  id: number;
  email: string;
  password: string;
  handle: string | null;
  page: string | null;
};

export function describeAccount({ email, handle, page }: Account) {
  return {
    email,
    handle,
    page: page ? toPage(JSON.parse(page)) : null,
  } satisfies AccountDetails;
}

export function insertAccount(db: Database, email: string, password: string) {
  return db
    .prepare(
      `insert into accounts (email, password, created_at) values (?1, ?2, ?3)
       on conflict (email) do nothing
       returning *`,
    )
    .bind(email, password, Date.now())
    .first<Account>();
}

export function findAccount(db: Database, email: string) {
  return db
    .prepare("select * from accounts where email = ?1")
    .bind(email)
    .first<Account>();
}

export function findPublicPage(db: Database, handle: string) {
  return db
    .prepare("select id, page from accounts where handle = ?1")
    .bind(handle)
    .first<Pick<Account, "id" | "page">>();
}

export async function savePage(db: Database, accountId: number, page: Page) {
  const update = db.prepare(
    `update or ignore accounts set page = ?2, handle = coalesce(handle, ?3)
     where id = ?1
     returning *`,
  );
  for (let tries = 0; tries < HANDLE_TRIES; tries += 1) {
    const account = await update
      .bind(accountId, JSON.stringify(page), newHandle(page.profile))
      .first<Account>();
    if (account) return account;
  }
  throw new Error("No free handle was found");
}

export async function deleteAccount(db: Database, accountId: number) {
  await db.prepare("delete from accounts where id = ?1").bind(accountId).run();
}
