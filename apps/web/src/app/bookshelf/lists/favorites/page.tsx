"use client";

import Link from "next/link";

import { useFavorite } from "../../hooks/useFavorite";
import { RiArrowLeftLine } from "react-icons/ri";
import { useGetBooks } from "../../hooks/useGetBooks";
import { ListBooks, ListHeader } from "../ListBooks";
import styles from "../lists.module.css";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";

export default function FavoritesPage() {
  const { data, isLoading, isError, refetch } = useGetBooks();
  const books = data ?? [];
  const favorites = books.filter((book) => book.isFavorite);
  const favoriteMutation = useFavorite();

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
            favoriteMutation.mutate(
              { id, isFavorite: false },
              { onSuccess: close },
            )
          }
        />
      )}
    </div>
  );
}
