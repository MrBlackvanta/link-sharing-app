import { isBlankPage, toPage } from "@/lib";
import { findPublicPage } from "../../server/accounts";
import type { Context } from "../../server/env";
import { isHandle } from "../../server/handle";
import { fillShell } from "../../server/public-page";
import { findSessionAccount } from "../../server/sessions";

async function servePage({ request, env, params, next }: Context) {
  const { handle } = params;
  if (!env.DB || !isHandle(handle)) return next();

  const [shell, found, visitor] = await Promise.all([
    env.ASSETS.fetch(new URL("/u", request.url)),
    findPublicPage(env.DB, handle),
    findSessionAccount(env.DB, request),
  ]);
  const page = toPage(JSON.parse(found?.page ?? "null"));
  return fillShell(
    shell,
    isBlankPage(page) ? null : page,
    found?.id === visitor?.id,
  );
}

export { servePage as onRequestGet, servePage as onRequestHead };
