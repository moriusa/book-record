import { isValidIsbn } from "../../../../packages/shared/catalog.mjs";

export function isbn13(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const value = input.normalize("NFKC").replace(/[\s‐‑‒–—―−ー-]/g, "");
  if (!isValidIsbn(value)) return null;
  if (value.length === 13) return value;
  const prefix = "978" + value.slice(0, 9);
  const sum = Array.from(prefix).reduce(
    (n, d, i) => n + Number(d) * (i % 2 ? 3 : 1),
    0,
  );
  return prefix + ((10 - (sum % 10)) % 10);
}
