"use client";

import { leaveFrom, move } from "@/lib";
import { useRef } from "react";
import { usePageTravel } from "./use-page-travel";

const ABOVE = "0 -100%";

export default function FallingBand({ className }: { className: string }) {
  const ref = useRef<HTMLDivElement>(null);

  usePageTravel(
    ref,
    (band) => move(band, { translate: [ABOVE, "0 0"] }),
    (band, _travel, spot) =>
      leaveFrom(band, spot, { translate: ABOVE }, { layer: "-z-10" }),
  );

  return <div ref={ref} className={className} />;
}
