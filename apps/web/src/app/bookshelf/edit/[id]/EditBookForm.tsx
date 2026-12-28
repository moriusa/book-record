"use client";

import { useEffect, useRef, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { authFetcher } from "@/lib/fetcher";
import { getBookHref } from "@/lib/getBookHref";
import { prepareBookRecord } from "@/components/ui/recordDate";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import BookFormFields, {
  BookSubmit,
  BookFormValues,
} from "@/components/ui/BookFormFields";
import BookRecordSummary from "@/components/ui/BookRecordSummary";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";
import { conflictingBook, useUpdateBook } from "./hooks/useUpdateBook";
import ConflictDialog from "./ConflictDialog";
import { useRouter } from "next/navigation";
import { Book } from "@/types/book";
import {
  getBookAuthorLabel,
  getBookPublisherLabel,
} from "@/lib/getBookAuthorLabel";

type Props = {
  id: string;
};

const EditBookForm = ({ id }: Props) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [conflict, setConflict] = useState<{
    current: Book;
    draft: BookFormValues;
  } | null>(null);
  const revision = useRef<number | undefined>(undefined);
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
  });

  const {
    control,
    register,
    watch,
    reset,
    handleSubmit,
    formState: { isDirty },
  } = useForm<BookFormValues>({
    defaultValues: {
      status: "WANT_TO_READ",
      completedAt: null,
      rating: null,
      review: null,
    },
  });

  useEffect(() => {
    // A background refetch must not replace the reader's unsaved changes.
    if (!book || isDirty || conflict) return;

    revision.current = book.readingRevision;
    reset({
      status: book.status,
      completedAt: book.completedAt,
      rating: book.rating,
      review: book.review,
    });
  }, [book, isDirty, reset, conflict]);

  const updateBookMutation = useUpdateBook();

  const save = (data: BookFormValues, expectedRevision?: number) => {
    if (updateBookMutation.isPending) return;
    setErrorMessage(null);
    setConflict(null);
    updateBookMutation.mutate(
      {
        id,
        ...prepareBookRecord(data),
        expectedRevision,
      },
      {
        onSuccess: (updatedBook) => {
          router.replace(getBookHref(updatedBook));
        },
        onError: (error) => {
          const current = conflictingBook(error, id);
          if (current) {
            setConflict({ current, draft: prepareBookRecord(data) });
            return;
          }
          setErrorMessage(error.message);
        },
      },
    );
  };
  const onSubmit: SubmitHandler<BookFormValues> = (data) =>
    save(data, revision.current);

  if (isPending) {
    return <ReadingLoader size="section">読書記録を開いています</ReadingLoader>;
  }

  if (!book || (isError && !isDirty)) {
    return (
      <LoadError onRetry={refetch}>本の情報を読み込めませんでした</LoadError>
    );
  }

  return (
    <div className="record-form-spread">
      <BookRecordSummary
        label="編集する本"
        title={book.title}
        author={getBookAuthorLabel(book.author)}
        publisher={getBookPublisherLabel(book.publisher)}
        series={book.series}
        imageUrl={book.imageUrl}
      />

      <form
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="record-form-sheet"
        inert={updateBookMutation.isPending}
      >
        <BookFormFields control={control} register={register} watch={watch} />

        <BookSubmit
          editing
          pending={updateBookMutation.isPending}
          error={errorMessage}
        />
      </form>
      {conflict && (
        <ConflictDialog
          current={conflict.current}
          draft={conflict.draft}
          onContinue={() => setConflict(null)}
          onReload={() => {
            const { current } = conflict;
            queryClient.setQueryData(["book", id], current);
            revision.current = current.readingRevision;
            reset({
              status: current.status,
              completedAt: current.completedAt,
              rating: current.rating,
              review: current.review,
            });
            setConflict(null);
          }}
          onOverwrite={() =>
            save(conflict.draft, conflict.current.readingRevision)
          }
        />
      )}
    </div>
  );
};

export default EditBookForm;
