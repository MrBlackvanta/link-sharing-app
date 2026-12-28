"use client";

import { LinkIcon, SaveIcon } from "@/components/icons";
import { useToast, type ToastKind } from "@/store";

const messages: Record<ToastKind, string> = {
  saved: "Your changes have been successfully saved!",
  "save-failed":
    "Couldn’t save your changes. This browser is blocking storage.",
  "save-first":
    "You have unsaved changes. Save them in the editor, then share.",
  "nothing-to-share":
    "There’s nothing to share yet. Add your name or a link first.",
  "link-copied": "The link has been copied to your clipboard!",
  "copy-failed":
    "Couldn’t copy the link. Copy it from the address bar instead.",
};

const isAboutSaving = (kind: ToastKind) => kind.startsWith("save");

export default function Toast() {
  const toast = useToast();
  const Icon = toast && isAboutSaving(toast.kind) ? SaveIcon : LinkIcon;

  return (
    <output className="pointer-events-none fixed inset-x-4 bottom-10 z-30 flex justify-center max-md:in-has-data-save-bar:bottom-28">
      {toast && (
        <span
          key={toast.id}
          className="flex items-center gap-2 rounded-card bg-dark-grey px-6 py-4 font-semibold text-light-grey shadow-float"
        >
          <Icon className="size-5 shrink-0 text-grey" />
          {messages[toast.kind]}
        </span>
      )}
    </output>
  );
}
