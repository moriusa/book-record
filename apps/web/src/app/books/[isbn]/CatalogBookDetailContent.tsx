"use client";

import { RiExternalLinkLine } from "react-icons/ri";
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
import { useAuth } from "@/components/providers/AuthProvider";
import { useGetBookByIsbn } from "@/app/bookshelf/hooks/useGetBookByIsbn";
import { useDeleteBook } from "@/app/bookshelf/hooks/useDeleteBook";
import { AddToBookshelfButton } from "./AddToBookshelfButton";
import BookTenToggleButton from "./BookTenToggleButton";

type Props = {
  isbn: string;
  title: string;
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
  } = useGetBookByIsbn(isbn, {
    enabled: Boolean(user),
  });
  const deleteBookMutation = useDeleteBook();
  const isRecordLoading = isAuthLoading || (Boolean(user) && isBookLoading);
  const hasRecord = Boolean(user && book && !isRecordLoading && !isBookError);
  const showAddLink = !isRecordLoading && !hasRecord && (!user || !isBookError);

  const record = (
    <BookDetailSection
      id={BOOK_READING_RECORD_ID}
      title="自分の記録"
      tone="record"
    >
      {isRecordLoading ? (
        <BookReadingRecordSkeleton />
      ) : user && isBookError ? (
        <p className="mt-4 border-t border-[#344941]/15 pt-4 text-sm text-[#526158]">
          読書記録を取得できませんでした。
        </p>
      ) : !user ? (
        <div className="mt-4 border-t border-[#344941]/15 pt-4">
          <p className="text-sm leading-6 text-[#526158]">
            ログインすると、この本をあなたの本棚へ登録できます。
          </p>
          <div className="mt-4">
            <LoginButton
              label="Googleでログイン"
              className="min-h-11 w-full rounded-lg bg-[#344941] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#263a33]"
            />
          </div>
        </div>
      ) : book ? (
        <>
          <BookReadingRecord book={book} />
          <BookReadingRecordActions
            bookId={book.id}
            onDelete={() =>
              deleteBookMutation.mutate({ id: book.id, isbn: book.isbn })
            }
            isDeleting={deleteBookMutation.isPending}
            hasError={Boolean(deleteBookMutation.error)}
          />
        </>
      ) : (
        <div className="mt-4 border-t border-[#344941]/15 pt-4">
          <p className="text-sm leading-6 text-[#526158]">
            この本はまだ本棚に登録されていません。
          </p>
          <div className="mt-4">
            <AddToBookshelfButton isbn={isbn} />
          </div>
        </div>
      )}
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
          className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#e88a00] bg-[#ff9900] px-4 text-sm font-semibold text-[#232f3e] transition-colors hover:bg-[#f28c00]"
        >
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
        recordLinkLabel={showAddLink ? "本棚に追加" : undefined}
      >
        {authorLink}
      </BookDetailHeader>
      <BookDetailLayout
        details={details}
        record={record}
        actions={actions}
        recordFirst={isRecordLoading || hasRecord}
      />
    </>
  );
};

export default CatalogBookDetailContent;
