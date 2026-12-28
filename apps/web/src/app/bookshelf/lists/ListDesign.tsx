"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ListAppearance, ReadingList } from "@/types/readingList";
import { authFetcher } from "@/lib/fetcher";
import { listError, useMembership } from "@/lib/useMembership";
import { Bookplate } from "./ListArt";
import styles from "./lists.module.css";
const standard: ListAppearance = {
  binding: "cloth",
  color: "auto",
  motif: "auto",
};
const choices = {
  binding: { cloth: "布張り", leather: "革装", stars: "星図" },
  color: {
    auto: "自動",
    jade: "深緑",
    navy: "紺青",
    berry: "葡萄",
    amber: "琥珀",
    olive: "苔色",
    violet: "菫色",
  },
  motif: {
    auto: "自動",
    moon: "月夜",
    ship: "船旅",
    flower: "花束",
    lantern: "灯り",
    forest: "森",
    star: "星空",
  },
};
const fields = { binding: "装丁", color: "色", motif: "モチーフ" };
export function ListDesign({ list }: { list: ReadingList }) {
  const { paid, limits, id, info, data } = useMembership();
  const [draft, setDraft] = useState(list.appearance ?? standard);
  const cache = useQueryClient();
  const mutation = useMutation({
    mutationFn: (appearance: ListAppearance) =>
      authFetcher<ReadingList>(
        "/reading-lists/" + list.id,
        { method: "PATCH", body: JSON.stringify({ appearance }) },
        { expectedUser: id },
      ),
    onSuccess: (updated) => {
      cache.setQueryData(["reading-list", list.id], updated);
      setDraft(updated.appearance ?? standard);
      cache.invalidateQueries({ queryKey: ["reading-lists"] });
    },
  });
  if (!data?.available && !list.appearance) return null;
  return (
    <div className={styles.design}>
      {limits && (
        <p>
          無料枠　{list.items.length} / {limits.books}冊
          {list.items.length >= limits.books &&
            "　追加上限に達しました。今ある本はそのまま読めます。"}
        </p>
      )}
      <details>
        <summary>リストの装丁を選ぶ</summary>
        <div className={styles.editor}>
          <Bookplate title={list.title} appearance={draft} />
          <div>
            {(Object.keys(fields) as (keyof ListAppearance)[]).map((field) => (
              <label key={field}>
                {fields[field]}
                <select
                  value={draft[field]}
                  disabled={mutation.isPending}
                  onChange={(e) => {
                    mutation.reset();
                    setDraft({ ...draft, [field]: e.target.value });
                  }}
                >
                  {Object.entries(choices[field]).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
        {paid ? (
          <button
            disabled={mutation.isPending || info.isFetching}
            onClick={() => mutation.mutate(draft)}
          >
            装丁を保存
          </button>
        ) : (
          <p>
            装丁の保存は書斎の会員特典です。試着と標準への復元はどなたでも利用できます。
          </p>
        )}
        <button
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(standard)}
        >
          標準に戻して保存
        </button>
        {mutation.isSuccess && <p role="status">装丁を保存しました。</p>}
        {mutation.isError && (
          <p role="alert">
            {listError(mutation.error) ??
              "保存できませんでした。再度お試しください。"}
          </p>
        )}
      </details>
    </div>
  );
}
