const requestTimeoutMs = 4_000;
const maxRetryDelayMs = 1_500;
const retryableStatuses = new Set([408, 429, 500, 502, 503, 504]);

function getRetryDelay(response: Response | undefined) {
  const retryAfter = response?.headers.get("retry-after");
  if (!retryAfter) return response?.status === 429 ? 1_000 : 300;

  const delay = /^\d+$/.test(retryAfter)
    ? Number(retryAfter) * 1_000
    : Date.parse(retryAfter) - Date.now();
  return Number.isNaN(delay) ? 1_000 : Math.max(300, delay);
}

export async function fetchBookWithRetry(url: string, options?: RequestInit) {
  // A fresh signal makes a retry issue a new request instead of reusing the
  // failed response memoized by Next.js during this render.
  const request = () =>
    fetch(url, { ...options, signal: AbortSignal.timeout(requestTimeoutMs) });

  let response: Response | undefined;
  try {
    response = await request();
  } catch (error) {
    if (
      !(error instanceof TypeError) &&
      !(error instanceof DOMException && error.name === "TimeoutError")
    ) {
      throw error;
    }
  }

  if (response && !retryableStatuses.has(response.status)) return response;

  const delay = getRetryDelay(response);
  if (response && delay > maxRetryDelayMs) return response;

  void response?.body?.cancel().catch(() => {});
  await new Promise<void>((resolve) => setTimeout(resolve, delay));
  return request();
}
