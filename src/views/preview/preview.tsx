"use client";

import { isBlankPage } from "@/lib";
import { useDraft } from "@/store";
import EmptyPreview from "./empty-preview";
import ProfileCard from "./profile-card";

export default function Preview() {
  const page = useDraft();

  return isBlankPage(page) ? <EmptyPreview /> : <ProfileCard {...page} />;
}
