import type { Profile } from "./types";

type Name = Pick<Profile, "firstName" | "lastName">;

export const emptyProfile: Profile = {
  firstName: "",
  lastName: "",
  email: "",
  photo: null,
};

function nameParts({ firstName, lastName }: Name) {
  return [firstName.trim(), lastName.trim()].filter(Boolean);
}

export function fullName(name: Name) {
  return nameParts(name).join(" ");
}

export function initials(name: Name) {
  return nameParts(name)
    .map((part) => Array.from(part)[0].toLocaleUpperCase())
    .join("");
}
