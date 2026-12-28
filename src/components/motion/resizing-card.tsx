"use client";

import { resizeFrom } from "@/lib";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { travelTo } from "./shown-path";

const HAS_CARD = "(min-width: 40rem)";

type ResizingCardProps = React.PropsWithChildren<{ className: string }>;

export default function ResizingCard({
  className,
  children,
}: ResizingCardProps) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const paintedHeight = useRef(0);

  useLayoutEffect(() => {
    const isSwap = travelTo(pathname)?.axis === "x";
    if (isSwap && window.matchMedia(HAS_CARD).matches) {
      resizeFrom(ref.current!, paintedHeight.current);
    }
  }, [pathname]);

  useLayoutEffect(() => {
    const card = ref.current!;
    const observer = new ResizeObserver(() => {
      paintedHeight.current = card.offsetHeight;
    });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={ref} className={className}>
      {children}
    </main>
  );
}
