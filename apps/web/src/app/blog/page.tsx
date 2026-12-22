import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Form from "next/form";
import MastIcon from "@/components/layout/MastIcon";
import { LoadError } from "@/components/ui/Recovery";
import { binding, NightDesk } from "@/components/blog/JournalArt";
import { categoryIcons } from "@/components/blog/categoryIcons";
import "./journal.css";
import GenreIndex from "@/components/blog/GenreIndex";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { RiArticleLine } from "react-icons/ri";
import { blogCategories } from "@/data/blogCategories";
import BlogPostList from "@/components/blog/BlogPostList";
import {
  BlogSearchHeading,
  EmptySearch,
} from "@/components/blog/BlogSearchResults";
import BlogPostPreviewList from "@/components/blog/BlogPostPreviewList";
import BlogPagination from "@/components/blog/BlogPagination";
import { getBlogPostDates } from "@/lib/blogPostDates";
import {
  getBlogKeyword,
  getBlogPageHref,
  getBlogPageNumber,
  type BlogSearchParams,
} from "@/lib/blogPagination";
import { getBlogPostPage, isMicrocmsConfigured } from "@/lib/microcms";
import { getPopularBlogPosts } from "@/lib/popularBlogPosts";

type Props = { searchParams: BlogSearchParams };

function FeatureGenre({ genre }: { genre: (typeof blogCategories)[number] }) {
  const Icon = categoryIcons[genre.icon];
  return (
    <span>
      <Icon aria-hidden="true" />
      {genre.name}
    </span>
  );
}

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { page: value, q } = await searchParams;
  if (getBlogKeyword(q)) {
    return {
      title: "ブログ内検索",
      alternates: { canonical: null },
      robots: { index: false, follow: true },
    };
  }
  const page = getBlogPageNumber(value) ?? 1;
  return publicPageMetadata({
    title: page === 1 ? "ブログ" : `ブログ（${page}ページ目）`,
    description:
      "つみほんの読書記録、積読、本棚づくりにまつわる記事をお届けします。",
    path: getBlogPageHref("/blog", page),
    image: {
      url: "/share/blog",
      alt: "つみほんブログ｜看板猫を乗せて星空を走る夜汽車",
    },
  });
}

export default async function BlogPage({ searchParams }: Props) {
  const { page: value, q } = await searchParams;
  const page = getBlogPageNumber(value);
  const keyword = getBlogKeyword(q);
  if (!page || value === "1") redirect(getBlogPageHref("/blog", 1, keyword));
  const [{ posts, totalCount, totalPages, error }, popularPosts] =
    await Promise.all([
      getBlogPostPage(page, { keyword }),
      page === 1 && !keyword ? getPopularBlogPosts() : [],
    ]);
  if (!error && page > totalPages) notFound();
  const configured = isMicrocmsConfigured();
  const listTitle = page === 1 ? "新着記事" : "記事一覧";
  const featuredPost = page === 1 && !keyword && !error ? posts[0] : undefined;
  const listedPosts = featuredPost ? posts.slice(1) : posts;
  const featuredCategory = featuredPost
    ? blogCategories.find(({ name }) => featuredPost.category?.includes(name))
    : undefined;
  const featuredDate = featuredPost
    ? getBlogPostDates(featuredPost).published
    : undefined;

  return (
    <div className="journal journal-index">
      <header className="journal-mast">
        <div className="journal-name">
          <h1>
            <svg
              className="journal-seal"
              viewBox="0 0 104 100"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="49" cy="51" r="46" />
              <circle
                cx="49"
                cy="51"
                r="41.5"
                fill="none"
                stroke="#ecc481"
                strokeWidth="1.4"
              />
              <path
                fill="#ffda90"
                d="M34 21a12 12 0 1 0 10 16Q29 38 34 21ZM50 14q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8ZM17 42l2 4 4 2-4 1-2 5-1-5-4-1 4-2Z"
              />
              <path
                fill="#ffeac1"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                d="M42 60Q42 26 99 4L87 28l-16 9 10-2-7 10-13 4 7 1Q58 59 42 60Z"
              />
              <path
                fill="none"
                stroke="#9e572e"
                strokeWidth="2.4"
                strokeLinecap="round"
                d="M39 62Q56 40 86 17"
              />
              <path fill="#e8b76d" d="M32 64h14v3q6 2 6 10H26q0-8 6-10Z" />
              <path fill="#fff3d2" d="M30 60h18v5H30Z" />
              <path d="M39 66q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5Z" />
              <path
                fill="#ffda90"
                d="M67 55q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9ZM26 79h46v1.5H26Z"
              />
            </svg>
            <span>つみほん</span>
            <span className="journal-imprint">ブログ</span>
          </h1>
          {!keyword && (
            <p>
              積読の整理、読書記録、おすすめの本。
              <br />
              読書と本棚を楽しむヒントをお届けします。
            </p>
          )}
        </div>
        <Form
          action="/blog"
          role="search"
          aria-label="ブログ内検索"
          className="journal-search"
        >
          <label className="sr-only" htmlFor="blog-keyword">
            ブログ内検索
          </label>
          <svg className="search-ribbon" viewBox="0 0 20 36" aria-hidden="true">
            <path fill="#ac5033" d="M0 0h20v36l-10-6-10 6Z" />
            <path fill="#ffe0a1" d="M10 11q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z" />
          </svg>
          <input
            key={keyword}
            id="blog-keyword"
            type="search"
            name="q"
            defaultValue={keyword}
            enterKeyHint="search"
            placeholder="キーワードで探す"
          />
          <button type="submit">
            <MastIcon item="/books/search" />
            検索
          </button>
        </Form>
      </header>
      {!keyword && (
        <nav className="journal-index-links" aria-label="ブログの目次">
          {posts.length > 0 && (
            <a
              className="index-new"
              href={
                listedPosts.length ? "#latest-heading" : "#featured-blog-post"
              }
            >
              <svg viewBox="0 0 40 36" fill="currentColor" aria-hidden="true">
                <path d="M20 2q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7ZM9 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />
                <path
                  fill="var(--paper)"
                  d="M5 15q9 0 14 5v11q-6-5-14-5Zm30 0q-9 0-14 5v11q6-5 14-5Z"
                />
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  d="M2 18v11q9 0 18 5 9-5 18-5V18"
                />
                <path d="M24 17Q26 9 33 6l-1 7q-4 1-8 4Z" />
              </svg>
              <span>{listedPosts.length ? listTitle : "最新の記事"}</span>
            </a>
          )}
          <a className="index-genres" href="#categories-heading">
            <svg viewBox="0 0 40 36" fill="currentColor" aria-hidden="true">
              <path d="M1 31h38v3H1ZM4 9h8v20H4Zm18 0 7-2 7 20-7 2Z" />
              <path fill="var(--paper)" d="M14 3h7v26h-7Z" />
              <path
                stroke="var(--binding)"
                strokeWidth="2"
                d="M6 14h4m6-6h3m-3 16h3m7-10 3-1m1 10 3-1"
              />
            </svg>
            <span>
              ジャンル<span className="journal-wide">から探す</span>
            </span>
          </a>
          {popularPosts.length > 0 && (
            <a className="index-popular" href="#popular-blog-posts">
              <svg viewBox="0 0 40 36" fill="currentColor" aria-hidden="true">
                <path d="M8 12l7 5 5-10 5 10 7-5-3 12H11Zm3 14h18v3H11Z" />
                <path
                  fill="var(--paper)"
                  d="M20 0l2 3-2 3-2-3ZM1 8l3-1 1-4 1 4 3 1-3 1-1 4-1-4Zm30 0 3-1 1-4 1 4 3 1-3 1-1 4-1-4Z"
                />
                <path fill="var(--binding)" d="m20 16 3 4-3 3-3-3Z" />
              </svg>
              <span className="journal-wide">よく読まれている記事</span>
              <span className="journal-short">人気記事</span>
            </a>
          )}
        </nav>
      )}

      {featuredPost && (
        <section
          id="featured-blog-post"
          aria-labelledby="featured-blog-heading"
        >
          <h2 id="featured-blog-heading">
            <svg viewBox="0 0 16 18" aria-hidden="true" fill="currentColor">
              <path d="M8 0q1 8 8 9-7 1-8 9Q7 10 0 9 7 8 8 0Z" />
            </svg>
            最新の記事
          </h2>
          <article>
            <Link
              href={`/blog/${featuredPost.id}`}
              className="journal-feature"
              style={binding(featuredCategory)}
              aria-labelledby="featured-title featured-read"
            >
              <NightDesk />
              <div className="feature-page">
                <p className="feature-imprint">
                  {featuredCategory && (
                    <FeatureGenre genre={featuredCategory} />
                  )}
                  {featuredDate && (
                    <time dateTime={featuredDate.dateTime}>
                      <span className="sr-only">公開日</span>
                      {featuredDate.label}
                    </time>
                  )}
                </p>
                <h3 id="featured-title">{featuredPost.title}</h3>
                {featuredPost.description && (
                  <p className="journal-lede">{featuredPost.description}</p>
                )}
                <div className="feature-turn">
                  <span id="featured-read">
                    記事を読む
                    <svg viewBox="0 0 36 16" aria-hidden="true">
                      <path fill="currentColor" d="M0 8l4-3 4 3-4 3Z" />
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        d="M5 8h28l-7-6m7 6-7 6"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          </article>
        </section>
      )}
      {error && process.env.NODE_ENV === "development" && (
        <p className="mt-8 border border-red-900/20 bg-red-50 px-4 py-3 text-xs leading-6 text-red-900">
          <span className="font-medium">microCMS の取得エラー:</span> {error}
        </p>
      )}

      <div className={keyword ? "journal-results" : "journal-columns"}>
        {listedPosts.length > 0 || keyword ? (
          <section className="journal-latest" aria-labelledby="latest-heading">
            {keyword ? (
              <BlogSearchHeading
                keyword={keyword}
                page={page}
                count={error ? null : totalCount}
              />
            ) : (
              <h2 id="latest-heading" className="journal-heading">
                {page === 1 ? listTitle : `${listTitle}（${page}ページ目）`}
              </h2>
            )}
            {listedPosts.length > 0 ? (
              <>
                <BlogPostList
                  posts={listedPosts}
                  titleAs="h3"
                  keyword={keyword}
                  page={page}
                />
                <BlogPagination
                  path="/blog"
                  page={page}
                  totalPages={totalPages}
                  headingId="latest-heading"
                  keyword={keyword}
                />
              </>
            ) : (
              <EmptySearch failed={Boolean(error)} keyword={keyword} />
            )}
          </section>
        ) : featuredPost ? null : configured && error ? (
          <LoadError>記事を読み込めませんでした</LoadError>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#293630]/10 bg-[#eeece5] px-6 py-9 text-center sm:px-12 sm:py-12">
            <RiArticleLine
              className="mx-auto text-3xl text-[#718078]"
              aria-hidden="true"
            />
            <h2 className="mt-5 font-serif-jp text-xl font-medium">
              記事を準備しています
            </h2>
            <p className="mx-auto mt-3 max-w-130 text-sm leading-7 text-[#647069]">
              記事の公開準備を進めています。
            </p>
          </div>
        )}
        {!keyword && (
          <div className="journal-rail">
            <section aria-labelledby="categories-heading">
              <h2 className="journal-heading" id="categories-heading">
                ジャンルから探す
              </h2>
              <GenreIndex />
            </section>
            <BlogPostPreviewList
              headingId="popular-blog-posts"
              heading="よく読まれている記事"
              posts={popularPosts}
              ordered
            />
          </div>
        )}
      </div>
    </div>
  );
}
