import type { PlatformId } from "@/data";

export const platformColors: Record<PlatformId, string> = {
  codepen: "bg-codepen text-white",
  codewars: "bg-codewars text-white",
  devto: "bg-devto text-white",
  facebook: "bg-facebook text-white",
  freecodecamp: "bg-freecodecamp text-white",
  "frontend-mentor":
    "bg-white text-dark-grey inset-ring inset-ring-line [--arrow:var(--color-grey)] [--mark-arrow:var(--color-frontend-mentor-teal)] [--mark-curve:var(--color-frontend-mentor-blue)]",
  github: "bg-github text-white",
  gitlab: "bg-gitlab text-white",
  hashnode: "bg-hashnode text-white",
  linkedin: "bg-linkedin text-white",
  "stack-overflow": "bg-stack-overflow text-ink",
  twitch: "bg-twitch text-white",
  twitter: "bg-twitter text-ink",
  youtube: "bg-youtube text-white",
};
