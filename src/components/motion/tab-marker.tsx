"use client";

import { move } from "@/lib";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { travelTo } from "./shown-path";

type TabMarkerProps = {
  lastBox: React.RefObject<DOMRect | null>;
  className: string;
};

export default function TabMarker({ lastBox, className }: TabMarkerProps) {
  const pathname = usePathname();
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const marker = ref.current!;
    const from = lastBox.current;
    if (from && travelTo(pathname)) {
      const { left, right } = marker.getBoundingClientRect();
      move(marker, {
        left: [`${from.left - left}px`, "0px"],
        right: [`${right - from.right}px`, "0px"],
      });
    }
    return () => {
      lastBox.current = marker.getBoundingClientRect();
    };
  }, [lastBox, pathname]);

  return <span ref={ref} className={className} />;
}
