"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RiAddLine, RiArrowLeftLine, RiArrowRightLine } from "react-icons/ri";
import { ShelfCover } from "@/components/ui/BookCard";
import { Bookplate, CatalogueScene } from "./ListArt";
import { NameDialog } from "./ListDialog";
import "@/components/ui/shelves.css";
import styles from "./lists.module.css";
import { useGetBooks } from "../hooks/useGetBooks";
import { authFetcher } from "@/lib/fetcher";
import { listError, useMembership } from "@/lib/useMembership";
import type { ReadingList } from "@/types/readingList";
import { ReadingListCardsSkeleton } from "@/components/ui/LoadingSkeleton";
import { LoadError } from "@/components/ui/Recovery";

type Preview = Pick<
  ReadingList["items"][number],
  "id" | "title" | "imageUrl" | "source"
>;

function ListVolume({
  title,
  appearance,
  href,
  items,
  favorite = false,
}: {
  title: string;
  appearance?: ReadingList["appearance"];
  href: string;
  items?: Preview[];
  favorite?: boolean;
}) {
  const count = items?.length;
  return (
    <Link className={styles.volume} href={href}>
      <Bookplate title={title} favorite={favorite} appearance={appearance} />
      <div className={styles.label}>
        <h2 title={title}>{title}</h2>
        <div className={styles.preview} aria-hidden="true">
          {items?.slice(0, 3).map((book) => (
            <ShelfCover
              key={book.id}
              title={book.title}
              imageUrl={book.imageUrl}
              source={book.source}
            />
          ))}
          {count === 0 && <span>まだ本がありません</span>}
        </div>
        <p>
          {count === undefined ? (
            "—"
          ) : (
            <span>
              <b>{count}</b> 冊
            </span>
          )}
          <RiArrowRightLine aria-hidden="true" />
        </p>
      </div>
    </Link>
  );
}

export default function ReadingListsPage() {
  const { limits, paid } = useMembership();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { data: books } = useGetBooks();
  const {
    data: lists = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["reading-lists"],
    queryFn: () => authFetcher<ReadingList[]>("/reading-lists"),
  });
  const createMutation = useMutation({
    mutationFn: () =>
      authFetcher<ReadingList>("/reading-lists", {
        method: "POST",
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => {
      setTitle("");
      setIsCreateDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
    },
  });
  const full = !!limits && lists.length >= limits.lists;
  const openCreate = () => {
    createMutation.reset();
    setIsCreateDialogOpen(true);
  };

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/bookshelf">
          <RiArrowLeftLine aria-hidden="true" />
          本棚へ戻る
        </Link>
      </div>
      <header className={styles.catalogue}>
        <CatalogueScene />
        <h1>わたしのリスト</h1>
        <p>
          好きなテーマで、
          <span>本棚の本をひとまとめに。</span>
        </p>
        <button
          type="button"
          aria-haspopup="dialog"
          disabled={full}
          onClick={openCreate}
        >
          <RiAddLine aria-hidden="true" />
          新しいリストを作る
        </button>
      </header>
      {(limits || paid) && (
        <div className={styles.design}>
          {limits && (
            <p>
              無料枠　{lists.length} / {limits.lists}件 ・ 各{limits.books}
              冊まで
            </p>
          )}
          {full && <p>無料枠に達しました。今あるリストはそのまま使えます。</p>}
          <Link href="/bookshelf/stats#study">
            {paid ? "書斎の会員" : "つみほんの書斎"}　会員情報を確認する →
          </Link>
        </div>
      )}
      <section className={styles.volumes} aria-label="リスト一覧">
        <ListVolume
          href="/bookshelf/lists/favorites"
          title="お気に入り"
          favorite
          items={books?.filter((book) => book.isFavorite)}
        />
        {isLoading && <ReadingListCardsSkeleton />}
        {lists.map((list) => (
          <ListVolume
            key={list.id}
            href={`/bookshelf/lists/${list.id}`}
            title={list.title}
            appearance={list.appearance}
            items={list.items}
          />
        ))}
        {!isLoading && !isError && !lists.length && (
          <button
            className={styles.first}
            type="button"
            onClick={openCreate}
            aria-haspopup="dialog"
          >
            <RiAddLine aria-hidden="true" />
            <span>最初のリストを作る</span>
            <small>
              「何度も読み返したい本」や
              <wbr />
              「旅に連れていく本」など
            </small>
          </button>
        )}
      </section>
      {isError && !lists.length && (
        <LoadError onRetry={refetch}>リストを読み込めませんでした</LoadError>
      )}
      {isCreateDialogOpen && (
        <NameDialog
          title={title}
          onTitleChange={setTitle}
          pending={createMutation.isPending}
          error={listError(createMutation.error) ?? createMutation.isError}
          onConfirm={() => createMutation.mutate()}
          onDismiss={() => {
            setTitle("");
            setIsCreateDialogOpen(false);
          }}
        />
      )}
    </div>
  );
}
