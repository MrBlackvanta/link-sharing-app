import { SITE_URL } from "@/data";
import { existsSync } from "node:fs";
import { expect, it } from "vite-plus/test";
import sitemap from "./sitemap";

it("lists only routes that have a page behind them", () => {
  for (const { url } of sitemap()) {
    const path = url.slice(SITE_URL.length);
    const candidates = [
      `src/app${path}/page.tsx`,
      `src/app/(editor)${path}/page.tsx`,
      `src/app/(account)${path}/page.tsx`,
    ];

    expect(
      candidates.some((file) => existsSync(file)),
      url,
    ).toBe(true);
  }
});
