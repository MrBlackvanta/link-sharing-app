"use client";

import { endRestoring } from "@/lib";
import { restorePage, useHasUnsavedChanges } from "@/store";
import { useEffect } from "react";

export default function PageKeeper() {
  const hasUnsavedChanges = useHasUnsavedChanges();

  useEffect(() => {
    restorePage();
    endRestoring();
  }, []);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const askFirst = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", askFirst);
    return () => window.removeEventListener("beforeunload", askFirst);
  }, [hasUnsavedChanges]);

  return null;
}
