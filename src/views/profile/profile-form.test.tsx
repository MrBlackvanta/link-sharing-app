import { PageKeeper, Toast } from "@/components/layout";
import { startAnimatingChanges } from "@/components/motion";
import { PAGE_KEY } from "@/data";
import { changeProfile, draft, saved, toast } from "@/store";
import { installLayout, movesOf } from "@/test/animations";
import { STORED_PHOTO, stubPhotos } from "@/test/photos";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vite-plus/test";
import ProfileForm from "./profile-form";

const SAVED = "Your changes have been successfully saved!";
const ben = {
  firstName: "Ben",
  lastName: "Wright",
  email: "ben@example.com",
  photo: null,
};

const ui = (
  <>
    <PageKeeper />
    <ProfileForm />
    <Toast />
  </>
);

let decodeAs: ReturnType<typeof stubPhotos>["decodeAs"];

beforeEach(() => {
  localStorage.clear();
  draft.setState(draft.getInitialState());
  saved.setState(saved.getInitialState());
  toast.setState(null);
  ({ decodeAs } = stubPhotos());
});

function setUp(profile = {}) {
  render(ui);
  act(() => changeProfile(profile));
  return userEvent.setup();
}

const field = (name: string) => screen.getByRole("textbox", { name });
const press = (name: string) => screen.getByRole("button", { name });
const removeButton = () => screen.queryByRole("button", { name: /^Remove/ });
const upload = () => screen.getByLabelText(/Upload Image|Change Image/);
const stored = () => JSON.parse(localStorage.getItem(PAGE_KEY) ?? "null");
const status = () => screen.getByRole("status");
const photoFile = () => new File(["photo"], "ben.png", { type: "image/png" });

describe("saving the profile", () => {
  it("stores it trimmed, and says so", async () => {
    const user = setUp();
    await user.type(field("First name"), " Ben ");
    await user.type(field("Last name"), "Wright");
    await user.type(field("Email"), "ben@example.com ");

    await user.click(press("Save"));

    expect(status()).toHaveTextContent(SAVED);
    expect(stored().profile).toEqual(ben);
    expect(field("First name")).toHaveValue("Ben");
  });

  it("needs no email", async () => {
    const user = setUp({ ...ben, email: "" });

    await user.type(field("Last name"), "{Enter}");

    expect(status()).toHaveTextContent(SAVED);
    expect(field("Email")).not.toBeRequired();
  });

  it("keeps links that another tab saved in the meantime", async () => {
    const user = setUp(ben);
    const links = [
      { id: "a", platform: "github", url: "https://github.com/b" },
    ];
    localStorage.setItem(PAGE_KEY, JSON.stringify({ links }));

    await user.click(press("Save"));

    expect(stored()).toEqual({ profile: ben, links });
  });
});

describe("turning a save down", () => {
  it("asks for both names and goes to the first", async () => {
    const user = setUp({ firstName: "  " });

    await user.click(press("Save"));

    for (const name of ["First name", "Last name"]) {
      expect(field(name)).toBeRequired();
      expect(field(name)).toHaveAttribute("aria-invalid", "true");
      expect(field(name)).toHaveAccessibleDescription("Can’t be empty");
    }
    expect(field("Email")).not.toHaveAttribute("aria-invalid");
    expect(field("First name")).toHaveFocus();
    expect(status()).toBeEmptyDOMElement();
    expect(stored()).toBeNull();
  });

  it("drops only the complaint about the field being changed", async () => {
    const user = setUp({ email: "ben" });
    await user.click(press("Save"));
    expect(field("Email")).toHaveAccessibleDescription(
      "Please check the email",
    );

    await user.type(field("First name"), "B{Backspace}");
    expect(field("First name")).not.toHaveAttribute("aria-invalid");
    expect(field("Last name")).toHaveAttribute("aria-invalid", "true");

    await user.click(press("Save"));
    expect(field("First name")).toHaveAttribute("aria-invalid", "true");
  });
});

describe("the photo", () => {
  it("is taken, and saved with the rest", async () => {
    const user = setUp(ben);
    expect(upload()).toHaveAccessibleName("+ Upload Image");

    await user.upload(upload(), photoFile());

    expect(await screen.findByLabelText("Change Image")).toBe(upload());
    expect(stored()).toBeNull();
    await user.click(press("Save"));
    expect(stored().profile.photo).toBe(STORED_PHOTO);
  });

  it("stays as it was when the new one is too large", async () => {
    const user = setUp({ ...ben, photo: STORED_PHOTO });
    decodeAs({ width: 4032, height: 3024 });

    await user.upload(upload(), photoFile());

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("4032x3024px");
    expect(upload()).toHaveAccessibleDescription(alert.textContent);
    expect(draft.getState().profile.photo).toBe(STORED_PHOTO);
  });

  it("repeats the complaint for the same file, and drops it for a good one", async () => {
    const user = setUp();
    decodeAs({ width: 4032, height: 3024 });
    await user.upload(upload(), photoFile());
    const first = await screen.findByRole("alert");

    await user.upload(upload(), photoFile());
    expect(await screen.findByRole("alert")).not.toBe(first);

    decodeAs({ width: 400, height: 400 });
    await user.upload(upload(), photoFile());
    await screen.findByLabelText("Change Image");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("can be removed, leaving the keyboard on the upload", async () => {
    const user = setUp({ ...ben, photo: STORED_PHOTO });
    decodeAs({ width: 4032, height: 3024 });
    await user.upload(upload(), photoFile());
    await screen.findByRole("alert");

    await user.click(removeButton()!);

    expect(draft.getState().profile.photo).toBeNull();
    expect(upload()).toHaveFocus();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(removeButton()).not.toBeInTheDocument();
  });
});

describe("the photo’s motion", () => {
  it("fades in and out of the box, and leaves its button time to follow", async () => {
    installLayout();
    const user = setUp(ben);
    startAnimatingChanges();

    await user.upload(upload(), photoFile());
    const button = await screen.findByRole("button", { name: /^Remove/ });
    const photo = upload()
      .closest("label")!
      .querySelector("img")!.parentElement!;
    expect(movesOf(photo)).toEqual([{ opacity: [0, 1] }]);
    expect(movesOf(button)).toEqual([{ opacity: [0, 1] }]);

    await user.click(button);
    expect(movesOf(photo)[1]).toMatchObject({ opacity: [1, 0] });
    expect(movesOf(button)[1]).toMatchObject({ opacity: [1, 0] });
  });
});

describe("opening the page", () => {
  it("shows what was saved", () => {
    localStorage.setItem(PAGE_KEY, JSON.stringify({ profile: ben }));

    setUp();

    expect(field("First name")).toHaveValue("Ben");
    expect(field("Email")).toHaveValue("ben@example.com");
  });

  it("keeps what was typed before the page was ready", () => {
    localStorage.setItem(PAGE_KEY, JSON.stringify({ profile: ben }));
    const container = document.createElement("div");
    container.innerHTML = renderToString(ui);
    document.body.append(container);
    (field("First name") as HTMLInputElement).value = "Benjamin";

    render(ui, { container, hydrate: true });

    expect(field("First name")).toHaveValue("Benjamin");
    expect(field("Last name")).toHaveValue("Wright");
    expect(draft.getState().profile.firstName).toBe("Benjamin");
  });
});
