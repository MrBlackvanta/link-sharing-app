import { SERVED_PAGE_ID } from "@/data";
import type { Page } from "@/lib";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import ProfileCard from "./profile-card";

const page: Page = {
  profile: { firstName: "Ben", lastName: "Wright", email: "", photo: null },
  links: [{ id: "a", platform: "github", url: "https://github.com/ben" }],
};

beforeEach(() => vi.resetModules());
afterEach(() => document.body.replaceChildren());

async function load() {
  const { default: ServedPage } = await import("./served-page");
  return <ServedPage>nobody</ServedPage>;
}

it("takes over the page the server drew, without redrawing it", async () => {
  const errors = vi.spyOn(console, "error");
  const container = document.createElement("div");
  container.innerHTML = renderToString(<ProfileCard {...page} />);
  const data = document.createElement("script");
  data.type = "application/json";
  data.id = SERVED_PAGE_ID;
  data.textContent = JSON.stringify(page);
  document.body.append(container, data);
  const link = screen.getByRole("link", { name: "GitHub" });

  render(await load(), { container, hydrate: true });

  expect(screen.getByRole("link", { name: "GitHub" })).toBe(link);
  expect(errors).not.toHaveBeenCalled();
});

it("shows what it was given when the server sent nothing", async () => {
  render(await load());

  expect(screen.getByText("nobody")).toBeInTheDocument();
});
