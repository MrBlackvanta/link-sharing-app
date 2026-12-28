import { ACCOUNT_KEY } from "@/data";
import {
  emptyPage,
  fetchAccount,
  isBlankPage,
  isSamePage,
  PROBLEMS,
  RefusedError,
  sendAccountRemoval,
  sendLogin,
  sendLogout,
  sendNewAccount,
  type AccountDetails,
  type AccountProblems,
  type EnterAccount,
  type LoginDetails,
} from "@/lib";
import { createStore, useStore } from "./create-store";
import { draft, keepSaved, saved } from "./draft";
import { readStorage, removeStorage, writeStorage } from "./storage";
import { showToast, type ToastKind } from "./toast";

export type Account = Omit<AccountDetails, "page">;

export const account = createStore<Account | null>(null);

export function useAccount() {
  return useStore(account);
}

export function rememberAccount({ email, handle }: Account) {
  account.setState({ email, handle });
  writeStorage(ACCOUNT_KEY, JSON.stringify({ email, handle }));
}

export function forgetAccount() {
  account.setState(null);
  removeStorage(ACCOUNT_KEY);
}

export function isLoggedOut(error: unknown) {
  return error instanceof RefusedError && error.status === 401;
}

export async function restoreAccount() {
  const known = readStorage(ACCOUNT_KEY);
  if (!known) return;
  account.setState(JSON.parse(known) as Account);

  const before = saved.getState();
  try {
    const details = await fetchAccount();
    if (saved.getState() !== before) return;
    const page = details.page ?? emptyPage;
    const isUntouched = isSamePage(draft.getState(), before);
    rememberAccount(details);
    if (isSamePage(page, before)) return;
    keepSaved(page);
    if (isUntouched) draft.setState(page);
  } catch (error) {
    if (isLoggedOut(error)) forgetAccount();
  }
}

async function enter(
  sendDetails: EnterAccount,
  typed: LoginDetails,
  refusals: Record<number, AccountProblems>,
  failure: ToastKind,
): Promise<AccountProblems | ToastKind> {
  const isAnonymous = !account.getState();
  const local = saved.getState();
  const lifted = isAnonymous && !isBlankPage(local) ? local : null;
  try {
    welcome(await sendDetails(typed, lifted), isAnonymous);
    return {};
  } catch (error) {
    const status = error instanceof RefusedError ? error.status : 0;
    if (status === 429) return "too-many-tries";
    return refusals[status] ?? failure;
  }
}

function welcome(details: AccountDetails, isAnonymous: boolean) {
  const page = details.page ?? emptyPage;
  const mine = draft.getState();
  const wasSavedHere = isSamePage(page, saved.getState());
  const isKept = isAnonymous && !isBlankPage(mine) && !isSamePage(mine, page);

  rememberAccount(details);
  keepSaved(page);
  if (!isKept) draft.setState(page);
  else if (!wasSavedHere && !isBlankPage(page)) showToast("draft-kept");
}

export function logIn(typed: LoginDetails) {
  const refusals = { 401: { password: PROBLEMS.password } };
  return enter(sendLogin, typed, refusals, "login-failed");
}

export function createAccount(typed: LoginDetails) {
  const refusals = { 409: { email: PROBLEMS.taken } };
  return enter(sendNewAccount, typed, refusals, "account-failed");
}

function emptyThisBrowser() {
  forgetAccount();
  keepSaved(emptyPage);
  draft.setState(emptyPage);
}

export async function logOut(): Promise<ToastKind> {
  try {
    await sendLogout();
  } catch {
    return "logout-failed";
  }
  emptyThisBrowser();
  return "logged-out";
}

export async function deleteAccount(): Promise<ToastKind> {
  try {
    await sendAccountRemoval();
  } catch (error) {
    if (!isLoggedOut(error)) return "delete-failed";
    forgetAccount();
    return "logged-out";
  }
  emptyThisBrowser();
  return "account-deleted";
}

let pathAfterEntering = "/";

export function comeBackToShare() {
  pathAfterEntering = "/preview";
}

export function takePathAfterEntering() {
  const path = pathAfterEntering;
  pathAfterEntering = "/";
  return path;
}
