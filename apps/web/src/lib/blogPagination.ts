import { BLOG_PAGE_SIZE } from "./microcms";

export type BlogSearchParams = Promise<{ page?: string | string[] }>;

export function getBlogPageNumber(value: string | string[] | undefined) {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;

  const page = Number(value);
  return Number.isSafeInteger(page * BLOG_PAGE_SIZE) ? page : null;
}

export function getBlogPageHref(path: string, page: number) {
  return page === 1 ? path : `${path}?page=${page}`;
}
