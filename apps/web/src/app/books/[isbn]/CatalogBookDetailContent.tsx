"use client";

import { RiAmazonFill, RiExternalLinkLine, RiLockLine } from "react-icons/ri";
import type { ReactNode } from "react";
import BookDetailHeader from "@/components/ui/BookDetailHeader";
import BookDetailLayout from "@/components/ui/BookDetailLayout";
import BookDetailSection, {
  BOOK_READING_RECORD_ID,
} from "@/components/ui/BookDetailSection";
import BookReadingRecord from "@/components/ui/BookReadingRecord";
import BookReadingRecordActions from "@/components/ui/BookReadingRecordActions";
import ReadingListControls from "@/components/ui/ReadingListControls";
import LoginButton from "@/components/ui/LoginButton";
import { BookReadingRecordSkeleton } from "@/components/ui/LoadingSkeleton";
import { LoadError } from "@/components/ui/Recovery";
import { useAuth } from "@/components/providers/AuthProvider";
import { useGetBookByIsbn } from "@/app/bookshelf/hooks/useGetBookByIsbn";
import { useDeleteBook } from "@/app/bookshelf/hooks/useDeleteBook";
import { AddBookLabel, AddToBookshelfButton } from "./AddToBookshelfButton";
import BookTenToggleButton from "./BookTenToggleButton";

type Props = {
  isbn: string;
  title: string;
  imprint: string;
  information: ReactNode;
  imageUrl?: string | null;
  authorLink: ReactNode;
  details: ReactNode;
  amazonBookUrl: string;
  isAmazonAffiliate: boolean;
};

const CatalogBookDetailContent = ({
  isbn,
  title,
  imageUrl,
  information,
  imprint,
  authorLink,
  details,
  amazonBookUrl,
  isAmazonAffiliate,
}: Props) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const {
    data: book,
    isLoading: isBookLoading,
    isError: isBookError,
    refetch,
  } = useGetBookByIsbn(isbn, {
    enabled: Boolean(user),
  });
  const deleteBookMutation = useDeleteBook();
  const isRecordLoading = isAuthLoading || (Boolean(user) && isBookLoading);
  const hasRecord = Boolean(user && book && !isRecordLoading && !isBookError);
  const showAddLink = !isRecordLoading && !hasRecord && (!user || !isBookError);

  const showPublicLayout = showAddLink || isAuthLoading;

  const primaryAction = showAddLink ? (
    <div id={BOOK_READING_RECORD_ID} className="book-add">
      {user ? (
        <AddToBookshelfButton isbn={isbn} />
      ) : (
        <>
          <LoginButton label={<AddBookLabel />} className="book-primary" />
          <p>
            <RiLockLine aria-hidden="true" />
            Googleでログイン・無料・本棚は非公開
          </p>
        </>
      )}
    </div>
  ) : isRecordLoading ? (
    <div aria-hidden="true" className="book-add">
      <div className="book-primary animate-pulse motion-reduce:animate-none" />
      {isAuthLoading && <p className="h-4" />}
    </div>
  ) : null;

  const record = (
    <BookDetailSection
      id={BOOK_READING_RECORD_ID}
      title="自分の記録"
      tone="record"
    >
      {isRecordLoading ? (
        <BookReadingRecordSkeleton />
      ) : user && isBookError ? (
        <LoadError onRetry={refetch}>読書記録を読み込めませんでした</LoadError>
      ) : user && book ? (
        <>
          <BookReadingRecord book={book} />
          <BookReadingRecordActions
            bookId={book.id}
            hasReview={Boolean(book.review?.trim())}
            onDelete={() =>
              deleteBookMutation.mutate({ id: book.id, isbn: book.isbn })
            }
            isDeleting={deleteBookMutation.isPending}
            hasError={Boolean(deleteBookMutation.error)}
          />
        </>
      ) : null}
    </BookDetailSection>
  );

  const actions = (
    <>
      {user && book && (
        <>
          <ReadingListControls
            userBookId={book.id}
            isFavorite={book.isFavorite}
          />
          <BookTenToggleButton userBookId={book.id} />
        </>
      )}

      <BookDetailSection id="book-amazon" title="購入" tone="paper">
        <a
          href={amazonBookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="book-store-link"
        >
          <RiAmazonFill className="store-amazon" aria-hidden="true" />
          Amazonで探す
          <RiExternalLinkLine className="text-sm" aria-hidden="true" />
        </a>
        {isAmazonAffiliate && (
          <p className="mt-3 text-xs leading-5 text-[#526158]">
            Amazonのアソシエイトとして、つみほんは適格販売により収入を得ています。
          </p>
        )}
      </BookDetailSection>
    </>
  );

  return (
    <>
      <BookDetailHeader
        title={title}
        imageUrl={imageUrl}
        recordLinkLabel={hasRecord ? "自分の記録へ" : undefined}
        action={primaryAction}
      >
        {authorLink}
        {imprint && <p className="book-imprint">{imprint}</p>}
      </BookDetailHeader>
      <BookDetailLayout
        details={
          <>
            {details}
            {!showPublicLayout && information}
          </>
        }
        record={showPublicLayout ? information : record}
        actions={actions}
        recordFirst={!showPublicLayout && (isRecordLoading || hasRecord)}
      />
    </>
  );
};

export default CatalogBookDetailContent;
