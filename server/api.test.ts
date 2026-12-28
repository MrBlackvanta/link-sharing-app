import { startServer } from "@/test/server";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const EMAIL = "ben@example.com";
const PASSWORD = "correct horse";
const details = { email: EMAIL, password: PASSWORD };
const JPEG = "data:image/jpeg;base64,/9j/4AAQ";

const page = {
  profile: { firstName: "Ben", lastName: "Wright", email: "", photo: null },
  links: [{ id: "a", platform: "github", url: "github.com/ben" }],
};
const storedPage = {
  ...page,
  links: [{ ...page.links[0], url: "https://github.com/ben" }],
};

let server: ReturnType<typeof startServer>;

beforeEach(() => {
  server = startServer();
});

async function signUp(body: object = {}) {
  const response = await server.sendJson("POST", "/api/account", {
    ...details,
    ...body,
  });
  return { status: response.status, account: await response.json() };
}

const statusOf = async (response: Promise<Response>) => (await response).status;

const signUpFrom = (address: string, email = EMAIL) =>
  statusOf(
    server.send("POST", "/api/account", {
      body: JSON.stringify({ ...details, email }),
      headers: { "cf-connecting-ip": address },
    }),
  );

describe("creating an account", () => {
  it("logs in with a cookie scripts can’t read, and stores no password", async () => {
    const response = await server.sendJson("POST", "/api/account", details);

    expect(await response.json()).toEqual({
      email: EMAIL,
      handle: null,
      page: null,
    });
    expect(response.headers.get("set-cookie")).toMatch(
      /^__Host-devlinks=[\da-f]{64}; Max-Age=2592000; Path=\/; Secure; HttpOnly; SameSite=Lax$/,
    );
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(JSON.stringify(server.dump("accounts"))).not.toContain(PASSWORD);

    const [, token] = server.readCookie().split("=");
    expect(JSON.stringify(server.dump("sessions"))).not.toContain(token);
  });

  it("keeps the page made before the account, at an address named after it", async () => {
    const { account } = await signUp({ page });

    expect(account.handle).toMatch(/^ben-wright-[a-z0-9]{4}$/);
    expect(account.page).toEqual(storedPage);
  });

  it("still opens the account when that page can’t be used", async () => {
    const evil = { ...page.links[0], url: "https://evil.example/ben" };

    const { status, account } = await signUp({
      page: { ...page, links: [evil] },
    });

    expect(status).toBe(200);
    expect(account).toEqual({ email: EMAIL, handle: null, page: null });
  });

  it("refuses an email that is taken, however it is written", async () => {
    await signUp();

    expect(await signUp({ email: ` ${EMAIL.toUpperCase()} ` })).toMatchObject({
      status: 409,
    });
    expect(server.count("accounts")).toBe(1);
  });

  it.each([
    ["a bad email", { email: "ben" }],
    ["a short password", { password: "1234567" }],
    ["no password", { password: undefined }],
    ["an email that isn’t text", { email: 1 }],
    ["an email too long to exist", { email: `${"b".repeat(250)}@example.com` }],
  ])("refuses %s", async (_, body) => {
    expect((await signUp(body)).status).toBe(400);
    expect(server.count("accounts")).toBe(0);
  });

  it("stops after ten from one address in a day", async () => {
    for (let index = 0; index < 10; index += 1) {
      expect((await signUp({ email: `${index}@example.com` })).status).toBe(
        200,
      );
    }
    expect((await signUp()).status).toBe(429);

    vi.useFakeTimers({ now: Date.now() + 24 * 60 * 60_000, toFake: ["Date"] });
    expect((await signUp()).status).toBe(200);
    vi.useRealTimers();
  });

  it("counts a whole home network as one address", async () => {
    for (let index = 0; index < 10; index += 1) {
      await signUpFrom(`2a02:908:1:2::${index}`, `${index}@example.com`);
    }
    expect(await signUpFrom("2a02:908:1:2:3:4:5:6")).toBe(429);
    expect(await signUpFrom("2a02:908:1:3::1")).toBe(200);
  });

  it("never lets one address use up the day for everyone", async () => {
    for (let index = 0; index < 310; index += 1) {
      await signUpFrom("203.0.113.1", `${index}@example.com`);
    }
    expect(await signUpFrom("203.0.113.2")).toBe(200);
  });
});

describe("logging in and out", () => {
  const logIn = (body: object = {}) =>
    server.sendJson("POST", "/api/session", { ...details, ...body });

  beforeEach(async () => {
    await signUp();
    server.forgetCookies();
  });

  it("opens the account, whatever the case of the email", async () => {
    const response = await logIn({ email: "BEN@example.com" });

    expect(await response.json()).toMatchObject({ email: EMAIL });
    expect(await statusOf(server.send("GET", "/api/account"))).toBe(200);
  });

  it("answers a wrong password and an unknown email the same way", async () => {
    const wrong = await logIn({ password: "wrong password" });
    const unknown = await logIn({ email: "nobody@example.com" });

    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(await wrong.text()).toBe(await unknown.text());
    expect(wrong.headers.has("set-cookie")).toBe(false);
  });

  it("works as hard for an unknown email, so timing gives nothing away", async () => {
    const derive = vi.spyOn(crypto.subtle, "deriveBits");
    await logIn({ password: "wrong password" });
    await logIn({ email: "nobody@example.com" });

    const [[known], [unknown]] = derive.mock.calls;
    expect(unknown).toMatchObject({ iterations: 100_000 });
    expect(known).toMatchObject({ iterations: 100_000 });
  });

  it("refuses a password that isn’t text", async () => {
    expect(await statusOf(logIn({ password: 12_345_678 }))).toBe(400);
  });

  it("fills an account that has no page, and never replaces one that has", async () => {
    const filled = await (await logIn({ page })).json();
    expect(filled.page).toEqual(storedPage);

    const other = { ...page, links: [] };
    const again = await (await logIn({ page: other })).json();
    expect(again).toEqual(filled);
  });

  it("stops guessing after ten tries, and forgets them after a login", async () => {
    const guess = () => statusOf(logIn({ password: "wrong password" }));
    for (let index = 0; index < 9; index += 1) await guess();
    expect(await statusOf(logIn())).toBe(200);

    for (let index = 0; index < 10; index += 1) {
      expect(await guess()).toBe(401);
    }
    expect(await guess()).toBe(429);
    expect(await statusOf(logIn())).toBe(429);

    vi.useFakeTimers({ now: Date.now() + 15 * 60_000, toFake: ["Date"] });
    expect(await statusOf(logIn())).toBe(200);
    vi.useRealTimers();
  });

  it("ends only the session that logged out", async () => {
    await logIn();
    const first = server.readCookie();
    await logIn();
    const second = server.readCookie();

    const response = await server.send("DELETE", "/api/session");
    expect(response.status).toBe(204);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");

    server.useCookie(second);
    expect(await statusOf(server.send("GET", "/api/account"))).toBe(401);
    server.useCookie(first);
    expect(await statusOf(server.send("GET", "/api/account"))).toBe(200);
  });

  it("ends every session after thirty days", async () => {
    await logIn();

    vi.useFakeTimers({
      now: Date.now() + 30 * 24 * 60 * 60_000,
      toFake: ["Date"],
    });
    expect(await statusOf(server.send("GET", "/api/account"))).toBe(401);
    vi.useRealTimers();
  });
});

describe("saving the page", () => {
  const save = (body: object) => server.sendJson("PUT", "/api/page", body);

  it("keeps the first address when the name changes", async () => {
    const { account } = await signUp({ page });
    const renamed = {
      ...page,
      profile: { ...page.profile, firstName: " Benjamin ", photo: JPEG },
    };

    const saved = await (await save(renamed)).json();

    expect(saved.handle).toBe(account.handle);
    expect(saved.page.profile).toEqual({
      ...renamed.profile,
      firstName: "Benjamin",
    });
    expect(await (await server.send("GET", "/api/account")).json()).toEqual(
      saved,
    );
  });

  it("finds another address when the first is taken", async () => {
    const suffixes = [0, 0, 1];
    const random = crypto.getRandomValues.bind(crypto);
    vi.spyOn(crypto, "getRandomValues").mockImplementation((bytes) =>
      bytes instanceof Uint8Array && bytes.length === 4
        ? bytes.fill(suffixes.shift() ?? 0)
        : random(bytes),
    );

    const { account: first } = await signUp({ page });
    const { account: second } = await signUp({ email: "b@example.com", page });

    expect(first.handle).toBe("ben-wright-aaaa");
    expect(second.handle).toBe("ben-wright-bbbb");
  });

  it("belongs to whoever is logged in", async () => {
    await signUp({ page });
    const ben = server.readCookie();
    await signUp({ email: "ann@example.com", page: { ...page, links: [] } });

    server.useCookie(ben);
    const mine = await (await server.send("GET", "/api/account")).json();
    expect(mine.page).toEqual(storedPage);

    server.forgetCookies();
    expect((await save(page)).status).toBe(401);
  });

  it("refuses a page the editor would never send", async () => {
    await signUp();
    const evil = { ...page.links[0], url: "https://evil.example/ben" };

    expect((await save({ ...page, links: [evil] })).status).toBe(400);
  });

  it("refuses a body too large to be a page", async () => {
    await signUp();
    const huge = JSON.stringify({ x: "x".repeat(400_000) });

    expect(
      await statusOf(server.send("PUT", "/api/page", { body: huge })),
    ).toBe(413);
    const headers = { "content-length": "400001" };
    expect(
      await statusOf(server.send("PUT", "/api/page", { body: "{}", headers })),
    ).toBe(413);
  });
});

describe("deleting the account", () => {
  it("takes the page and every session with it", async () => {
    await signUp({ page });
    await server.sendJson("POST", "/api/session", details);

    expect(await statusOf(server.send("DELETE", "/api/account"))).toBe(204);

    expect(server.count("accounts")).toBe(0);
    expect(server.count("sessions")).toBe(0);
  });
});

describe("requests that aren’t ours", () => {
  it.each([
    ["another site", { "sec-fetch-site": "cross-site" }],
    ["a sibling subdomain", { "sec-fetch-site": "same-site" }],
    [
      "another origin, in an old browser",
      { "sec-fetch-site": "", origin: "https://evil.example" },
    ],
  ])("refuses a write from %s", async (_, headers) => {
    const body = JSON.stringify(details);
    const response = await server.send("POST", "/api/account", {
      body,
      headers,
    });

    expect(response.status).toBe(403);
    expect(server.count("accounts")).toBe(0);
  });

  it("accepts our own origin from an old browser", async () => {
    const response = await server.send("POST", "/api/account", {
      body: JSON.stringify(details),
      headers: { "sec-fetch-site": "", origin: "http://localhost:3000" },
    });

    expect(response.status).toBe(200);
  });

  it.each(["", "{", "null", '"text"'])("refuses %j as a body", async (body) => {
    expect(await statusOf(server.send("POST", "/api/session", { body }))).toBe(
      400,
    );
  });
});

describe("when the database is in trouble", () => {
  it("says so when it was never connected", async () => {
    server.env.DB = undefined;

    expect((await signUp()).status).toBe(503);
  });

  it("answers 500 without leaking why", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    server.env.DB = {
      prepare: () => {
        throw new Error("no such table: accounts");
      },
      batch: () => Promise.reject(new Error("no such table: attempts")),
    };

    const { status, account } = await signUp();

    expect(status).toBe(500);
    expect(account).toEqual({ error: "Something went wrong" });
    expect(log).toHaveBeenCalledOnce();
  });
});
