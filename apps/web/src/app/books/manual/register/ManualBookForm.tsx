"use client";

import { useEffect, useState } from "react";
import {
  useForm,
  useWatch,
  type Control,
  type SubmitHandler,
  type UseFormRegister,
  type UseFormWatch,
} from "react-hook-form";
import { getToday } from "@/components/ui/recordDate";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import BookFormFields, {
  BookSubmit,
  BookFieldBadge,
  type BookFormValues,
} from "@/components/ui/BookFormFields";
import BookRecordSummary from "@/components/ui/BookRecordSummary";
import { authFetcher } from "@/lib/fetcher";

type ManualBookFormValues = BookFormValues & {
  title: string;
  author: string;
  publisherName: string;
};

function CoverPreview({ control }: { control: Control<ManualBookFormValues> }) {
  const [title, author, publisher] = useWatch({
    control,
    name: ["title", "author", "publisherName"],
  });

  return (
    <BookRecordSummary
      label="入力中の本"
      title={title.trim() || "本のタイトル"}
      author={author}
      publisher={publisher}
      preview
    />
  );
}

export default function ManualBookForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {
    control,
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<ManualBookFormValues>({
    defaultValues: {
      title: "",
      author: "",
      publisherName: "",
      status: "WANT_TO_READ",
      completedAt: null,
      rating: null,
      review: null,
    },
  });
  // eslint-disable-next-line react-hooks/incompatible-library
  const status = watch("status");

  useEffect(() => {
    if (status === "COMPLETED") {
      setValue("completedAt", getToday());
    } else {
      setValue("completedAt", null);
      setValue("rating", null);
    }
  }, [status, setValue]);

  const createManualBookMutation = useMutation({
    mutationFn: (input: ManualBookFormValues) =>
      authFetcher("/books/manual", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      router.push("/bookshelf");
    },
  });

  const onSubmit: SubmitHandler<ManualBookFormValues> = (data) => {
    setErrorMessage(null);
    createManualBookMutation.mutate(data, {
      onError: (error) => setErrorMessage(error.message),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="record-form-spread">
      <CoverPreview control={control} />
      <div className="record-form-sheet">
        <section>
          <div className="record-form-metadata">
            <div className="sm:col-span-2">
              <label htmlFor="manual-book-title" className="record-form-label">
                タイトル
                <BookFieldBadge required />
              </label>
              <input
                id="manual-book-title"
                {...register("title", {
                  required: "タイトルを入力してください",
                })}
                aria-required="true"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={
                  errors.title ? "manual-book-title-error" : undefined
                }
                className="record-form-input"
                placeholder="本のタイトル"
              />
              {errors.title?.message && (
                <p
                  id="manual-book-title-error"
                  role="alert"
                  className="mt-1.5 text-sm text-red-700"
                >
                  {errors.title.message}
                </p>
              )}
            </div>
            <label className="block">
              <span className="record-form-label">
                著者・サークル名
                <BookFieldBadge />
              </span>
              <input
                {...register("author")}
                className="record-form-input"
                placeholder="例：山田 花子"
              />
            </label>
            <label className="block">
              <span className="record-form-label">
                出版社・頒布元
                <BookFieldBadge />
              </span>
              <input
                {...register("publisherName")}
                className="record-form-input"
                placeholder="例：青空出版"
              />
            </label>
          </div>
          <p className="mt-3 text-xs leading-5 text-[#526158]">
            手動登録では表紙画像と外部リンクは保存されません。
          </p>
        </section>
        <BookFormFields
          control={control as unknown as Control<BookFormValues>}
          register={register as unknown as UseFormRegister<BookFormValues>}
          watch={watch as unknown as UseFormWatch<BookFormValues>}
        />
        <BookSubmit
          pending={createManualBookMutation.isPending}
          error={errorMessage}
        />
      </div>
    </form>
  );
}
