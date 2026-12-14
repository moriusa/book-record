"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  RiAddLine,
  RiArrowRightLine,
  RiHeartFill,
  RiHeartLine,
  RiListCheck2,
} from "react-icons/ri";
import { authFetcher } from "@/lib/fetcher";
import type { Book } from "@/types/book";
import type { ReadingList } from "@/types/readingList";
import BookDetailSection from "./BookDetailSection";

type Props = { userBookId: string; isFavorite: boolean };

const actionClassName =
  "flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-center text-xs font-medium transition-colors";

export default function ReadingListControls({ userBookId, isFavorite }: Props) {
  const queryClient = useQueryClient();
  const listPanelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const {
    data: lists = [],
    isPending: isLoadingLists,
    isError: hasListError,
  } = useQuery({
    queryKey: ["reading-lists"],
    queryFn: () => authFetcher<ReadingList[]>("/reading-lists"),
  });
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
    queryClient.invalidateQueries({ queryKey: ["books"] });
  };
  const favoriteMutation = useMutation({
    mutationFn: () =>
      authFetcher<{ isFavorite: boolean }>(
        `/reading-lists/favorites/${userBookId}`,
        { method: "PUT" },
      ),
    onSuccess: ({ isFavorite: nextIsFavorite }) => {
      queryClient.setQueriesData<Book>({ queryKey: ["book"] }, (book) =>
        book?.id === userBookId
          ? { ...book, isFavorite: nextIsFavorite }
          : book,
      );
      queryClient.setQueriesData<Book[]>({ queryKey: ["books"] }, (books) =>
        books?.map((book) =>
          book.id === userBookId
            ? { ...book, isFavorite: nextIsFavorite }
            : book,
        ),
      );
      queryClient.invalidateQueries({ queryKey: ["reading-lists"] });
    },
  });
  const itemMutation = useMutation({
    mutationFn: ({
      listId,
      isIncluded,
    }: {
      listId: string;
      isIncluded: boolean;
    }) =>
      authFetcher(`/reading-lists/${listId}/items/${userBookId}`, {
        method: isIncluded ? "DELETE" : "PUT",
      }),
    onSuccess: invalidate,
  });
  const createMutation = useMutation({
    mutationFn: () =>
      authFetcher<ReadingList>("/reading-lists", {
        method: "POST",
        body: JSON.stringify({ title }),
      }),
    onSuccess: () => {
      setTitle("");
      invalidate();
    },
  });

  return (
    <BookDetailSection
      id="book-reading-lists"
      title="お気に入り・リスト"
      tone="paper"
    >
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => favoriteMutation.mutate()}
          disabled={favoriteMutation.isPending}
          aria-pressed={isFavorite}
          className={`${actionClassName} disabled:opacity-60 ${
            isFavorite
              ? "border-[#a87669]/35 bg-[#fbf1ed] text-[#9a5c50]"
              : "border-[#293630]/15 bg-[#fffdf7] text-[#40584e] hover:border-[#a87669]/45"
          }`}
        >
          {isFavorite ? (
            <RiHeartFill className="shrink-0 text-sm" aria-hidden="true" />
          ) : (
            <RiHeartLine className="shrink-0 text-sm" aria-hidden="true" />
          )}
          <span>お気に入り</span>
        </button>
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-controls={listPanelId}
          className={`${actionClassName} border-[#293630]/15 text-[#40584e] hover:border-[#60736a] ${isOpen ? "bg-[#dfe8da]" : "bg-[#fffdf7]"}`}
        >
          <RiListCheck2 className="shrink-0 text-sm" aria-hidden="true" />
          <span>リスト</span>
        </button>
      </div>
      {favoriteMutation.isError && (
        <p role="alert" className="mt-2 text-xs text-[#a04438]">
          お気に入りを更新できませんでした。
        </p>
      )}
      <div id={listPanelId} hidden={!isOpen}>
        {isOpen && (
          <div className="mt-3 rounded-lg border border-[#293630]/12 bg-[#fffdf7] p-3">
            {isLoadingLists ? (
              <p role="status" className="text-xs leading-6 text-[#526159]">
                リストを読み込み中…
              </p>
            ) : hasListError ? (
              <p role="alert" className="text-xs leading-6 text-[#a04438]">
                リストを取得できませんでした。
              </p>
            ) : lists.length > 0 ? (
              <div className="space-y-1">
                {lists.map((list) => {
                  const isIncluded = list.items.some(
                    (item) => item.id === userBookId,
                  );
                  return (
                    <label
                      key={list.id}
                      className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-xs text-[#526159] hover:bg-[#e5e7e1]"
                    >
                      <input
                        type="checkbox"
                        checked={isIncluded}
                        onChange={() =>
                          itemMutation.mutate({ listId: list.id, isIncluded })
                        }
                        disabled={itemMutation.isPending}
                        className="size-4 shrink-0 accent-[#40584e]"
                      />
                      <span className="min-w-0 wrap-anywhere">
                        {list.title}
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs leading-6 text-[#526159]">
                まだリストはありません。
              </p>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (title.trim()) createMutation.mutate();
              }}
              className="mt-3 flex gap-2"
            >
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                aria-label="新しいリスト名"
                placeholder="新しいリスト名"
                className="min-w-0 flex-1 rounded-md border border-[#293630]/12 bg-white px-3 text-base focus:border-[#60736a] sm:text-sm"
              />
              <button
                type="submit"
                disabled={createMutation.isPending || !title.trim()}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-[#40584e] text-white disabled:opacity-45"
                aria-label="リストを作成"
              >
                <RiAddLine className="text-lg" aria-hidden="true" />
              </button>
            </form>
            <Link
              href="/bookshelf/lists"
              className="mt-3 flex min-h-11 items-center justify-between border-t border-[#293630]/10 text-xs text-[#526159] transition-colors hover:text-[#344941]"
            >
              リストを管理する
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </BookDetailSection>
  );
}
