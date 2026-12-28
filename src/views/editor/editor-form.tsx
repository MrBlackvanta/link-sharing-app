"use client";

import { SaveBar } from "@/components/ui";
import type { Page } from "@/lib";
import { savePage, showToast } from "@/store";
import { useTransition } from "react";
import { flushSync } from "react-dom";

type EditorFormProps = React.PropsWithChildren<{
  isDisabled?: boolean;
  onSave: () => Partial<Page> | null;
}>;

export default function EditorForm({
  isDisabled,
  onSave,
  children,
}: EditorFormProps) {
  const [isPending, startTransition] = useTransition();

  function save(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDisabled || isPending) return;

    const form = event.currentTarget;
    const changes = flushSync(onSave);
    if (!changes) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const outcome = savePage(changes);
    if (typeof outcome === "string") showToast(outcome);
    else startTransition(async () => showToast(await outcome));
  }

  return (
    <form noValidate onSubmit={save} className="flex grow flex-col">
      <div className="flex grow flex-col gap-10 p-6 md:p-10">{children}</div>
      <SaveBar isDisabled={isDisabled} isPending={isPending} />
    </form>
  );
}
