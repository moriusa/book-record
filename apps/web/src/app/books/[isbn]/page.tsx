import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookDetailSection, {
  BookDetailInformation,
} from "@/components/ui/BookDetailSection";
import {
  getAmazonBookUrl,
  isAmazonAffiliateEnabled,
} from "@/lib/getAmazonBookUrl";
import { getBookDetailsByIsbn } from "@/lib/getBookDetailsByIsbn";
import { isValidIsbn } from "@/lib/isValidIsbn";
import CatalogBookDetailContent from "./CatalogBookDetailContent";

type Props = {
  params: Promise<{ isbn: string }>;
};

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { isbn } = await params;
  const book = await getBookDetailsByIsbn(isbn);

  if (!book) {
    return {
      title: "書籍が見つかりません",
      robots: { index: false, follow: false },
    };
  }

  const description =
    book.itemCaption?.replace(/\s+/g, " ").slice(0, 120) ??
    `${book.author}著${book.publisherName ? `、${book.publisherName}` : ""}。`;

  return {
    title: book.title,
    description,
    robots: isValidIsbn(isbn) ? undefined : { index: false },
    alternates: { canonical: `/books/${isbn}` },
    openGraph: {
      type: "book",
      title: book.title,
      description,
      url: `/books/${isbn}`,
      images: book.largeImageUrl
        ? [{ url: book.largeImageUrl, alt: book.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: book.title,
      description,
      images: book.largeImageUrl ? [book.largeImageUrl] : undefined,
    },
  };
};

const Page = async ({ params }: Props) => {
  const { isbn } = await params;
  const book = await getBookDetailsByIsbn(isbn);

  if (!book) {
    notFound();
  }

  const paragraphs = book.itemCaption?.trim().split(/\r?\n(?:[ \t]*\r?\n)+/);
  const amazonBookUrl = getAmazonBookUrl(book.isbn);
  const isAmazonAffiliate = isAmazonAffiliateEnabled();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    isbn: book.isbn,
    inLanguage: "ja",
    ...(book.author
      ? { author: { "@type": "Person", name: book.author } }
      : {}),
    ...(book.publisherName
      ? { publisher: { "@type": "Organization", name: book.publisherName } }
      : {}),
    ...(book.largeImageUrl ? { image: [book.largeImageUrl] } : {}),
    ...(book.itemCaption ? { description: book.itemCaption } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <div className="book-detail">
        <CatalogBookDetailContent
          isbn={book.isbn}
          title={book.title}
          imprint={[book.publisherName, book.salesDate]
            .filter(Boolean)
            .join("　·　")}
          imageUrl={book.largeImageUrl}
          amazonBookUrl={amazonBookUrl}
          isAmazonAffiliate={isAmazonAffiliate}
          authorLink={
            book.author && (
              <Link
                href={`/books/search?q=${encodeURIComponent(book.author)}&type=author`}
                className="book-author"
              >
                {book.author}
              </Link>
            )
          }
          details={
            <BookDetailSection id="book-description" title="作品紹介">
              {paragraphs?.[0] ? (
                <div className="book-caption">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              ) : (
                <p className="book-caption-empty">作品紹介はありません。</p>
              )}
            </BookDetailSection>
          }
          information={
            <BookDetailInformation
              rows={[
                ["出版社", book.publisherName || "–"],
                ["発売日", book.salesDate || "–"],
                ["シリーズ", book.seriesName || "–"],
                ["形式", book.size || "–"],
                ["ISBN", book.isbn],
              ]}
            />
          }
        />
      </div>
    </>
  );
};

export default Page;
