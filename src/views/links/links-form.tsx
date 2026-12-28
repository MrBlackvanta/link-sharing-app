"use client";

import { linkProblem, withFullUrl, type ProfileLink } from "@/lib";
import { useDraft, useSaved } from "@/store";
import { EditorForm } from "@/views/editor";
import { useState } from "react";
import LinksEditor from "./links-editor";

export default function LinksForm({ children }: React.PropsWithChildren) {
  const { links } = useDraft();
  const saved = useSaved();
  const [rejected, setRejected] = useState<ProfileLink[]>([]);
  const hasNothingToSave = links.length === 0 && saved.links.length === 0;

  function linksToSave() {
    if (!links.some(linkProblem)) return { links: links.map(withFullUrl) };
    setRejected(links);
    return null;
  }

  return (
    <EditorForm isDisabled={hasNothingToSave} onSave={linksToSave}>
      {children}
      <LinksEditor rejected={rejected} />
    </EditorForm>
  );
}
