import type { Metadata } from "next";
import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  RiArrowDownLine,
  RiArrowRightSLine,
  RiArticleLine,
  RiSearchLine,
} from "react-icons/ri";
import { categoryIcons } from "@/components/blog/categoryIcons";
import { blogCategories } from "@/data/blogCategories";
import BlogPostList from "@/components/blog/BlogPostList";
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
  return {
    title: page === 1 ? "ブログ" : `ブログ（${page}ページ目）`,
    description:
      "つみほんの読書記録、積読、本棚づくりにまつわる記事をお届けします。",
    alternates: { canonical: getBlogPageHref("/blog", page) },
  };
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
  const sectionTitle = keyword ? `「${keyword}」の検索結果` : listTitle;
  const featuredPost = page === 1 && !keyword && !error ? posts[0] : undefined;
  const listedPosts = featuredPost ? posts.slice(1) : posts;
  const featuredCategory = featuredPost
    ? blogCategories.find(({ name }) => featuredPost.category?.includes(name))
    : undefined;
  const featuredDate = featuredPost
    ? getBlogPostDates(featuredPost).published
    : undefined;

  return (
    <div className="bg-[#f7f5f0] text-[#293630]">
      <div className="mx-auto max-w-265 px-5 pb-20 pt-7 sm:px-8 sm:pb-28 sm:pt-12">
        <header
          className={`border-b-2 border-[#b56d48] bg-[#20372f] px-5 text-[#f8f5ee] sm:px-9 ${keyword ? "py-4 sm:py-5" : "py-6 sm:py-9"}`}
        >
          <div>
            <h1 className="font-serif-jp text-[clamp(1.375rem,7vw,2rem)] font-semibold tracking-[-0.045em] sm:text-[42px]">
              つみほんブログ
            </h1>
            {!keyword && (
              <p className="mt-2 max-w-110 text-sm leading-7 text-[#e9e3d7] sm:text-base">
                積読の整理、読書記録、おすすめの本。読書と本棚を楽しむヒントをお届けします。
              </p>
            )}
            {!keyword && posts.length > 0 && (
              <a
                href={
                  listedPosts.length > 0
                    ? "#latest-heading"
                    : "#featured-blog-post"
                }
                className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline decoration-[#f8f5ee]/45 underline-offset-4 hover:decoration-current sm:mt-3"
              >
                {listedPosts.length > 0 ? listTitle : "最新の記事"}を見る
                <RiArrowDownLine aria-hidden="true" />
              </a>
            )}
          </div>
        </header>

        <Form
          action="/blog"
          role="search"
          aria-label="ブログ内検索"
          className="mt-5 max-w-155 border-y border-[#849487]/45 bg-[#e9e3d7]/60 px-3 pt-2 pb-4 sm:mt-7 sm:px-5 sm:pb-5"
        >
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2">
            <label
              htmlFor="blog-keyword"
              className="font-serif-jp text-base font-semibold text-[#20372f]"
            >
              ブログ内検索
            </label>
            {keyword && (
              <Link
                href="/blog"
                className="inline-flex min-h-11 shrink-0 items-center text-sm text-[#40584e] underline decoration-[#40584e]/50 underline-offset-4 hover:decoration-current"
              >
                検索を解除
              </Link>
            )}
          </div>
          <div className="flex gap-2">
            <input
              key={keyword}
              id="blog-keyword"
              type="search"
              name="q"
              defaultValue={keyword}
              enterKeyHint="search"
              placeholder="例：積読"
              className="min-h-12 min-w-0 flex-1 rounded-xs border border-[#849487] bg-[#f8f5ee] px-3 text-base text-[#20372f] placeholder:text-[#647069] focus:border-[#20372f] focus:outline-2 focus:outline-offset-1 focus:outline-[#50665c]"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xs bg-[#20372f] px-4 text-sm font-semibold text-[#f8f5ee] transition-colors hover:bg-[#344f41] sm:px-5"
            >
              <RiSearchLine
                aria-hidden="true"
                className="hidden text-base sm:block"
              />
              検索
            </button>
          </div>
        </Form>

        {featuredPost && (
          <section
            id="featured-blog-post"
            aria-labelledby="featured-blog-heading"
            className="mt-8 scroll-mt-24 sm:mt-11"
          >
            <h2
              id="featured-blog-heading"
              className="border-b border-[#849487]/40 pb-3 font-serif-jp text-xl font-semibold sm:text-2xl"
            >
              最新の記事
            </h2>
            <article>
              <Link
                href={`/blog/${featuredPost.id}`}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-b border-[#849487]/40 bg-[#f8f5ee] px-3 py-5 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-x-8 sm:px-7 sm:py-7"
              >
                <p className="col-start-1 row-start-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-[#526158] sm:self-end">
                  {featuredCategory && (
                    <span className="font-medium text-[#825237]">
                      {featuredCategory.name}
                    </span>
                  )}
                  {featuredDate && (
                    <time dateTime={featuredDate.dateTime}>
                      {featuredDate.label}
                    </time>
                  )}
                </p>
                <div className="col-span-2 col-start-1 row-start-2 min-w-0 sm:col-span-1 sm:self-start">
                  <h3 className="wrap-anywhere font-serif-jp text-xl leading-snug font-semibold text-[#20372f] underline-offset-4 group-hover:underline sm:text-[1.65rem]">
                    {featuredPost.title}
                  </h3>
                  {featuredPost.description && (
                    <p className="mt-3 line-clamp-2 wrap-anywhere text-sm leading-7 text-[#526158]">
                      {featuredPost.description}
                    </p>
                  )}
                </div>
                <div className="col-start-2 row-start-1 flex items-center justify-end gap-1.5 sm:row-span-2 sm:gap-4">
                  <Image
                    src={
                      featuredCategory?.illustration ??
                      "/loose-reading-books.png"
                    }
                    alt=""
                    width={120}
                    height={120}
                    className="size-11 object-contain sm:size-28"
                  />
                  <RiArrowRightSLine
                    className="shrink-0 text-xl text-[#40584e]"
                    aria-hidden="true"
                  />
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

        <section
          hidden={Boolean(keyword)}
          className="mt-8 sm:mt-11"
          aria-labelledby="categories-heading"
        >
          <h2
            id="categories-heading"
            className="font-serif-jp text-xl font-medium sm:text-2xl"
          >
            ジャンルから探す
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 border-t border-[#344941]/12 sm:mt-6 sm:gap-x-12">
            {blogCategories.map((category) => {
              const Icon = categoryIcons[category.icon];
              return (
                <li
                  key={category.slug}
                  className="min-w-0 border-b border-[#344941]/12"
                >
                  <Link
                    href={`/blog/category/${category.slug}`}
                    className="group grid h-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_1fr] items-center gap-x-1.5 gap-y-1 py-3 transition-colors hover:text-[#43584e] sm:gap-x-3 sm:py-5"
                  >
                    <Icon
                      className="text-base text-[#526158] sm:text-lg"
                      aria-hidden="true"
                    />
                    <span className="font-serif-jp text-[13px] font-medium leading-snug underline-offset-4 group-hover:underline sm:text-base">
                      {category.name}
                    </span>
                    <RiArrowRightSLine
                      className="text-sm text-[#65736c] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                    <span className="col-span-3 self-start text-xs leading-5 text-[#526158] sm:col-span-2 sm:col-start-2">
                      {category.description}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
        <BlogPostPreviewList
          headingId="popular-blog-posts"
          heading="よく読まれている記事"
          posts={popularPosts}
          ordered
        />
        {listedPosts.length > 0 || keyword ? (
          <section
            className={keyword ? "mt-7 sm:mt-10" : "mt-10 sm:mt-14"}
            aria-labelledby="latest-heading"
          >
            <h2
              id="latest-heading"
              className={`scroll-mt-24 wrap-anywhere font-serif-jp text-xl font-semibold sm:text-2xl ${
                keyword
                  ? "relative border-t border-[#849487]/55 pt-3 text-[#20372f] before:absolute before:-top-px before:left-0 before:h-0.5 before:w-9 before:bg-[#b56d48]"
                  : "mb-4"
              }`}
            >
              {page === 1 ? sectionTitle : `${sectionTitle}（${page}ページ目）`}
            </h2>
            {keyword && !error && (
              <p className="mt-1 mb-3 text-sm leading-6 tabular-nums text-[#526158]">
                {totalCount.toLocaleString("ja-JP")}件
              </p>
            )}
            {listedPosts.length > 0 ? (
              <>
                <BlogPostList
                  posts={listedPosts}
                  titleAs="h3"
                  searchResults={Boolean(keyword)}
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
              <p className="mt-3 border-y border-[#849487]/40 py-5 text-sm leading-7 text-[#526158]">
                {error
                  ? "記事を検索できませんでした。時間をおいてお試しください。"
                  : "該当する記事が見つかりませんでした。別のキーワードでお試しください。"}
              </p>
            )}
          </section>
        ) : featuredPost ? null : (
          <div className="mt-10 rounded-2xl border border-[#293630]/10 bg-[#eeece5] px-6 py-9 text-center sm:px-12 sm:py-12">
            <RiArticleLine
              className="mx-auto text-3xl text-[#718078]"
              aria-hidden="true"
            />
            <h2 className="mt-5 font-serif-jp text-xl font-medium">
              {configured && error
                ? "記事を取得できませんでした"
                : "記事を準備しています"}
            </h2>
            <p className="mx-auto mt-3 max-w-130 text-sm leading-7 text-[#647069]">
              {configured && error
                ? "時間をおいてお試しください。"
                : "記事の公開準備を進めています。"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
