import { SITE_NAME, SITE_URL } from "@/data";
import { describe, expect, it } from "vite-plus/test";
import { openGraphBase, pageMetadata, twitterBase } from "./metadata";

const page = pageMetadata({
  title: "A page",
  description: "What it offers",
  path: "/a-page",
});

describe("pageMetadata", () => {
  it("points the canonical and the share url at the page itself", () => {
    expect(page.alternates).toEqual({ canonical: "/a-page" });
    expect(page.openGraph).toMatchObject({ url: "/a-page" });
  });

  it("shares the page under its own title, with the brand kept separate", () => {
    const copy = { title: "A page", description: "What it offers" };

    expect(page.openGraph).toMatchObject({ ...copy, siteName: SITE_NAME });
    expect(page.twitter).toMatchObject(copy);
  });
});

describe("a page with no address of its own", () => {
  const { alternates, openGraph } = pageMetadata({
    title: "Lost",
    description: "Nothing here",
    path: null,
  });

  it("claims no canonical and no share url", () => {
    expect(alternates).toEqual({ canonical: null });
    expect(openGraph).toMatchObject({ title: "Lost" });
    expect(openGraph).not.toHaveProperty("url");
  });
});

describe("share card", () => {
  it("is served from the site's own origin", () => {
    const [image] = openGraphBase.images;

    expect(new URL(image.url, SITE_URL).origin).toBe(SITE_URL);
    expect(twitterBase.images).toEqual(openGraphBase.images);
  });

  it("leaves the title and description to each page", () => {
    for (const base of [openGraphBase, twitterBase]) {
      expect(base).not.toHaveProperty("title");
      expect(base).not.toHaveProperty("description");
    }
  });
});
