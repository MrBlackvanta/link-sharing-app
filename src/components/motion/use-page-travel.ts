import { spotOf, type Spot, type Travel } from "@/lib";
import { usePathname } from "next/navigation";
import { useLayoutEffect, type RefObject } from "react";
import { getLastTravel, travelTo } from "./shown-path";

export function usePageTravel(
  ref: RefObject<HTMLElement | null>,
  arrive: (element: HTMLElement, travel: Travel) => void,
  depart: (element: HTMLElement, travel: Travel, spot: Spot) => void,
) {
  const pathname = usePathname();

  useLayoutEffect(() => {
    const element = ref.current!;
    const arrival = travelTo(pathname);
    if (arrival) arrive(element, arrival);

    return () => {
      const spot = spotOf(element);
      queueMicrotask(() => {
        const departure = getLastTravel();
        if (departure) depart(element, departure, spot);
      });
    };
  }, [ref, pathname, arrive, depart]);
}
