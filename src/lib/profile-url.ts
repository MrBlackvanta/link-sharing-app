import type { PlatformId } from "@/data";
import type { ProfileLink } from "./types";

export const MAX_URL_LENGTH = 2048;

export const LINK_PROBLEMS = {
  empty: "Can’t be empty",
  wrong: "Please check the URL",
} as const;

const ANY_PAGE = /^\/[^/]/;

const profilePages: Record<PlatformId, { host: string; path: RegExp }[]> = {
  github: [{ host: "github.com", path: ANY_PAGE }],
  "frontend-mentor": [{ host: "frontendmentor.io", path: /^\/profile\/[^/]/ }],
  twitter: [
    { host: "twitter.com", path: ANY_PAGE },
    { host: "x.com", path: ANY_PAGE },
  ],
  linkedin: [
    { host: "linkedin.com", path: /^\/(in|company|school|pub)\/[^/]/ },
  ],
  youtube: [{ host: "youtube.com", path: ANY_PAGE }],
  facebook: [
    { host: "facebook.com", path: ANY_PAGE },
    { host: "fb.com", path: ANY_PAGE },
  ],
  twitch: [{ host: "twitch.tv", path: ANY_PAGE }],
  devto: [{ host: "dev.to", path: ANY_PAGE }],
  codewars: [{ host: "codewars.com", path: /^\/users\/[^/]/ }],
  codepen: [{ host: "codepen.io", path: ANY_PAGE }],
  freecodecamp: [{ host: "freecodecamp.org", path: ANY_PAGE }],
  gitlab: [{ host: "gitlab.com", path: ANY_PAGE }],
  hashnode: [
    { host: "hashnode.com", path: /^\/@[^/]/ },
    { host: "hashnode.dev", path: /^\// },
  ],
  "stack-overflow": [{ host: "stackoverflow.com", path: /^\/users\/\d/ }],
};

export function profileUrl(platform: PlatformId, typed: string) {
  const address = typed.trim();
  const withScheme = /^https?:\/\//i.test(address)
    ? address
    : `https://${address}`;
  if (withScheme.length > MAX_URL_LENGTH || /\s/.test(address)) return null;
  if (!URL.canParse(withScheme)) return null;

  const url = new URL(withScheme);
  if (url.username || url.password || url.port) return null;

  const isProfile = profilePages[platform].some(
    ({ host, path }) =>
      `.${url.hostname}`.endsWith(`.${host}`) && path.test(url.pathname),
  );
  if (!isProfile) return null;

  url.protocol = "https:";
  return url.href;
}

export function linkProblem({ platform, url }: ProfileLink) {
  if (!url.trim()) return LINK_PROBLEMS.empty;
  if (!profileUrl(platform, url)) return LINK_PROBLEMS.wrong;
  return undefined;
}

export function withFullUrl(link: ProfileLink): ProfileLink {
  return { ...link, url: profileUrl(link.platform, link.url) ?? link.url };
}
