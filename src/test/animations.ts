import { vi } from "vite-plus/test";

type Played = {
  element: Element;
  keyframes: PropertyIndexedKeyframes;
  options: KeyframeAnimationOptions;
};

export const played: Played[] = [];

const finished = new Set<() => void>();

export function installAnimations() {
  played.length = 0;
  finished.clear();
  Element.prototype.getAnimations = () => [];
  Element.prototype.animate = function (keyframes, options) {
    const animation = {
      onfinish: null as (() => void) | null,
      cancel: vi.fn(),
    };
    played.push({
      element: this,
      keyframes: keyframes as PropertyIndexedKeyframes,
      options: options as KeyframeAnimationOptions,
    });
    finished.add(() => animation.onfinish?.());
    return animation as unknown as Animation;
  };
}

export function finishAnimations() {
  for (const finish of finished) finish();
  finished.clear();
}

export function movesOf(element: Element) {
  return played
    .filter((animation) => animation.element === element)
    .map(({ keyframes }) => keyframes);
}

export function installLayout(gap = 100) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      const siblings = this.parentElement?.children ?? [];
      return new DOMRect(0, Array.from(siblings).indexOf(this) * gap, 300, 50);
    },
  );
}
