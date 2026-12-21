import {
  NightExpress,
  JacketSprigs,
  genreFor,
} from "@/components/blog/JournalArt";
import "../journal.css";
import "./article.css";
import BlogTableSizing from "@/components/blog/BlogTableSizing";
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
import { siteUrl } from "@/lib/siteUrl";
import { renderRakutenProductEmbeds } from "@/lib/rakutenProductEmbeds";
import {
  getBlogPost,
  getBlogPostIndex,
  getRelatedBlogPosts,
} from "@/lib/microcms";
import { blogCategories } from "@/data/blogCategories";
import { RiArrowLeftLine } from "react-icons/ri";

type Props = { params: Promise<{ slug: string }> };

type Heading = {
  id: string;
  level: 2 | 3;
  text: string;
};

function JacketTitle({ title }: { title: string }) {
  const divider = title.indexOf("｜");
  const question = title.indexOf("？");
  const split = divider > 0 ? divider : question > 0 ? question + 1 : 0;
  const hasSubtitle = split > 0 && title.length - split >= 6;
  const main = hasSubtitle ? title.slice(0, split) : title;

  return (
    <h1>
      {main.split(/(『[^』]+』)/).map((part, index) =>
        index % 2 ? (
          <span className="jacket-book" key={index}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
      {hasSubtitle && (
        <span className="jacket-subtitle">
          {divider > 0 && <span className="sr-only">｜</span>}
          {title.slice(divider > 0 ? split + 1 : split)}
        </span>
      )}
    </h1>
  );
}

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
  let chapter = 0;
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
  let chapterCount = 0;
  for (const [, level] of body.matchAll(headingPattern)) {
    if (level === "2") chapterCount += 1;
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
      const heading = `<h${level}${attributesWithoutId} id="${escapedId}">${content}</h${level}>`;
      if (level !== "2") return heading;

      const number = String(++chapter).padStart(2, "0");
      const progress = (chapter - 1) / Math.max(1, chapterCount - 1);
      return `<div class="chapter-heading">
        <div class="chapter-route">
          <span class="chapter-number" aria-hidden="true">${number}</span>
          <span class="chapter-rail" aria-hidden="true" style="--progress:${progress.toFixed(3)}"></span>
          <a class="chapter-return" href="#article-toc" aria-label="記事の目次へ戻る" data-chapter="${escapedId}">
            <svg aria-hidden="true" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 19V5M2 9l4-4 4 4M14 6h10m-10 6h10m-10 6h7"/>
            </svg>
            目次へ戻る
          </a>
        </div>
        ${heading}
      </div>`;
    },
  );

  const hasTables = /<table\b/i.test(html);
  const htmlWithTables = html.replace(
    /<table\b[^>]*>[\s\S]*?<\/table>/gi,
    (table) =>
      `<div class="table-container"><p class="table-scroll-hint" aria-hidden="true"><span class="table-track"></span>← 横にスクロールできます →</p><div class="table-scroll" role="region" aria-label="表（横にスクロールできます）" tabindex="0">${table}</div></div>`,
  );

  return { html: htmlWithTables, headings, hasTables };
};

export async function generateStaticParams() {
  const posts = await getBlogPostIndex();
  return posts.map(({ id }) => ({ slug: id }));
}

function articleLinks(id: string) {
  const url = new URL(`/blog/${id}`, siteUrl).href;
  return { url, image: `${url}/opengraph-image` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getBlogPost((await params).slug);
  if (!post) return {};
  const { url, image } = articleLinks(post.id);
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

  const { html, headings, hasTables } = createArticleBody(post.body);
  const articleBody = renderRakutenProductEmbeds(html, post.id);
  const hasTableOfContents = headings.some(({ level }) => level === 2);
  const { published, revised } = getBlogPostDates(post);
  const categories = Array.isArray(post.category)
    ? post.category.flatMap((name) => {
        const category = blogCategories.find((item) => item.name === name);
        return category ? [category] : [];
      })
    : [];
  const genre = genreFor(post.category);
  const relatedPosts = await getRelatedBlogPosts(post);
  const { url, image } = articleLinks(post.id);
  const blogUrl = new URL("/blog", siteUrl).href;
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    description: post.description || undefined,
    inLanguage: "ja",
    image: [image],
    datePublished: published.dateTime,
    dateModified: revised?.dateTime ?? published.dateTime,
    articleSection: categories.map(({ name }) => name),
    isPartOf: { "@type": "Blog", name: "つみほんブログ", url: blogUrl },
    publisher: { "@type": "Organization", name: "つみほん", url: siteUrl.href },
  };
  // Categories are siblings. Use one visible path rather than nesting them.
  const [primary] = categories;
  const trail = [{ name: "つみほんブログ", item: blogUrl }];
  if (primary) {
    trail.push({
      name: primary.name,
      item: `${blogUrl}/category/${primary.slug}`,
    });
  }
  trail.push({ name: post.title, item: url });
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((entry, i) => ({
      "@type": "ListItem",
      position: i + 1,
      ...entry,
    })),
  };

  return (
    <div
      className="journal journal-post mx-auto max-w-280"
      data-genre={genre?.slug}
    >
      <article
        className={`mx-auto max-w-200 px-3 pb-20 pt-2 sm:px-8 sm:pb-28 sm:pt-5 ${hasTableOfContents ? "lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:gap-x-8 xl:gap-x-10" : ""}`}
      >
        <nav
          aria-label="ブログのナビゲーション"
          className="article-path col-span-full"
        >
          <Link href="/blog">
            <RiArrowLeftLine aria-hidden="true" />
            ブログ一覧
          </Link>
          {categories.length > 0 && (
            <>
              <span aria-hidden="true" className="path-diamond" />
              <span className="flex min-w-0 flex-wrap gap-x-2 sm:gap-x-3 sm:gap-y-2">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/blog/category/${category.slug}`}
                  >
                    {category.name}
                  </Link>
                ))}
              </span>
            </>
          )}
        </nav>
        <header className="article-opening col-span-full">
          <div className="article-jacket">
            <JacketSprigs />
            <div className="article-dates">
              <span>
                公開{" "}
                <time dateTime={published.dateTime}>{published.label}</time>
              </span>
              {revised && (
                <span>
                  更新 <time dateTime={revised.dateTime}>{revised.label}</time>
                </span>
              )}
            </div>
            <JacketTitle title={post.title} />
            <NightExpress />
          </div>
          {post.description && (
            <div className="article-lead">
              <svg aria-hidden="true" viewBox="0 0 36 66" fill="#ffdf9c">
                <path fill="var(--midnight)" d="M0 0h36v66L18 55 0 66Z" />
                <path
                  fill="none"
                  stroke="currentColor"
                  d="M3 0v60l15-9 15 9V0"
                />
                <path d="M18 16a11 11 0 1 0 10 14q-13 1-10-14Zm6 0q.5 5 4 6-3.5 1-4 6-.5-5-4-6 3.5-1 4-6ZM18 41l2 3-2 3-2-3Z" />
              </svg>
              <p>{post.description}</p>
            </div>
          )}
        </header>
        {hasTableOfContents && (
          <BlogTableOfContents headings={headings} variant="mobile" />
        )}
        <div
          id="blog-article-content"
          className="blog-content col-start-1 min-w-0 pt-8 sm:pt-10"
          dangerouslySetInnerHTML={{ __html: articleBody }}
        />
        {hasTables && <BlogTableSizing key={post.id} />}
        {articleBody !== html && (
          <RakutenProductEmbedSizing key={`${post.id}:${post.updatedAt}`} />
        )}
        {hasTableOfContents && (
          <BlogTableOfContents headings={headings} variant="desktop" />
        )}
        <aside className="journal-end col-start-1 min-w-0">
          <BlogTsumihonCard genre={genre} />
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
          <Link href="/blog" className="journal-return">
            <span className="return-ticket">
              <svg
                className="return-arrow"
                viewBox="0 0 32 18"
                aria-hidden="true"
              >
                <path
                  d="M10 2 3 9l7 7M3 9h24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path d="m23 9 4-4 4 4-4 4Z" />
              </svg>
              <span>ブログ一覧へ戻る</span>
              <svg
                className="return-stamp"
                viewBox="0 0 44 44"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                />
                <path d="M21 8a8 8 0 1 0 6 12Q17 19 21 8Zm9 2q1 4 4 5-3 1-4 5-1-4-4-5 3-1 4-5Z" />
                <path d="m5 32 9-5 7 4 9-6 9 7-2 2-7-5-9 5-7-4-7 4Z" />
              </svg>
            </span>
          </Link>
        </aside>
      </article>
      {[article, breadcrumbs].map((data) => (
        <script
          key={data["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </div>
  );
}
