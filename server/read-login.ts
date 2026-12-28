import { loginProblems, newAccountProblems, type LoginDetails } from "@/lib";
import { fail } from "./http";

type Typed = Record<string, unknown>;

function readDetails({ email, password }: Typed): LoginDetails {
  if (typeof email !== "string" || typeof password !== "string") {
    return fail(400, "Send an email and a password");
  }
  return { email: email.trim().toLowerCase(), password };
}

function hasAny(problems: object) {
  return Object.keys(problems).length > 0;
}

export function readLogin(typed: Typed) {
  const details = readDetails(typed);
  if (hasAny(loginProblems(details))) fail(400, "These details aren’t valid");
  return details;
}

export function readNewAccount(typed: Typed) {
  const details = readDetails(typed);
  const problems = newAccountProblems({
    ...details,
    confirmation: details.password,
  });
  if (hasAny(problems)) fail(400, "These details aren’t valid");
  return details;
}
