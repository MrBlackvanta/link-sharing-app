import { describe, expect, it } from "vite-plus/test";
import { PROBLEMS } from "./problems";
import { emptyProfile, fullName, initials, profileProblems } from "./profile";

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

describe("profileProblems", () => {
  const ben = {
    firstName: "Ben",
    lastName: "Wright",
    email: "ben@example.com",
    photo: null,
  };

  it.each([
    ["a full profile", {}, {}],
    ["no email", { email: "  " }, {}],
    ["spaces around the email", { email: " ben@example.com " }, {}],
    ["no first name", { firstName: "" }, { firstName: PROBLEMS.empty }],
    ["a blank last name", { lastName: " " }, { lastName: PROBLEMS.empty }],
    ["an email with no @", { email: "ben" }, { email: PROBLEMS.email }],
    ["no domain", { email: "ben@" }, { email: PROBLEMS.email }],
    ["no ending", { email: "ben@example" }, { email: PROBLEMS.email }],
    ["two @", { email: "b@n@example.com" }, { email: PROBLEMS.email }],
    ["a space inside", { email: "b n@example.com" }, { email: PROBLEMS.email }],
  ])("finds what is wrong with %s", (_, changes, problems) => {
    expect(profileProblems({ ...ben, ...changes })).toEqual(problems);
  });
});
