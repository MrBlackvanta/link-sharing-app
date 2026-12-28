"use client";

import { useDraft } from "@/store";
import { usePathname } from "next/navigation";
import PhonePreview from "./phone-preview";

export default function EditorPhone() {
  const { profile, links } = useDraft();
  const isLinksPage = usePathname() === "/";

  return (
    <PhonePreview
      profile={profile}
      links={links}
      showEmptySlots={isLinksPage}
    />
  );
}
