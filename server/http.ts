import type { Context, Database } from "./env";

const MAX_BODY_LENGTH = 400_000;

type Json = Record<string, unknown>;
type Handler = (request: Request, db: Database) => Promise<Response>;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function fail(status: number, message: string): never {
  throw new HttpError(status, message);
}

export function logError(error: unknown) {
  console.error(error);
}

export function respond(body?: unknown, cookie?: string) {
  const headers = new Headers({ "cache-control": "no-store" });
  if (cookie) headers.set("set-cookie", cookie);
  return body === undefined
    ? new Response(null, { status: 204, headers })
    : Response.json(body, { headers });
}

export function endpoint(handle: Handler) {
  return async ({ request, env }: Context) => {
    try {
      if (!env.DB) fail(503, "The DB binding is missing");
      if (request.method !== "GET" && !isSameOrigin(request)) {
        fail(403, "This request came from another site");
      }
      return await handle(request, env.DB);
    } catch (error) {
      if (!(error instanceof HttpError)) logError(error);
      const { status, message } =
        error instanceof HttpError
          ? error
          : new HttpError(500, "Something went wrong");
      return Response.json(
        { error: message },
        { status, headers: { "cache-control": "no-store" } },
      );
    }
  };
}

function isSameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";
  return request.headers.get("origin") === new URL(request.url).origin;
}

export async function readJson(request: Request): Promise<Json> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_LENGTH) {
    fail(413, "This request is too large");
  }
  const text = await request.text();
  if (text.length > MAX_BODY_LENGTH) fail(413, "This request is too large");
  return parseObject(text) ?? fail(400, "Send a JSON object");
}

function parseObject(text: string): Json | null {
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null ? { ...value } : null;
  } catch {
    return null;
  }
}

export function clientNetwork(request: Request) {
  const address = request.headers.get("cf-connecting-ip") ?? "unknown";
  return address.includes(":") ? homeNetwork(address) : address;
}

function homeNetwork(ipv6: string) {
  const [start, end = []] = ipv6
    .split("::")
    .map((half) => half.split(":").filter(Boolean));
  const zeros = Array<string>(8 - start.length - end.length).fill("0");
  return [...start, ...zeros, ...end].slice(0, 4).join(":");
}
