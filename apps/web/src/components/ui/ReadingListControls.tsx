"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  RiSettings3Line,
  RiArrowDownSLine,
  RiHeartFill,
  RiHeartLine,
  RiListCheck2,
} from "react-icons/ri";
import { authFetcher } from "@/lib/fetcher";
import { listError, useMembership } from "@/lib/useMembership";
import { useFavorite } from "@/app/bookshelf/hooks/useFavorite";
import type { ReadingList } from "@/types/readingList";
import BookDetailSection from "./BookDetailSection";

type Props = { userBookId: string; isFavorite: boolean };

export default function ReadingListControls({ userBookId, isFavorite }: Props) {
  const queryClient = useQueryClient();
  const listPanelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { limits } = useMembership(isOpen);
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
  const favoriteMutation = useFavorite();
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
      <div className="library-tools">
        <button
          type="button"
          onClick={() =>
            favoriteMutation.mutate({ id: userBookId, isFavorite: !isFavorite })
          }
          disabled={favoriteMutation.isPending}
          aria-pressed={isFavorite}
          className="library-tool"
        >
          {isFavorite ? (
            <RiHeartFill className="shrink-0 text-xl" aria-hidden="true" />
          ) : (
            <RiHeartLine className="shrink-0 text-xl" aria-hidden="true" />
          )}
          <span>お気に入り</span>
        </button>
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-controls={listPanelId}
          className="library-tool"
        >
          <RiListCheck2 className="shrink-0 text-xl" aria-hidden="true" />
          <span>リスト</span>
          <RiArrowDownSLine className="list-chevron" aria-hidden="true" />
        </button>
      </div>
      {favoriteMutation.isError && (
        <p role="alert" className="mt-2 text-xs text-[#a04438]">
          お気に入りを更新できませんでした。
        </p>
      )}
      <div id={listPanelId} hidden={!isOpen}>
        {isOpen && (
          <div className="library-panel">
            <div className="list-index">
              <span>この本を入れるリスト</span>
              {!isLoadingLists && !hasListError && lists.length > 0 && (
                <span aria-live="polite">
                  {
                    lists.filter((list) =>
                      list.items.some((item) => item.id === userBookId),
                    ).length
                  }{" "}
                  件選択中
                </span>
              )}
            </div>
            {isLoadingLists ? (
              <p role="status" className="text-xs leading-6 text-[#526159]">
                リストを読み込み中…
              </p>
            ) : hasListError ? (
              <p role="alert" className="text-xs leading-6 text-[#a04438]">
                リストを取得できませんでした。
              </p>
            ) : lists.length > 0 ? (
              <div className="list-entries">
                {lists.map((list) => {
                  const isIncluded = list.items.some(
                    (item) => item.id === userBookId,
                  );
                  return (
                    <label key={list.id} className="list-entry">
                      <input
                        type="checkbox"
                        checked={isIncluded}
                        onChange={() =>
                          itemMutation.mutate({ listId: list.id, isIncluded })
                        }
                        disabled={
                          itemMutation.isPending ||
                          (!isIncluded &&
                            !!limits &&
                            list.items.length >= limits.books)
                        }
                        className="list-check"
                      />
                      <span className="min-w-0 wrap-anywhere">
                        {list.title}
                      </span>
                      <span className="list-size">
                        {list.items.length}
                        {limits && " / " + limits.books}冊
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
            {itemMutation.isError && (
              <p role="alert" className="text-sm text-[#a04438]">
                {listError(itemMutation.error) ??
                  "リストを更新できませんでした。"}
              </p>
            )}
            {limits && (
              <p>
                無料枠　{lists.length} / {limits.lists}件 ・ 各{limits.books}
                冊まで
                {lists.length >= limits.lists &&
                  "。新しいリストの上限に達しました。"}
              </p>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (title.trim() && (!limits || lists.length < limits.lists))
                  createMutation.mutate();
              }}
              className="list-create"
            >
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={80}
                aria-label="新しいリスト名"
                placeholder="新しいリスト名"
              />
              <button
                type="submit"
                disabled={
                  createMutation.isPending ||
                  !title.trim() ||
                  (!!limits && lists.length >= limits.lists)
                }
                aria-label="リストを作成"
              >
                作成
              </button>
            </form>
            {createMutation.isError && (
              <p role="alert" className="text-sm text-[#a04438]">
                {listError(createMutation.error) ??
                  "リストを作成できませんでした。"}
              </p>
            )}
            <Link href="/bookshelf/lists" className="list-manage">
              <RiSettings3Line aria-hidden="true" />
              リストを管理する
            </Link>
          </div>
        )}
      </div>
    </BookDetailSection>
  );
}
