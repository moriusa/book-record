import { fetchAuthSession } from "aws-amplify/auth";
import { fetchBookWithRetry } from "./fetchBookWithRetry";
import { HttpRequestError, retryAfterMs } from "./queryRetry";

async function parseJsonBody<T>(res: Response): Promise<T | undefined> {
  const body = await res.text();

  if (!body) {
    return undefined;
  }

  try {
    return JSON.parse(body) as T;
  } catch {
    return undefined;
  }
}

export const fetcher = async <T>(
  url: string,
  options?: RequestInit,
  { retryBookLookup = false } = {},
): Promise<T> => {
  const request = retryBookLookup ? fetchBookWithRetry : fetch;
  const res = await request(url, {
    ...options,
    next: { revalidate: 86400 }, // 1day
  });

  if (!res.ok) {
    throw new HttpRequestError(
      res.status,
      `An error occurred while fetching the data. ${res.status}`,
      retryAfterMs(res),
    );
  }

  const body = await parseJsonBody<T>(res);

  if (body === undefined || body === null) {
    throw new Error("サーバーからの応答を読み取れませんでした。");
  }

  return body;
};

export class AuthRequestError extends HttpRequestError {
  constructor(
    status: number,
    message: string,
    readonly current?: unknown,
    readonly code?: string,
    delayMs?: number,
  ) {
    super(status, `${status}: ${message}`, delayMs);
  }
}

export async function authFetcher<T>(
  path: string,
  options?: RequestInit,
  {
    allowNull = false,
    expectedUser,
  }: { allowNull?: boolean; expectedUser?: string } = {},
): Promise<T> {
  const session = await fetchAuthSession();

  const accessToken = session.tokens?.accessToken.toString();

  if (
    !accessToken ||
    (expectedUser && session.tokens?.accessToken.payload.sub !== expectedUser)
  ) {
    throw new HttpRequestError(401, "ログインしてください");
  }

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...options,
    headers: {
      ...options?.headers,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  const body = await parseJsonBody<{
    message?: unknown;
    current?: unknown;
    code?: string;
  }>(res);

  if (!res.ok) {
    const message =
      typeof body?.message === "string"
        ? body.message
        : "リクエストに失敗しました。時間をおいてもう一度お試しください。";
    throw new AuthRequestError(
      res.status,
      message,
      body?.current,
      body?.code,
      retryAfterMs(res),
    );
  }

  if (body === undefined || (body === null && !allowNull)) {
    throw new Error("サーバーからの応答を読み取れませんでした。");
  }

  return body as T;
}
