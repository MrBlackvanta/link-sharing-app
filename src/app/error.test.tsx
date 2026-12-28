import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vite-plus/test";
import PageError from "./error";

it("explains itself and tries again in place", async () => {
  const reset = vi.fn();
  render(<PageError error={new Error("boom")} reset={reset} />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Something went wrong",
  );
  expect(screen.queryByText(/boom/)).toBeNull();
  expect(screen.queryByRole("link")).toBeNull();

  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(reset).toHaveBeenCalledOnce();
});
