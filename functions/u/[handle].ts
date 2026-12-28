import { isBlankPage, toPage } from "@/lib";
import { findPublicPage } from "../../server/accounts";
import type { Context, Database } from "../../server/env";
import { isHandle } from "../../server/handle";
import { logError } from "../../server/http";
import {
  sendMissing,
  sendPage,
  sendUnavailable,
} from "../../server/public-page";
import { findSessionAccount } from "../../server/sessions";

async function findPage(db: Database, request: Request, handle: string) {
  const [found, visitor] = await Promise.all([
    findPublicPage(db, handle),
    findSessionAccount(db, request),
  ]);
  const page = toPage(JSON.parse(found?.page ?? "null"));
  return { page, isOwner: found?.id === visitor?.id };
}

async function servePage({ request, env, params, next }: Context) {
  const { handle } = params;
  if (!isHandle(handle)) return next();

  const shell = await env.ASSETS.fetch(new URL("/u", request.url));
  try {
    if (!env.DB) throw new Error("The DB binding is missing");
    const { page, isOwner } = await findPage(env.DB, request, handle);
    return isBlankPage(page)
      ? sendMissing(shell)
      : sendPage(shell, page, isOwner);
  } catch (error) {
    logError(error);
    return sendUnavailable(shell, handle);
  }
}

export { servePage as onRequestGet, servePage as onRequestHead };
