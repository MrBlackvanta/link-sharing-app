import { emptyPage } from "@/lib";
import { describe, expect, it } from "vite-plus/test";
import { acceptPage } from "./accept-page";

const photoOf = (length: number) =>
  "data:image/jpeg;base64,".padEnd(length, "A");
const withProfile = (changes: object) => ({
  profile: { firstName: "Ben", lastName: "Wright", ...changes },
});
const withLink = (changes: object) => ({
  links: [{ id: "a", platform: "x", url: "", ...changes }],
});
const github = { platform: "github", url: "https://github.com/ben" };

describe("acceptPage", () => {
  it("trims the profile and completes the links", () => {
    expect(
      acceptPage({
        ...withProfile({ email: " ben@example.com ", photo: photoOf(300_000) }),
        ...withLink({ platform: "twitter", url: " x.com/ben " }),
      }),
    ).toEqual({
      profile: {
        firstName: "Ben",
        lastName: "Wright",
        email: "ben@example.com",
        photo: photoOf(300_000),
      },
      links: [{ id: "a", platform: "twitter", url: "https://x.com/ben" }],
    });
  });

  it("takes links on their own, and an empty page", () => {
    expect(acceptPage(withLink(github))?.links).toHaveLength(1);
    expect(acceptPage(emptyPage)).toEqual(emptyPage);
  });

  it.each([
    ["a first name too long", withProfile({ firstName: "x".repeat(101) })],
    ["a last name too long", withProfile({ lastName: "x".repeat(101) })],
    ["a broken email", withProfile({ email: "ben@" })],
    ["an email too long", withProfile({ email: `${"x".repeat(250)}@a.io` })],
    ["a photo too large", withProfile({ photo: photoOf(300_001) })],
    [
      "a photo that can carry scripts",
      withProfile({ photo: "data:image/svg+xml;base64,AAAA" }),
    ],
    [
      "a photo that escapes its attribute",
      withProfile({ photo: 'data:image/jpeg;base64,AA" onload="x' }),
    ],
    [
      "a link to another site",
      withLink({ ...github, url: "https://evil.example" }),
    ],
    [
      "a link with a script",
      withLink({ ...github, url: "javascript:alert(1)//github.com/ben" }),
    ],
    ["an empty link", withLink({ ...github, url: "" })],
    ["an id too long", withLink({ ...github, id: "x".repeat(33) })],
  ])("refuses %s", (_, page) => {
    expect(acceptPage(page)).toBeNull();
  });
});
