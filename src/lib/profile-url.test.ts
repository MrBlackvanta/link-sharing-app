import { platforms, type PlatformId } from "@/data";
import { describe, expect, it } from "vite-plus/test";
import { PROBLEMS } from "./problems";
import {
  linkProblem,
  MAX_URL_LENGTH,
  profileUrl,
  withFullUrl,
} from "./profile-url";

describe("profileUrl", () => {
  it.each(platforms.map(({ id, example }) => [id, example] as const))(
    "accepts the example shown for %s",
    (platform, example) => {
      expect(profileUrl(platform, example)).toBe(example);
    },
  );

  it.each<[PlatformId, string, string]>([
    ["github", "github.com/ben", "https://github.com/ben"],
    ["github", "  www.github.com/ben  ", "https://www.github.com/ben"],
    ["github", "http://github.com/ben", "https://github.com/ben"],
    ["github", "http://github.com:80/ben", "https://github.com/ben"],
    ["github", "HTTPS://GitHub.com/Ben", "https://github.com/Ben"],
    ["twitter", "x.com/ben", "https://x.com/ben"],
    ["twitter", "mobile.twitter.com/ben", "https://mobile.twitter.com/ben"],
    ["linkedin", "eg.linkedin.com/in/ben", "https://eg.linkedin.com/in/ben"],
    [
      "linkedin",
      "linkedin.com/company/dev",
      "https://linkedin.com/company/dev",
    ],
    ["hashnode", "ben.hashnode.dev", "https://ben.hashnode.dev/"],
    [
      "facebook",
      "facebook.com/profile.php?id=42",
      "https://facebook.com/profile.php?id=42",
    ],
    [
      "stack-overflow",
      "pt.stackoverflow.com/users/42",
      "https://pt.stackoverflow.com/users/42",
    ],
  ])("reads %s %j as %s", (platform, typed, expected) => {
    expect(profileUrl(platform, typed)).toBe(expected);
  });

  it.each<[string, PlatformId, string]>([
    ["another platform", "github", "https://gitlab.com/ben"],
    ["a lookalike domain", "github", "https://evilgithub.com/ben"],
    ["the domain as a subdomain", "github", "https://github.com.evil.com/ben"],
    ["the domain as a user name", "github", "https://github.com@evil.com/ben"],
    ["a user name before the domain", "github", "https://evil@github.com/ben"],
    ["a password before the domain", "github", "mailto:me@github.com/ben"],
    ["a port", "github", "https://github.com:8443/ben"],
    ["the home page", "github", "https://github.com/"],
    ["an empty first folder", "github", "https://github.com//ben"],
    ["a script", "github", "javascript:alert(1)//github.com/ben"],
    ["a script with a host", "github", "javascript://github.com/ben"],
    ["another protocol", "github", "ftp://github.com/ben"],
    ["a bare name", "github", "ben"],
    ["a space inside", "github", "github.com/ben wright"],
    ["nothing after the protocol", "github", "https://"],
    ["LinkedIn without a section", "linkedin", "linkedin.com/ben"],
    ["LinkedIn with no name", "linkedin", "linkedin.com/in/"],
    ["Frontend Mentor", "frontend-mentor", "frontendmentor.io/challenges/x"],
    ["Codewars", "codewars", "codewars.com/ben"],
    ["Hashnode without the @", "hashnode", "hashnode.com/ben"],
    ["a question", "stack-overflow", "stackoverflow.com/questions/42/why"],
    ["a user name for an id", "stack-overflow", "stackoverflow.com/users/ben"],
  ])("turns down %s", (_, platform, typed) => {
    expect(profileUrl(platform, typed)).toBeNull();
  });

  it("allows a long address up to the limit", () => {
    const start = "https://github.com/";
    const longest = start + "a".repeat(MAX_URL_LENGTH - start.length);

    expect(profileUrl("github", longest)).toBe(longest);
    expect(profileUrl("github", `${longest}a`)).toBeNull();
  });
});

describe("linkProblem", () => {
  it.each([
    ["", PROBLEMS.empty],
    ["   ", PROBLEMS.empty],
    ["gitlab.com/ben", PROBLEMS.url],
    ["github.com/ben", undefined],
  ])("answers %j with %s", (url, expected) => {
    expect(linkProblem({ id: "a", platform: "github", url })).toBe(expected);
  });
});

describe("withFullUrl", () => {
  it("completes a good address and leaves a bad one as typed", () => {
    const link = {
      id: "a",
      platform: "github",
      url: "github.com/ben",
    } as const;

    expect(withFullUrl(link)).toEqual({
      ...link,
      url: "https://github.com/ben",
    });
    expect(withFullUrl({ ...link, url: "ben" })).toEqual({
      ...link,
      url: "ben",
    });
  });
});
