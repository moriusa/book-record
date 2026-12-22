import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/publicPageMetadata";
import GenreArt from "@/components/blog/GenreArt";
import GenreIndex from "@/components/blog/GenreIndex";
import { binding } from "@/components/blog/JournalArt";
import "../../journal.css";
import Link from "next/link";
import { LoadError } from "@/components/ui/Recovery";
import { notFound, redirect } from "next/navigation";
import {
  RiArrowLeftLine,
  RiArrowDownLine,
  RiArrowUpLine,
} from "react-icons/ri";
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
    ...publicPageMetadata({
      title: page === 1 ? title : `${title}（${page}ページ目）`,
      description: `${category.description}にまつわる記事を紹介します。`,
      path: getBlogPageHref(`/blog/category/${category.slug}`, page),
      image: {
        url: `/share/blog-${category.slug}`,
        alt: `${category.name}｜${category.description}｜つみほんブログ`,
      },
    }),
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
  const { posts, totalCount, totalPages, error } = await getBlogPostPage(page, {
    category: category.name,
  });
  if (!error && page > totalPages) notFound();
  return (
    <div className="journal journal-index genre-page" style={binding(category)}>
      <nav className="genre-path" aria-label="ブログのナビゲーション">
        <Link href="/blog">
          <RiArrowLeftLine aria-hidden="true" />
          ブログ一覧
        </Link>
        <a href="#other-blog-categories">
          他のジャンルへ
          <RiArrowDownLine aria-hidden="true" />
        </a>
      </nav>
      <header className="genre-jacket">
        <GenreArt genre={category} />
        <div>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
        </div>
      </header>
      <div className="journal-columns">
        <section className="journal-latest" aria-labelledby="category-articles">
          <div className="genre-contents">
            <h2 id="category-articles" className="journal-heading">
              {page === 1 ? "記事一覧" : `記事一覧（${page}ページ目）`}
            </h2>
            {!error && <span>全{totalCount.toLocaleString("ja-JP")}件</span>}
          </div>
          {error ? (
            <LoadError>記事を読み込めませんでした</LoadError>
          ) : !posts.length ? (
            <p className="genre-message">このジャンルの記事は準備中です。</p>
          ) : (
            <>
              <BlogPostList
                posts={posts}
                titleAs="h3"
                currentCategory={category}
                page={page}
              />
              <BlogPagination
                path={path}
                page={page}
                totalPages={totalPages}
                headingId="category-articles"
              />
            </>
          )}
        </section>
        <nav className="journal-rail" aria-labelledby="other-blog-categories">
          <h2 id="other-blog-categories" className="journal-heading">
            ジャンルを選ぶ
          </h2>
          <GenreIndex current={category} />
          <a className="genre-back" href="#category-articles">
            <RiArrowUpLine aria-hidden="true" />
            記事一覧へ戻る
          </a>
        </nav>
      </div>
    </div>
  );
}
