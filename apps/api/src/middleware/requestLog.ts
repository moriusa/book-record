import type { ErrorHandler, MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { routePath } from "hono/route";
import type { AppEnv } from "../types/hono.js";
import { StoreError } from "../services/appStore.js";

const temporary =
  /^(08[A-Z0-9]{3}|53[0-9]{3}|57P0[123]|57014|55P03|ETIMEDOUT|ECONNRESET|ECONNREFUSED|EAI_AGAIN|ENETUNREACH|EPIPE)$/;

// Drizzle wraps the driver error and may include SQL and user data in its message.
export function failureCode(error: unknown): string {
  let cause = error;
  for (let depth = 0; depth < 5 && cause instanceof Error; depth++) {
    const code = "code" in cause ? cause.code : undefined;
    if (
      typeof code === "string" &&
      (/^[0-9][A-Z0-9]{4}$/.test(code) || temporary.test(code))
    ) {
      return code;
    }
    if (
      /^(connection terminated|connection timeout|timeout exceeded when trying to connect)/i.test(
        cause.message,
      )
    ) {
      return "DB_CONNECTION";
    }
    cause = cause.cause;
  }
  return error instanceof HTTPException ? "HTTP_" + error.status : "INTERNAL";
}

export const handleError: ErrorHandler<AppEnv> = (error, c) => {
  if (error instanceof StoreError) {
    c.header("Cache-Control", "private, no-store");
    return c.json(
      {
        code:
          error.status === 409
            ? "ACCOUNT_MISMATCH"
            : error.status === 400
              ? "INVALID_TRANSACTION"
              : "STORE_UNAVAILABLE",
      },
      error.status,
    );
  }
  const code = failureCode(error);
  if (code === "22P02")
    return c.json({ message: "指定された値が不正です。" }, 400);
  if (
    code === "DB_CONNECTION" ||
    temporary.test(code) ||
    (error instanceof HTTPException && error.status === 503)
  ) {
    return c.json(
      { message: "一時的に利用できません。少し待ってからお試しください。" },
      503,
    );
  }
  if (error instanceof HTTPException && error.status === 401)
    return c.json({ message: "Unauthorized" }, 401);
  if (error instanceof HTTPException && error.status === 429)
    return c.json({ message: "Too many requests" }, 429);
  if (error instanceof HTTPException) return error.getResponse();
  return c.json(
    { message: "処理に失敗しました。時間をおいてお試しください。" },
    500,
  );
};

// Keep the vocabulary bounded. Never derive a label from a URL, an exception
// message or the response body (a conflict can include a private review).
function clientResult(
  status: number,
  route: string,
  method: string,
  hasAuthorization: boolean,
) {
  switch (status) {
    case 400:
    case 422:
      return "invalid_request";
    case 401:
      if (route === "/auth/apple/notifications") return "notification_rejected";
      return hasAuthorization ? "auth_rejected" : "auth_missing";
    case 403:
      return "forbidden";
    case 404:
      if (route === "/books/catalog/:isbn") return "catalog_miss";
      if (!route || route.endsWith("*")) return "route_not_found";
      return "not_found";
    case 408:
      return "request_timeout";
    case 409:
      if (
        method === "POST" &&
        (route === "/books" || route === "/books/manual")
      )
        return "duplicate_book";
      if (method === "PATCH" && route === "/books/:id")
        return "revision_conflict";
      return "conflict";
    case 429:
      return "rate_limited";
    default:
      return "client_error";
  }
}

const methods = new Set([
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
]);

export const requestLog: MiddlewareHandler<AppEnv> = async (c, next) => {
  const start = Date.now();
  const method = methods.has(c.req.method) ? c.req.method : "OTHER";
  const diagnostic =
    process.env.APPLE_NOTIFICATION_AUDIENCE === "jp.tsumihon.ios.dev" &&
    ((c.req.path === "/books" && c.req.method === "GET") ||
      (c.req.path === "/auth/apple/notifications" && c.req.method === "POST"));
  const metrics = () => ({
    requestId: c.env?.lambdaContext?.awsRequestId,
    method,
    // Use the active handler's pattern. The last match can be a shadowed
    // /books/:id even when /books/search or /books/catalog handled the request.
    route: routePath(c),
    durationMs: Date.now() - start,
    phase: c.get("phase"),
    jwtMs: c.get("jwtMs"),
    userMs: c.get("userMs"),
  });
  // Leave a phase marker even if Lambda terminates before the final response.
  const slow = setTimeout(() => {
    console.warn(JSON.stringify({ ...metrics(), event: "slow_request" }));
  }, 2500);
  try {
    await next();
  } finally {
    clearTimeout(slow);
  }
  const status = c.res.status;
  const completed = metrics();
  const event = {
    ...completed,
    ...(diagnostic && {
      gatewayRequestId: c.env?.requestContext?.requestId,
      appleNotification: c.get("appleNotification"),
      appleSession: c.get("appleSession"),
    }),
    status,
    result:
      status >= 400 && status < 500
        ? clientResult(
            status,
            completed.route,
            method,
            status === 401 && !!c.req.header("Authorization"),
          )
        : undefined,
    failure: c.error ? failureCode(c.error) : undefined,
  };
  if (status >= 500) console.error(JSON.stringify(event));
  else console.info(JSON.stringify(event));
};
