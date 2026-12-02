import { normalizeRakutenBookGenres } from "./rakutenBookGenres.js";
import type { RecentBookGenre } from "./recentBooks.js";

export type RecentBookSupplementGenre = {
  key: string;
  genre?: Exclude<RecentBookGenre, "all">;
  id: string;
  inStockFirst?: boolean;
};

export const recentBookSubgenres: readonly RecentBookSupplementGenre[] = [
  { key: "shonen", genre: "manga", id: "001001001", inStockFirst: true },
  { key: "shojo", genre: "manga", id: "001001002", inStockFirst: true },
  { key: "seinen", genre: "manga", id: "001001003", inStockFirst: true },
  { key: "mystery", genre: "fiction", id: "001004001" },
  { key: "world-fiction", genre: "fiction", id: "001004009" },
  {
    key: "light-novel-shonen",
    genre: "fiction",
    id: "001017005",
    inStockFirst: true,
  },
  {
    key: "light-novel-shojo",
    genre: "fiction",
    id: "001017006",
    inStockFirst: true,
  },
  { key: "management", genre: "practical", id: "001006018" },
  { key: "self-help", genre: "practical", id: "001006009" },
  { key: "daily-life", genre: "practical", id: "001010006" },
];

export const recentBookUpperGenres = [
  "001001",
  "001002",
  "001003",
  "001004",
  "001005",
  "001006",
  "001007",
  "001008",
  "001009",
  "001010",
  "001011",
  "001012",
  "001013",
  "001016",
  "001017",
  "001018",
  "001019",
  "001020",
  "001021",
  "001027",
  "001028",
  "001029",
] as const;

const upperGenreIds = new Set<string>(recentBookUpperGenres);
const otherGenreIds = new Set([
  "001001012",
  "001002007",
  "001003007",
  "001004015",
  "001005017",
  "001006021",
  "001007013",
  "001008027",
  "001009014",
  "001010015",
  "001011012",
  "001012016",
  "001013002",
  "001016017",
  "001017004",
  "001018012",
  "001019015",
  "001020014",
  "001021003",
  "001027014",
  "001028019",
]);

export const rakutenGenreIds = (value?: string | null) =>
  normalizeRakutenBookGenres(value)?.split("/") ?? [];

export function recentBookGenreLevels(value?: string | null) {
  const upper = new Set<string>();
  const detail = new Set<string>();
  const exact = new Set<string>();
  for (const id of rakutenGenreIds(value)) {
    const parent = id.slice(0, 6);
    if (!upperGenreIds.has(parent)) continue;
    upper.add(parent);
    const child = id.slice(0, 9);
    if (child.length < 9 || otherGenreIds.has(child)) continue;
    detail.add(child);
    if (id.length > 9) exact.add(id);
  }
  return { upper, detail, exact };
}

export function recentBookSupplementGenre(
  key: string,
): RecentBookSupplementGenre | undefined {
  const existing = recentBookSubgenres.find(
    (genre) => genre.key === key || genre.id === key,
  );
  if (existing) return existing;
  if (!/^001\d{3}(?:\d{3})?$/.test(key) || !upperGenreIds.has(key.slice(0, 6)))
    return;
  return { key, id: key, inStockFirst: true };
}
