import Link from "next/link";
import { Fragment } from "react";
import { RiArrowRightLine } from "react-icons/ri";
import { getBlogPostDates } from "@/lib/blogPostDates";
import { BLOG_PAGE_SIZE, type BlogListPost } from "@/lib/microcms";
import { binding, genreFor, StoryCover, type Genre } from "./JournalArt";
import { categoryIcons } from "./categoryIcons";

// Keep the first hit in view even when the description is clamped on mobile.
function excerpt(text: string, keyword: string) {
  if (!keyword) return text;
  const hit = text.indexOf(keyword);
  if (hit < 30) return text;
  const before = Array.from(text.slice(0, hit)).slice(-14).join("");
  const sentence = before.search(/[。！？]/);
  const prefix =
    sentence < 0 ? "…" + before : before.slice(sentence + 1).trimStart();
  return prefix + text.slice(hit);
}

function highlight(text: string, keyword: string) {
  if (!keyword || !text.includes(keyword)) return text;
  return text.split(keyword).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <mark>{keyword}</mark>}
      {part}
    </Fragment>
  ));
}

export default function BlogPostList({
  posts,
  titleAs: Title = "h2",
  currentCategory,
  keyword = "",
  page,
}: {
  posts: BlogListPost[];
  titleAs?: "h2" | "h3";
  currentCategory?: Genre;
  keyword?: string;
  page: number;
}) {
  // The main index displays the newest article separately above the numbered list.
  const featuredCount = !currentCategory && !keyword && page > 1 ? 1 : 0;
  const firstIndex = (page - 1) * BLOG_PAGE_SIZE - featuredCount;

  return (
    <div className="journal-list">
      {posts.map((post, index) => {
        const { published, revised } = getBlogPostDates(post);
        const categories = post.category?.filter(
          (name) => name !== currentCategory?.name,
        );
        const genre = genreFor(categories);
        const Icon = genre ? categoryIcons[genre.icon] : null;
        return (
          <article key={post.id}>
            <Link href={`/blog/${post.id}`}>
              <StoryCover
                index={firstIndex + index}
                genre={currentCategory ?? genre}
                numbered
              />
              <div>
                <p
                  className="journal-meta"
                  style={genre ? binding(genre) : undefined}
                >
                  {categories?.length ? (
                    <span>
                      {Icon && <Icon aria-hidden="true" />}
                      {categories.join(" ・ ")}
                    </span>
                  ) : null}
                  <time dateTime={published.dateTime}>
                    <span className="sr-only">公開日</span>
                    {published.label}
                  </time>
                  {revised && (
                    <time dateTime={revised.dateTime}>
                      更新 {revised.label}
                    </time>
                  )}
                </p>
                <Title>{highlight(post.title, keyword)}</Title>
                {post.description && (
                  <p className="line-clamp-2">
                    {highlight(excerpt(post.description, keyword), keyword)}
                  </p>
                )}
              </div>
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
