import type { PlatformId } from "@/data";

export type ProfileLink = {
  id: string;
  platform: PlatformId;
  url: string;
};

export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  photo: string | null;
};
