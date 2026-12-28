"use client";

import { PasswordIcon } from "@/components/icons";
import { loginProblems } from "@/lib";
import { logIn } from "@/store";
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
      findProblems={loginProblems}
      send={logIn}
    />
  );
}
