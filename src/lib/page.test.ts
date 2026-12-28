import { describe, expect, it } from "vite-plus/test";
import { MAX_LINKS } from "./links";
import { emptyPage, isBlankPage, isSamePage, parsePage } from "./page";
import type { Page } from "./types";

const page: Page = {
  profile: {
    firstName: "Ben",
    lastName: "Wright",
    email: "ben@example.com",
    photo: "data:image/jpeg;base64,AAAA",
  },
  links: [
    { id: "a", platform: "github", url: "https://github.com/ben" },
    { id: "b", platform: "youtube", url: "https://youtube.com/@ben" },
  ],
};

describe("parsePage", () => {
  it("reads back what was saved", () => {
    expect(parsePage(JSON.stringify(page))).toEqual(page);
  });

  it.each([
    ["nothing", null],
    ["broken JSON", "{"],
    ["null", "null"],
    ["a string", '"hello"'],
    ["a list", "[1, 2]"],
    ["the wrong kinds", '{"profile": 4, "links": {"length": 3}}'],
    ["empty links", '{"links": [null, 3, "x", {}]}'],
  ])("starts empty from %s", (_, text) => {
    expect(parsePage(text)).toEqual(emptyPage);
  });

  it("keeps the good parts of a damaged page", () => {
    const damaged = {
      profile: { firstName: "Ben", lastName: 7, photo: "https://evil.com/x" },
      links: [
        page.links[0],
        { id: "c", platform: "myspace", url: "https://myspace.com/ben" },
        { id: "d", platform: "toString", url: "x" },
        { platform: "github", url: "no id" },
        { id: "e", platform: "gitlab", url: 9, extra: true },
      ],
    };

    expect(parsePage(JSON.stringify(damaged))).toEqual({
      profile: { firstName: "Ben", lastName: "", email: "", photo: null },
      links: [page.links[0], { id: "e", platform: "gitlab", url: "" }],
    });
  });

  it("takes no more links than the editor allows", () => {
    const links = Array.from({ length: MAX_LINKS + 5 }, (_, index) => ({
      ...page.links[0],
      id: `${index}`,
    }));

    expect(parsePage(JSON.stringify({ links })).links).toHaveLength(MAX_LINKS);
  });
});

describe("isSamePage", () => {
  const [first, second] = page.links;

  it("compares what the visitor sees, not the ids", () => {
    const copy = {
      ...page,
      links: page.links.map((link) => ({ ...link, id: `${link.id}2` })),
    };

    expect(isSamePage(page, copy)).toBe(true);
  });

  it.each<[string, Partial<Page>]>([
    ["first name", { profile: { ...page.profile, firstName: "B" } }],
    ["last name", { profile: { ...page.profile, lastName: "W" } }],
    ["email", { profile: { ...page.profile, email: "" } }],
    ["photo", { profile: { ...page.profile, photo: null } }],
    ["order", { links: [second, first] }],
    ["platform", { links: [{ ...first, platform: "gitlab" }, second] }],
    ["address", { links: [first, { ...second, url: "" }] }],
    ["missing link", { links: [first] }],
    ["added link", { links: [first, second, first] }],
  ])("notices a different %s", (_, change) => {
    expect(isSamePage(page, { ...page, ...change })).toBe(false);
  });
});

describe("isBlankPage", () => {
  const { profile, links } = page;

  it.each([
    ["nothing", {}, [], true],
    ["only spaces", { firstName: " ", email: " " }, [], true],
    ["a link", {}, links, false],
    ["a last name", { lastName: profile.lastName }, [], false],
    ["an email", { email: profile.email }, [], false],
    ["a photo", { photo: profile.photo }, [], false],
  ])("with %s", (_, changes, pageLinks, isBlank) => {
    expect(
      isBlankPage({
        profile: { ...emptyPage.profile, ...changes },
        links: pageLinks,
      }),
    ).toBe(isBlank);
  });
});
