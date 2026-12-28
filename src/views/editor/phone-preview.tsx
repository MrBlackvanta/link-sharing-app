import { ArrowRightIcon, PhoneFrame } from "@/components/icons";
import { AnimateChanges } from "@/components/motion";
import { platformColors, PlatformIcon } from "@/components/platform";
import { platformById } from "@/data";
import {
  fadeIn,
  isBlankPage,
  move,
  type Profile,
  type ProfileLink,
} from "@/lib";
import { useRef } from "react";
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

  const emptySlots = showEmptySlots
    ? Math.max(0, VISIBLE_SLOTS - links.length)
    : 0;
  const arrangement = [...links.map(({ id }) => id), emptySlots].join();

  function showRow(row: HTMLElement) {
    if (row.ariaHidden) {
      fadeIn(row);
      return;
    }
    const list = listRef.current!;
    list.scrollTop = list.scrollHeight;
    move(row, {
      backgroundColor: "var(--color-skeleton)",
      color: "transparent",
      offset: 0,
    });
  }

  return (
    <div className="relative">
      <PhoneFrame className="text-grey" />
      <div className="absolute inset-x-0 top-16 bottom-4.75 mx-auto flex w-59.25 flex-col">
        {isBlankPage({ profile, links }) && (
          <p className="sr-only">
            Your page is empty. Add a link or your name to see it here.
          </p>
        )}
        <PhoneIdentity profile={profile} />
        <AnimateChanges
          container={listRef}
          watch={arrangement}
          onEnter={showRow}
        >
          <ul
            ref={listRef}
            data-scrolls
            aria-label="Links on your page"
            tabIndex={links.length > VISIBLE_SLOTS ? 0 : undefined}
            className="mt-14 grid min-h-0 scrollbar-none auto-rows-max gap-5 overflow-y-auto rounded-control"
          >
            {links.map(({ id, platform }) => (
              <li
                key={id}
                className={`flex items-center gap-2 rounded-control px-4 py-3.25 text-caption v-fades ${platformColors[platform]}`}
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
        </AnimateChanges>
      </div>
    </div>
  );
}
