import { PAGE_KEY } from "@/data";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { endRestoring, PREPAINT_SCRIPT } from "./prepaint";

const root = document.documentElement;

function runWith(saved: string | null) {
  if (saved !== null) localStorage.setItem(PAGE_KEY, saved);
  const script = document.createElement("script");
  script.textContent = PREPAINT_SCRIPT;
  document.body.append(script);
  script.remove();
}

afterEach(() => {
  localStorage.clear();
  endRestoring();
});

describe("PREPAINT_SCRIPT", () => {
  it("holds the room the saved links need until the page takes over", () => {
    runWith(JSON.stringify({ links: [{}, {}, {}] }));

    expect(root).toHaveAttribute("data-restoring");
    expect(root.style.getPropertyValue("--saved-links")).toBe("3");

    endRestoring();
    expect(root).not.toHaveAttribute("data-restoring");
    expect(root.style.getPropertyValue("--saved-links")).toBe("");
  });

  it.each([
    ["nothing saved", null],
    ["no links saved", '{"links": []}'],
    ["a page without links", "{}"],
    ["broken storage", "{"],
  ])("leaves the empty page alone with %s", (_, saved) => {
    runWith(saved);

    expect(root).not.toHaveAttribute("data-restoring");
  });
});
