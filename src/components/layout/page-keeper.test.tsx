import { PAGE_KEY } from "@/data";
import { addLink, changeLink, draft, saved, savePage } from "@/store";
import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import PageKeeper from "./page-keeper";

const link = {
  id: "a",
  platform: "github",
  url: "https://github.com/ben",
} as const;

beforeEach(() => {
  localStorage.clear();
  draft.setState(draft.getInitialState());
  saved.setState(saved.getInitialState());
});

function leavingAsksFirst() {
  const leaving = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(leaving);
  return leaving.defaultPrevented;
}

describe("PageKeeper", () => {
  it("brings the saved page back and ends the wait", () => {
    localStorage.setItem(PAGE_KEY, JSON.stringify({ links: [link] }));
    document.documentElement.dataset.restoringLinks = "";

    render(<PageKeeper />);

    expect(draft.getState().links).toEqual([link]);
    expect(document.documentElement).not.toHaveAttribute(
      "data-restoring-links",
    );
    expect(leavingAsksFirst()).toBe(false);
  });

  it("asks before leaving with unsaved changes, and stops once saved", () => {
    render(<PageKeeper />);
    expect(leavingAsksFirst()).toBe(false);

    act(() => addLink());
    expect(leavingAsksFirst()).toBe(true);

    act(() => void savePage(draft.getState()));
    expect(leavingAsksFirst()).toBe(false);

    act(() => changeLink(draft.getState().links[0].id, { url: "x" }));
    expect(leavingAsksFirst()).toBe(true);

    act(() => changeLink(draft.getState().links[0].id, { url: "" }));
    expect(leavingAsksFirst()).toBe(false);
  });
});
