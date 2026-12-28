"use client";

import { copyText, isBlankPage, publicPath } from "@/lib";
import {
  comeBackToShare,
  showToast,
  useAccount,
  useHasUnsavedChanges,
  useSaved,
} from "@/store";
import { useRouter } from "next/navigation";

export default function ShareButton() {
  const router = useRouter();
  const account = useAccount();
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
    if (!account?.handle) {
      comeBackToShare();
      showToast("account-first");
      router.push("/create-account");
      return;
    }
    const address = `${window.location.origin}${publicPath(account.handle)}`;
    const isCopied = await copyText(address);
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
