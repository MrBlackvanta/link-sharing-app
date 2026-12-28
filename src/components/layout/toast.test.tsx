import { startAnimatingChanges } from "@/components/motion";
import { showToast, toast, TOAST_MS } from "@/store";
import { installLayout, movesOf } from "@/test/animations";
import { act, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vite-plus/test";
import Toast from "./toast";

const RISE = { opacity: [0, 1], translate: ["0 16px", "0 0"] };
const DROP = { opacity: [1, 0], translate: ["0 0", "0 8px"] };

beforeEach(() => {
  vi.useFakeTimers();
  toast.setState(null);
  startAnimatingChanges();
  installLayout();
});

const status = () => screen.getByRole("status");

it("rises, waits to be read, then drops away", () => {
  render(<Toast />);

  act(() => showToast("saved"));
  const message = status().firstElementChild!;
  expect(movesOf(message)).toEqual([RISE]);

  act(() => {
    vi.advanceTimersByTime(TOAST_MS);
  });
  expect(status()).toBeEmptyDOMElement();
  expect(movesOf(message)).toEqual([RISE, DROP]);
});

it("makes way for the next message", () => {
  render(<Toast />);
  act(() => showToast("link-copied"));
  const first = status().firstElementChild!;

  act(() => showToast("link-copied"));

  expect(status().children).toHaveLength(1);
  expect(movesOf(first)).toEqual([RISE, DROP]);
  expect(movesOf(status().firstElementChild!)).toEqual([RISE]);
});
