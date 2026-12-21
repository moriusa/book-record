"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { prepareBookRecord } from "@/components/ui/recordDate";
import { useRouter } from "next/navigation";
import BookFormFields, {
  BookSubmit,
  BookFormValues,
} from "@/components/ui/BookFormFields";
import { useCreateBook } from "./hooks/useCreateBook";

type BookInfo = {
  isbn: string;
  title: string;
  author: string;
  publisherName: string | null;
  seriesName: string | null;
  salesDate: string | null;
  largeImageUrl: string | null;
  booksGenreId?: string | null;
};

type Props = {
  bookData: BookInfo;
};

export const AddBookForm = ({ bookData }: Props) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();
  const { control, register, watch, handleSubmit } = useForm<BookFormValues>({
    defaultValues: {
      status: "WANT_TO_READ",
      rating: null,
      review: null,
    },
  });

  const createBookMutation = useCreateBook();

  const onSubmit: SubmitHandler<BookFormValues> = (data) => {
    setErrorMessage(null);
    createBookMutation.mutate(
      { ...bookData, ...prepareBookRecord(data) },
      {
        onSuccess: () => router.push("/bookshelf"),
        onError: (error) => setErrorMessage(error.message),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="record-form-sheet">
      <BookFormFields control={control} register={register} watch={watch} />
      <BookSubmit pending={createBookMutation.isPending} error={errorMessage} />
    </form>
  );
};
