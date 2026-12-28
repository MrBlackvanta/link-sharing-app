import {
  clampOffset,
  dropIndex,
  edgeScrollSpeed,
  settle,
  visibleBottom,
} from "@/lib";

export const DRAG_DISTANCE = 5;
export const LONGEST_FRAME_MS = 32;

type PointerDrag = {
  down: PointerEvent;
  handle: HTMLElement;
  cards: HTMLElement[];
  from: number;
  onStart: (slotHeight: number) => void;
  onMove: (to: number) => void;
  onDrop: (to: number) => void;
  onCancel: () => void;
};

export function followPointer({
  down,
  handle,
  cards,
  from,
  onStart,
  onMove,
  onDrop,
  onCancel,
}: PointerDrag) {
  const card = cards[from];
  const scrollAtDown = window.scrollY;
  const listening = new AbortController();
  const options = { signal: listening.signal };
  let spans: { start: number; end: number }[] = [];
  let pointerY = down.clientY;
  let to = from;
  let isDragging = false;
  let frame = 0;
  let previousFrame = 0;

  handle.setPointerCapture(down.pointerId);
  handle.addEventListener("pointermove", move, options);
  handle.addEventListener("pointerup", release, options);
  handle.addEventListener("pointercancel", cancel, options);
  handle.addEventListener("contextmenu", preventDefault, options);
  window.addEventListener("keydown", cancelOnEscape, options);

  function move(event: PointerEvent) {
    pointerY = event.clientY;
    const travel = Math.hypot(
      event.clientX - down.clientX,
      event.clientY - down.clientY,
    );
    if (isDragging) follow();
    else if (travel > DRAG_DISTANCE) begin();
  }

  function begin() {
    isDragging = true;
    cards.forEach(settle);
    spans = cards.map((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return { start: top, end: bottom };
    });
    onStart(slotHeight());
    follow();
    frame = requestAnimationFrame(scrollNearEdges);
  }

  function slotHeight() {
    const gap = spans[1].start - spans[0].end;
    return spans[from].end - spans[from].start + gap;
  }

  function follow() {
    const travel = pointerY - down.clientY + window.scrollY - scrollAtDown;
    const offset = clampOffset(spans, from, travel);
    card.style.setProperty("--drag-y", `${offset}px`);
    const next = dropIndex(spans, from, offset);
    if (next === to) return;
    to = next;
    onMove(to);
  }

  function scrollNearEdges(now: number) {
    if (!card.isConnected) {
      stop();
      return;
    }
    const elapsed = Math.min(now - previousFrame, LONGEST_FRAME_MS);
    previousFrame = now;
    const speed = edgeScrollSpeed(pointerY, visibleBottom());
    if (speed !== 0) {
      window.scrollBy(0, speed * elapsed);
      follow();
    }
    frame = requestAnimationFrame(scrollNearEdges);
  }

  function release() {
    if (isDragging) onDrop(to);
    stop();
  }

  function cancel() {
    if (isDragging) onCancel();
    stop();
  }

  function cancelOnEscape({ key }: KeyboardEvent) {
    if (key === "Escape") cancel();
  }

  function stop() {
    cancelAnimationFrame(frame);
    listening.abort();
    card.style.removeProperty("--drag-y");
  }
}

function preventDefault(event: Event) {
  event.preventDefault();
}
