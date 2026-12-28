import { acceptPage } from "../../server/accept-page";
import { describeAccount, findAccount, savePage } from "../../server/accounts";
import {
  countAttempt,
  forgetLoginAttempts,
  loginLimits,
} from "../../server/attempts";
import {
  clientNetwork,
  endpoint,
  fail,
  readJson,
  respond,
} from "../../server/http";
import { verifyPassword } from "../../server/passwords";
import { readLogin } from "../../server/read-login";
import {
  endedSessionCookie,
  endSession,
  startSession,
} from "../../server/sessions";

export const onRequestPost = endpoint(async (request, db) => {
  const body = await readJson(request);
  const { email, password } = readLogin(body);
  await countAttempt(db, loginLimits(clientNetwork(request), email));

  const found = await findAccount(db, email);
  const isRight = await verifyPassword(password, found?.password);
  if (!found || !isRight) fail(401, "The email or password is wrong");
  await forgetLoginAttempts(db, email);

  const page = !found.page && body.page ? acceptPage(body.page) : null;
  const account = page ? await savePage(db, found.id, page) : found;
  return respond(describeAccount(account), await startSession(db, account.id));
});

export const onRequestDelete = endpoint(async (request, db) => {
  await endSession(db, request);
  return respond(undefined, endedSessionCookie);
});
