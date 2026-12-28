import { ACCOUNT_KEY, PAGE_KEY } from "@/data";
import { emptyPage, type Page } from "@/lib";
import { startServer } from "@/test/server";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  account,
  createAccount,
  deleteAccount,
  logIn,
  logOut,
  restoreAccount,
} from "./account";
import { changeProfile, draft, restorePage, saved } from "./draft";
import { savePage } from "./save-page";
import { toast } from "./toast";

const details = { email: "me@example.com", password: "correct horse" };
const pageOf = (firstName: string): Page => ({
  profile: { firstName, lastName: "Wright", email: "", photo: null },
  links: [],
});
const mine = pageOf("Mine");
const theirs = pageOf("Theirs");

let server: ReturnType<typeof startServer>;

beforeEach(() => {
  server = startServer();
  startOver();
});

function startOver() {
  localStorage.clear();
  account.setState(null);
  draft.setState(emptyPage);
  saved.setState(emptyPage);
  toast.setState(null);
}

function reload() {
  account.setState(null);
  restorePage();
  return restoreAccount();
}

const stored = () => JSON.parse(localStorage.getItem(PAGE_KEY) ?? "null");
const online = async () =>
  (await (await server.send("GET", "/api/account")).json()).page;
const saveElsewhere = (page: Page) => server.sendJson("PUT", "/api/page", page);

describe("entering an account", () => {
  it("takes the page saved in this browser along", async () => {
    void savePage(mine);

    expect(await createAccount(details)).toEqual({});

    expect(await online()).toEqual(mine);
    expect(account.getState()).toEqual({
      email: details.email,
      handle: expect.stringMatching(/^mine-wright-/),
    });
    expect(draft.getState()).toEqual(mine);
    expect(toast.getState()).toBeNull();
  });

  it("keeps unsaved changes as unsaved", async () => {
    void savePage(mine);
    changeProfile({ firstName: "Changed" });

    await createAccount(details);

    expect(await online()).toEqual(mine);
    expect(saved.getState()).toEqual(mine);
    expect(draft.getState().profile.firstName).toBe("Changed");
    expect(toast.getState()).toBeNull();
  });

  it("brings the account’s page to a browser that has none", async () => {
    await createAccount(details);
    await savePage(theirs);
    startOver();

    await logIn(details);

    expect(draft.getState()).toEqual(theirs);
    expect(saved.getState()).toEqual(theirs);
    expect(stored()).toEqual(theirs);
    expect(toast.getState()).toBeNull();
  });

  it("loses neither page when both exist", async () => {
    await createAccount(details);
    await savePage(theirs);
    startOver();
    void savePage(mine);

    await logIn(details);

    expect(draft.getState()).toEqual(mine);
    expect(saved.getState()).toEqual(theirs);
    expect(await online()).toEqual(theirs);
    expect(toast.getState()?.kind).toBe("draft-kept");

    await reload();
    expect(draft.getState()).toEqual(theirs);
  });

  it("keeps a page the server can’t use as unsaved, without a false alarm", async () => {
    const photo = "data:image/png;base64,iVBORw0KGgo=";
    const unusable = { ...mine, profile: { ...mine.profile, photo } };
    draft.setState(unusable);
    void savePage(unusable);

    await createAccount(details);

    expect(await online()).toBeNull();
    expect(saved.getState()).toEqual(emptyPage);
    expect(draft.getState()).toEqual(unusable);
    expect(toast.getState()).toBeNull();
  });

  it("never carries one account’s page into another", async () => {
    void savePage(mine);
    await createAccount(details);

    await createAccount({ ...details, email: "other@example.com" });

    expect(await online()).toBeNull();
    expect(draft.getState()).toEqual(emptyPage);
    expect(stored()).toEqual(emptyPage);
  });
});

describe("coming back", () => {
  it("asks the server nothing for someone who never logged in", async () => {
    await reload();

    expect(server.requests).not.toHaveBeenCalled();
  });

  it("knows who it is before the server answers", async () => {
    await createAccount(details);

    const isBack = reload();

    expect(account.getState()?.email).toBe(details.email);
    await isBack;
  });

  it.each(["{", "5", "null", '{"email":{"a":1}}', '{"handle":"x"}'])(
    "survives a damaged memory of it: %s",
    async (damaged) => {
      await createAccount(details);
      localStorage.setItem(ACCOUNT_KEY, damaged);

      const isBack = reload();
      expect(account.getState()).toBeNull();

      await isBack;
      expect(account.getState()?.email).toBe(details.email);
    },
  );

  it("drops a damaged address but keeps the email", async () => {
    server.requests.mockRejectedValueOnce(new TypeError("offline"));
    const { email } = details;
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ email, handle: 5 }));

    await reload();

    expect(account.getState()).toEqual({ email, handle: null });
  });

  it("picks up what was saved on another device", async () => {
    await createAccount(details);
    await savePage(mine);
    await saveElsewhere(theirs);

    await reload();

    expect(draft.getState()).toEqual(theirs);
    expect(stored()).toEqual(theirs);
  });

  it("leaves what is already being typed alone", async () => {
    await createAccount(details);
    await savePage(mine);
    await saveElsewhere(theirs);

    const isBack = reload();
    changeProfile({ firstName: "Typing" });
    await isBack;

    expect(draft.getState().profile.firstName).toBe("Typing");
    expect(saved.getState()).toEqual(theirs);
  });

  it("ignores an answer older than the latest save", async () => {
    await createAccount(details);
    await savePage(mine);
    const { promise, resolve } = Promise.withResolvers<Response>();
    server.requests.mockReturnValueOnce(promise);

    const isBack = reload();
    await savePage(theirs);
    const older = { ...account.getState(), page: pageOf("Older") };
    resolve(Response.json(older));
    await isBack;

    expect(saved.getState()).toEqual(theirs);
    expect(draft.getState()).toEqual(theirs);
  });

  it("logs out a dead session but keeps the page", async () => {
    await createAccount(details);
    await savePage(mine);
    server.forgetCookies();

    await reload();

    expect(account.getState()).toBeNull();
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
    expect(draft.getState()).toEqual(mine);
  });

  it("stays logged in while offline", async () => {
    await createAccount(details);
    server.requests.mockRejectedValueOnce(new TypeError("offline"));

    await reload();

    expect(account.getState()?.email).toBe(details.email);
  });
});

describe("saving with an account", () => {
  beforeEach(() => createAccount(details));

  it("goes online, and the first save brings the address", async () => {
    expect(account.getState()?.handle).toBeNull();

    expect(await savePage(mine)).toBe("saved");

    expect(await online()).toEqual(mine);
    expect(account.getState()?.handle).toMatch(/^mine-wright-/);
    expect(saved.getState()).toEqual(mine);
  });

  it("stays unsaved when the server can’t be reached", async () => {
    server.requests.mockRejectedValueOnce(new TypeError("offline"));
    draft.setState(mine);

    expect(await savePage(mine)).toBe("save-not-sent");

    expect(saved.getState()).toEqual(emptyPage);
    expect(draft.getState()).toEqual(mine);
  });

  it("falls back to this browser once the session is dead", async () => {
    server.forgetCookies();

    expect(await savePage(mine)).toBe("saved-here-only");

    expect(account.getState()).toBeNull();
    expect(stored()).toEqual(mine);
    expect(saved.getState()).toEqual(mine);
  });

  it("keeps what is typed while a save is on its way", async () => {
    draft.setState(mine);

    const isSaved = savePage({ profile: mine.profile });
    changeProfile({ firstName: "Later" });
    await isSaved;

    expect(saved.getState()).toEqual(mine);
    expect(draft.getState().profile.firstName).toBe("Later");
  });

  it("works where the browser blocks storage", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });

    const links: Page["links"] = [
      { id: "a", platform: "github", url: "https://github.com/me" },
    ];

    expect(await savePage({ profile: mine.profile })).toBe("saved");
    expect(await savePage({ links })).toBe("saved");

    expect(saved.getState()).toEqual({ ...mine, links });
    expect(await online()).toEqual({ ...mine, links });
  });
});

describe("leaving", () => {
  beforeEach(async () => {
    await createAccount(details);
    await savePage(mine);
  });

  it.each([
    ["logging out", logOut, "logged-out", 1],
    ["deleting the account", deleteAccount, "account-deleted", 0],
  ])("%s empties this browser", async (_, leave, outcome, accounts) => {
    expect(await leave()).toBe(outcome);

    expect(account.getState()).toBeNull();
    expect(localStorage.getItem(ACCOUNT_KEY)).toBeNull();
    expect(stored()).toEqual(emptyPage);
    expect(draft.getState()).toEqual(emptyPage);
    expect(server.count("accounts")).toBe(accounts);
    expect((await server.send("GET", "/api/account")).status).toBe(401);
  });

  it.each([
    [logOut, "logout-failed"],
    [deleteAccount, "delete-failed"],
  ])(
    "changes nothing when the server can’t be reached",
    async (leave, outcome) => {
      server.requests.mockRejectedValueOnce(new TypeError("offline"));

      expect(await leave()).toBe(outcome);

      expect(account.getState()?.email).toBe(details.email);
      expect(stored()).toEqual(mine);
    },
  );

  it("can’t delete with a dead session, and keeps the page", async () => {
    server.forgetCookies();

    expect(await deleteAccount()).toBe("logged-out");

    expect(server.count("accounts")).toBe(1);
    expect(account.getState()).toBeNull();
    expect(stored()).toEqual(mine);
  });
});
