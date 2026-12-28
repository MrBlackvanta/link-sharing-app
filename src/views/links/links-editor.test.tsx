import { startAnimatingChanges } from "@/components/motion";
import { MAX_LINKS } from "@/lib";
import { addLink, draft } from "@/store";
import { EditorPhone } from "@/views/editor";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import LinksForm from "./links-form";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

beforeEach(() => {
  draft.setState(draft.getInitialState());
});

function setUp(linkCount = 0) {
  for (let count = 0; count < linkCount; count += 1) addLink();
  render(
    <>
      <EditorPhone />
      <LinksForm />
    </>,
  );
  return userEvent.setup();
}

const addButton = () => screen.getByRole("button", { name: "+ Add new link" });
const card = (position: number) =>
  screen.getByRole("group", { name: `Link #${position}` });
const removeButton = (position: number) =>
  screen.getByRole("button", {
    name: new RegExp(`^Remove ?link #${position}$`),
  });
const phone = () => screen.getByRole("list", { name: "Links on your page" });
const phoneNames = () =>
  within(phone())
    .queryAllByRole("listitem")
    .map((item) => item.textContent);

describe("LinksEditor", () => {
  it("invites the first link, then trades the invitation for a card", async () => {
    const user = setUp();
    expect(
      screen.getByRole("heading", { level: 2, name: "Let’s get you started" }),
    ).toBeInTheDocument();

    await user.click(addButton());

    expect(
      screen.queryByRole("heading", { name: "Let’s get you started" }),
    ).not.toBeInTheDocument();
    expect(card(1)).toBeInTheDocument();
    expect(phoneNames()).toEqual(["GitHub"]);
  });

  it("adds at the end, offers an unused platform, and moves the focus there", async () => {
    const user = setUp(2);

    await user.click(addButton());

    const platform = within(card(3)).getByRole("combobox");
    expect(platform).toHaveTextContent("Twitter");
    expect(platform).toHaveFocus();
    expect(phoneNames()).toEqual(["GitHub", "Frontend Mentor", "Twitter"]);
  });

  it("shows a changed platform on the phone and in the URL hint at once", async () => {
    const user = setUp(1);
    expect(
      screen.getByPlaceholderText("e.g. https://www.github.com/johnappleseed"),
    ).toBeInTheDocument();

    await user.click(within(card(1)).getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Hashnode" }));

    expect(phoneNames()).toEqual(["Hashnode"]);
    expect(
      screen.getByPlaceholderText("e.g. https://hashnode.com/@johnappleseed"),
    ).toBeInTheDocument();
  });

  it("types into one link without touching its neighbour", async () => {
    const user = setUp(2);

    await user.type(
      within(card(2)).getByRole("textbox", { name: "Link" }),
      "github.com/ben",
    );

    expect(draft.getState().links.map(({ url }) => url)).toEqual([
      "",
      "github.com/ben",
    ]);
  });

  it("renumbers after a removal and hands the focus to the card that moved up", async () => {
    const user = setUp(3);

    await user.click(removeButton(2));

    expect(screen.getAllByRole("group")).toHaveLength(2);
    expect(phoneNames()).toEqual(["GitHub", "Twitter"]);
    expect(removeButton(2)).toHaveFocus();
    expect(within(card(2)).getByRole("combobox")).toHaveTextContent("Twitter");
  });

  it("falls back to the new last card, then to the add button", async () => {
    const user = setUp(2);

    await user.click(removeButton(2));
    expect(removeButton(1)).toHaveFocus();

    await user.click(removeButton(1));
    expect(addButton()).toHaveFocus();
  });

  it("ignores the second half of a double click, which lands on the next card", () => {
    setUp(3);

    fireEvent.click(removeButton(1), { detail: 1 });
    fireEvent.click(removeButton(1), { detail: 2 });

    expect(screen.getAllByRole("group")).toHaveLength(2);
  });

  it("stops at the limit, says why, and keeps the button focusable", async () => {
    const user = setUp(MAX_LINKS - 1);
    expect(addButton()).not.toHaveAttribute("aria-disabled");

    await user.click(addButton());
    await user.click(addButton());

    expect(screen.getAllByRole("group")).toHaveLength(MAX_LINKS);
    expect(addButton()).toHaveAttribute("aria-disabled", "true");
    expect(addButton()).toHaveAccessibleDescription(
      `You can add up to ${MAX_LINKS} links.`,
    );
    expect(addButton()).toBeEnabled();
  });

  it("scrolls the phone to a link added past its last slot, but not on a restored page", () => {
    setUp(5);
    vi.spyOn(phone(), "scrollHeight", "get").mockReturnValue(900);

    const { links } = draft.getState();
    act(() =>
      draft.setState({
        ...draft.getState(),
        links: [
          ...links,
          ...links.map((link) => ({ ...link, id: `${link.id}-copy` })),
        ],
      }),
    );
    expect(phone().scrollTop).toBe(0);

    startAnimatingChanges();
    act(() => addLink());
    expect(phone().scrollTop).toBe(900);
  });
});
