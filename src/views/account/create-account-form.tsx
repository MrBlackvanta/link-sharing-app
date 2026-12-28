"use client";

import { PasswordIcon } from "@/components/icons";
import { createAccount, MIN_PASSWORD_LENGTH, newAccountProblems } from "@/lib";
import AccountForm, { type AccountFieldProps } from "./account-form";
import { emailField } from "./email-field";

const PASSWORD_HINT = "password-hint";

const passwordField = {
  type: "password",
  placeholder: `At least ${MIN_PASSWORD_LENGTH} characters`,
  autoComplete: "new-password",
  Icon: PasswordIcon,
};

const fields: AccountFieldProps[] = [
  emailField,
  {
    ...passwordField,
    name: "password",
    label: "Create password",
    "aria-describedby": PASSWORD_HINT,
  },
  { ...passwordField, name: "confirmation", label: "Confirm password" },
];

export default function CreateAccountForm() {
  return (
    <AccountForm
      fields={fields}
      submitLabel="Create new account"
      pendingLabel="Creating your account…"
      failure="account-failed"
      findProblems={newAccountProblems}
      send={createAccount}
    >
      <p id={PASSWORD_HINT} className="text-caption text-grey">
        Password must contain at least {MIN_PASSWORD_LENGTH} characters
      </p>
    </AccountForm>
  );
}
