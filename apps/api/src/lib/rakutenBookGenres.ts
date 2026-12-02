export function normalizeRakutenBookGenres(value: unknown) {
  if (typeof value !== "string") return null;

  const genres = value
    .split("/")
    .map((genre) => genre.trim())
    .filter((genre) => /^001(?:\d{3}){1,4}$/.test(genre));
  return [...new Set(genres)].slice(0, 10).join("/") || null;
}
