import { startAnimatingChanges } from "@/components/motion";
import type { PlatformId } from "@/data";
import { installLayout, movesOf } from "@/test/animations";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import PlatformSelect from "./platform-select";

function setUp(initial: PlatformId = "github") {
  const onChange = vi.fn();

  function Harness() {
    const [value, setValue] = useState(initial);
    return (
      <PlatformSelect
        value={value}
        onChange={(platform) => {
          onChange(platform);
          setValue(platform);
        }}
      />
    );
  }

  render(
    <>
      <Harness />
      <button type="button">Elsewhere</button>
    </>,
  );
  return { user: userEvent.setup(), onChange };
}

const trigger = () => screen.getByRole("combobox", { name: "Platform" });
const listbox = () => screen.queryByRole("listbox", { name: "Platform" });

function activeOption() {
  const id = trigger().getAttribute("aria-activedescendant");
  return id && document.getElementById(id)?.textContent;
}

describe("PlatformSelect", () => {
  it("opens on click with the current platform selected, and closes on a second click", async () => {
    const { user } = setUp("youtube");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger());

    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger().getAttribute("aria-controls")).toBe(listbox()?.id);
    expect(screen.getAllByRole("option")).toHaveLength(14);
    expect(screen.getByRole("option", { selected: true })).toHaveTextContent(
      "YouTube",
    );
    expect(activeOption()).toBe("YouTube");

    await user.click(trigger());
    expect(listbox()).not.toBeInTheDocument();
  });

  it("picks the clicked option, closes, and keeps the focus on the field", async () => {
    const { user, onChange } = setUp();

    await user.click(trigger());
    await user.click(screen.getByRole("option", { name: "Hashnode" }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith("hashnode");
    expect(listbox()).not.toBeInTheDocument();
    expect(trigger()).toHaveTextContent("Hashnode");
    expect(trigger()).toHaveFocus();
  });

  it.each(["{ArrowDown}", "{ArrowUp}", "{Enter}", " "])(
    "opens from the keyboard with %j without changing anything",
    async (pressed) => {
      const { user, onChange } = setUp("linkedin");

      await user.tab();
      await user.keyboard(pressed);

      expect(listbox()).toBeInTheDocument();
      expect(activeOption()).toBe("LinkedIn");
      expect(onChange).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["{Enter}", "{Enter}"],
    ["Space", " "],
    ["{Alt>}{ArrowUp}{/Alt}", "{Alt>}{ArrowUp}{/Alt}"],
  ])("moves with the arrows and commits with %s", async (_, commit) => {
    const { user, onChange } = setUp();

    await user.tab();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(activeOption()).toBe("Twitter");
    await user.keyboard(commit);

    expect(onChange).toHaveBeenCalledExactlyOnceWith("twitter");
    expect(listbox()).not.toBeInTheDocument();
  });

  it("commits with Tab and moves on", async () => {
    const { user, onChange } = setUp();

    await user.tab();
    await user.keyboard("{End}");
    await user.tab();

    expect(onChange).toHaveBeenCalledExactlyOnceWith("stack-overflow");
    expect(listbox()).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Elsewhere" })).toHaveFocus();
  });

  it("walks away from a change on Escape and on an outside click", async () => {
    const { user, onChange } = setUp();

    await user.tab();
    await user.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    expect(listbox()).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();

    await user.keyboard("{ArrowDown}{ArrowDown}");
    await user.click(screen.getByRole("button", { name: "Elsewhere" }));
    expect(listbox()).not.toBeInTheDocument();

    expect(onChange).not.toHaveBeenCalled();
    expect(trigger()).toHaveTextContent("GitHub");
  });

  it("jumps to what is typed, spaces included", async () => {
    const { user, onChange } = setUp();

    await user.tab();
    await user.keyboard("stack o");
    expect(activeOption()).toBe("Stack Overflow");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("starts a new word after a pause", () => {
    setUp();
    const press = (letter: string, at: number) => {
      const event = new KeyboardEvent("keydown", {
        key: letter,
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(event, "timeStamp", { value: at });
      fireEvent(trigger(), event);
    };

    press("g", 1000);
    press("i", 1200);
    press("t", 1400);
    press("l", 1600);
    expect(activeOption()).toBe("GitLab");

    press("t", 2600);
    expect(activeOption()).toBe("Twitter");
  });

  it("cancels the click Firefox fires when Space is released", () => {
    setUp();

    expect(fireEvent.keyUp(trigger(), { key: " " })).toBe(false);
    expect(fireEvent.keyUp(trigger(), { key: "a" })).toBe(true);
  });

  it("leaves browser shortcuts alone", () => {
    setUp();

    expect(fireEvent.keyDown(trigger(), { key: "r", ctrlKey: true })).toBe(
      true,
    );
    expect(listbox()).not.toBeInTheDocument();
  });

  it("scrolls the active option into view", async () => {
    const { user } = setUp();
    const scrollIntoView = vi.spyOn(Element.prototype, "scrollIntoView");

    await user.tab();
    await user.keyboard("{End}");

    const scrolledTo = scrollIntoView.mock.contexts.at(-1) as Element;
    expect(scrolledTo).toHaveTextContent("Stack Overflow");
    expect(scrolledTo).toHaveRole("option");
  });
});

describe("the menu’s motion", () => {
  it.each([
    ["below", 0, "0 -8px"],
    ["above", 700, "0 8px"],
  ])(
    "unfolds %s the field and folds back into it",
    async (_side, top, near) => {
      startAnimatingChanges();
      installLayout();
      const { user } = setUp();
      vi.spyOn(trigger(), "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, top, 300, 48),
      );

      await user.click(trigger());
      const menu = listbox()!;
      expect(movesOf(menu)).toEqual([
        { opacity: [0, 1], translate: [near, "0 0"] },
      ]);

      await user.click(trigger());
      expect(menu.parentElement!.parentElement).toBe(document.body);
      expect(movesOf(menu)[1]).toEqual({
        opacity: [1, 0],
        translate: ["0 0", near],
      });
    },
  );
});
