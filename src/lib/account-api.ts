import type { AccountProblems, LoginDetails } from "./account";
import { PROBLEMS } from "./problems";

const TIMEOUT_MS = 15_000;

async function postDetails(
  path: string,
  { email, password }: LoginDetails,
  refusals: Record<number, AccountProblems>,
): Promise<AccountProblems> {
  const { status } = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (status === 204) return {};
  if (status in refusals) return refusals[status];
  throw new Error(`${path} answered ${status}`);
}

export function logIn(details: LoginDetails) {
  return postDetails("/api/login", details, {
    401: { password: PROBLEMS.password },
  });
}

export function createAccount(details: LoginDetails) {
  return postDetails("/api/account", details, {
    409: { email: PROBLEMS.taken },
  });
}
