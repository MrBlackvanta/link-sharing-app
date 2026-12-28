import { PAGE_KEY } from "@/data";
import { parsePage, sendPage, type Page } from "@/lib";
import {
  account,
  forgetAccount,
  isLoggedOut,
  rememberAccount,
} from "./account";
import { draft, keepSaved, saved, writePage } from "./draft";
import { readStorage } from "./storage";
import type { ToastKind } from "./toast";

export function savePage(
  changes: Partial<Page>,
): ToastKind | Promise<ToastKind> {
  const stored = readStorage(PAGE_KEY);
  const page = {
    ...(stored ? parsePage(stored) : saved.getState()),
    ...changes,
  };
  const submitted = draft.getState();

  function saveHere(success: ToastKind): ToastKind {
    if (!writePage(page)) return "save-failed";
    saved.setState(page);
    settleDraft(submitted, changes);
    return success;
  }

  async function saveToAccount(): Promise<ToastKind> {
    try {
      rememberAccount(await sendPage(page));
    } catch (error) {
      if (!isLoggedOut(error)) return "save-not-sent";
      forgetAccount();
      return saveHere("saved-here-only");
    }
    keepSaved(page);
    settleDraft(submitted, changes);
    return "saved";
  }

  return account.getState() ? saveToAccount() : saveHere("saved");
}

function settleDraft(submitted: Page, { profile, links }: Partial<Page>) {
  const current = draft.getState();
  const isProfileSettled = profile && current.profile === submitted.profile;
  const areLinksSettled = links && current.links === submitted.links;
  draft.setState({
    profile: isProfileSettled ? profile : current.profile,
    links: areLinksSettled ? links : current.links,
  });
}
