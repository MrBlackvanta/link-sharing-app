import { vi } from "vite-plus/test";
import * as account from "../../functions/api/account";
import * as page from "../../functions/api/page";
import * as session from "../../functions/api/session";
import * as publicPage from "../../functions/u/[handle]";
import type { Context, Env } from "../../server/env";
import { createTestDatabase } from "./database";

type Route = (context: Context) => Promise<Response>;

const routes: Record<string, Route | undefined> = {
  "GET /api/account": account.onRequestGet,
  "POST /api/account": account.onRequestPost,
  "DELETE /api/account": account.onRequestDelete,
  "POST /api/session": session.onRequestPost,
  "DELETE /api/session": session.onRequestDelete,
  "PUT /api/page": page.onRequestPut,
};

const ORIGIN = "http://localhost:3000";

export function startServer(shell = "") {
  const { db, count, dump } = createTestDatabase();
  const env: Env = {
    DB: db,
    ASSETS: { fetch: async () => new Response(shell) },
  };
  let cookie = "";

  async function send(
    method: string,
    path: string,
    { body, headers }: { body?: string; headers?: Record<string, string> } = {},
  ) {
    const handle = /^\/u\/(.+)$/.exec(path)?.[1];
    const route = handle
      ? publicPage.onRequestGet
      : routes[`${method} ${path}`];
    if (!route) return new Response(null, { status: 405 });

    const response = await route({
      request: new Request(ORIGIN + path, {
        method,
        body,
        headers: { "sec-fetch-site": "same-origin", cookie, ...headers },
      }),
      env,
      params: handle ? { handle } : {},
      next: async () => new Response("static", { status: 404 }),
    });
    cookie = response.headers.get("set-cookie")?.split(";")[0] ?? cookie;
    return response;
  }

  const requests = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async (path, init) =>
      send(init?.method ?? "GET", path as string, {
        body: init?.body as string | undefined,
      }),
    );

  return {
    env,
    count,
    dump,
    requests,
    send,
    sendJson: (method: string, path: string, body: unknown) =>
      send(method, path, { body: JSON.stringify(body) }),
    forgetCookies: () => {
      cookie = "";
    },
    readCookie: () => cookie,
    useCookie: (next: string) => {
      cookie = next;
    },
  };
}
