import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { RiArrowLeftLine, RiArrowRightSLine } from "react-icons/ri";
import BlogPagination from "@/components/blog/BlogPagination";
import BlogPostList from "@/components/blog/BlogPostList";
import { blogCategories } from "@/data/blogCategories";
import {
  getBlogPageHref,
  getBlogPageNumber,
  type BlogSearchParams,
} from "@/lib/blogPagination";
import { getBlogPostPage } from "@/lib/microcms";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: BlogSearchParams;
};

export const revalidate = 3600;

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = blogCategories.find((item) => item.slug === slug);
  if (!category) return {};
  const page = getBlogPageNumber((await searchParams).page) ?? 1;
  const { posts, error } = await getBlogPostPage(page, {
    category: category.name,
  });
  const title = `${category.name}の記事`;
  return {
    title: page === 1 ? title : `${title}（${page}ページ目）`,
    description: `${category.description}にまつわる記事を紹介します。`,
    alternates: {
      canonical: getBlogPageHref(`/blog/category/${category.slug}`, page),
    },
    robots: { index: !error && posts.length > 0, follow: true },
  };
}

export default async function BlogCategoryPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const category = blogCategories.find((item) => item.slug === slug);
  if (!category) notFound();
  const path = `/blog/category/${category.slug}`;
  const value = (await searchParams).page;
  const page = getBlogPageNumber(value);
  if (!page || value === "1") redirect(path);
  const { posts, totalPages, error } = await getBlogPostPage(page, {
    category: category.name,
  });
  if (!error && page > totalPages) notFound();
  return (
    <div className="bg-[#f8f5ee] text-[#293630]">
      <div className="mx-auto max-w-265 px-5 pb-20 pt-5 sm:px-8 sm:pb-28 sm:pt-8">
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-[#43584e] underline decoration-[#43584e]/45 underline-offset-4 hover:decoration-current"
        >
          <RiArrowLeftLine aria-hidden="true" />
          ブログ一覧
        </Link>
        <header className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b-2 border-[#b56d48] bg-[#20372f] px-4 py-5 text-[#f8f5ee] sm:gap-x-10 sm:px-9 sm:py-7">
          <h1 className="col-span-2 wrap-anywhere font-serif-jp text-[clamp(1.5rem,6.5vw,2.625rem)] leading-[1.4] font-semibold sm:col-span-1 sm:self-end">
            {category.name}
          </h1>
          <p className="col-start-1 row-start-2 wrap-anywhere text-sm leading-7 text-[#e9e3d7] sm:self-start sm:text-base">
            {category.description}
          </p>
          <Image
            src={category.illustration}
            alt=""
            width={128}
            height={128}
            sizes="(min-width: 640px) 112px, 56px"
            className="col-start-2 row-start-2 size-14 bg-[#f8f5ee] object-contain p-1 sm:row-span-2 sm:row-start-1 sm:size-28 sm:p-2"
          />
        </header>
        <section className="mt-8 sm:mt-11" aria-labelledby="category-articles">
          <h2
            id="category-articles"
            className="mb-3 scroll-mt-24 font-serif-jp text-xl font-semibold text-[#20372f] sm:mb-4 sm:text-2xl"
          >
            {page === 1 ? "記事一覧" : `記事一覧（${page}ページ目）`}
          </h2>
          {error ? (
            <p className="border-y border-[#849487]/35 py-5 text-sm leading-6 text-[#526158]">
              記事を取得できませんでした。時間をおいてお試しください。
            </p>
          ) : posts.length ? (
            <>
              <BlogPostList
                posts={posts}
                titleAs="h3"
                currentCategory={category.name}
              />
              <BlogPagination
                path={path}
                page={page}
                totalPages={totalPages}
                headingId="category-articles"
              />
            </>
          ) : (
            <p className="border-y border-[#849487]/35 py-5 text-sm leading-6 text-[#526158]">
              このジャンルの記事は準備中です。
            </p>
          )}
        </section>
        <nav
          className="relative mt-12 border-t border-[#849487]/55 pt-4 before:absolute before:-top-px before:left-0 before:h-0.5 before:w-9 before:bg-[#b56d48] sm:mt-16 sm:pt-5"
          aria-labelledby="other-blog-categories"
        >
          <h2
            id="other-blog-categories"
            className="font-serif-jp text-lg font-semibold text-[#20372f] sm:text-xl"
          >
            他のジャンルを読む
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 sm:gap-x-8 lg:grid-cols-4">
            {blogCategories
              .filter((item) => item.slug !== category.slug)
              .map((item) => (
                <li
                  key={item.slug}
                  className="min-w-0 border-b border-[#849487]/30"
                >
                  <Link
                    href={`/blog/category/${item.slug}`}
                    className="flex h-full min-h-11 items-center justify-between gap-1.5 py-2 text-sm leading-6 text-[#20372f] underline-offset-4 hover:underline sm:gap-2"
                  >
                    <span className="min-w-0 wrap-anywhere">{item.name}</span>
                    <RiArrowRightSLine
                      className="shrink-0 text-base text-[#526158]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
