import { SITE_NAME } from "@/data";
import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import NotFound, { metadata } from "./not-found";

it("says what happened and offers exactly one way out", () => {
  render(<NotFound />);

  const main = within(screen.getByRole("main"));
  expect(main.getByRole("heading", { level: 1 })).toHaveTextContent(
    "This link goes nowhere",
  );
  const [wayOut, ...others] = screen.getAllByRole("link");
  expect(wayOut).toHaveAccessibleName(`Go to ${SITE_NAME}`);
  expect(wayOut).toHaveAttribute("href", "/");
  expect(others).toEqual([]);
});

it("never passes for another page", () => {
  expect(metadata.title).toBe(`Page not found | ${SITE_NAME}`);
  expect(metadata.alternates).toEqual({ canonical: null });
});
