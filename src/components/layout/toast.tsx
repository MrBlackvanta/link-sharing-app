"use client";

import { SaveIcon } from "@/components/icons";
import { useToast, type ToastKind } from "@/store";

const messages: Record<ToastKind, string> = {
  saved: "Your changes have been successfully saved!",
  "save-failed":
    "Couldn’t save your changes. This browser is blocking storage.",
};

export default function Toast() {
  const toast = useToast();

  return (
    <output className="pointer-events-none fixed inset-x-4 bottom-28 z-30 flex justify-center md:bottom-10">
      {toast && (
        <span
          key={toast.id}
          className="flex items-center gap-2 rounded-card bg-dark-grey px-6 py-4 font-semibold text-light-grey shadow-float"
        >
          <SaveIcon className="shrink-0 text-grey" />
          {messages[toast.kind]}
        </span>
      )}
    </output>
  );
}
