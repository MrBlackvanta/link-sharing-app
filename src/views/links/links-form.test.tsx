import { Toast } from "@/components/layout";
import { PAGE_KEY } from "@/data";
import { addLink, draft, saved, toast, TOAST_MS } from "@/store";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import LinksForm from "./links-form";

const SAVED = "Your changes have been successfully saved!";

beforeEach(() => {
  localStorage.clear();
  draft.setState(draft.getInitialState());
  saved.setState(saved.getInitialState());
  toast.setState(null);
});

afterEach(() => {
  vi.useRealTimers();
});

function setUp(linkCount = 0) {
  for (let count = 0; count < linkCount; count += 1) addLink();
  render(
    <>
      <LinksForm />
      <Toast />
    </>,
  );
  return userEvent.setup();
}

const saveButton = () => screen.getByRole("button", { name: "Save" });
const field = (position: number) =>
  screen.getAllByRole("textbox", { name: "Link" })[position - 1];
const stored = () => JSON.parse(localStorage.getItem(PAGE_KEY) ?? "null");
const status = () => screen.getByRole("status");

describe("saving links", () => {
  it("completes the addresses, stores them, and says so", async () => {
    const user = setUp(2);
    await user.type(field(1), "github.com/ben");
    await user.type(field(2), "frontendmentor.io/profile/ben");

    await user.click(saveButton());

    expect(status()).toHaveTextContent(SAVED);
    expect(field(1)).toHaveValue("https://github.com/ben");
    expect(stored().links).toEqual(draft.getState().links);
    expect(stored().links[1]).toMatchObject({
      platform: "frontend-mentor",
      url: "https://frontendmentor.io/profile/ben",
    });
  });

  it("saves with Enter from a field", async () => {
    const user = setUp(1);

    await user.type(field(1), "github.com/ben{Enter}");

    expect(status()).toHaveTextContent(SAVED);
    expect(field(1)).toHaveFocus();
  });

  it("keeps a profile that another tab saved in the meantime", async () => {
    const user = setUp(1);
    const profile = {
      firstName: "Ben",
      lastName: "Wright",
      email: "",
      photo: null,
    };
    localStorage.setItem(PAGE_KEY, JSON.stringify({ profile, links: [] }));

    await user.type(field(1), "github.com/ben{Enter}");

    expect(stored()).toMatchObject({ profile, links: [{}] });
  });

  it("admits it when the browser refuses to store", async () => {
    const user = setUp(1);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });

    await user.type(field(1), "github.com/ben{Enter}");

    expect(status()).toHaveTextContent(/^Couldn’t save your changes/);
    expect(saved.getState().links).toHaveLength(0);
  });
});

describe("turning a save down", () => {
  it("names each problem on its field and goes to the first", async () => {
    const user = setUp(3);
    await user.type(field(1), "github.com/ben");
    await user.type(field(3), "facebook.com/ben");

    await user.click(saveButton());

    expect(field(1)).not.toHaveAttribute("aria-invalid");
    expect(field(2)).toHaveAccessibleDescription("Can’t be empty");
    expect(field(3)).toHaveAccessibleDescription("Please check the URL");
    expect(field(2)).toHaveFocus();
    expect(status()).toBeEmptyDOMElement();
    expect(stored()).toBeNull();
  });

  it("drops the complaint as soon as the field changes, until the next save", async () => {
    const user = setUp(1);
    await user.click(saveButton());
    expect(field(1)).toBeInvalid();

    await user.type(field(1), "git");
    expect(field(1)).not.toBeInvalid();
    expect(field(1)).not.toHaveAccessibleDescription();

    await user.click(saveButton());
    expect(field(1)).toHaveAccessibleDescription("Please check the URL");
  });

  it("does not complain about a link added after the save", async () => {
    const user = setUp(1);
    await user.click(saveButton());

    await user.click(screen.getByRole("button", { name: "+ Add new link" }));

    expect(field(1)).toBeInvalid();
    expect(field(2)).not.toBeInvalid();
  });

  it("checks the address against the platform chosen now", async () => {
    const user = setUp(1);
    await user.type(field(1), "https://gitlab.com/ben{Enter}");
    expect(field(1)).toBeInvalid();

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "GitLab" }));
    expect(field(1)).not.toBeInvalid();

    await user.click(saveButton());
    expect(status()).toHaveTextContent(SAVED);
  });
});

describe("the Save button", () => {
  it("has nothing to do on a page that was always empty", async () => {
    const user = setUp();
    expect(saveButton()).toHaveAttribute("aria-disabled", "true");

    await user.click(saveButton());

    expect(status()).toBeEmptyDOMElement();
    expect(stored()).toBeNull();
  });

  it("can save the removal of the last link", async () => {
    const user = setUp(1);
    await user.type(field(1), "github.com/ben{Enter}");
    await user.click(screen.getByRole("button", { name: /^Remove/ }));
    expect(saveButton()).not.toHaveAttribute("aria-disabled");

    await user.click(saveButton());

    expect(stored().links).toEqual([]);
    expect(saveButton()).toHaveAttribute("aria-disabled", "true");
  });
});

describe("the toast", () => {
  it("leaves by itself, and is announced again for a second save", () => {
    vi.useFakeTimers();
    setUp(1);
    fireEvent.change(field(1), { target: { value: "github.com/ben" } });
    const save = () => fireEvent.click(saveButton());
    const pass = (time: number) =>
      act(() => {
        vi.advanceTimersByTime(time);
      });

    save();
    const first = status().firstElementChild;
    pass(TOAST_MS - 1);
    save();
    expect(status()).toHaveTextContent(SAVED);
    expect(status().firstElementChild).not.toBe(first);

    pass(TOAST_MS - 1);
    expect(status()).toHaveTextContent(SAVED);
    pass(1);
    expect(status()).toBeEmptyDOMElement();
  });
});
