import { platformById, type PlatformId } from "@/data";
import { MAX_LINKS } from "./links";
import { emptyProfile, fullName } from "./profile";
import type { Page, Profile, ProfileLink } from "./types";

export const emptyPage: Page = { profile: emptyProfile, links: [] };

export function parsePage(text: string | null): Page {
  return toPage(parseJson(text));
}

export function toPage(value: unknown): Page {
  const page = toRecord(value);
  return { profile: toProfile(page.profile), links: toLinks(page.links) };
}

export function isBlankPage({ profile, links }: Page) {
  return (
    links.length === 0 &&
    !fullName(profile) &&
    !profile.email.trim() &&
    !profile.photo
  );
}

export function isSamePage(first: Page, second: Page) {
  return (
    isSameProfile(first.profile, second.profile) &&
    first.links.length === second.links.length &&
    first.links.every(({ platform, url }, index) => {
      const other = second.links[index];
      return platform === other.platform && url === other.url;
    })
  );
}

function isSameProfile(first: Profile, second: Profile) {
  return (
    first.firstName === second.firstName &&
    first.lastName === second.lastName &&
    first.email === second.email &&
    first.photo === second.photo
  );
}

function toProfile(value: unknown): Profile {
  const { firstName, lastName, email, photo } = toRecord(value);
  return {
    firstName: toText(firstName),
    lastName: toText(lastName),
    email: toText(email),
    photo: toText(photo).startsWith("data:image/") ? toText(photo) : null,
  };
}

function toLinks(value: unknown): ProfileLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(toRecord)
    .flatMap(({ id, platform, url }) =>
      typeof id === "string" && isPlatform(platform)
        ? [{ id, platform, url: toText(url) }]
        : [],
    )
    .slice(0, MAX_LINKS);
}

function isPlatform(value: unknown): value is PlatformId {
  return typeof value === "string" && Object.hasOwn(platformById, value);
}

function parseJson(text: string | null): unknown {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
}

function toRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? { ...value } : {};
}

function toText(value: unknown) {
  return typeof value === "string" ? value : "";
}
