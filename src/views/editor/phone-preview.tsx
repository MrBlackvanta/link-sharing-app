import { ArrowRightIcon, PhoneFrame } from "@/components/icons";
import { platformColors, PlatformIcon } from "@/components/platform";
import { platformById } from "@/data";
import { fullName, type Profile, type ProfileLink } from "@/lib";
import { useEffect, useRef } from "react";
import PhoneIdentity from "./phone-identity";

const VISIBLE_SLOTS = 5;

type PhonePreviewProps = {
  profile: Profile;
  links: ProfileLink[];
  showEmptySlots: boolean;
};

export default function PhonePreview({
  profile,
  links,
  showEmptySlots,
}: PhonePreviewProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const previousCount = useRef(links.length);

  useEffect(() => {
    const list = listRef.current;
    const hasOneMore = links.length === previousCount.current + 1;
    if (list && hasOneMore) list.scrollTop = list.scrollHeight;
    previousCount.current = links.length;
  }, [links.length]);

  const emptySlots = showEmptySlots
    ? Math.max(0, VISIBLE_SLOTS - links.length)
    : 0;
  const isBlank =
    links.length === 0 &&
    !fullName(profile) &&
    !profile.email.trim() &&
    !profile.photo;

  return (
    <div className="relative">
      <PhoneFrame className="text-grey" />
      <div className="absolute inset-x-0 top-16 bottom-4.75 mx-auto flex w-59.25 flex-col">
        {isBlank && (
          <p className="sr-only">
            Your page is empty. Add a link or your name to see it here.
          </p>
        )}
        <PhoneIdentity profile={profile} />
        <ul
          ref={listRef}
          aria-label="Links on your page"
          tabIndex={links.length > VISIBLE_SLOTS ? 0 : undefined}
          className="mt-14 grid min-h-0 scrollbar-none auto-rows-max gap-5 overflow-y-auto rounded-control"
        >
          {links.map(({ id, platform }) => (
            <li
              key={id}
              className={`flex items-center gap-2 rounded-control px-4 py-3.25 text-caption ${platformColors[platform]}`}
            >
              <PlatformIcon platform={platform} />
              <span className="grow">{platformById[platform].name}</span>
              <ArrowRightIcon className="fill-(--arrow,currentColor)" />
            </li>
          ))}
          {Array.from({ length: emptySlots }, (_, slot) => (
            <li
              key={links.length + slot}
              aria-hidden="true"
              className="h-11 rounded-control bg-skeleton"
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
