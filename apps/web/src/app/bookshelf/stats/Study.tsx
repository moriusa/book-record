"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { authFetcher } from "@/lib/fetcher";
import { statusLabels, useMembership } from "@/lib/useMembership";
import styles from "./study.module.css";

const titles = {
  waiting: "眠っていた一冊",
  window: "窓辺の風景",
  neighbors: "本棚の隣人",
  nextMonth: "翌月の一冊",
  pair: "向かいの窓",
  triangle: "星の三角形",
  reunion: "再会の橋",
  letters: "三通の手紙",
  overtake: "追い越した一冊",
  detour: "寄り道",
  spines: "おそろいの背表紙",
  crossing: "本の渡り鳥",
  echo: "あの日の続き",
  calendar: "星の暦",
  seasons: "四季のしおり",
  card: "名刺の裏書き",
  journey: "旅の手帖",
  newYear: "年をまたぐ読書",
};
const counts = {
  books: "読了冊数",
  days: "読了した日数",
  noted: "感想あり",
  favorite: "お気に入り",
  rated: "評価あり",
  high: "評価4以上",
};
type Summary = Record<keyof typeof counts, number>;
type Ranking = { name: string; count: number }[];
type Insights = {
  through: string | null;
  future: boolean;
  undated: number;
  current: Summary;
  previous: Summary;
  newAuthors: number;
  authorCount: number;
  authors: Ranking;
  publishers: Ranking;
  weekdays: number[];
};
type Stamp = { code: string; earnedOn: string | null };
function Journal({ report: r }: { report: Insights }) {
  if (r.future) return <p>これからの読書がここに並びます。</p>;
  return (
    <>
      <p>{r.through && r.through + " までの"}前年同期との比較</p>
      <table>
        <thead>
          <tr>
            <th scope="col">記録</th>
            <th scope="col">選んだ期間</th>
            <th scope="col">前年</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(counts) as (keyof Summary)[]).map((k) => (
            <tr key={k}>
              <th scope="row">{counts[k]}</th>
              <td>{r.current[k]}</td>
              <td>{r.previous[k]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>曜日別の読了冊数</p>
      <div className={styles.days}>
        {r.weekdays.map((value, i) => (
          <span key={i}>
            {"月火水木金土日"[i]}
            <b>{value}</b>
          </span>
        ))}
      </div>
      <p>
        出会った著者 {r.authorCount}人（初めて {r.newAuthors}人）
      </p>
      <div className={styles.ranks}>
        {[r.authors, r.publishers].map((items, i) => (
          <div key={i}>
            <strong>{i ? "出版社" : "著者"}</strong>
            {items.length ? (
              <ol>
                {items.map((v) => (
                  <li key={v.name}>
                    {v.name}　{v.count}冊
                  </li>
                ))}
              </ol>
            ) : (
              <p>記録なし</p>
            )}
          </div>
        ))}
      </div>
      {r.undated > 0 && <p>読了日が未設定の{r.undated}冊は集計外です。</p>}
    </>
  );
}
export function Study({ year, month }: { year: number; month: number | null }) {
  const { info, data, id, paid, until } = useMembership();
  const [open, setOpen] = useState(false);
  const analysis = useQuery({
    queryKey: ["study-insights", id, year, month],
    retry: false,
    gcTime: 0,
    enabled: open && paid,
    queryFn: ({ signal }) =>
      authFetcher<Insights>(
        "/membership/insights?year=" +
          year +
          (month === null ? "" : "&month=" + month),
        { cache: "no-store", signal },
        { expectedUser: id },
      ),
  });
  const marks = useQuery({
    queryKey: ["study-stamps", id, paid],
    retry: false,
    gcTime: 0,
    enabled: open && !!id && !!data,
    queryFn: async ({ signal }) => {
      const opts = { cache: "no-store", signal } as const;
      if (paid)
        return authFetcher<Stamp[]>(
          "/membership/seals",
          { ...opts, method: "POST" },
          { expectedUser: id },
        );
      const shelf = await authFetcher<{ stamps: Stamp[] }>(
        "/books?include=stamps",
        opts,
        { expectedUser: id },
      );
      return (shelf.stamps ?? []).filter((s) => /^study\.v[23]\./.test(s.code));
    },
  });
  if (!id || info.isLoading) return null;
  const expire = until
    ? new Intl.DateTimeFormat("ja-JP", {
        dateStyle: "medium",
        timeZone: "Asia/Tokyo",
      }).format(new Date(until * 1000))
    : null;
  return (
    <section id="study" className={styles.study} aria-label="つみほんの書斎">
      <div className={styles.top}>
        <h2>つみほんの書斎</h2>
        <button
          type="button"
          disabled={info.isFetching || marks.isFetching || analysis.isFetching}
          onClick={async () => {
            const fresh = await info.refetch();
            if (fresh.isSuccess && open && fresh.data.state === data?.state) {
              void marks.refetch();
              if (paid) void analysis.refetch();
            }
          }}
        >
          再確認
        </button>
      </div>
      {!data ? (
        <p role="status">
          会員情報を確認できませんでした。通常の振り返りは引き続き使えます。
        </p>
      ) : (
        <>
          <p aria-live="polite">
            {data.available
              ? statusLabels[data.state]
              : "会員サービスは準備中です。"}
            {data.product &&
              " ・ " + (data.product.endsWith(".yearly") ? "年額" : "月額")}
            {expire && (
              <span>
                　{data.state === "grace" ? "猶予期限" : "利用期限"} {expire}
              </span>
            )}
          </p>
          {data.product && (
            <a
              href="https://apps.apple.com/account/subscriptions"
              target="_blank"
              rel="noopener noreferrer"
            >
              App Storeで契約を管理する ↗
            </a>
          )}
          <details onToggle={(e) => setOpen(e.currentTarget.open)}>
            <summary>
              {paid ? "読書の観測帳と記念蔵書印" : "書斎の記念蔵書印"}
            </summary>
            {open && (
              <>
                {paid && (
                  <>
                    <h3>
                      読書の観測帳　{year}年{month !== null && month + "月"}
                    </h3>
                    {analysis.isError ? (
                      <p role="status">
                        分析を取得できませんでした。会員資格を再確認してください。
                      </p>
                    ) : analysis.data ? (
                      <Journal report={analysis.data} />
                    ) : (
                      <p>集計中です…</p>
                    )}
                  </>
                )}
                <h3>書斎の記念蔵書印</h3>
                {marks.isError ? (
                  <p role="status">蔵書印を読み込めませんでした。</p>
                ) : !marks.data ? (
                  <p>印を確認中です…</p>
                ) : marks.data.length ? (
                  <ul className={styles.seals}>
                    {Object.entries(titles).map(([key, title]) => {
                      const stamps = marks.data.filter(
                        (s) => s.code.split(".")[2] === key,
                      );
                      return stamps.length ? (
                        <li key={key}>
                          <b>{title}</b>
                          <span aria-label={stamps.length + "段階"}>
                            {"★".repeat(stamps.length)}
                          </span>
                          {stamps.map((s) => (
                            <small key={s.code}>
                              {s.earnedOn ?? "獲得済み"}
                            </small>
                          ))}
                        </li>
                      ) : null;
                    })}
                  </ul>
                ) : (
                  <p>獲得した書斎の印がここに並びます。</p>
                )}
              </>
            )}
          </details>
        </>
      )}
    </section>
  );
}
