import { travelBetween, type Travel } from "@/lib";

let shownPath: string | null = null;
let lastTravel: Travel | null = null;
let isAnimatedByBrowser = false;

export function travelTo(path: string) {
  if (shownPath === null || isAnimatedByBrowser) return null;
  return travelBetween(shownPath, path);
}

export function arriveAt(path: string) {
  lastTravel = travelTo(path);
  shownPath = path;
  isAnimatedByBrowser = false;
  queueMicrotask(() => {
    lastTravel = null;
  });
}

export const getLastTravel = () => lastTravel;

export function noteHistoryStep({ hasUAVisualTransition }: PopStateEvent) {
  isAnimatedByBrowser = hasUAVisualTransition;
}
