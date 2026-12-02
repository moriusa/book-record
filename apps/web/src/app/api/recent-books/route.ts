export async function GET(request: Request) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return Response.json([]);

  try {
    const candidates =
      new URL(request.url).searchParams.get("candidates") === "1";
    const path = candidates
      ? "/recent-books/candidates"
      : "/recent-books?byGenre=1";
    const response = await fetch(`${apiUrl.replace(/\/+$/, "")}${path}`, {
      next: candidates ? { revalidate: 900 } : undefined,
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) {
      return Response.json(
        await response.json(),
        candidates
          ? {
              headers: { "Cache-Control": "public, max-age=0, s-maxage=900" },
            }
          : undefined,
      );
    }
  } catch {
    // The home page can still render when the feed is unavailable.
  }
  return Response.json([], { status: 503 });
}
