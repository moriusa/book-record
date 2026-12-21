"use client";

import Link from "next/link";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RiArrowLeftLine } from "react-icons/ri";
import { useGetBooks } from "../../hooks/useGetBooks";
import { ListBooks, ListHeader } from "../ListBooks";
import styles from "../lists.module.css";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";
import { authFetcher } from "@/lib/fetcher";

export default function FavoritesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useGetBooks();
  const books = data ?? [];
  const favorites = books.filter((book) => book.isFavorite);
  const favoriteMutation = useMutation({
    mutationFn: (userBookId: string) =>
      authFetcher(`/reading-lists/favorites/${userBookId}`, { method: "PUT" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
    },
  });

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/bookshelf/lists">
          <RiArrowLeftLine aria-hidden="true" />
          リストへ戻る
        </Link>
      </div>
      <ListHeader
        title="お気に入り"
        favorite
        books={data ? favorites : undefined}
      />
      {isLoading ? (
        <ReadingLoader size="section">お気に入りを開いています</ReadingLoader>
      ) : isError && !data ? (
        <LoadError onRetry={refetch}>
          お気に入りを読み込めませんでした
        </LoadError>
      ) : (
        <ListBooks
          books={favorites}
          favorite
          pending={favoriteMutation.isPending}
          error={favoriteMutation.isError}
          onReset={favoriteMutation.reset}
          onRemove={(id, close) =>
            favoriteMutation.mutate(id, { onSuccess: close })
          }
        />
      )}
    </div>
  );
}
