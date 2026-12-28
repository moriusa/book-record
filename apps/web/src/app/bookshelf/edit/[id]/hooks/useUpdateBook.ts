import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authFetcher, AuthRequestError } from "@/lib/fetcher";
import type { BookFormValues } from "@/components/ui/BookFormFields";
import type { Book } from "@/types/book";

type UpdateBookInput = BookFormValues & {
  id: string;
  expectedRevision?: number;
};

export function conflictingBook(error: unknown, id: string) {
  if (!(error instanceof AuthRequestError) || error.status !== 409) return;
  const book = error.current as Book | undefined;
  if (
    book?.id === id &&
    typeof book.readingRevision === "number" &&
    Number.isInteger(book.readingRevision) &&
    book.readingRevision >= 0
  )
    return book;
}

export function useUpdateBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateBookInput) => {
      try {
        return await authFetcher<Book>(`/books/${id}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        });
      } catch (error) {
        const current = conflictingBook(error, id);
        // A retry after a lost response can encounter its own successful save.
        if (
          current &&
          current.status === data.status &&
          current.rating === data.rating &&
          current.completedAt === data.completedAt &&
          (current.review ?? "") === (data.review ?? "")
        ) {
          return current;
        }
        throw error;
      }
    },

    onSuccess: async (book) => {
      const detailKeys =
        book.source === "manual"
          ? [["book", book.id]]
          : [
              ["book", book.id],
              ["book", "isbn", book.isbn],
            ];

      await Promise.all(
        detailKeys.map((queryKey) => queryClient.cancelQueries({ queryKey })),
      );
      for (const queryKey of detailKeys) {
        queryClient.setQueryData(queryKey, book);
      }
      void queryClient.invalidateQueries({ queryKey: ["books"] });
      void queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
    },
  });
}
