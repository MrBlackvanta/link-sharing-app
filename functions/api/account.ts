import { acceptPage } from "../../server/accept-page";
import {
  deleteAccount,
  describeAccount,
  insertAccount,
  savePage,
} from "../../server/accounts";
import { countAttempt, newAccountLimits } from "../../server/attempts";
import {
  clientAddress,
  endpoint,
  fail,
  readJson,
  respond,
} from "../../server/http";
import { hashPassword } from "../../server/passwords";
import { readNewAccount } from "../../server/read-login";
import {
  endedSessionCookie,
  requireAccount,
  startSession,
} from "../../server/sessions";

export const onRequestGet = endpoint(async (request, db) =>
  respond(describeAccount(await requireAccount(db, request))),
);

export const onRequestPost = endpoint(async (request, db) => {
  const body = await readJson(request);
  const { email, password } = readNewAccount(body);
  await countAttempt(db, newAccountLimits(clientAddress(request)));

  const created =
    (await insertAccount(db, email, await hashPassword(password))) ??
    fail(409, "This email already has an account");
  const page = body.page ? acceptPage(body.page) : null;
  const account = page ? await savePage(db, created.id, page) : created;
  return respond(describeAccount(account), await startSession(db, account.id));
});

export const onRequestDelete = endpoint(async (request, db) => {
  const { id } = await requireAccount(db, request);
  await deleteAccount(db, id);
  return respond(undefined, endedSessionCookie);
});
