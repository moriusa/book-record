"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RiArrowLeftLine } from "react-icons/ri";
import BookTenToggleButton from "@/app/books/[isbn]/BookTenToggleButton";
import BookDetailHeader from "@/components/ui/BookDetailHeader";
import BookDetailLayout from "@/components/ui/BookDetailLayout";
import BookDetailSection, {
  BOOK_READING_RECORD_ID,
  BookDetailInformation,
} from "@/components/ui/BookDetailSection";
import BookReadingRecord from "@/components/ui/BookReadingRecord";
import BookReadingRecordActions from "@/components/ui/BookReadingRecordActions";
import ReadingListControls from "@/components/ui/ReadingListControls";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { PageError } from "@/components/ui/Recovery";
import { authFetcher } from "@/lib/fetcher";
import {
  getBookAuthorLabel,
  getBookPublisherLabel,
} from "@/lib/getBookAuthorLabel";
import type { Book } from "@/types/book";

type Props = { id: string };

export default function ManualBookDetail({ id }: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    data: book,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["book", id],
    queryFn: () => authFetcher<Book>(`/books/${id}`),
    retry: false,
  });
  const deleteBookMutation = useMutation({
    mutationFn: () => authFetcher(`/books/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["books"] });
      router.push("/bookshelf");
    },
  });

  if (isPending) {
    return <ReadingLoader>本の情報を読み込んでいます</ReadingLoader>;
  }

  if (isError || !book || book.source !== "manual") {
    return <PageError title="本を開けませんでした" onRetry={refetch} />;
  }

  const author = getBookAuthorLabel(book.author);

  return (
    <div className="book-detail">
      <Link
        href="/bookshelf"
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm text-[#43584e] underline decoration-[#43584e]/45 underline-offset-4 hover:decoration-current"
      >
        <RiArrowLeftLine aria-hidden="true" />
        本棚へ戻る
      </Link>
      <BookDetailHeader title={book.title} recordLinkLabel="自分の記録へ">
        <p className="book-author">{author}</p>
      </BookDetailHeader>

      <BookDetailLayout
        recordFirst
        details={
          <BookDetailInformation
            rows={[
              ["出版社・頒布元", getBookPublisherLabel(book.publisher)],
              ["登録方法", "手動登録"],
            ]}
          />
        }
        record={
          <BookDetailSection
            id={BOOK_READING_RECORD_ID}
            title="自分の記録"
            tone="record"
          >
            <BookReadingRecord book={book} />
            <BookReadingRecordActions
              bookId={book.id}
              hasReview={Boolean(book.review?.trim())}
              onDelete={() => deleteBookMutation.mutate()}
              isDeleting={deleteBookMutation.isPending}
              hasError={Boolean(deleteBookMutation.error)}
            />
          </BookDetailSection>
        }
        actions={
          <>
            <ReadingListControls
              userBookId={book.id}
              isFavorite={book.isFavorite}
            />
            <BookTenToggleButton userBookId={book.id} />
          </>
        }
      />
    </div>
  );
}
