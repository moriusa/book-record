const requestTimeoutMs = 4_000;
const catalogBudgetMs = 8_000;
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

export function fetchBookWithRetry(url: string, options?: RequestInit) {
  return requestWithRetry(url, options);
}

// A slow Lambda can still be working after the caller disconnects. Give public
// catalog reads one shared budget instead of racing a second cold invocation.
export function fetchCatalog(url: string, options?: RequestInit) {
  return requestWithRetry(url, options, catalogBudgetMs);
}

async function requestWithRetry(
  url: string,
  options?: RequestInit,
  budgetMs?: number,
) {
  const deadline = budgetMs ? performance.now() + budgetMs : Infinity;
  // A fresh signal makes a retry issue a new request instead of reusing the
  // failed response memoized by Next.js during this render.
  const request = (timeoutMs: number) =>
    fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });

  let response: Response | undefined;
  try {
    response = await request(budgetMs ?? requestTimeoutMs);
  } catch (error) {
    const timeout =
      error instanceof DOMException && error.name === "TimeoutError";
    if (!(error instanceof TypeError) && !(timeout && !budgetMs)) throw error;
  }

  if (response && !retryableStatuses.has(response.status)) return response;

  const delay = getRetryDelay(response);
  if (response && delay > maxRetryDelayMs) return response;
  // Don't launch another Lambda with less than a second left to respond.
  if (deadline - performance.now() < delay + 1_000) {
    if (response) return response;
    throw new DOMException("Catalog request timed out", "TimeoutError");
  }

  void response?.body?.cancel().catch(() => {});
  await new Promise<void>((resolve) => setTimeout(resolve, delay));
  const remaining = Math.floor(deadline - performance.now());
  if (remaining < 1_000) {
    throw new DOMException("Catalog request timed out", "TimeoutError");
  }
  return request(Math.min(requestTimeoutMs, remaining));
}
