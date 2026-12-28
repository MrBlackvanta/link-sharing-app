"use client";

import { PasswordIcon } from "@/components/icons";
import { logIn, loginProblems } from "@/lib";
import AccountForm, { type AccountFieldProps } from "./account-form";
import { emailField } from "./email-field";

const fields: AccountFieldProps[] = [
  emailField,
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
    autoComplete: "current-password",
    Icon: PasswordIcon,
  },
];

export default function LoginForm() {
  return (
    <AccountForm
      fields={fields}
      submitLabel="Login"
      pendingLabel="Logging in…"
      failure="login-failed"
      findProblems={loginProblems}
      send={logIn}
    />
  );
}
