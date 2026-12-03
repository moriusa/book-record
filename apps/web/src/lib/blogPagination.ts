import { BLOG_PAGE_SIZE } from "./microcms";

export type BlogSearchParams = Promise<{
  page?: string | string[];
  q?: string | string[];
}>;

export function getBlogPageNumber(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;

  const page = Number(value);
  return Number.isSafeInteger(page * BLOG_PAGE_SIZE) ? page : null;
}

export function getBlogKeyword(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim() : "";
}

export function getBlogPageHref(path: string, page: number, keyword?: string) {
  const params = new URLSearchParams();
  if (keyword) params.set("q", keyword);
  if (page > 1) params.set("page", String(page));
  return params.size ? `${path}?${params}` : path;
}
