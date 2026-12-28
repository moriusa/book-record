import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authFetcher } from "@/lib/fetcher";
import type { Book } from "@/types/book";

export function useFavorite() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isFavorite }: { id: string; isFavorite: boolean }) =>
      authFetcher<{ isFavorite: boolean }>(`/reading-lists/favorites/${id}`, {
        method: "PUT",
        body: JSON.stringify({ isFavorite }),
      }),
    onSuccess: async ({ isFavorite }, { id }) => {
      await Promise.all(
        ["book", "books"].map((key) =>
          client.cancelQueries({
            queryKey: [key],
            predicate: ({ state }) => state.data !== undefined,
          }),
        ),
      );
      const update = (book: Book) =>
        book.id === id ? { ...book, isFavorite } : book;
      client.setQueriesData<Book | null>({ queryKey: ["book"] }, (book) =>
        book ? update(book) : book,
      );
      client.setQueriesData<Book[]>({ queryKey: ["books"] }, (books) =>
        books?.map(update),
      );
      void client.invalidateQueries({ queryKey: ["reading-lists"] });
    },
  });
}
