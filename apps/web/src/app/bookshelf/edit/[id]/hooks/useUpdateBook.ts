import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authFetcher } from "@/lib/fetcher";
import type { BookFormValues } from "@/components/ui/BookFormFields";
import type { Book } from "@/types/book";

type UpdateBookInput = BookFormValues & {
  id: string;
};

export function useUpdateBook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: UpdateBookInput) => {
      return authFetcher<Book>(`/books/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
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
    },
  });
}
