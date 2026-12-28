const EASING = "cubic-bezier(0.2, 0, 0, 1)";
const GLIDE = "glide";

const LONG_MS = 250;
export const SHORT_MS = 150;
export const QUICK_MS = 100;

export type Spot = {
  box: DOMRect;
  opacity: string;
  zIndex: string;
  scrollY: number;
  scrollTops: number[];
  clip: { top: number; bottom: number };
};

export type Exit = { translate?: string; duration?: number };

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function move(
  element: Element,
  keyframes: PropertyIndexedKeyframes,
  options: KeyframeAnimationOptions = {},
) {
  if (prefersReducedMotion()) return null;
  return element.animate(keyframes, {
    duration: LONG_MS,
    easing: EASING,
    fill: "backwards",
    ...options,
  });
}

export function fadeIn(element: Element) {
  move(element, { opacity: [0, 1] });
}

export function crossFadeIn(element: Element) {
  move(element, { opacity: [0, 1] }, { duration: SHORT_MS });
}

const scrollersIn = (element: HTMLElement) => [
  element,
  ...element.querySelectorAll<HTMLElement>("[data-scrolls]"),
];

function clipAround(element: HTMLElement) {
  const list = element.parentElement?.closest("[data-scrolls]");
  if (list) return list.getBoundingClientRect();
  const saveBar = element.closest("form")?.querySelector("[data-save-bar]");
  const bottom = saveBar?.getBoundingClientRect().top ?? window.innerHeight;
  return { top: 0, bottom };
}

export function spotOf(element: HTMLElement): Spot {
  const { opacity, zIndex } = getComputedStyle(element);
  return {
    box: element.getBoundingClientRect(),
    opacity,
    zIndex,
    scrollY: window.scrollY,
    scrollTops: scrollersIn(element).map(({ scrollTop }) => scrollTop),
    clip: clipAround(element),
  };
}

export function leaveFrom(
  element: HTMLElement,
  { box, opacity, scrollY, scrollTops, clip }: Spot,
  { translate = "0 0", duration = SHORT_MS }: Exit = {},
  { layer = "z-20", scrolledTo = scrollY } = {},
) {
  if (element.isConnected || box.width === 0 || prefersReducedMotion()) return;

  const stage = document.createElement("div");
  stage.className = `pointer-events-none fixed inset-0 list-none overflow-hidden ${layer}`;
  stage.style.clipPath = `inset(${clip.top}px 0 ${window.innerHeight - clip.bottom}px)`;
  stage.inert = true;

  const page = document.createElement("div");
  page.style.height = `${window.innerHeight + scrollY}px`;

  Object.assign(element.style, {
    position: "absolute",
    margin: "0",
    top: `${box.top + scrollY}px`,
    left: `${box.left}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
  });

  stage.append(page, element);
  document.body.append(stage);
  stage.scrollTop = scrolledTo;
  for (const [index, scroller] of scrollersIn(element).entries()) {
    scroller.scrollTop = scrollTops[index];
  }

  const exit = move(
    element,
    { opacity: [Number(opacity), 0], translate: ["0 0", translate] },
    { duration, fill: "forwards" },
  );
  if (exit) exit.onfinish = () => stage.remove();
}

export function settle(element: Element) {
  for (const animation of element.getAnimations()) {
    if (animation.id === GLIDE) animation.cancel();
  }
}

export function glideFrom(spots: Iterable<readonly [Element, Spot]>) {
  const gliding = Array.from(spots);
  for (const [element] of gliding) settle(element);
  const shifts = gliding.map(([element, { box }]) => {
    const { left, top } = element.getBoundingClientRect();
    return { x: box.left - left, y: box.top - top };
  });
  for (const [index, [element, { zIndex }]] of gliding.entries()) {
    const { x, y } = shifts[index];
    if (Math.hypot(x, y) < 1) continue;
    move(
      element,
      { translate: [`${x}px ${y}px`, "0 0"], zIndex: [zIndex, zIndex] },
      { id: GLIDE, composite: "add" },
    );
  }
}

export function revealGliding(element: HTMLElement) {
  const spot = spotOf(element);
  settle(element);
  element.scrollIntoView({ block: "nearest" });
  glideFrom([[element, spot]]);
}

export function scrollGliding(content: Element, distance: number) {
  const start = window.scrollY;
  window.scrollBy(0, distance);
  move(
    content,
    { translate: [`0 ${window.scrollY - start}px`, "0 0"] },
    { composite: "add" },
  );
}

export function resizeFrom(element: HTMLElement, height: number) {
  settle(element);
  move(
    element,
    { height: [`${height}px`, `${element.offsetHeight}px`] },
    { id: GLIDE },
  );
}
