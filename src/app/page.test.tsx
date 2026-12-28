import { render, screen } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import LinksPage from "./page";

it("opens the outline with one h1 inside the main landmark", () => {
  render(<LinksPage />);

  expect(screen.getByRole("main")).toContainElement(
    screen.getByRole("heading", { level: 1, name: "Customize your links" }),
  );
});
