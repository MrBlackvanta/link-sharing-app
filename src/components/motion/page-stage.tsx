"use client";

import { leaveFrom, move, QUICK_MS, SHORT_MS, type Travel } from "@/lib";
import { useRef } from "react";
import { usePageTravel } from "./use-page-travel";

const STEP = 24;

type PageStageProps = React.PropsWithChildren<{
  axis: Travel["axis"];
  className: string;
}>;

export default function PageStage({
  axis,
  className,
  children,
}: PageStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const along = (distance: number) =>
    axis === "x" ? `${distance}px 0` : `0 ${distance}px`;

  usePageTravel(
    ref,
    (stage, travel) => {
      if (travel.axis !== axis) return;
      move(
        stage,
        { opacity: [0, 1], translate: [along(STEP * travel.sign), "0 0"] },
        { delay: QUICK_MS, duration: SHORT_MS },
      );
    },
    (stage, travel, spot) => {
      if (travel.axis !== axis) return;
      leaveFrom(
        stage,
        spot,
        { translate: along(-STEP * travel.sign) },
        { scrolledTo: axis === "x" ? window.scrollY : spot.scrollY },
      );
    },
  );

  return (
    <div ref={ref} data-stage={axis} className={className}>
      {children}
    </div>
  );
}
