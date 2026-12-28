import type { LoginDetails } from "./account";
import { parseJson, toRecord } from "./json";
import { toPage } from "./page";
import type { Page } from "./types";

const TIMEOUT_MS = 15_000;

export type Account = {
  email: string;
  handle: string | null;
};

export type AccountDetails = Account & { page: Page | null };

export function parseAccount(text: string | null): Account | null {
  const { email, handle } = toRecord(parseJson(text));
  if (typeof email !== "string") return null;
  return { email, handle: typeof handle === "string" ? handle : null };
}

export class RefusedError extends Error {
  constructor(readonly status: number) {
    super(`The server answered ${status}`);
  }
}

async function send(method: string, path: string, body?: object) {
  const response = await fetch(path, {
    method,
    headers: body && { "content-type": "application/json" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new RefusedError(response.status);
  return response;
}

async function readDetails(response: Response): Promise<AccountDetails> {
  const { email, handle, page } = (await response.json()) as AccountDetails;
  if (typeof email !== "string") throw new RefusedError(response.status);
  return { email, handle, page: page && toPage(page) };
}

export type EnterAccount = (
  details: LoginDetails,
  page: Page | null,
) => Promise<AccountDetails>;

export const sendLogin: EnterAccount = async ({ email, password }, page) =>
  readDetails(await send("POST", "/api/session", { email, password, page }));

export const sendNewAccount: EnterAccount = async ({ email, password }, page) =>
  readDetails(await send("POST", "/api/account", { email, password, page }));

export async function fetchAccount() {
  return readDetails(await send("GET", "/api/account"));
}

export async function sendPage(page: Page) {
  return readDetails(await send("PUT", "/api/page", page));
}

export async function sendLogout() {
  await send("DELETE", "/api/session");
}

export async function sendAccountRemoval() {
  await send("DELETE", "/api/account");
}
