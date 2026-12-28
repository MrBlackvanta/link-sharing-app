import { acceptPage } from "../../server/accept-page";
import { describeAccount, savePage } from "../../server/accounts";
import { countAttempt, saveLimits } from "../../server/attempts";
import { endpoint, fail, readJson, respond } from "../../server/http";
import { requireAccount } from "../../server/sessions";

export const onRequestPut = endpoint(async (request, db) => {
  const { id } = await requireAccount(db, request);
  await countAttempt(db, saveLimits(id));
  const page =
    acceptPage(await readJson(request)) ?? fail(400, "This page isn’t valid");
  return respond(describeAccount(await savePage(db, id, page)));
});
