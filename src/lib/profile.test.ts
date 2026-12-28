import { describe, expect, it } from "vite-plus/test";
import { emptyProfile, fullName, initials } from "./profile";

describe("fullName and initials", () => {
  it.each([
    ["", "", "", ""],
    ["Ben", "Wright", "Ben Wright", "BW"],
    ["  Ben ", " Wright  ", "Ben Wright", "BW"],
    ["Ben", "", "Ben", "B"],
    ["", "Wright", "Wright", "W"],
    ["   ", "Wright", "Wright", "W"],
    ["ben", "wright", "ben wright", "BW"],
    ["Ana María", "López", "Ana María López", "AL"],
    ["🦊", "Fox", "🦊 Fox", "🦊F"],
  ])("reads %j and %j as %j, %j", (firstName, lastName, name, letters) => {
    expect(fullName({ firstName, lastName })).toBe(name);
    expect(initials({ firstName, lastName })).toBe(letters);
  });

  it("starts from a profile with nothing to show", () => {
    expect(fullName(emptyProfile)).toBe("");
    expect(initials(emptyProfile)).toBe("");
  });
});
