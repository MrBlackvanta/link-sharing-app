import ProfilePage from "@/app/(editor)/profile/page";
import { PageKeeper, Toast } from "@/components/layout";
import { startAnimatingChanges } from "@/components/motion";
import { emptyPage } from "@/lib";
import {
  account,
  changeProfile,
  createAccount,
  draft,
  saved,
  savePage,
  toast,
} from "@/store";
import { installLayout, movesOf } from "@/test/animations";
import { startServer } from "@/test/server";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const EMAIL = "me@example.com";
const ben = {
  firstName: "Ben",
  lastName: "Wright",
  email: "",
  photo: null,
};

let server: ReturnType<typeof startServer>;

beforeEach(() => {
  server = startServer();
  localStorage.clear();
  account.setState(null);
  draft.setState(emptyPage);
  saved.setState(emptyPage);
  toast.setState(null);
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
  });
});

async function open({ isLoggedIn }: { isLoggedIn: boolean }) {
  if (isLoggedIn) {
    await createAccount({ email: EMAIL, password: "correct horse" });
    await savePage({ profile: ben });
  }
  render(
    <>
      <PageKeeper />
      <ProfilePage />
      <Toast />
    </>,
  );
  await act(async () => {});
  return userEvent.setup();
}

const card = () => within(screen.getByRole("region", { name: "Account" }));
const press = (name: string) => card().getByRole("button", { name });
const status = () => screen.getByRole("status");
const save = () => screen.getByRole("button", { name: /^Sav/ });

describe("without an account", () => {
  it("recognises you on the next visit", async () => {
    await createAccount({ email: EMAIL, password: "correct horse" });
    account.setState(null);

    await open({ isLoggedIn: false });

    expect(screen.getByText(EMAIL)).toBeInTheDocument();
  });

  it("says where the page is kept and offers a login", async () => {
    await open({ isLoggedIn: false });

    expect(card().getByText(/saved in this browser only/)).toBeInTheDocument();
    expect(card().getByRole("link", { name: "Login" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(card().queryByRole("button")).toBeNull();
  });
});

describe("with an account", () => {
  it("shows whose it is and links to the public page", async () => {
    await open({ isLoggedIn: true });

    expect(card().getByText(EMAIL)).toBeInTheDocument();
    const link = card().getByRole("link");
    expect(link).toHaveAccessibleName(/^\/u\/ben-wright-/);
    expect(link).toHaveAttribute("href", link.textContent);
  });

  it("logs out at once when everything is saved", async () => {
    const user = await open({ isLoggedIn: true });

    await user.click(press("Log out"));

    expect(status()).toHaveTextContent("You’re logged out.");
    expect(screen.getByRole("textbox", { name: "First name" })).toHaveValue("");
    expect(card().getByRole("link", { name: "Login" })).toBeInTheDocument();
  });

  it("asks first when changes would be lost", async () => {
    const user = await open({ isLoggedIn: true });
    act(() => changeProfile({ firstName: "Changed" }));

    await user.click(press("Log out"));
    const dialog = screen.getByRole("dialog", {
      name: "Log out without saving?",
    });
    expect(dialog).toHaveAccessibleDescription(/aren’t saved yet/);

    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(account.getState()).not.toBeNull();

    await user.click(press("Log out"));
    await user.click(within(dialog).getByRole("button", { name: "Log out" }));
    expect(status()).toHaveTextContent("You’re logged out.");
  });

  it("deletes the account only after a second yes", async () => {
    const user = await open({ isLoggedIn: true });

    await user.click(press("Delete account"));
    expect(server.count("accounts")).toBe(1);

    const dialog = screen.getByRole("dialog", { name: "Delete your account?" });
    expect(dialog).toHaveAccessibleDescription(/You can’t undo this/);
    await user.click(
      within(dialog).getByRole("button", { name: "Delete account" }),
    );

    expect(server.count("accounts")).toBe(0);
    expect(status()).toHaveTextContent("Your account and your page are gone.");
  });

  it("closes the dialog on a failure, so the reason can be read", async () => {
    const user = await open({ isLoggedIn: true });
    await user.click(press("Delete account"));
    server.requests.mockRejectedValueOnce(new TypeError("offline"));

    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Delete account",
      }),
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(status()).toHaveTextContent(/^Couldn’t delete it/);
  });
});

describe("the card’s motion", () => {
  it("cross-fades from one account to none", async () => {
    installLayout();
    const user = await open({ isLoggedIn: true });
    startAnimatingChanges();
    const whose = screen.getByText(EMAIL).parentElement!;

    await user.click(press("Log out"));

    expect(movesOf(whose)).toMatchObject([{ opacity: [1, 0] }]);
    const login = card().getByRole("link", { name: "Login" });
    expect(movesOf(login)).toEqual([{ opacity: [0, 1] }]);
  });

  it("ignores a press on a dialog that is already closing", async () => {
    const user = await open({ isLoggedIn: true });
    await user.click(press("Delete account"));
    const dialog = screen.getByRole<HTMLDialogElement>("dialog");
    const confirm = within(dialog).getByRole("button", {
      name: "Delete account",
    });
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));

    fireEvent.click(confirm);
    await act(async () => {});

    expect(screen.getByText(EMAIL)).toBeInTheDocument();
  });
});

describe("saving online", () => {
  it("says so while it takes, and sends one request for two presses", async () => {
    const user = await open({ isLoggedIn: true });
    const { promise, resolve } = Promise.withResolvers<Response>();
    server.requests.mockClear();
    server.requests.mockReturnValueOnce(promise);

    await user.click(save());
    expect(save()).toHaveAccessibleName("Saving…");
    expect(save()).toHaveAttribute("aria-disabled", "true");
    expect(save()).toHaveFocus();
    expect(status()).toBeEmptyDOMElement();
    await user.click(save());
    expect(server.requests).toHaveBeenCalledOnce();

    await act(async () => {
      resolve(new Response(null, { status: 500 }));
      await promise;
    });
    expect(save()).toHaveAccessibleName("Save");
    expect(status()).toHaveTextContent(/^Couldn’t save. Check/);
  });

  it("never waits without an account", async () => {
    const user = await open({ isLoggedIn: false });
    act(() => changeProfile(ben));

    await user.click(save());

    expect(server.requests).not.toHaveBeenCalled();
    expect(status()).toHaveTextContent(/successfully saved/);
  });
});
