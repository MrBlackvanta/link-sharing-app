"use client";

import { emptyProfile } from "@/lib";
import { usePathname } from "next/navigation";
import PhonePreview from "./phone-preview";

export default function EditorPhone() {
  const isLinksPage = usePathname() === "/";

  return (
    <PhonePreview
      profile={emptyProfile}
      links={[]}
      showEmptySlots={isLinksPage}
    />
  );
}
