import PreviewPage from "@/app/preview/page";
import { PageKeeper, Toast } from "@/components/layout";
import { PAGE_KEY } from "@/data";
import {
  account,
  changeLink,
  changeProfile,
  draft,
  saved,
  takePathAfterEntering,
  toast,
} from "@/store";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/preview",
  useRouter: () => router,
}));

const ben = {
  firstName: "Ben",
  lastName: "Wright",
  email: "ben@example.com",
  photo: null,
};
const github = {
  id: "a",
  platform: "github",
  url: "https://github.com/ben",
} as const;
const gitlab = {
  id: "b",
  platform: "gitlab",
  url: "https://gitlab.com/ben",
} as const;

beforeEach(() => {
  localStorage.clear();
  draft.setState(draft.getInitialState());
  saved.setState(saved.getInitialState());
  toast.setState(null);
  account.setState(null);
  router.push.mockClear();
  takePathAfterEntering();
});

function open(page: object = {}) {
  localStorage.setItem(PAGE_KEY, JSON.stringify(page));
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText");
  render(
    <>
      <PageKeeper />
      <PreviewPage />
      <Toast />
    </>,
  );
  return { user, writeText };
}

const heading = () => screen.getByRole("heading", { level: 1 });
const share = () => screen.getByRole("button", { name: "Share Link" });
const status = () => screen.getByRole("status");

describe("the page people will see", () => {
  it("shows who it is and where each link goes, in order", () => {
    open({ profile: ben, links: [gitlab, github] });

    expect(heading()).toHaveTextContent("Ben Wright");
    expect(screen.getByRole("main")).toContainElement(heading());
    expect(screen.getByText("ben@example.com")).toBeInTheDocument();
    expect(screen.getByText("BW")).toHaveAttribute("aria-hidden", "true");

    const links = screen
      .getAllByRole("link")
      .filter((link) => screen.getByRole("list").contains(link));
    expect(links.map((link) => link.textContent)).toEqual(["GitLab", "GitHub"]);
    expect(links[0]).toHaveAttribute("href", gitlab.url);
    expect(links[0]).toHaveAttribute("target", "_blank");
  });

  it("includes changes that are not saved yet", () => {
    open({ profile: ben, links: [github] });

    act(() => changeProfile({ firstName: "Benjamin" }));

    expect(heading()).toHaveTextContent("Benjamin Wright");
  });

  it("names a link without following it while its address is wrong", () => {
    open({ links: [github, gitlab] });

    act(() => changeLink("a", { url: "https://evil.com/ben" }));

    expect(screen.queryByRole("link", { name: "GitHub" })).toBeNull();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "GitLab" })).toBeInTheDocument();

    act(() => changeLink("a", { url: "github.com/benjamin" }));

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/benjamin",
    );
  });

  it("leaves out what is missing, but never the heading", () => {
    open({ links: [github] });

    expect(heading()).toHaveTextContent("Your page");
    expect(screen.getByRole("main")).toHaveTextContent(/^Your pageGitHub$/);
  });

  it("has no empty list when there are no links", () => {
    open({ profile: ben });

    expect(screen.queryByRole("list")).toBeNull();
  });

  it("says how to start when there is nothing at all", () => {
    open();

    expect(heading()).toHaveTextContent("Your page is empty");
    expect(
      screen.getByRole("link", { name: "Back to Editor" }),
    ).toHaveAttribute("href", "/");
  });
});

describe("Share Link", () => {
  const logIn = () =>
    act(() =>
      account.setState({ email: "me@example.com", handle: "ben-wright-4f2k" }),
    );

  it("copies the public address and says so", async () => {
    const { user, writeText } = open({ profile: ben, links: [github] });
    logIn();

    await user.click(share());

    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      "http://localhost:3000/u/ben-wright-4f2k",
    );
    expect(status()).toHaveTextContent(
      "The link has been copied to your clipboard!",
    );
  });

  it("points to where the address is when the browser refuses", async () => {
    const { user, writeText } = open({ profile: ben });
    logIn();
    writeText.mockRejectedValue(new DOMException("no", "NotAllowedError"));

    await user.click(share());

    expect(status()).toHaveTextContent(
      "Couldn’t copy the link. You can find it in Profile Details.",
    );
  });

  it("asks for an account, and comes back here afterwards", async () => {
    const { user, writeText } = open({ profile: ben });

    await user.click(share());

    expect(status()).toHaveTextContent(/^Create an account to get a link/);
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/create-account");
    expect(takePathAfterEntering()).toBe("/preview");
    expect(writeText).not.toHaveBeenCalled();
  });

  it("asks for a save first, so nobody is sent an old page", async () => {
    const { user, writeText } = open({ profile: ben });
    logIn();
    act(() => changeProfile({ email: "" }));

    await user.click(share());

    expect(status()).toHaveTextContent(/^You have unsaved changes/);
    expect(writeText).not.toHaveBeenCalled();
  });

  it("has nothing to share on an empty page", async () => {
    const { user } = open();

    await user.click(share());

    expect(status()).toHaveTextContent(/^There’s nothing to share yet/);
    expect(router.push).not.toHaveBeenCalled();
  });
});
