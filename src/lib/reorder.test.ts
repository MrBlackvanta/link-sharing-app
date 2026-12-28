import { describe, expect, it } from "vite-plus/test";
import {
  clampOffset,
  dropIndex,
  edgeScrollSpeed,
  movedIndex,
  withItemMoved,
} from "./reorder";

const LETTERS = ["a", "b", "c", "d"];
const EVERY_MOVE = LETTERS.flatMap((_, from) =>
  LETTERS.map((__, to) => [from, to] as const),
);

describe("withItemMoved", () => {
  it.each([
    [0, 3, "bcda"],
    [3, 0, "dabc"],
    [1, 2, "acbd"],
    [2, 2, "abcd"],
  ])("moves item %i to place %i", (from, to, expected) => {
    expect(withItemMoved(LETTERS, from, to).join("")).toBe(expected);
    expect(LETTERS.join("")).toBe("abcd");
  });
});

describe("movedIndex", () => {
  it.each(EVERY_MOVE)(
    "predicts where every item lands when %i goes to %i",
    (from, to) => {
      const moved = withItemMoved(LETTERS, from, to);

      expect(LETTERS.map((_, index) => movedIndex(index, from, to))).toEqual(
        LETTERS.map((letter) => moved.indexOf(letter)),
      );
    },
  );
});

const CARDS = [
  { start: 0, end: 100 },
  { start: 120, end: 220 },
  { start: 240, end: 440 },
  { start: 460, end: 560 },
];

describe("clampOffset", () => {
  it.each([
    [0, -50, 0],
    [0, 300, 300],
    [0, 900, 460],
    [2, -900, -240],
    [2, 900, 120],
    [3, 10, 0],
  ])(
    "keeps card %i dragged by %i inside the list",
    (from, offset, expected) => {
      expect(clampOffset(CARDS, from, offset)).toBe(expected);
    },
  );
});

describe("dropIndex", () => {
  it.each([
    ["stays put when released in place", 1, 0, 1],
    ["waits for the lower edge to reach the next middle", 0, 70, 0],
    ["takes the next slot past that middle", 0, 71, 1],
    ["passes a taller card at its own middle", 0, 240, 1],
    ["goes under the taller card", 0, 241, 2],
    ["reaches the last slot", 0, 460, 3],
    ["waits for the upper edge to reach the previous middle", 1, -70, 1],
    ["takes the previous slot past that middle", 1, -71, 0],
    ["reaches the first slot", 3, -460, 0],
  ])("%s", (_, from, offset, expected) => {
    expect(dropIndex(CARDS, from, offset)).toBe(expected);
  });
});

describe("edgeScrollSpeed", () => {
  it.each([
    [400, 0],
    [64, 0],
    [48, -0.25],
    [32, -0.5],
    [0, -1],
    [-200, -1],
    [736, 0],
    [768, 0.5],
    [800, 1],
    [2000, 1],
  ])("a pointer at %i of 800 scrolls %f pixels a millisecond", (at, speed) => {
    expect(edgeScrollSpeed(at, 800)).toBe(speed);
  });
});
