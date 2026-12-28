import { PROBLEMS } from "./problems";
import type { Profile } from "./types";

export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254;

export type ProfileField = Exclude<keyof Profile, "photo">;
export type ProfileProblems = Partial<Record<ProfileField, string>>;

type Name = Pick<Profile, "firstName" | "lastName">;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (text: string) =>
  text.length <= MAX_EMAIL_LENGTH && EMAIL.test(text);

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

export function trimmedProfile(profile: Profile): Profile {
  return {
    ...profile,
    firstName: profile.firstName.trim(),
    lastName: profile.lastName.trim(),
    email: profile.email.trim(),
  };
}

export function profileProblems(profile: Profile): ProfileProblems {
  const { firstName, lastName, email } = trimmedProfile(profile);
  return {
    ...(!firstName && { firstName: PROBLEMS.empty }),
    ...(!lastName && { lastName: PROBLEMS.empty }),
    ...(email && !isEmail(email) && { email: PROBLEMS.email }),
  };
}
