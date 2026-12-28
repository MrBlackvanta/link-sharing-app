"use client";

import { TextField } from "@/components/ui";
import type { AccountField, AccountProblems, NewAccount } from "@/lib";
import { showToast, takePathAfterEntering, type ToastKind } from "@/store";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { flushSync } from "react-dom";

export type AccountFieldProps = Omit<
  React.ComponentProps<typeof TextField>,
  "name" | "error"
> & {
  name: AccountField;
};

type AccountFormProps = React.PropsWithChildren<{
  fields: AccountFieldProps[];
  submitLabel: string;
  pendingLabel: string;
  findProblems: (account: NewAccount) => AccountProblems;
  send: (account: NewAccount) => Promise<AccountProblems | ToastKind>;
}>;

const hasAny = (problems: AccountProblems) => Object.keys(problems).length > 0;

function readAccount(form: HTMLFormElement): NewAccount {
  const typed = new FormData(form);
  const read = (name: AccountField) => {
    const value = typed.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    email: read("email"),
    password: read("password"),
    confirmation: read("confirmation"),
  };
}

export default function AccountForm({
  fields,
  submitLabel,
  pendingLabel,
  findProblems,
  send,
  children,
}: AccountFormProps) {
  const router = useRouter();
  const [problems, setProblems] = useState<AccountProblems>({});
  const [isPending, startTransition] = useTransition();

  function reject(form: HTMLFormElement, found: AccountProblems) {
    flushSync(() => setProblems(found));
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    const form = event.currentTarget;
    const account = readAccount(form);
    const found = findProblems(account);
    if (hasAny(found)) {
      reject(form, found);
      return;
    }

    startTransition(async () => {
      const refused = await send(account);
      if (typeof refused === "string") showToast(refused);
      else if (hasAny(refused)) reject(form, refused);
      else router.push(takePathAfterEntering());
    });
  }

  function forgetSolved(edited: AccountField, form: HTMLFormElement) {
    const remaining = findProblems(readAccount(form));
    setProblems((shown) =>
      Object.fromEntries(
        Object.entries(shown).filter(
          ([name]) => name !== edited && name in remaining,
        ),
      ),
    );
  }

  return (
    <form noValidate method="post" onSubmit={submit} className="space-y-6">
      {fields.map((field) => (
        <TextField
          key={field.name}
          {...field}
          aria-required="true"
          autoCapitalize="none"
          spellCheck={false}
          error={problems[field.name]}
          onChange={({ target }) =>
            target.form && forgetSolved(field.name, target.form)
          }
        />
      ))}
      {children}
      <button
        type="submit"
        aria-disabled={isPending || undefined}
        className="v-btn-primary w-full aria-disabled:cursor-progress"
      >
        {isPending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
