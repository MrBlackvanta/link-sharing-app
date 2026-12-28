import { startAnimatingChanges } from "@/components/motion";
import { platforms, type PlatformId } from "@/data";
import { emptyProfile, type ProfileLink } from "@/lib";
import { installLayout, movesOf } from "@/test/animations";
import { render, screen, within } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vite-plus/test";
import EditorPhone from "./editor-phone";
import PhonePreview from "./phone-preview";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const blankMessage = /your page is empty/i;

function toLinks(ids: PlatformId[]): ProfileLink[] {
  return ids.map((platform, index) => ({
    id: `${platform}-${index}`,
    platform,
    url: "",
  }));
}

function slots() {
  const list = screen.getByRole("list", { hidden: true });
  const all = within(list).getAllByRole("listitem", { hidden: true });
  return { all: all.length, empty: all.filter((slot) => !slot.textContent) };
}

describe("PhonePreview", () => {
  it("lists every platform by name, in the order given", () => {
    const links = toLinks(platforms.map(({ id }) => id).reverse());

    render(
      <PhonePreview profile={emptyProfile} links={links} showEmptySlots />,
    );

    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(platforms.map(({ name }) => name).reverse());
  });

  it.each([
    [0, 5],
    [1, 4],
    [5, 0],
    [7, 0],
  ])("tops %i links up with %i grey slots", (linkCount, emptyCount) => {
    const ids = platforms.slice(0, linkCount).map(({ id }) => id);

    render(
      <PhonePreview
        profile={emptyProfile}
        links={toLinks(ids)}
        showEmptySlots
      />,
    );

    const { all, empty } = slots();
    expect(empty).toHaveLength(emptyCount);
    expect(all).toBe(linkCount + emptyCount);
    for (const slot of empty) {
      expect(slot).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("says the page is empty until there is something on it", () => {
    const { rerender } = render(
      <PhonePreview profile={emptyProfile} links={[]} showEmptySlots />,
    );
    expect(screen.getByText(blankMessage)).toBeInTheDocument();

    const filled = [
      { profile: emptyProfile, links: toLinks(["github"]) },
      { profile: { ...emptyProfile, lastName: "Wright" }, links: [] },
      { profile: { ...emptyProfile, email: "ben@example.com" }, links: [] },
      { profile: { ...emptyProfile, photo: "/ben.jpg" }, links: [] },
    ];
    for (const props of filled) {
      rerender(<PhonePreview {...props} showEmptySlots />);
      expect(screen.queryByText(blankMessage)).not.toBeInTheDocument();
    }
  });

  it("stands the initials in for a missing photo, and drops them for a real one", () => {
    const profile = {
      firstName: "Ben",
      lastName: "Wright",
      email: "ben@example.com",
      photo: null,
    };
    const { container, rerender } = render(
      <PhonePreview profile={profile} links={[]} showEmptySlots={false} />,
    );
    expect(screen.getByText("Ben Wright")).toBeInTheDocument();
    expect(screen.getByText("ben@example.com")).toBeInTheDocument();
    expect(screen.getByText("BW")).toHaveAttribute("aria-hidden", "true");

    rerender(
      <PhonePreview
        profile={{ ...profile, photo: "/ben.jpg" }}
        links={[]}
        showEmptySlots={false}
      />,
    );
    expect(screen.queryByText("BW")).not.toBeInTheDocument();
    expect(container.querySelector("img")).toHaveAttribute("src", "/ben.jpg");
  });

  it("lets the keyboard into the list only once it has to scroll", () => {
    const ids = platforms.map(({ id }) => id);
    const { rerender } = render(
      <PhonePreview
        profile={emptyProfile}
        links={toLinks(ids.slice(0, 5))}
        showEmptySlots
      />,
    );
    expect(screen.getByRole("list")).not.toHaveAttribute("tabindex");

    rerender(
      <PhonePreview
        profile={emptyProfile}
        links={toLinks(ids.slice(0, 6))}
        showEmptySlots
      />,
    );
    expect(screen.getByRole("list")).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("list")).toHaveAccessibleName("Links on your page");
  });
});

it("fades the grey slots when the editor moves to another tab", () => {
  startAnimatingChanges();
  installLayout();
  const props = { profile: emptyProfile, links: toLinks(["github"]) };
  const { rerender } = render(<PhonePreview {...props} showEmptySlots />);
  const [link, slot] = within(screen.getByRole("list")).getAllByRole(
    "listitem",
    { hidden: true },
  );

  rerender(<PhonePreview {...props} showEmptySlots={false} />);

  expect(movesOf(slot)).toMatchObject([{ opacity: [1, 0] }]);
  expect(movesOf(link)).toEqual([]);
});

it("fades from the initials to the photo", () => {
  startAnimatingChanges();
  installLayout();
  const ben = { ...emptyProfile, firstName: "Ben", lastName: "Wright" };
  const { container, rerender } = render(
    <PhonePreview profile={ben} links={[]} showEmptySlots />,
  );
  const letters = screen.getByText("BW");

  rerender(
    <PhonePreview
      profile={{ ...ben, photo: "/ben.jpg" }}
      links={[]}
      showEmptySlots
    />,
  );

  expect(movesOf(letters)).toMatchObject([{ opacity: [1, 0] }]);
  expect(movesOf(container.querySelector("img")!)).toEqual([
    { opacity: [0, 1] },
  ]);
});

describe("EditorPhone", () => {
  it.each([
    ["/", 5],
    ["/profile", 0],
  ])("on %s shows %i grey slots", (path, emptyCount) => {
    vi.mocked(usePathname).mockReturnValue(path);

    render(<EditorPhone />);

    const list = screen.getByRole("list", { hidden: true });
    expect(
      within(list).queryAllByRole("listitem", { hidden: true }),
    ).toHaveLength(emptyCount);
  });
});
