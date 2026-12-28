import { createStore, useStore } from "./create-store";

export const TOAST_MS = 4000;

export type ToastKind =
  | "saved"
  | "save-failed"
  | "save-first"
  | "nothing-to-share"
  | "link-copied"
  | "copy-failed"
  | "login-failed"
  | "account-failed"
  | "too-many-tries"
  | "account-first"
  | "draft-kept"
  | "save-not-sent"
  | "saved-here-only"
  | "logged-out"
  | "logout-failed"
  | "account-deleted"
  | "delete-failed";

export const toast = createStore<{ id: number; kind: ToastKind } | null>(null);

let lastId = 0;
let dismissal: ReturnType<typeof setTimeout> | undefined;

export function showToast(kind: ToastKind) {
  clearTimeout(dismissal);
  lastId += 1;
  toast.setState({ id: lastId, kind });
  dismissal = setTimeout(() => toast.setState(null), TOAST_MS);
}

export function useToast() {
  return useStore(toast);
}
