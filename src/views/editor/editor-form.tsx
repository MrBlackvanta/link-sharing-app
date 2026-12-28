"use client";

import { SaveBar } from "@/components/ui";
import type { Page } from "@/lib";
import { savePage, showToast } from "@/store";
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
  function save(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDisabled) return;

    const form = event.currentTarget;
    const changes = flushSync(onSave);
    if (changes) showToast(savePage(changes) ? "saved" : "save-failed");
    else form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }

  return (
    <form noValidate onSubmit={save} className="flex grow flex-col">
      <div className="flex grow flex-col gap-10 p-6 md:p-10">{children}</div>
      <SaveBar isDisabled={isDisabled} />
    </form>
  );
}
