"use client";

import { SaveBar } from "@/components/ui";
import { linkProblem, withFullUrl, type ProfileLink } from "@/lib";
import { saveLinks, showToast, useDraft, useSaved } from "@/store";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import LinksEditor from "./links-editor";

export default function LinksForm({ children }: React.PropsWithChildren) {
  const { links } = useDraft();
  const saved = useSaved();
  const formRef = useRef<HTMLFormElement>(null);
  const [rejected, setRejected] = useState<ProfileLink[]>([]);
  const hasNothingToSave = links.length === 0 && saved.links.length === 0;

  function save(event: React.SubmitEvent) {
    event.preventDefault();
    if (hasNothingToSave) return;

    if (links.some(linkProblem)) {
      flushSync(() => setRejected(links));
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }
    const isSaved = saveLinks(links.map(withFullUrl));
    showToast(isSaved ? "saved" : "save-failed");
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={save}
      className="flex grow flex-col"
    >
      <div className="flex grow flex-col gap-10 p-6 md:p-10">
        {children}
        <LinksEditor rejected={rejected} />
      </div>
      <SaveBar isDisabled={hasNothingToSave} />
    </form>
  );
}
