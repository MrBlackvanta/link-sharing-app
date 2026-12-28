import { describe, expect, it } from "vite-plus/test";
import { loginProblems, newAccountProblems } from "./account";

const EMPTY = "Can’t be empty";
const AGAIN = "Please check again";
const valid = {
  email: "ben@example.com",
  password: "12345678",
  confirmation: "12345678",
};

describe("email address", () => {
  it.each([
    ["", EMPTY],
    ["   ", EMPTY],
    ["ben", "Please check the email"],
    ["ben@example", "Please check the email"],
    ["ben wright@example.com", "Please check the email"],
    ["ben@example.com", undefined],
    ["  ben@example.com ", undefined],
  ])("%j is judged the same on both pages", (email, problem) => {
    const expected = problem ? { email: problem } : {};

    expect(loginProblems({ ...valid, email })).toEqual(expected);
    expect(newAccountProblems({ ...valid, email })).toEqual(expected);
  });
});

describe("password to log in with", () => {
  it("only has to be there, whatever its length", () => {
    expect(loginProblems({ ...valid, password: "" })).toEqual({
      password: EMPTY,
    });
    expect(loginProblems({ ...valid, password: "1" })).toEqual({});
  });
});

describe("password for a new account", () => {
  const problemsWith = (password: string, confirmation: string) =>
    newAccountProblems({ ...valid, password, confirmation });

  it.each([
    ["both empty", "", "", { password: EMPTY, confirmation: EMPTY }],
    ["one character short", "1234567", "1234567", { password: AGAIN }],
    ["exactly long enough", "12345678", "12345678", {}],
    ["spaces count", "        ", "        ", {}],
    ["never repeated", "12345678", "", { confirmation: EMPTY }],
    [
      "repeated wrong",
      "12345678",
      "12345679",
      { confirmation: "Passwords don’t match" },
    ],
    [
      "repeated with a space",
      "12345678",
      "12345678 ",
      { confirmation: "Passwords don’t match" },
    ],
    ["short and repeated wrong", "123", "456", { password: AGAIN }],
    ["missing but repeated", "", "12345678", { password: EMPTY }],
  ])("%s", (_, password, confirmation, problems) => {
    expect(problemsWith(password, confirmation)).toEqual(problems);
  });
});
