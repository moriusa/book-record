"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RiAddLine, RiArrowRightLine, RiSubtractLine } from "react-icons/ri";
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
          <span className="ten-count">
            <strong>{selectedCount}</strong> / 10
          </span>
        )
      }
    >
      {error && (
        <p role="alert" className="mt-3 text-xs text-[#ffdfcb]">
          10選の状態を取得できませんでした。
        </p>
      )}

      {!error && (
        <div className="ten-shelf" aria-hidden="true">
          {Array.from({ length: 10 }, (_, index) => (
            <span
              key={index}
              data-filled={index < selectedCount || undefined}
              data-current={
                collection?.items[index]?.id === userBookId || undefined
              }
            />
          ))}
        </div>
      )}
      <div className="ten-actions">
        {!error && (
          <button
            type="button"
            onClick={() => toggleMutation.mutate()}
            disabled={isActionDisabled}
            className="ten-toggle"
            data-selected={isSelected || undefined}
          >
            {!isActionDisabled && (
              <ActionIcon className="shrink-0 text-base" aria-hidden="true" />
            )}
            {actionLabel}
          </button>
        )}
        <Link href="/bookshelf/collections" className="ten-link">
          10選を見る <RiArrowRightLine aria-hidden="true" />
        </Link>
      </div>

      {toggleMutation.error && (
        <p role="alert" className="mt-3 text-xs text-[#ffdfcb]">
          {toggleMutation.error.message}
        </p>
      )}
    </BookDetailSection>
  );
}
