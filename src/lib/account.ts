import { PROBLEMS } from "./problems";
import { isEmail } from "./profile";

export const MIN_PASSWORD_LENGTH = 8;

export type LoginDetails = { email: string; password: string };
export type NewAccount = LoginDetails & { confirmation: string };
export type AccountField = keyof NewAccount;
export type AccountProblems = Partial<Record<AccountField, string>>;

function emailProblem(typed: string) {
  const email = typed.trim();
  if (!email) return PROBLEMS.empty;
  return isEmail(email) ? undefined : PROBLEMS.email;
}

function newPasswordProblem(password: string) {
  if (!password) return PROBLEMS.empty;
  return password.length < MIN_PASSWORD_LENGTH ? PROBLEMS.password : undefined;
}

function confirmationProblem({ password, confirmation }: NewAccount) {
  if (!confirmation) return PROBLEMS.empty;
  if (newPasswordProblem(password)) return undefined;
  return confirmation === password ? undefined : PROBLEMS.mismatch;
}

function onlyFound(
  problems: Record<string, string | undefined>,
): AccountProblems {
  return Object.fromEntries(
    Object.entries(problems).filter(([, problem]) => problem),
  );
}

export function loginProblems({ email, password }: LoginDetails) {
  return onlyFound({
    email: emailProblem(email),
    password: password ? undefined : PROBLEMS.empty,
  });
}

export function newAccountProblems(account: NewAccount) {
  return onlyFound({
    email: emailProblem(account.email),
    password: newPasswordProblem(account.password),
    confirmation: confirmationProblem(account),
  });
}
