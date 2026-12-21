"use client";

import { useState } from "react";
import {
  useForm,
  useWatch,
  type Control,
  type SubmitHandler,
  type UseFormRegister,
  type UseFormWatch,
} from "react-hook-form";
import { prepareBookRecord } from "@/components/ui/recordDate";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import BookFormFields, {
  BookSubmit,
  BookFieldBadge,
  type BookFormValues,
} from "@/components/ui/BookFormFields";
import BookRecordSummary from "@/components/ui/BookRecordSummary";
import { authFetcher } from "@/lib/fetcher";
import styles from "./ManualBookForm.module.css";

type ManualBookFormValues = BookFormValues & {
  title: string;
  author: string;
  publisherName: string;
};

const metadataFields = [
  {
    name: "title",
    label: "タイトル",
    placeholder: "本のタイトル",
    next: "author",
    mark: (
      <>
        <path d="M3 11Q9 10 15 14V26Q9 22 3 23Zm24 0Q21 10 15 14V26Q21 22 27 23Z" />
        <path d="M6 15q3 0 6 2m-6 2q3 0 6 2m12-6q-3 0-6 2m6 2q-3 0-6 2" />
        <path
          fill="currentColor"
          stroke="none"
          d="M15 1q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6ZM7 4l1.4 2L7 8 5.6 6Zm16 0 1.4 2L23 8l-1.4-2Z"
        />
      </>
    ),
  },
  {
    name: "author",
    label: "著者・サークル名",
    placeholder: "例：山田 花子",
    next: "publisherName",
    mark: (
      <>
        <path d="M7 21Q9 5 27 3l-2 7-5 2 4 1Q20 20 7 21ZM4 25 20 10" />
        <path d="M11 26q4-3 7-1t8-1M13 15v-4m2 5h4" />
      </>
    ),
  },
  {
    name: "publisherName",
    label: "出版社・頒布元",
    placeholder: "例：青空出版",
    next: "status",
    mark: (
      <>
        <path d="M3 26h24M5 26V11h20v15M3 11l12-8 12 8ZM12 26v-6a3 3 0 0 1 6 0v6M9 15v2m12-2v2m-12 4v1m12-1v1" />
        <circle cx="15" cy="8" r="1.4" fill="currentColor" stroke="none" />
      </>
    ),
  },
] as const;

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
    setFocus,
    handleSubmit,
    formState: { errors },
  } = useForm<ManualBookFormValues>({
    defaultValues: {
      title: "",
      author: "",
      publisherName: "",
      status: "WANT_TO_READ",
      rating: null,
      review: null,
    },
  });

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
    createManualBookMutation.mutate(prepareBookRecord(data), {
      onError: (error) => setErrorMessage(error.message),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="record-form-spread">
      <CoverPreview control={control} />
      <div className="record-form-sheet">
        <section className={styles.metadata} aria-label="本の情報">
          <div className={styles.fields}>
            {metadataFields.map(({ name, label, placeholder, next, mark }) => {
              const required = name === "title";
              const id = `manual-book-${name}`;
              const error = errors[name]?.message;
              return (
                <div className={styles.field} key={name}>
                  <label htmlFor={id}>
                    <span className="record-form-label">
                      {label}
                      <BookFieldBadge required={required} />
                    </span>
                    <span className={styles.entry} data-field={name}>
                      <span className={styles.spine} aria-hidden="true">
                        <svg
                          viewBox="0 0 30 30"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {mark}
                        </svg>
                      </span>
                      <input
                        id={id}
                        {...register(
                          name,
                          required
                            ? { required: "タイトルを入力してください" }
                            : undefined,
                        )}
                        aria-required={required}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `${id}-error` : undefined}
                        className="record-form-input"
                        placeholder={placeholder}
                        enterKeyHint="next"
                        onKeyDown={(event) => {
                          // Safari can end composition before firing the confirmation keydown.
                          if (
                            event.key !== "Enter" ||
                            event.nativeEvent.isComposing ||
                            event.nativeEvent.keyCode === 229
                          ) {
                            return;
                          }
                          event.preventDefault();
                          setFocus(next);
                        }}
                      />
                    </span>
                  </label>
                  {error && (
                    <p id={`${id}-error`} role="alert" className={styles.error}>
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <p className={styles.note}>
            <span>
              手動登録では、
              <wbr />
              表紙画像や
              <wbr />
              外部リンクは
              <wbr />
              保存されません。
            </span>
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
