const PAGE_SIZE = 5;

export function moveActive(pressed: string, index: number, count: number) {
  const last = count - 1;
  const targets = new Map([
    ["ArrowDown", index + 1],
    ["ArrowUp", index - 1],
    ["PageDown", index + PAGE_SIZE],
    ["PageUp", index - PAGE_SIZE],
    ["Home", 0],
    ["End", last],
  ]);
  const target = targets.get(pressed);
  if (target === undefined) return null;
  return Math.min(Math.max(target, 0), last);
}

export function findByPrefix(names: string[], typed: string, from: number) {
  const query = typed.toLowerCase();
  const isOneLetter = new Set(query).size === 1;
  const prefix = isOneLetter ? query[0] : query;
  const start = isOneLetter ? from + 1 : from;

  for (let step = 0; step < names.length; step += 1) {
    const index = (start + step) % names.length;
    if (names[index].toLowerCase().startsWith(prefix)) return index;
  }
  return null;
}

export function opensUpward(
  trigger: { top: number; bottom: number },
  viewportHeight: number,
  needed: number,
) {
  const roomBelow = viewportHeight - trigger.bottom;
  return roomBelow < needed && trigger.top > roomBelow;
}
