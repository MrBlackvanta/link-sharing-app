import {
  isEmail,
  linkProblem,
  MAX_EMAIL_LENGTH,
  MAX_NAME_LENGTH,
  toPage,
  trimmedProfile,
  withFullUrl,
  type Page,
  type Profile,
  type ProfileLink,
} from "@/lib";

const MAX_PHOTO_LENGTH = 300_000;
const MAX_ID_LENGTH = 32;
const JPEG = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;

export function acceptPage(value: unknown): Page | null {
  const { profile: typed, links } = toPage(value);
  const profile = trimmedProfile(typed);
  if (!isAcceptable(profile) || !links.every(isAcceptableLink)) return null;
  return { profile, links: links.map(withFullUrl) };
}

function isAcceptable({ firstName, lastName, email, photo }: Profile) {
  return (
    firstName.length <= MAX_NAME_LENGTH &&
    lastName.length <= MAX_NAME_LENGTH &&
    email.length <= MAX_EMAIL_LENGTH &&
    (!email || isEmail(email)) &&
    (!photo || (photo.length <= MAX_PHOTO_LENGTH && JPEG.test(photo)))
  );
}

function isAcceptableLink(link: ProfileLink) {
  return link.id.length <= MAX_ID_LENGTH && !linkProblem(link);
}
