import { render, screen, within } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import EditorLayout from "./layout";
import LinksPage from "./page";
import ProfilePage from "./profile/page";

vi.mock("next/navigation", () => ({ usePathname: vi.fn() }));

const pages = [
  {
    path: "/",
    href: "/",
    tab: "Links",
    heading: "Customize your links",
    Page: LinksPage,
  },
  {
    path: "/profile",
    href: "/profile",
    tab: "Profile Details",
    heading: "Profile Details",
    Page: ProfilePage,
  },
  {
    path: "/profile/",
    href: "/profile",
    tab: "Profile Details",
    heading: "Profile Details",
    Page: ProfilePage,
  },
];

describe.each(pages)(
  "the editor on $path",
  ({ path, href, tab, heading, Page }) => {
    beforeEach(() => {
      vi.mocked(usePathname).mockReturnValue(path);
      render(
        <EditorLayout>
          <Page />
        </EditorLayout>,
      );
    });

    it("puts the only h1 inside the main landmark", () => {
      const headings = screen.getAllByRole("heading", { level: 1 });

      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent(heading);
      expect(screen.getByRole("main")).toContainElement(headings[0]);
    });

    it("marks only its own tab as the current page", () => {
      const nav = screen.getByRole("navigation", { name: "Editor" });
      const current = within(nav)
        .getAllByRole("link")
        .filter((link) => link.getAttribute("aria-current") === "page");

      expect(current).toHaveLength(1);
      expect(current[0]).toHaveAccessibleName(tab);
      expect(current[0]).toHaveAttribute("href", href);
    });

    it("names every header link even where only its icon shows", () => {
      const names = within(screen.getByRole("banner"))
        .getAllByRole("link")
        .map((link) => link.textContent);

      expect(names).toEqual(["Links", "Profile Details", "Preview"]);
    });

    it("keeps the phone in its own landmark, outside main", () => {
      const phone = screen.getByRole("complementary", {
        name: "Phone preview",
      });

      expect(screen.getByRole("main")).not.toContainElement(phone);
    });
  },
);
