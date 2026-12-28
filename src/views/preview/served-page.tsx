"use client";

import { SERVED_PAGE_ID } from "@/data";
import { parsePage, type Page } from "@/lib";
import { useSyncExternalStore } from "react";
import ProfileCard from "./profile-card";

let served: Page | null | undefined;

function readServedPage() {
  if (typeof document === "undefined") return null;
  if (served === undefined) {
    const data = document.getElementById(SERVED_PAGE_ID);
    served = data && parsePage(data.textContent);
  }
  return served;
}

const neverChanges = () => () => {};

export default function ServedPage({ children }: React.PropsWithChildren) {
  const page = useSyncExternalStore(
    neverChanges,
    readServedPage,
    readServedPage,
  );
  return page ? <ProfileCard {...page} /> : children;
}
