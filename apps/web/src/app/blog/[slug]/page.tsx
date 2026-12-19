import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSenseBlogFooter from "@/components/blog/AdSenseBlogFooter";
import BlogPostPreviewList from "@/components/blog/BlogPostPreviewList";
import BlogTableOfContents from "@/components/blog/BlogTableOfContents";
import BlogTsumihonCard from "@/components/blog/BlogTsumihonCard";
import RakutenAffiliateWidget from "@/components/blog/RakutenAffiliateWidget";
import RakutenProductEmbedSizing from "@/components/blog/RakutenProductEmbedSizing";
import { adsenseBlogFooterSlot, adsensePublisherId } from "@/lib/adsense";
import { getBlogPostDates } from "@/lib/blogPostDates";
import { renderRakutenProductEmbeds } from "@/lib/rakutenProductEmbeds";
import {
  getBlogPost,
  getBlogPostIndex,
  getRelatedBlogPosts,
} from "@/lib/microcms";
import { blogCategories } from "@/data/blogCategories";

type Props = { params: Promise<{ slug: string }> };

type Heading = {
  id: string;
  level: 2 | 3;
  text: string;
};

const breadcrumbLinkClass =
  "inline-flex min-h-11 min-w-11 items-center px-1 underline decoration-[#9eafa4] underline-offset-4 transition-colors hover:text-[#293630] sm:min-h-0 sm:min-w-0 sm:px-0";

const headingPattern =
  /<h([2-6])\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/h\1\s*>/gi;
const openingTagPattern =
  /<!--[^]*?-->|<([a-z][\w:-]*)\b((?:[^"'<>]|"[^"]*"|'[^']*')*)>/gi;
const idAttributePattern =
  /"[^"]*"|'[^']*'|(\s+id\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))/gi;

const decodeHtml = (text: string) =>
  text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

function readId(attributes: string) {
  for (const [
    ,
    attribute,
    doubleQuoted,
    singleQuoted,
    unquoted,
  ] of attributes.matchAll(idAttributePattern)) {
    if (attribute) return doubleQuoted ?? singleQuoted ?? unquoted;
  }
}

const createArticleBody = (body: string) => {
  const headings: Heading[] = [];
  const reservedIds = new Set<string>();
  const usedIds = new Set<string>();
  let sectionIndex = 0;
  let subheadingIndex = 0;

  for (const [, tag, attributes] of body.matchAll(openingTagPattern)) {
    if (!tag) continue;
    const id = readId(attributes);
    if (!id) continue;
    reservedIds.add(decodeHtml(id));
    if (!/^h[2-6]$/i.test(tag)) usedIds.add(decodeHtml(id));
  }

  // Reserve the existing H2 and H3 fragment sequence before assigning any smaller headings.
  let sectionCount = 0;
  for (const [, level] of body.matchAll(headingPattern)) {
    if (level === "2" || level === "3")
      usedIds.add(`section-${++sectionCount}`);
  }

  const html = body.replace(
    headingPattern,
    (match, level: string, attributes: string, content: string) => {
      let id: string;
      if (level === "2" || level === "3") {
        id = `section-${++sectionIndex}`;
        const text = decodeHtml(content.replace(/<[^>]+>/g, "").trim());
        headings.push({ id, level: level === "2" ? 2 : 3, text });
      } else {
        subheadingIndex += 1;
        const originalId = readId(attributes);
        const originalKey = originalId ? decodeHtml(originalId) : "";
        if (originalKey && !usedIds.has(originalKey)) {
          usedIds.add(originalKey);
          return match;
        }

        const base = originalId || `section-h${level}-${subheadingIndex}`;
        id = base;
        let suffix = 2;
        while (usedIds.has(decodeHtml(id)) || reservedIds.has(decodeHtml(id))) {
          id = `${base}-${suffix++}`;
        }
        usedIds.add(decodeHtml(id));
      }

      const attributesWithoutId = attributes.replace(
        idAttributePattern,
        (token, attribute) => (attribute ? "" : token),
      );
      const escapedId = id.replace(/"/g, "&quot;").replace(/</g, "&lt;");
      return `<h${level}${attributesWithoutId} id="${escapedId}">${content}</h${level}>`;
    },
  );

  const htmlWithTables = html.replace(
    /<table\b[^>]*>[\s\S]*?<\/table>/gi,
    (table) =>
      `<div class="table-container"><p class="table-scroll-hint" aria-hidden="true">← 横にスクロールできます →</p><div class="table-scroll" role="region" aria-label="表（横にスクロールできます）" tabindex="0">${table}</div></div>`,
  );

  return { html: htmlWithTables, headings };
};

export async function generateStaticParams() {
  const posts = await getBlogPostIndex();
  return posts.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.id}`;
  const image = `${url}/opengraph-image`;
  const description =
    post.description || "読書と本棚について、つみほんからお届けします。";
  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "ja_JP",
      siteName: "つみほん",
      title: post.title,
      description,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: post.title }],
      publishedTime: post.publishedAt ?? post.createdAt,
      modifiedTime: post.revisedAt ?? post.updatedAt,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [image],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getBlogPost((await params).slug);
  if (!post) notFound();

  const { html, headings } = createArticleBody(post.body);
  const articleBody = renderRakutenProductEmbeds(html);
  const hasTableOfContents = headings.some(({ level }) => level === 2);
  const { published, revised } = getBlogPostDates(post);
  const categories = Array.isArray(post.category)
    ? post.category.flatMap((name) => {
        const category = blogCategories.find((item) => item.name === name);
        return category ? [category] : [];
      })
    : [];
  const relatedPosts = await getRelatedBlogPosts(post);

  return (
    <div className="mx-auto max-w-280 bg-[#f8f5ee] text-[#293630]">
      <article
        className={`mx-auto max-w-200 px-5 pb-20 pt-5 sm:px-8 sm:pb-28 sm:pt-10 ${hasTableOfContents ? "lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-x-8 xl:gap-x-10" : ""}`}
      >
        <nav
          aria-label="ブログのナビゲーション"
          className="col-start-1 flex flex-wrap items-center gap-x-2 text-sm text-[#526158] sm:gap-y-2 sm:text-xs"
        >
          <Link href="/blog" className={breadcrumbLinkClass}>
            ブログ一覧
          </Link>
          {categories.length > 0 && (
            <>
              <span aria-hidden="true" className="text-[#a0aaa3]">
                /
              </span>
              <span className="flex min-w-0 flex-wrap gap-x-2 sm:gap-x-3 sm:gap-y-2">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/blog/category/${category.slug}`}
                    className={breadcrumbLinkClass}
                  >
                    {category.name}
                  </Link>
                ))}
              </span>
            </>
          )}
        </nav>
        <header className="col-start-1 mt-2 min-w-0 border-b border-[#b56d48] bg-[#20372f] px-4 py-6 text-[#f8f5ee] sm:mt-7 sm:px-7 sm:py-8">
          <h1 className="wrap-break-word font-serif-jp text-[clamp(1.375rem,5.8vw,2.125rem)] leading-normal font-semibold sm:leading-[1.45]">
            {post.title}
          </h1>
          {post.description && (
            <p className="mt-3 wrap-anywhere text-sm leading-7 text-[#e9e3d7] sm:mt-4 sm:text-base sm:leading-8">
              {post.description}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#f8f5ee]/25 pt-3 text-xs leading-5 text-[#e9e3d7] sm:mt-5">
            <span className="whitespace-nowrap">
              公開 <time dateTime={published.dateTime}>{published.label}</time>
            </span>
            {revised && (
              <span className="whitespace-nowrap">
                更新 <time dateTime={revised.dateTime}>{revised.label}</time>
              </span>
            )}
          </div>
        </header>
        {hasTableOfContents && (
          <BlogTableOfContents headings={headings} variant="mobile" />
        )}
        <div
          id="blog-article-content"
          className="blog-content col-start-1 min-w-0 pt-8 sm:pt-10"
          dangerouslySetInnerHTML={{ __html: articleBody }}
        />
        {articleBody !== html && (
          <RakutenProductEmbedSizing key={`${post.id}:${post.updatedAt}`} />
        )}
        {hasTableOfContents && (
          <BlogTableOfContents headings={headings} variant="desktop" />
        )}
        <aside className="col-start-1 mt-12 border-t border-[#293630]/12 pt-7 sm:mt-16 sm:pt-9">
          <BlogTsumihonCard
            categorySlugs={categories.map(({ slug }) => slug)}
          />
          <BlogPostPreviewList
            headingId="related-posts-heading"
            heading="あわせて読みたい"
            posts={relatedPosts}
          />
          {adsensePublisherId && adsenseBlogFooterSlot ? (
            <AdSenseBlogFooter
              key={post.id}
              publisherId={adsensePublisherId}
              slot={adsenseBlogFooterSlot}
            />
          ) : (
            <RakutenAffiliateWidget />
          )}
          <Link
            href="/blog"
            className="mt-8 inline-flex min-h-11 items-center text-sm font-medium text-[#40584e] underline decoration-[#849487] underline-offset-4 hover:text-[#20372f] sm:mt-10"
          >
            ブログ一覧へ戻る
          </Link>
        </aside>
      </article>
    </div>
  );
}
