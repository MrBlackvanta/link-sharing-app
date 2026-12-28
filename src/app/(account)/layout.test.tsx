import { SITE_NAME } from "@/data";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vite-plus/test";
import AccountLayout from "./layout";

it("leads back to the editor from the logo", () => {
  render(<AccountLayout>form</AccountLayout>);

  expect(screen.getByRole("link", { name: SITE_NAME })).toHaveAttribute(
    "href",
    "/",
  );
});
