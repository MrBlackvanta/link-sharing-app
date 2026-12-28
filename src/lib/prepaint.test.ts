import { ACCOUNT_KEY, PAGE_KEY } from "@/data";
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

    expect(root).toHaveAttribute("data-restoring-links");
    expect(root).not.toHaveAttribute("data-restoring-profile");
    expect(root.style.getPropertyValue("--saved-links")).toBe("3");

    endRestoring();
    expect(root).not.toHaveAttribute("data-restoring-links");
    expect(root.style.getPropertyValue("--saved-links")).toBe("");
  });

  it("holds the account card back while it isn’t known who is logged in", () => {
    localStorage.setItem(ACCOUNT_KEY, "{}");
    runWith(null);

    expect(root).toHaveAttribute("data-restoring-account");

    endRestoring();
    expect(root).not.toHaveAttribute("data-restoring-account");

    localStorage.clear();
    runWith("{}");
    expect(root).not.toHaveAttribute("data-restoring-account");
  });

  it("never lets a form reload the page with its answers in the address", () => {
    const form = document.createElement("form");
    document.body.append(form);
    const submit = new Event("submit", { bubbles: true, cancelable: true });

    runWith(null);
    form.dispatchEvent(submit);

    expect(submit.defaultPrevented).toBe(true);
    form.remove();
  });

  it.each([
    ["with-email", { firstName: "Ben", email: "ben@example.com" }],
    ["name-only", { firstName: "Ben", email: "" }],
  ])("marks a saved profile as %s", (kind, profile) => {
    runWith(JSON.stringify({ profile, links: [] }));

    expect(root).toHaveAttribute("data-restoring-profile", kind);
    expect(root).not.toHaveAttribute("data-restoring-links");

    endRestoring();
    expect(root).not.toHaveAttribute("data-restoring-profile");
  });

  it.each([
    ["nothing saved", null],
    [
      "nothing in what was saved",
      '{"profile": {"firstName": ""}, "links": []}',
    ],
    ["a damaged page", "{}"],
    ["broken storage", "{"],
  ])("leaves the empty page alone with %s", (_, saved) => {
    runWith(saved);

    expect(root).not.toHaveAttribute("data-restoring-links");
    expect(root).not.toHaveAttribute("data-restoring-profile");
  });
});
