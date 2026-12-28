import { platforms } from "@/data";
import { describe, expect, it } from "vite-plus/test";
import { findByPrefix, moveActive, opensUpward } from "./listbox";

const names = platforms.map(({ name }) => name);

describe("moveActive", () => {
  it.each([
    ["ArrowDown", 0, 1],
    ["ArrowDown", 13, 13],
    ["ArrowUp", 1, 0],
    ["ArrowUp", 0, 0],
    ["PageDown", 2, 7],
    ["PageDown", 11, 13],
    ["PageUp", 7, 2],
    ["PageUp", 3, 0],
    ["Home", 9, 0],
    ["End", 4, 13],
    ["ArrowLeft", 4, null],
    ["F5", 4, null],
  ])("%s from %i lands on %s", (pressed, index, expected) => {
    expect(moveActive(pressed, index, 14)).toBe(expected);
  });
});

describe("findByPrefix", () => {
  it.each([
    ["y", 0, "YouTube"],
    ["Y", 0, "YouTube"],
    ["git", 0, "GitHub"],
    ["gitl", 0, "GitLab"],
    ["g", 0, "GitLab"],
    ["g", 11, "GitHub"],
    ["gg", 0, "GitLab"],
    ["f", 0, "Frontend Mentor"],
    ["f", 1, "Facebook"],
    ["fr", 5, "freeCodeCamp"],
    ["stack o", 0, "Stack Overflow"],
    ["tw", 6, "Twitch"],
  ])("%j typed on item %i finds %s", (typed, from, expected) => {
    expect(names[findByPrefix(names, typed, from) ?? -1]).toBe(expected);
  });

  it("finds nothing for a prefix no platform has", () => {
    expect(findByPrefix(names, "zz", 0)).toBeNull();
    expect(findByPrefix(names, "gitx", 0)).toBeNull();
  });
});

describe("opensUpward", () => {
  it.each([
    ["there is room below", 434, 900, false],
    ["the room below fits exactly", 493, 900, false],
    ["the room below is one pixel short", 494, 900, true],
    ["neither side fits and below is larger", 200, 500, false],
    ["neither side fits and above is larger", 300, 500, true],
  ])("when %s", (_, top, viewportHeight, expected) => {
    expect(opensUpward({ top, bottom: top + 48 }, viewportHeight, 359)).toBe(
      expected,
    );
  });
});
