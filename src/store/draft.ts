import { PAGE_KEY } from "@/data";
import {
  emptyPage,
  isSamePage,
  parsePage,
  withChangedLink,
  withMovedLink,
  withNewLink,
  withoutLink,
  type LinkChanges,
  type Page,
  type Profile,
  type ProfileLink,
} from "@/lib";
import { createStore, useStore } from "./create-store";
import { readStorage, writeStorage } from "./storage";

export const draft = createStore<Page>(emptyPage);
export const saved = createStore<Page>(emptyPage);

export function useDraft() {
  return useStore(draft);
}

export function useSaved() {
  return useStore(saved);
}

export function useHasUnsavedChanges() {
  return !isSamePage(useDraft(), useSaved());
}

export function restorePage() {
  const page = parsePage(readStorage(PAGE_KEY));
  saved.setState(page);
  draft.setState(page);
}

export function savePage(changes: Partial<Page>) {
  const page = { ...parsePage(readStorage(PAGE_KEY)), ...changes };
  if (!writeStorage(PAGE_KEY, JSON.stringify(page))) return false;
  saved.setState(page);
  draft.setState({ ...draft.getState(), ...changes });
  return true;
}

export function changeProfile(changes: Partial<Profile>) {
  const current = draft.getState();
  draft.setState({ ...current, profile: { ...current.profile, ...changes } });
}

function setLinks(change: (links: ProfileLink[]) => ProfileLink[]) {
  const current = draft.getState();
  draft.setState({ ...current, links: change(current.links) });
}

export function addLink() {
  setLinks((links) => withNewLink(links, newId()));
}

export function removeLink(id: string) {
  setLinks((links) => withoutLink(links, id));
}

export function changeLink(id: string, changes: LinkChanges) {
  setLinks((links) => withChangedLink(links, id, changes));
}

export function moveLink(id: string, to: number) {
  setLinks((links) => withMovedLink(links, id, to));
}

function newId() {
  const [first, second] = crypto.getRandomValues(new Uint32Array(2));
  return `${first.toString(36)}${second.toString(36)}`;
}
