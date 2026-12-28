import { startAnimatingChanges } from "@/components/motion";
import { addLink, draft } from "@/store";
import { movesOf } from "@/test/animations";
import { EditorPhone } from "@/views/editor";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import LinksForm from "./links-form";
import { DRAG_DISTANCE, LONGEST_FRAME_MS } from "./pointer-drag";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const SLOT = 250;
const CARD_HEIGHT = 226;

beforeEach(() => {
  draft.setState(draft.getInitialState());
  vi.spyOn(window, "scrollBy").mockImplementation(() => {});
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(
    function (this: HTMLElement) {
      return this.getBoundingClientRect().top;
    },
  );
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function (this: Element) {
      const card = this.closest("ol > li");
      const index = card ? [...card.parentElement!.children].indexOf(card) : 0;
      return new DOMRect(0, index * SLOT, 700, CARD_HEIGHT);
    },
  );
});

function setUp(linkCount = 4) {
  for (let count = 0; count < linkCount; count += 1) addLink();
  render(
    <>
      <EditorPhone />
      <LinksForm />
    </>,
  );
  return userEvent.setup();
}

const handle = (position: number) =>
  screen.getByRole("button", { name: `Reorder link #${position}` });
const moveUp = () => screen.getByRole("button", { name: /^Move link #\d up$/ });
const moveDown = () =>
  screen.getByRole("button", { name: /^Move link #\d down$/ });
const lifted = () => screen.queryByRole("button", { pressed: true });
const announced = () => document.querySelector("[aria-live]")?.textContent;

function order() {
  const phone = screen.getByRole("list", { name: "Links on your page" });
  const shown = within(phone)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
  const edited = screen
    .getAllByRole("combobox")
    .map((platform) => platform.textContent);
  expect(edited).toEqual(shown);
  return shown.map((name) => name.slice(0, 2)).join(" ");
}

const START = "Gi Fr Tw Li";

describe("reordering with the keyboard", () => {
  it("picks up with Space, follows the arrows, and drops with Space", async () => {
    const user = setUp();
    act(() => handle(1).focus());

    await user.keyboard(" ");
    expect(handle(1)).toHaveAttribute("aria-pressed", "true");
    expect(announced()).toBe("GitHub link picked up. Position 1 of 4.");

    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(order()).toBe("Fr Tw Gi Li");
    expect(announced()).toBe("GitHub link moved. Position 3 of 4.");
    expect(handle(3)).toHaveFocus();

    await user.keyboard(" ");
    expect(lifted()).toBeNull();
    expect(announced()).toBe("GitHub link dropped. Position 3 of 4.");
    expect(order()).toBe("Fr Tw Gi Li");
  });

  it("goes straight to either end and stops there", async () => {
    const user = setUp();
    act(() => handle(2).focus());

    await user.keyboard("{Enter}{End}{ArrowDown}");
    expect(order()).toBe("Gi Tw Li Fr");

    await user.keyboard("{Home}{ArrowUp}");
    expect(order()).toBe("Fr Gi Tw Li");
  });

  it("puts the link back on Escape, wherever the focus is", async () => {
    const user = setUp();
    act(() => handle(2).focus());

    await user.keyboard(" {End}");
    await user.tab();
    expect(moveUp()).toHaveFocus();
    await user.keyboard("{Escape}");

    expect(order()).toBe(START);
    expect(lifted()).toBeNull();
    expect(handle(2)).toHaveFocus();
    expect(announced()).toBe("Frontend Mentor link put back. Position 2 of 4.");
  });

  it("leaves the arrows to the page until a link is picked up", () => {
    setUp();

    expect(fireEvent.keyDown(handle(1), { key: "ArrowDown" })).toBe(true);
    expect(order()).toBe(START);
  });

  it("does not flicker between picked up and dropped while Enter is held", () => {
    setUp();

    expect(fireEvent.keyDown(handle(1), { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(handle(1), { key: "Enter", repeat: true })).toBe(
      false,
    );
  });

  it("explains itself to a screen reader", () => {
    setUp();

    expect(handle(1)).toHaveAccessibleDescription(
      "Press Space to pick up the link, the arrow keys to move it, and Space again to drop it. Escape puts it back.",
    );
  });
});

it("keeps a card moved by the keyboard in view", async () => {
  const user = setUp();
  handle(1).focus();
  await user.keyboard(" ");
  const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
  const card = handle(1).closest("li");

  await user.keyboard("{ArrowDown}");

  expect(scrollIntoView.mock.contexts).toEqual([card]);
});

describe("reordering without dragging", () => {
  it("offers move buttons on a plain click, in place of Remove", async () => {
    const user = setUp();

    await user.click(handle(2));
    const card = screen.getByRole("group", { name: "Link #2" });
    expect(
      within(card).queryByRole("button", { name: /^Remove/ }),
    ).not.toBeInTheDocument();

    await user.click(moveDown());
    await user.click(moveDown());
    expect(order()).toBe("Gi Tw Li Fr");
    expect(moveDown()).toHaveAttribute("aria-disabled", "true");
    expect(moveDown()).toHaveFocus();

    await user.click(moveDown());
    expect(order()).toBe("Gi Tw Li Fr");

    await user.click(moveUp());
    expect(order()).toBe("Gi Tw Fr Li");
  });

  it("scrolls the page with the card so the button stays under the pointer", async () => {
    const user = setUp();
    await user.click(handle(1));

    await user.click(moveDown());

    expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith(0, SLOT);
  });

  it("keeps the new order when the visitor moves on to something else", async () => {
    const user = setUp();
    await user.click(handle(1));
    await user.click(moveDown());

    await user.click(screen.getAllByRole("textbox", { name: "Link" })[3]);

    expect(lifted()).toBeNull();
    expect(order()).toBe("Fr Gi Tw Li");
    expect(announced()).toBe("GitHub link dropped. Position 2 of 4.");
  });

  it("drops one link when another is picked up", async () => {
    const user = setUp();

    await user.click(handle(1));
    await user.click(handle(3));

    expect(lifted()).toBe(handle(3));
  });

  it("has nothing to reorder with a single link", () => {
    setUp(1);

    expect(
      screen.queryByRole("button", { name: /^Reorder/ }),
    ).not.toBeInTheDocument();
  });
});

describe.each(["mouse", "touch"])("dragging with a %s", (pointerType) => {
  function point(type: string, y: number, init: PointerEventInit = {}) {
    return new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: 20,
      clientY: y,
      pointerId: 7,
      pointerType,
      isPrimary: true,
      button: 0,
      ...init,
    });
  }

  function press(position: number, init?: PointerEventInit) {
    const grabbed = handle(position);
    fireEvent(grabbed, point("pointerdown", 400, init));
    return {
      grabbed,
      dragBy: (distance: number) =>
        act(() => {
          grabbed.dispatchEvent(point("pointermove", 400 + distance));
        }),
      send: (type: string) =>
        act(() => {
          grabbed.dispatchEvent(point(type, 400));
        }),
    };
  }

  const cardOf = (element: HTMLElement) =>
    element.closest<HTMLElement>("ol > li")!;

  it("opens the slot while dragging and saves the order on release", () => {
    const capture = vi.spyOn(Element.prototype, "setPointerCapture");
    setUp();
    const { grabbed, dragBy, send } = press(1);

    dragBy(SLOT * 2);

    expect(capture).toHaveBeenCalledExactlyOnceWith(7);
    expect(cardOf(grabbed).style.getPropertyValue("--drag-y")).toBe("500px");
    expect(grabbed).toHaveAccessibleName("Reorder link #3");
    const shifts = screen
      .getAllByRole("group")
      .map((card) => cardOf(card).style.getPropertyValue("--shift"));
    expect(shifts).toEqual(["0px", "-250px", "-250px", "0px"]);
    expect(announced()).toBe("GitHub link moved. Position 3 of 4.");
    expect(draft.getState().links[0].platform).toBe("github");

    send("pointerup");

    expect(order()).toBe("Fr Tw Gi Li");
    expect(announced()).toBe("GitHub link dropped. Position 3 of 4.");
    expect(cardOf(grabbed).style.getPropertyValue("--drag-y")).toBe("");
  });

  it("drags up as well, and no further than the list", () => {
    setUp();
    const { grabbed, dragBy, send } = press(4);

    dragBy(-5000);
    expect(cardOf(grabbed).style.getPropertyValue("--drag-y")).toBe("-750px");
    send("pointerup");

    expect(order()).toBe("Li Gi Fr Tw");
  });

  it("glides the neighbour out of the way, then settles the card", () => {
    setUp();
    startAnimatingChanges();
    const cards = screen.getAllByRole("group").map(cardOf);
    for (const card of cards) {
      const read = (name: string) =>
        Number.parseFloat(card.style.getPropertyValue(name)) || 0;
      card.getBoundingClientRect = () => {
        const place = [...card.parentElement!.children].indexOf(card) * SLOT;
        const offset = "dragging" in card.dataset ? read("--drag-y") : 0;
        const top = place + read("--shift") + offset;
        return new DOMRect(0, top, 700, CARD_HEIGHT);
      };
    }
    const { dragBy, send } = press(1);

    dragBy(200);
    expect(movesOf(cards[1])[0].translate).toEqual(["0px 250px", "0 0"]);
    expect(movesOf(cards[0])).toEqual([]);

    send("pointerup");
    expect(movesOf(cards[1])).toHaveLength(1);
    expect(movesOf(cards[0])[0].translate).toEqual(["0px -50px", "0 0"]);
  });

  it("measures the slots at rest when it is grabbed mid glide", () => {
    setUp();
    const second = cardOf(screen.getAllByRole("group")[1]);
    let offset = 200;
    second.getAnimations = () =>
      [{ id: "glide", cancel: () => (offset = 0) }] as unknown as Animation[];
    second.getBoundingClientRect = () =>
      new DOMRect(0, SLOT + offset, 700, CARD_HEIGHT);
    const { dragBy, send } = press(1);

    dragBy(200);
    send("pointerup");

    expect(order()).toBe("Fr Gi Tw Li");
  });

  it("treats a shaky press as a click", () => {
    setUp();
    const { grabbed, dragBy, send } = press(1);

    dragBy(DRAG_DISTANCE);
    send("pointerup");
    fireEvent.click(grabbed, { detail: 1 });

    expect(lifted()).toBe(handle(1));
  });

  it("does not take the click that ends a drag for a pick up", () => {
    setUp();
    const { grabbed, dragBy, send } = press(1);
    dragBy(SLOT);
    send("pointerup");

    fireEvent.click(grabbed, { detail: 1 });
    expect(lifted()).toBeNull();

    fireEvent.click(grabbed, { detail: 0 });
    expect(lifted()).toBe(grabbed);
  });

  it.each([
    ["Escape", () => fireEvent.keyDown(window, { key: "Escape" })],
    ["an interrupted pointer", null],
  ])("puts the link back on %s", (_, interrupt) => {
    setUp();
    const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");
    const { grabbed, dragBy, send } = press(2);
    dragBy(SLOT);

    if (interrupt) interrupt();
    else send("pointercancel");

    expect(order()).toBe(START);
    expect(announced()).toBe("Frontend Mentor link put back. Position 2 of 4.");
    expect(handle(2)).toBe(grabbed);
    expect(scrollIntoView.mock.contexts).toEqual([cardOf(grabbed)]);

    dragBy(SLOT * 2);
    send("pointerup");
    expect(order()).toBe(START);
  });

  it("ignores a second finger and the other mouse buttons", () => {
    setUp();

    for (const init of [{ isPrimary: false }, { button: 2 }]) {
      const { dragBy, send } = press(1, init);
      dragBy(SLOT);
      send("pointerup");
    }

    expect(order()).toBe(START);
  });
});

describe("dragging near the edge of the screen", () => {
  it("scrolls the page and carries the card along", () => {
    setUp();
    let nextFrame: FrameRequestCallback = () => {};
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      nextFrame = callback;
      return 1;
    });
    const scrollY = vi.spyOn(window, "scrollY", "get").mockReturnValue(0);
    vi.mocked(window.scrollBy).mockImplementation(() => {
      scrollY.mockReturnValue(300);
    });
    const grabbed = handle(1);
    const at = (type: string, clientY: number) =>
      new PointerEvent(type, {
        bubbles: true,
        clientY,
        isPrimary: true,
        button: 0,
      });

    fireEvent(grabbed, at("pointerdown", window.innerHeight - 36));
    act(() => {
      grabbed.dispatchEvent(at("pointermove", window.innerHeight - 16));
    });
    expect(handle(1)).toBe(grabbed);
    act(() => nextFrame(5000));
    act(() => nextFrame(5010));

    expect(window.scrollBy).toHaveBeenLastCalledWith(0, 7.5);
    const card = grabbed.closest<HTMLElement>("ol > li")!;
    expect(card.style.getPropertyValue("--drag-y")).toBe("320px");
    expect(handle(2)).toBe(grabbed);

    act(() => nextFrame(5030));
    expect(window.scrollBy).toHaveBeenLastCalledWith(0, 15);

    act(() => nextFrame(9000));
    expect(window.scrollBy).toHaveBeenLastCalledWith(
      0,
      0.75 * LONGEST_FRAME_MS,
    );
  });
});
