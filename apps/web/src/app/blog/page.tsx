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
import BlogPagination from "@/components/blog/BlogPagination";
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
  const [{ posts, totalPages, error }, popularPosts] = await Promise.all([
    getBlogPostPage(page, { keyword }),
    page === 1 && !keyword ? getPopularBlogPosts() : [],
  ]);
  if (!error && page > totalPages) notFound();
  const configured = isMicrocmsConfigured();
  const listTitle = page === 1 ? "新着記事" : "記事一覧";
  const sectionTitle = keyword ? `「${keyword}」の検索結果` : listTitle;

  return (
    <main className="bg-[#f7f5f0] text-[#293630]">
      <div className="mx-auto max-w-265 px-5 pb-20 pt-7 sm:px-8 sm:pb-28 sm:pt-12">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-[#344941]/10 bg-[#ede9dc] px-4 py-5 sm:gap-8 sm:px-9 sm:py-6">
          <div>
            <h1 className="font-serif-jp text-[clamp(1.375rem,7vw,2rem)] font-semibold tracking-[-0.045em] sm:text-[42px]">
              つみほんブログ
            </h1>
            <p className="mt-2 max-w-110 text-xs leading-6 text-[#526158] sm:text-base sm:leading-7">
              積読の整理、読書記録、おすすめの本。読書と本棚を楽しむヒントをお届けします。
            </p>
            {posts.length > 0 && (
              <a
                href="#latest-heading"
                className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#40584e] underline decoration-[#40584e]/45 underline-offset-4 hover:decoration-current sm:mt-3"
              >
                {keyword ? "検索結果を見る" : `${listTitle}を見る`}
                <RiArrowDownLine aria-hidden="true" />
              </a>
            )}
          </div>
          <Image
            src="/loose-reading-books.png"
            alt=""
            width={192}
            height={192}
            sizes="(min-width: 1024px) 192px, (min-width: 640px) 144px, 26vw"
            className="size-[clamp(76px,26vw,120px)] object-contain sm:size-36 lg:size-48"
          />
        </header>

        <Form
          action="/blog"
          role="search"
          aria-label="ブログ内検索"
          className="mt-6 max-w-155 sm:mt-8"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor="blog-keyword"
              className="text-sm font-semibold text-[#344941]"
            >
              キーワードで記事を探す
            </label>
            {keyword && (
              <Link
                href="/blog"
                className="shrink-0 text-sm text-[#43584e] underline decoration-[#43584e]/45 underline-offset-4 hover:decoration-current"
              >
                検索を解除
              </Link>
            )}
          </div>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <RiSearchLine
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#526158]"
              />
              <input
                key={keyword}
                id="blog-keyword"
                type="search"
                name="q"
                defaultValue={keyword}
                placeholder="例：積読、読書記録"
                className="h-11 w-full rounded-lg border border-[#344941]/25 bg-white/75 pl-10 pr-3 text-base text-[#293630] outline-none placeholder:text-[#647069] focus:border-[#50665c] focus:ring-2 focus:ring-[#50665c]/25"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-lg bg-[#344941] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#43584e] sm:px-5"
            >
              検索
            </button>
          </div>
        </Form>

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
        {popularPosts.length > 0 && (
          <section
            className="mt-8 sm:mt-11"
            aria-labelledby="popular-blog-posts"
          >
            <h2
              id="popular-blog-posts"
              className="mb-4 font-serif-jp text-xl font-semibold sm:text-2xl"
            >
              よく読まれている記事
            </h2>
            <ol className="divide-y divide-[#344941]/12 rounded-xl bg-[#eeece4] px-4 sm:px-6">
              {popularPosts.map(({ id, title }) => (
                <li key={id}>
                  <Link
                    href={`/blog/${id}`}
                    className="group flex min-h-11 items-center justify-between gap-3 py-3 text-sm leading-6 text-[#344941] sm:text-base"
                  >
                    <span className="min-w-0 wrap-anywhere underline-offset-4 group-hover:underline">
                      {title}
                    </span>
                    <RiArrowRightSLine
                      className="shrink-0 text-lg text-[#526158]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
        {posts.length > 0 || keyword ? (
          <section className="mt-10 sm:mt-14" aria-labelledby="latest-heading">
            <h2
              id="latest-heading"
              className="mb-4 scroll-mt-24 wrap-anywhere font-serif-jp text-xl font-semibold sm:text-2xl"
            >
              {page === 1 ? sectionTitle : `${sectionTitle}（${page}ページ目）`}
            </h2>
            {posts.length > 0 ? (
              <>
                <BlogPostList posts={posts} titleAs="h3" />
                <BlogPagination
                  path="/blog"
                  page={page}
                  totalPages={totalPages}
                  headingId="latest-heading"
                  keyword={keyword}
                />
              </>
            ) : (
              <p className="rounded-xl bg-[#eeece5] px-5 py-7 text-sm leading-6 text-[#526158]">
                {error
                  ? "記事を検索できませんでした。時間をおいてお試しください。"
                  : "該当する記事が見つかりませんでした。別のキーワードでお試しください。"}
              </p>
            )}
          </section>
        ) : (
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
    </main>
  );
}
