import Link from "next/link";
import {
  RiArrowRightLine,
  RiCalendarLine,
  RiHistoryLine,
} from "react-icons/ri";
import { getBlogPostDates } from "@/lib/blogPostDates";
import type { BlogListPost } from "@/lib/microcms";

export default function BlogPostList({
  posts,
  titleAs: Title = "h2",
  currentCategory,
  searchResults = false,
}: {
  posts: BlogListPost[];
  titleAs?: "h2" | "h3";
  currentCategory?: string;
  searchResults?: boolean;
}) {
  const fullWidthTitles = Boolean(currentCategory) || searchResults;
  return (
    <div className="divide-y divide-[#293630]/12 border-y border-[#293630]/12">
      {posts.map((post) => {
        const { published, revised } = getBlogPostDates(post);
        const categories = Array.isArray(post.category)
          ? post.category.filter((category) => category !== currentCategory)
          : [];

        return (
          <article key={post.id}>
            <Link
              href={`/blog/${post.id}`}
              className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 py-5 sm:grid-cols-[136px_minmax(0,1fr)_auto] sm:items-start sm:gap-x-6 sm:py-7"
            >
              <div
                className={`${fullWidthTitles ? "col-span-1" : "col-span-2"} col-start-1 row-start-1 flex flex-wrap gap-x-3 gap-y-1 text-xs leading-5 tabular-nums text-[#526158] sm:col-span-1 sm:flex-col sm:pt-1`}
              >
                <span
                  className="inline-flex items-center gap-1.5 whitespace-nowrap"
                  title="公開日"
                >
                  <RiCalendarLine
                    className="shrink-0 text-sm"
                    aria-hidden="true"
                  />
                  <span className="sr-only">公開日</span>
                  <time dateTime={published.dateTime}>{published.label}</time>
                </span>
                {revised && (
                  <span
                    className="inline-flex items-center gap-1.5 whitespace-nowrap"
                    title="更新日"
                  >
                    <RiHistoryLine
                      className="shrink-0 text-sm"
                      aria-hidden="true"
                    />
                    <span className="sr-only">更新日</span>
                    <time dateTime={revised.dateTime}>{revised.label}</time>
                  </span>
                )}
              </div>
              <div
                className={`${fullWidthTitles ? "col-span-2" : "col-span-1"} col-start-1 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1`}
              >
                {categories.length > 0 && (
                  <p className="mb-1 text-xs leading-5 text-[#526158]">
                    {categories.join(" ・ ")}
                  </p>
                )}
                <Title className="wrap-anywhere font-serif-jp text-lg font-semibold leading-snug underline-offset-4 group-hover:underline sm:text-xl">
                  {post.title}
                </Title>
                {post.description && (
                  <p
                    className={`mt-2 wrap-anywhere text-sm leading-6 text-[#526158] ${searchResults ? "line-clamp-3" : "line-clamp-2"}`}
                  >
                    {post.description}
                  </p>
                )}
              </div>
              <RiArrowRightLine
                className={`${fullWidthTitles ? "row-start-1" : "row-start-2"} col-start-2 mt-1 text-base text-[#526158] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 sm:col-start-3 sm:row-start-1 sm:text-lg`}
                aria-hidden="true"
              />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
