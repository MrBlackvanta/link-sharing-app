"use client";

import { startAnimatingChanges } from "@/components/motion";
import { endRestoring } from "@/lib";
import { restoreAccount, restorePage, useHasUnsavedChanges } from "@/store";
import { useEffect } from "react";

export default function PageKeeper() {
  const hasUnsavedChanges = useHasUnsavedChanges();

  useEffect(() => {
    restorePage();
    void restoreAccount();
    endRestoring();
    requestAnimationFrame(startAnimatingChanges);
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const askFirst = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", askFirst);
    return () => window.removeEventListener("beforeunload", askFirst);
  }, [hasUnsavedChanges]);

  return null;
}
