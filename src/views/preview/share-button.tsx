"use client";

import { copyText, isBlankPage } from "@/lib";
import { showToast, useHasUnsavedChanges, useSaved } from "@/store";

export default function ShareButton() {
  const saved = useSaved();
  const hasUnsavedChanges = useHasUnsavedChanges();

  async function share() {
    if (hasUnsavedChanges) {
      showToast("save-first");
      return;
    }
    if (isBlankPage(saved)) {
      showToast("nothing-to-share");
      return;
    }
    const isCopied = await copyText(window.location.href);
    showToast(isCopied ? "link-copied" : "copy-failed");
  }

  return (
    <button
      type="button"
      onClick={share}
      className="v-btn-primary flex-1 px-3 md:flex-none md:px-6.75"
    >
      Share Link
    </button>
  );
}
