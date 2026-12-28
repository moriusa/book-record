export class HttpRequestError extends Error {
  readonly status: number;
  readonly retryAfterMs?: number;

  constructor(status: number, message: string, retryAfterMs?: number) {
    super(message);
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

export function retryAfterMs(response: Response) {
  const value = response.headers.get("Retry-After")?.trim();
  if (!value) return undefined;
  const delay = /^\d+$/.test(value)
    ? Number(value) * 1000
    : Date.parse(value) - Date.now();
  return Number.isNaN(delay) ? undefined : Math.max(0, delay);
}

const maxWaitMs = 30_000;

// Browser reads only. Mutations, manual refetches and retry: false stay separate.
export const queryRetryOptions = {
  retry(failureCount: number, error: unknown) {
    if (error instanceof HttpRequestError) {
      if ((error.retryAfterMs ?? 0) > maxWaitMs) return false;
      if (error.status >= 400 && error.status < 500) {
        return (
          (error.status === 408 || error.status === 429) && failureCount === 0
        );
      }
    }
    // Keep TanStack Query's normal limit for network and server errors.
    return failureCount < 3;
  },
  retryDelay(failureCount: number, error: unknown) {
    const backoff = Math.min(1000 * 2 ** failureCount, maxWaitMs);
    return error instanceof HttpRequestError
      ? Math.max(backoff, error.retryAfterMs ?? 0)
      : backoff;
  },
};
