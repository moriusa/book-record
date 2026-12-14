"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RiAddLine, RiSubtractLine } from "react-icons/ri";
import { useGetCollections } from "@/app/bookshelf/collections/hooks/useGetCollections";
import BookDetailSection from "@/components/ui/BookDetailSection";
import { authFetcher } from "@/lib/fetcher";
import type { BookCollection } from "@/types/collection";

type Props = {
  userBookId: string;
};

export default function BookTenToggleButton({ userBookId }: Props) {
  const queryClient = useQueryClient();
  const { data: collections = [], isLoading, error } = useGetCollections();
  const collection = collections[0];
  const isSelected =
    collection?.items.some((item) => item.id === userBookId) ?? false;
  const selectedCount = collection?.items.length ?? 0;

  const toggleMutation = useMutation({
    mutationFn: () =>
      isSelected
        ? authFetcher<BookCollection | null>(
            `/collections/items/${userBookId}`,
            {
              method: "DELETE",
            },
            { allowNull: true },
          )
        : authFetcher<BookCollection>("/collections/items", {
            method: "POST",
            body: JSON.stringify({ userBookId }),
          }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["book-collections"] }),
  });

  const isFull = selectedCount >= 10;
  const isActionDisabled =
    isLoading || toggleMutation.isPending || (!isSelected && isFull);
  const ActionIcon = isSelected ? RiSubtractLine : RiAddLine;
  const actionLabel = isLoading
    ? "読み込み中…"
    : toggleMutation.isPending
      ? "更新中…"
      : isSelected
        ? "10選から外す"
        : isFull
          ? "上限に到達"
          : "10選に追加";

  return (
    <BookDetailSection
      id="book-ten"
      title="名刺代わりの本10選"
      tone="paper"
      headingAside={
        !isLoading &&
        !error && (
          <span className="shrink-0 text-sm tabular-nums text-[#526158]">
            {selectedCount}/10
          </span>
        )
      }
    >
      {error && (
        <p role="alert" className="mt-3 text-xs text-[#a04438]">
          10選の状態を取得できませんでした。
        </p>
      )}

      <div className="mt-3 flex flex-col">
        {!error && (
          <button
            type="button"
            onClick={() => toggleMutation.mutate()}
            disabled={isActionDisabled}
            className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isSelected
                ? "border-[#a56b62]/40 bg-[#fffaf7] text-[#8a5148] enabled:hover:bg-[#f7ece8]"
                : "border-transparent bg-[#344941] text-white enabled:hover:bg-[#263a33]"
            }`}
          >
            {!isActionDisabled && (
              <ActionIcon className="shrink-0 text-base" aria-hidden="true" />
            )}
            {actionLabel}
          </button>
        )}
        <Link
          href="/bookshelf/collections"
          className="inline-flex min-h-11 items-center self-end text-xs text-[#526158] underline decoration-[#526158]/45 underline-offset-4 transition-colors hover:text-[#293630] hover:decoration-current"
        >
          10選を見る
        </Link>
      </div>

      {toggleMutation.error && (
        <p role="alert" className="mt-3 text-xs text-[#a04438]">
          {toggleMutation.error.message}
        </p>
      )}
    </BookDetailSection>
  );
}
