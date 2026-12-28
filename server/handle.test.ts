import { emptyProfile } from "@/lib";
import { describe, expect, it } from "vite-plus/test";
import { isHandle, newHandle } from "./handle";

const handleOf = (firstName: string, lastName = "") =>
  newHandle({ ...emptyProfile, firstName, lastName });

describe("newHandle", () => {
  it.each([
    ["Ben", "Wright", "ben-wright"],
    ["Zoë", "Núñez", "zoe-nunez"],
    ["  Mary Ann ", "O’Neil", "mary-ann-o-neil"],
    ["عبد الرحمن", "", "page"],
    ["", "", "page"],
    ["../..", "?#", "page"],
    ["a".repeat(39), "bcd", `${"a".repeat(39)}`],
  ])("%j %j becomes %s", (firstName, lastName, name) => {
    const handle = handleOf(firstName, lastName);

    expect(handle.slice(0, -5)).toBe(name);
    expect(handle.slice(-5)).toMatch(/^-[a-z0-9]{4}$/);
    expect(isHandle(handle)).toBe(true);
  });

  it("differs for two people with one name", () => {
    const handles = new Set(Array.from({ length: 50 }, () => handleOf("Ben")));

    expect(handles.size).toBeGreaterThan(45);
  });
});

describe("isHandle", () => {
  it.each([
    "ben",
    "Ben-4f2k",
    "ben_wright-4f2k",
    "-ben",
    "ben-",
    "__next._tree.txt",
    "",
  ])("turns %j away", (text) => {
    expect(isHandle(text)).toBe(false);
  });
});
