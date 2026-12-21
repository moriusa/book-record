"use client";

import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { authFetcher } from "@/lib/fetcher";
import { getBookHref } from "@/lib/getBookHref";
import { prepareBookRecord } from "@/components/ui/recordDate";
import { useQuery } from "@tanstack/react-query";
import BookFormFields, {
  BookSubmit,
  BookFormValues,
} from "@/components/ui/BookFormFields";
import BookRecordSummary from "@/components/ui/BookRecordSummary";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";
import { useUpdateBook } from "./hooks/useUpdateBook";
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
  const router = useRouter();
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
    if (!book || isDirty) return;

    reset({
      status: book.status,
      completedAt: book.completedAt,
      rating: book.rating,
      review: book.review,
    });
  }, [book, isDirty, reset]);

  const updateBookMutation = useUpdateBook();

  const onSubmit: SubmitHandler<BookFormValues> = (data) => {
    updateBookMutation.mutate(
      {
        id,
        ...prepareBookRecord(data),
      },
      {
        onSuccess: (updatedBook) => {
          router.replace(getBookHref(updatedBook));
        },
        onError: (error) => {
          setErrorMessage(error.message);
        },
      },
    );
  };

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

      <form onSubmit={handleSubmit(onSubmit)} className="record-form-sheet">
        <BookFormFields control={control} register={register} watch={watch} />

        <BookSubmit
          editing
          pending={updateBookMutation.isPending}
          error={errorMessage}
        />
      </form>
    </div>
  );
};

export default EditBookForm;
