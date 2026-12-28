import { platforms, type PlatformId } from "@/data";
import { withItemMoved } from "./reorder";
import type { ProfileLink } from "./types";

export const MAX_LINKS = 20;

export type LinkChanges = Partial<Omit<ProfileLink, "id">>;

export function nextPlatform(links: ProfileLink[]): PlatformId {
  const used = new Set(links.map(({ platform }) => platform));
  const unused = platforms.find(({ id }) => !used.has(id));
  return (unused ?? platforms[0]).id;
}

export function withNewLink(links: ProfileLink[], id: string): ProfileLink[] {
  if (links.length >= MAX_LINKS) return links;
  return [...links, { id, platform: nextPlatform(links), url: "" }];
}

export function withoutLink(links: ProfileLink[], id: string) {
  return links.filter((link) => link.id !== id);
}

export function withChangedLink(
  links: ProfileLink[],
  id: string,
  changes: LinkChanges,
) {
  return links.map((link) => (link.id === id ? { ...link, ...changes } : link));
}

export function withMovedLink(links: ProfileLink[], id: string, to: number) {
  const from = links.findIndex((link) => link.id === id);
  if (from === -1 || from === to) return links;
  return withItemMoved(links, from, to);
}
