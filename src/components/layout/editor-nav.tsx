"use client";

import { LinkIcon, ProfileIcon } from "@/components/icons";
import { TabMarker } from "@/components/motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

const tabs = [
  { label: "Links", href: "/", Icon: LinkIcon },
  { label: "Profile Details", href: "/profile", Icon: ProfileIcon },
];

export default function EditorNav() {
  const pathname = usePathname().replace(/(?<=.)\/$/, "");
  const lastMarkerBox = useRef<DOMRect>(null);

  return (
    <nav aria-label="Editor">
      <ul className="isolate flex lg:gap-4">
        {tabs.map(({ label, href, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="relative flex items-center gap-2 rounded-control px-6.75 py-2.75 font-semibold text-grey hover:text-purple aria-[current=page]:text-purple"
            >
              {pathname === href && (
                <TabMarker
                  lastBox={lastMarkerBox}
                  className="absolute inset-0 -z-10 rounded-control bg-light-purple forced-colors:border"
                />
              )}
              <Icon className="size-5" />
              <span className="sr-only md:not-sr-only">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
