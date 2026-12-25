const serviceDomain = process.env.MICROCMS_SERVICE_DOMAIN;
const apiKey = process.env.MICROCMS_API_KEY;

export type BlogPost = {
  id: string;
  title: string;
  description?: string;
  category?: string[];
  body: string;
  publishedAt?: string;
  revisedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type BlogPostSummary = Pick<
  BlogPost,
  "id" | "title" | "publishedAt" | "createdAt"
>;

export type BlogPostPreview = Pick<BlogPost, "id" | "title" | "description">;

export type BlogListPost = BlogPostSummary &
  Pick<BlogPost, "description" | "category" | "revisedAt">;

type BlogIndexEntry = Pick<
  BlogPost,
  "id" | "category" | "revisedAt" | "updatedAt"
>;

type MicrocmsListResponse<T> = {
  contents: T[];
  totalCount: number;
  offset: number;
  limit: number;
};

type MicrocmsFetchResult<T> = {
  data: T | null;
  error: string | null;
};

const getEndpoint = (path: string) =>
  `https://${serviceDomain}.microcms.io/api/v1/${path}`;

const fetchMicrocms = async <T>(
  path: string,
  { signal, fresh }: { signal?: AbortSignal; fresh?: boolean } = {},
): Promise<MicrocmsFetchResult<T>> => {
  if (!serviceDomain || !apiKey) {
    return {
      data: null,
      error:
        "MICROCMS_SERVICE_DOMAIN または MICROCMS_API_KEY が設定されていません。",
    };
  }

  try {
    const response = await fetch(getEndpoint(path), {
      headers: { "X-MICROCMS-API-KEY": apiKey },
      ...(fresh
        ? { cache: "no-store" as const }
        : { next: { revalidate: 3600, tags: ["blog"] } }),
      signal,
    });

    if (!response.ok) {
      return {
        data: null,
        error: `microCMS API が ${response.status} を返しました。APIキーの権限と API 名を確認してください。`,
      };
    }

    return { data: await response.json(), error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "不明な通信エラー";
    console.error("microCMS の記事取得に失敗しました:", message);
    return { data: null, error: `microCMS へ接続できませんでした: ${message}` };
  }
};

export const isMicrocmsConfigured = () => Boolean(serviceDomain && apiKey);

const fetchBlogPosts = <T>({
  limit,
  offset = 0,
  fields,
  filters,
  keyword,
  fresh,
}: {
  limit: number;
  offset?: number;
  fields: string;
  filters?: string;
  keyword?: string;
  fresh?: boolean;
}) => {
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
    fields,
  });
  if (keyword) query.set("q", keyword);
  else query.set("orders", "-publishedAt,-createdAt");
  if (filters) query.set("filters", filters);
  return fetchMicrocms<MicrocmsListResponse<T>>(`blog?${query}`, { fresh });
};

export const BLOG_PAGE_SIZE = 12;

export const getBlogPostPage = async (
  page: number,
  { category, keyword }: { category?: string; keyword?: string } = {},
) => {
  const { data, error } = await fetchBlogPosts<BlogListPost>({
    limit: BLOG_PAGE_SIZE,
    offset: (page - 1) * BLOG_PAGE_SIZE,
    fields: "id,title,description,category,publishedAt,revisedAt,createdAt",
    filters: category ? `category[contains]${category}` : undefined,
    keyword,
  });
  return {
    posts: data?.contents ?? [],
    totalCount: data?.totalCount ?? 0,
    totalPages: Math.max(
      1,
      Math.ceil((data?.totalCount ?? 0) / BLOG_PAGE_SIZE),
    ),
    error,
  };
};

export const getBlogPostIndex = async ({ fresh = false } = {}) => {
  const posts = new Map<string, BlogIndexEntry>();
  let offset = 0;
  let totalCount = 0;
  do {
    const { data, error } = await fetchBlogPosts<BlogIndexEntry>({
      limit: 100,
      offset,
      fields: "id,category,revisedAt,updatedAt",
      fresh,
    });
    // Do not serve a successful sitemap with missing pages during an outage.
    if (!data) {
      if (fresh) throw new Error(error ?? "Could not load the blog index.");
      break;
    }
    totalCount = data.totalCount;
    if (!data.contents.length) break;
    for (const post of data.contents) posts.set(post.id, post);
    offset += data.contents.length;
  } while (offset < totalCount);
  if (fresh && posts.size !== totalCount) {
    throw new Error("Incomplete blog index while generating the sitemap.");
  }
  return Array.from(posts.values());
};

export const getRelatedBlogPosts = async (post: BlogPost) => {
  if (!Array.isArray(post.category) || !post.category.length) return [];

  const { data } = await fetchBlogPosts<BlogPostPreview>({
    limit: 5,
    fields: "id,title,description",
    filters: post.category
      .map((category) => `category[contains]${category}`)
      .join("[or]"),
  });
  return (data?.contents ?? []).filter(({ id }) => id !== post.id).slice(0, 4);
};

export const getRecentBlogPosts = async (limit = 3) => {
  const { data } = await fetchBlogPosts<BlogPostSummary>({
    limit,
    fields: "id,title,publishedAt,createdAt",
  });
  return data?.contents ?? [];
};

export const getBlogPost = async (id: string) =>
  (await fetchMicrocms<BlogPost>(`blog/${id}`)).data;

export const getBlogPostPreviewsByIds = async (
  ids: string[],
  signal: AbortSignal,
) => {
  if (ids.length === 0) return [];

  const query = new URLSearchParams({
    ids: ids.join(","),
    limit: String(ids.length),
    fields: "id,title,description",
  });
  const { data, error } = await fetchMicrocms<
    MicrocmsListResponse<BlogPostPreview>
  >(`blog?${query}`, { signal });
  if (error) throw new Error("Could not resolve popular blog articles.");
  return data?.contents ?? [];
};
