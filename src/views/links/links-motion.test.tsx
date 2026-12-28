import { startAnimatingChanges } from "@/components/motion";
import { addLink, draft } from "@/store";
import { installLayout, movesOf, played } from "@/test/animations";
import { EditorPhone } from "@/views/editor";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import LinksForm from "./links-form";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const FADE_IN = { opacity: [0, 1] };
const FADE_OUT = { opacity: [1, 0], translate: ["0 0", "0 0"] };
const UP_ONE_PLACE = ["0px 100px", "0 0"];

beforeEach(() => {
  startAnimatingChanges();
  draft.setState(draft.getInitialState());
  installLayout();
  vi.spyOn(window, "scrollBy").mockImplementation(() => {});
});

function setUp(linkCount: number) {
  for (let count = 0; count < linkCount; count += 1) addLink();
  render(
    <>
      <EditorPhone />
      <LinksForm />
    </>,
  );
  return userEvent.setup();
}

const cards = () => {
  const [first] = screen.getAllByRole("group");
  return [...first.closest("ol")!.children];
};
const rows = () => {
  const phone = screen.getByRole("list", { name: "Links on your page" });
  return within(phone).getAllByRole("listitem", { hidden: true });
};
const add = () => screen.getByRole("button", { name: "+ Add new link" });
const remove = (position: number) =>
  screen.getByRole("button", {
    name: new RegExp(`^Remove ?link #${position}$`),
  });

describe("adding a link", () => {
  it("drops the card into place and colours its row in the phone", async () => {
    const user = setUp(1);
    const [first] = cards();
    const emptyRow = rows()[1];

    await user.click(add());

    expect(movesOf(cards()[1])).toEqual([
      { opacity: [0, 1], translate: ["0 -16px", "0 0"] },
    ]);
    expect(movesOf(rows()[1])).toEqual([
      {
        backgroundColor: "var(--color-skeleton)",
        color: "transparent",
        offset: 0,
      },
    ]);
    expect(movesOf(first)).toEqual([]);
    expect(movesOf(emptyRow)).toEqual([FADE_OUT]);
  });

  it("starts moving only after the focus settled where the card will be", async () => {
    const user = setUp(1);
    let isFocusedFirst = false;
    vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.role !== "combobox") return;
      isFocusedFirst = movesOf(this.closest("li")!).length === 0;
    });

    await user.click(add());

    expect(isFocusedFirst).toBe(true);
  });

  it("fades the invitation out under the first card", async () => {
    const user = setUp(0);
    const invitation = screen.getByRole("heading", {
      name: "Let’s get you started",
    }).parentElement!.parentElement!;

    await user.click(add());

    expect(movesOf(invitation)).toEqual([FADE_OUT]);
    expect(movesOf(cards()[0].parentElement!)).toEqual([]);
  });
});

describe("removing a link", () => {
  it("fades the card and closes the gap, in the phone as well", async () => {
    const user = setUp(3);
    const [first, second, third] = cards();
    const [, , thirdRow] = rows();

    await user.click(remove(2));

    expect(movesOf(second)).toEqual([FADE_OUT]);
    expect(movesOf(first)).toEqual([]);
    expect(movesOf(third)).toMatchObject([{ translate: UP_ONE_PLACE }]);
    expect(movesOf(thirdRow)).toMatchObject([{ translate: UP_ONE_PLACE }]);
    expect(movesOf(rows()[2])).toEqual([FADE_IN]);
  });

  it("brings the invitation back after the last one", async () => {
    const user = setUp(1);

    await user.click(remove(1));

    const invitation = screen.getByRole("heading", {
      name: "Let’s get you started",
    }).parentElement!.parentElement!;
    expect(movesOf(invitation)).toEqual([FADE_IN]);
  });
});

describe("reordering", () => {
  it("swaps both cards and both rows, and keeps the held card on top", async () => {
    const user = setUp(3);
    const [first, second, third] = cards();
    const [firstRow, secondRow] = rows();
    await user.click(screen.getByRole("button", { name: "Reorder link #1" }));
    expect(first).toHaveAttribute("data-held");
    played.length = 0;

    await user.keyboard("{ArrowDown}");

    expect(movesOf(first)[0].translate).toEqual(["0px -100px", "0 0"]);
    expect(movesOf(second)[0].translate).toEqual(UP_ONE_PLACE);
    expect(movesOf(firstRow)[0].translate).toEqual(["0px -100px", "0 0"]);
    expect(movesOf(secondRow)[0].translate).toEqual(UP_ONE_PLACE);
    expect(movesOf(third)).toEqual([]);
  });

  it("does not move a card while its link is typed", async () => {
    const user = setUp(2);

    await user.type(screen.getAllByRole("textbox")[0], "github.com/ben");

    expect(played).toEqual([]);
  });
});
