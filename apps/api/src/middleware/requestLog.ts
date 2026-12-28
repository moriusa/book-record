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

export const requestLog: MiddlewareHandler<AppEnv> = async (c, next) => {
  const start = Date.now();
  const diagnostic =
    process.env.APPLE_NOTIFICATION_AUDIENCE === "jp.tsumihon.ios.dev" &&
    ((c.req.path === "/books" && c.req.method === "GET") ||
      (c.req.path === "/auth/apple/notifications" && c.req.method === "POST"));
  const metrics = () => ({
    requestId: c.env?.lambdaContext?.awsRequestId,
    method: c.req.method,
    route: routePath(c, -1),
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
  const event = {
    ...metrics(),
    ...(diagnostic && {
      gatewayRequestId: c.env?.requestContext?.requestId,
      appleNotification: c.get("appleNotification"),
      appleSession: c.get("appleSession"),
    }),
    status: c.res.status,
    failure: c.error ? failureCode(c.error) : undefined,
  };
  if (c.res.status >= 500) console.error(JSON.stringify(event));
  else console.info(JSON.stringify(event));
};
