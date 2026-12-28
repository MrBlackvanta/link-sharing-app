export type Span = { start: number; end: number };

const SCROLL_EDGE = 64;
const MAX_PIXELS_PER_MS = 1;

export function movedIndex(index: number, from: number, to: number) {
  if (index === from) return to;
  if (from < index && index <= to) return index - 1;
  if (to <= index && index < from) return index + 1;
  return index;
}

export function withItemMoved<Item>(items: Item[], from: number, to: number) {
  const moved = [...items];
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}

export function clampOffset(spans: Span[], from: number, offset: number) {
  const highest = spans[0].start - spans[from].start;
  const lowest = spans[spans.length - 1].end - spans[from].end;
  return Math.min(Math.max(offset, highest), lowest);
}

export function dropIndex(spans: Span[], from: number, offset: number) {
  const top = spans[from].start + offset;
  const bottom = spans[from].end + offset;
  return spans.filter(({ start, end }, index) => {
    if (index === from) return false;
    const middle = (start + end) / 2;
    return index < from ? middle <= top : middle < bottom;
  }).length;
}

export function edgeScrollSpeed(position: number, viewportHeight: number) {
  const fromBottom = viewportHeight - position;
  return speedAt(fromBottom) - speedAt(position);
}

function speedAt(distance: number) {
  const depth = 1 - Math.max(distance, 0) / SCROLL_EDGE;
  return MAX_PIXELS_PER_MS * Math.max(depth, 0);
}
