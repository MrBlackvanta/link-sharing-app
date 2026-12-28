import {
  emptyProfile,
  withChangedLink,
  withMovedLink,
  withNewLink,
  withoutLink,
  type LinkChanges,
  type Profile,
  type ProfileLink,
} from "@/lib";
import { createStore, useStore } from "./create-store";

type Draft = {
  profile: Profile;
  links: ProfileLink[];
};

export const draft = createStore<Draft>({ profile: emptyProfile, links: [] });

export function useDraft() {
  return useStore(draft);
}

function setLinks(change: (links: ProfileLink[]) => ProfileLink[]) {
  const current = draft.getState();
  draft.setState({ ...current, links: change(current.links) });
}

export function addLink() {
  setLinks((links) => withNewLink(links, crypto.randomUUID()));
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
