import type { MetadataRoute } from "next";
import { guides } from "@/data/guides";
import { getBlogPostIndex } from "@/lib/microcms";
import { blogCategories } from "@/data/blogCategories";
import { fetchBookWithRetry } from "@/lib/fetchBookWithRetry";
import { isValidIsbn } from "@/lib/isValidIsbn";
import { siteUrl } from "@/lib/siteUrl";

// Publications can come directly from microCMS, without a revalidation webhook.
// Build the XML per request. The public book catalog keeps its own hourly cache.
export const revalidate = 0;

// Only use the public catalog. The authenticated /books route includes private records.
async function catalogEntries(): Promise<MetadataRoute.Sitemap> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return [];

  try {
    const response = await fetchBookWithRetry(`${apiUrl}/books/catalog`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const books: unknown = await response.json();
    if (!Array.isArray(books)) throw new Error("Invalid catalog format");

    const isbns = new Set<string>();
    for (const book of books) {
      if (typeof book?.isbn === "string" && isValidIsbn(book.isbn)) {
        isbns.add(book.isbn);
      }
    }
    return Array.from(isbns, (isbn) => ({
      url: new URL(`/books/${isbn}`, siteUrl).href,
    }));
  } catch {
    console.warn("公開書籍の一覧を取得できないため、他のページのみ掲載します。");
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: new URL("/", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: new URL("/privacy", siteUrl).toString(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: new URL("/terms", siteUrl).toString(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: new URL("/contact", siteUrl).toString(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: new URL("/updates", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.6,
    },
    {
      url: new URL("/faq", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: new URL("/guides", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...guides.map(({ slug }) => ({
      url: new URL(`/guides/${slug}`, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: new URL("/blog", siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: new URL("/reading-quiz", siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const [blogPosts, books] = await Promise.all([
    getBlogPostIndex({ fresh: true }),
    catalogEntries(),
  ]);
  const categoryEntries: MetadataRoute.Sitemap = blogCategories
    .filter((category) =>
      blogPosts.some((post) => post.category?.includes(category.name)),
    )
    .map((category) => ({
      url: new URL(`/blog/category/${category.slug}`, siteUrl).toString(),
      changeFrequency: "weekly",
      priority: 0.6,
    }));
  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: new URL(`/blog/${post.id}`, siteUrl).toString(),
    lastModified: post.revisedAt ?? post.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...baseEntries, ...categoryEntries, ...blogEntries, ...books];
}
