"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { arriveAt, noteHistoryStep } from "./shown-path";

export default function PageTracker() {
  const pathname = usePathname();

  useLayoutEffect(() => arriveAt(pathname), [pathname]);

  useEffect(() => {
    window.addEventListener("popstate", noteHistoryStep);
    return () => window.removeEventListener("popstate", noteHistoryStep);
  }, []);

  return null;
}
