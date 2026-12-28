import { afterEach, describe, expect, it } from "vite-plus/test";

import { visibleBottom } from "./viewport";

afterEach(() => {
  document.documentElement.removeAttribute("style");
});

describe("visibleBottom", () => {
  it("is the bottom of the window when nothing covers it", () => {
    expect(visibleBottom()).toBe(window.innerHeight);
  });

  it("stops above the strip the page reserves for the Save bar", () => {
    document.documentElement.style.scrollPaddingBottom = "112px";

    expect(visibleBottom()).toBe(window.innerHeight - 112);
  });
});
