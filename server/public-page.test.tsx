import PublicPage from "@/app/u/page";
import { TestHtmlRewriter } from "@/test/html-rewriter";
import { startServer } from "@/test/server";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("next/navigation", () => ({
  usePathname: () => "/u/",
  useRouter: () => ({}),
}));

const details = { email: "account@example.com", password: "correct horse" };
const ben = {
  firstName: "Ben",
  lastName: "<b>Wright",
  email: "ben@example.com",
  photo: null,
};
const links = [
  { id: "a", platform: "github", url: "https://github.com/ben" },
  { id: "b", platform: "gitlab", url: "https://gitlab.com/ben" },
  { id: "c", platform: "github", url: "https://github.com/ben-too" },
];

const shell = () => `<html><head>
  <title>Page not found</title>
  <meta name="description" content="none">
  <meta property="og:title" content="none"><meta property="og:description" content="none">
  <meta name="twitter:title" content="none"><meta name="twitter:description" content="none">
  <link rel="preload" as="script" href="/app.js"><link rel="stylesheet" href="/app.css">
</head><body>${renderToString(<PublicPage />)}<script src="/app.js"></script></body></html>`;

let server: ReturnType<typeof startServer>;

beforeEach(() => {
  vi.stubGlobal("HTMLRewriter", TestHtmlRewriter);
  server = startServer(shell());
});

async function publish(page: object) {
  const response = await server.sendJson("POST", "/api/account", {
    ...details,
    page,
  });
  const { handle } = await response.json();
  return `/u/${handle}`;
}

async function visit(path: string) {
  const response = await server.send("GET", path);
  const html = await response.text();
  const page = new DOMParser().parseFromString(html, "text/html");
  const meta = (name: string) =>
    page
      .querySelector(`meta[name="${name}"], meta[property="${name}"]`)
      ?.getAttribute("content");
  return { response, html, page, meta };
}

describe("a visitor", () => {
  it("gets the whole page without a script or the owner’s buttons", async () => {
    const path = await publish({ profile: ben, links });
    server.forgetCookies();

    const { response, html, page } = await visit(path);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/html; charset=utf-8",
    );
    expect(response.headers.get("cache-control")).toBe("private, no-cache");
    expect(page.querySelector("h1")?.textContent).toBe("Ben <b>Wright");
    expect(
      Array.from(page.querySelectorAll("main li a"), (link) =>
        link.getAttribute("href"),
      ),
    ).toEqual(links.map(({ url }) => url));
    expect(page.querySelector("script, [as=script], header")).toBeNull();
    expect(page.querySelector('[rel="stylesheet"]')).not.toBeNull();
    expect(html).not.toContain(details.email);
  });

  it("sees who it is in the tab and in a shared preview", async () => {
    const { page, meta } = await visit(await publish({ profile: ben, links }));
    const description = "Find Ben <b>Wright on GitHub and GitLab.";

    expect(page.title).toBe("Ben <b>Wright | devlinks");
    expect(meta("og:title")).toBe(page.title);
    expect(meta("twitter:title")).toBe(page.title);
    expect(meta("description")).toBe(description);
    expect(meta("og:description")).toBe(description);
    expect(meta("twitter:description")).toBe(description);
  });

  it.each([
    [{ links }, "All my links | devlinks", "Find me on GitHub and GitLab."],
    [{ profile: ben }, "Ben <b>Wright | devlinks", "Find Ben <b>Wright here."],
  ])("reads well with half a page", async (half, title, description) => {
    const { page, meta } = await visit(await publish(half));

    expect(page.title).toBe(title);
    expect(meta("description")).toBe(description);
  });
});

describe("the owner", () => {
  it("keeps the header and the scripts, with the page as data", async () => {
    const path = await publish({ profile: ben, links });

    const { html, page } = await visit(path);

    expect(page.querySelector("header")).not.toBeNull();
    expect(page.querySelector('script[src="/app.js"]')).not.toBeNull();
    expect(page.querySelector("h1")?.textContent).toBe("Ben <b>Wright");
    const data = page.getElementById("served-page")?.textContent ?? "";
    expect(JSON.parse(data)).toEqual({ profile: ben, links });
    expect(html).toContain(String.raw`\u003cb>Wright`);
  });

  it("is only the owner of their own page", async () => {
    const path = await publish({ profile: ben, links });
    await server.sendJson("POST", "/api/account", {
      ...details,
      email: "ann@example.com",
    });

    expect((await visit(path)).page.querySelector("header")).toBeNull();
  });
});

describe("an address with nothing behind it", () => {
  const NOTHING = "There’s no page here";

  it("is a 404 that offers a way in", async () => {
    const { response, page } = await visit("/u/ben-wright-4f2k");

    expect(response.status).toBe(404);
    expect(page.querySelector("h1")?.textContent).toBe(NOTHING);
    expect(page.querySelector("main a")?.getAttribute("href")).toBe("/");
    expect(page.querySelector("script, header")).toBeNull();
  });

  it("covers a page emptied by its owner", async () => {
    const path = await publish({ profile: ben, links });
    await server.sendJson("PUT", "/api/page", {});

    const { response, page } = await visit(path);

    expect(response.status).toBe(404);
    expect(page.querySelector("h1")?.textContent).toBe(NOTHING);
  });

  it("leaves other files to the host", async () => {
    expect((await visit("/u/__next._tree.txt")).html).toBe("static");
  });
});

describe("while the database is down", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it.each([
    ["it was never connected", undefined],
    [
      "it fails",
      {
        prepare: () => {
          throw new Error("D1_ERROR: internal detail");
        },
        batch: vi.fn(),
      },
    ],
  ])("offers another try when %s", async (_, db) => {
    const path = await publish({ profile: ben, links });
    server.env.DB = db;

    const { response, html, page, meta } = await visit(path);

    expect(response.status).toBe(503);
    expect(page.querySelector("h1")?.textContent).toBe(
      "This page can’t load right now",
    );
    expect(page.querySelector("main a")?.getAttribute("href")).toBe(path);
    expect(page.title).toBe("Page unavailable | devlinks");
    expect(meta("og:title")).toBe(page.title);
    expect(page.querySelector("script, header")).toBeNull();
    expect(html).not.toContain("internal detail");
  });

  it("leaves a trace for whoever fixes it", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    server.env.DB = undefined;

    await visit("/u/ben-wright-4f2k");

    expect(log).toHaveBeenCalledOnce();
  });
});
