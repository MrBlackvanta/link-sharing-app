import { fullName, type Profile } from "@/lib";

const MAX_NAME_PART = 40;
const SUFFIX_LENGTH = 4;
const LETTERS = "abcdefghijkmnpqrstuvwxyz23456789";

export const isHandle = (text: string) => /^[a-z0-9]+(-[a-z0-9]+)+$/.test(text);

function namePart(profile: Profile) {
  const plain = fullName(profile)
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_NAME_PART)
    .replace(/^-|-$/g, "");
  return plain || "page";
}

export function newHandle(profile: Profile) {
  const random = crypto.getRandomValues(new Uint8Array(SUFFIX_LENGTH));
  const suffix = Array.from(random, (byte) => LETTERS[byte % LETTERS.length]);
  return `${namePart(profile)}-${suffix.join("")}`;
}
