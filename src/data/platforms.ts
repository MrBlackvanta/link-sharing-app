export const platforms = [
  { id: "github", name: "GitHub" },
  { id: "frontend-mentor", name: "Frontend Mentor" },
  { id: "twitter", name: "Twitter" },
  { id: "linkedin", name: "LinkedIn" },
  { id: "youtube", name: "YouTube" },
  { id: "facebook", name: "Facebook" },
  { id: "twitch", name: "Twitch" },
  { id: "devto", name: "Dev.to" },
  { id: "codewars", name: "Codewars" },
  { id: "codepen", name: "Codepen" },
  { id: "freecodecamp", name: "freeCodeCamp" },
  { id: "gitlab", name: "GitLab" },
  { id: "hashnode", name: "Hashnode" },
  { id: "stack-overflow", name: "Stack Overflow" },
] as const;

export type PlatformId = (typeof platforms)[number]["id"];

export const platformNames = Object.fromEntries(
  platforms.map(({ id, name }) => [id, name]),
) as Record<PlatformId, string>;
