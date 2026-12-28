export const platforms = [
  {
    id: "github",
    name: "GitHub",
    example: "https://www.github.com/johnappleseed",
  },
  {
    id: "frontend-mentor",
    name: "Frontend Mentor",
    example: "https://www.frontendmentor.io/profile/johnappleseed",
  },
  {
    id: "twitter",
    name: "Twitter",
    example: "https://twitter.com/johnappleseed",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    example: "https://www.linkedin.com/in/johnappleseed",
  },
  {
    id: "youtube",
    name: "YouTube",
    example: "https://www.youtube.com/@johnappleseed",
  },
  {
    id: "facebook",
    name: "Facebook",
    example: "https://www.facebook.com/johnappleseed",
  },
  {
    id: "twitch",
    name: "Twitch",
    example: "https://www.twitch.tv/johnappleseed",
  },
  { id: "devto", name: "Dev.to", example: "https://dev.to/johnappleseed" },
  {
    id: "codewars",
    name: "Codewars",
    example: "https://www.codewars.com/users/johnappleseed",
  },
  {
    id: "codepen",
    name: "Codepen",
    example: "https://codepen.io/johnappleseed",
  },
  {
    id: "freecodecamp",
    name: "freeCodeCamp",
    example: "https://www.freecodecamp.org/johnappleseed",
  },
  { id: "gitlab", name: "GitLab", example: "https://gitlab.com/johnappleseed" },
  {
    id: "hashnode",
    name: "Hashnode",
    example: "https://hashnode.com/@johnappleseed",
  },
  {
    id: "stack-overflow",
    name: "Stack Overflow",
    example: "https://stackoverflow.com/users/1234567/johnappleseed",
  },
] as const;

export type Platform = (typeof platforms)[number];
export type PlatformId = Platform["id"];

export const platformById = Object.fromEntries(
  platforms.map((platform) => [platform.id, platform]),
) as Record<PlatformId, Platform>;
