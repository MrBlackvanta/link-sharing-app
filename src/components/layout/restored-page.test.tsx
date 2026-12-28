import { PAGE_KEY } from "@/data";
import { addLink } from "@/store";
import { played } from "@/test/animations";
import { EditorPhone } from "@/views/editor";
import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vite-plus/test";
import PageKeeper from "./page-keeper";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

it("puts the saved links back without a show, then animates what follows", async () => {
  const links = [
    { id: "a", platform: "github", url: "https://github.com/ben" },
  ];
  localStorage.setItem(PAGE_KEY, JSON.stringify({ links }));
  render(
    <>
      <PageKeeper />
      <EditorPhone />
    </>,
  );
  expect(screen.getByText("GitHub")).toBeInTheDocument();
  expect(played).toEqual([]);

  await act(() => new Promise(requestAnimationFrame));
  act(() => addLink());

  expect(played).not.toEqual([]);
});
