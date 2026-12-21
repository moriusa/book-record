"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useRef, useState, type CSSProperties } from "react";
import {
  RiAddLine,
  RiArrowLeftLine,
  RiArrowUpLine,
  RiBookOpenLine,
} from "react-icons/ri";
import BookTenShareActions from "./BookTenShareActions";
import { bindings, CARD_TITLE, SIZE, slot, TenPlate } from "./TenPlate";
import {
  removeFromBookTen,
  useGetCollections,
} from "./hooks/useGetCollections";
import { getBookAuthorLabel } from "@/lib/getBookAuthorLabel";
import type { BookCollectionItem } from "@/types/collection";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";
import { ShelfCover } from "@/components/ui/BookCard";
import "@/components/ui/shelves.css";
import { getBookHref } from "@/lib/getBookHref";
import { ListDialog } from "../lists/ListDialog";
import { IndexCat, ExchangeMark } from "./IndexArt";
import { ExchangeScene } from "./ExchangeScene";
import exchange from "./exchange.module.css";
import indexStyles from "./index.module.css";
import styles from "./ten.module.css";

function bookHref(item: BookCollectionItem) {
  return getBookHref({
    ...item,
    source: item.isbn.startsWith("manual-") ? "manual" : "catalog",
  });
}

function Cover({ item, index }: { item: BookCollectionItem; index: number }) {
  return (
    <div
      aria-hidden="true"
      className={styles.cover}
      style={
        { "--binding": bindings[index % bindings.length] } as CSSProperties
      }
    >
      <ShelfCover
        source="catalog"
        title={item.title}
        imageUrl={item.imageUrl}
      />
    </div>
  );
}

const numbers = Array.from({ length: SIZE }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);

function Progress({ count }: { count: number }) {
  return (
    <div className={styles.progress}>
      <svg viewBox="0 0 222 74" aria-hidden="true" strokeLinejoin="round">
        {numbers.map((number, i) => {
          const filled = i < count;
          const height = [51, 61, 54, 48, 58][i % 5];
          const foil = filled ? "#ffe09c" : "#c1af8d";
          return (
            <g
              key={number}
              transform={`translate(${13 + i * 20} ${65 - height})`}
            >
              <rect
                width="16"
                height={height}
                rx="2"
                fill={filled ? bindings[i % bindings.length] : "#f4eee0"}
                stroke={filled ? "#422d21" : foil}
              />
              <path
                d={`M2 6h12M2 ${height - 6}h12`}
                stroke={foil}
                strokeWidth="1.6"
              />
              <path
                transform={`translate(8 ${height / 2})`}
                d="M0-7Q1-1 5 0 1 1 0 7-1 1-5 0-1-1 0-7"
                fill={foil}
              />
            </g>
          );
        })}
        <path fill="#8b492f" stroke="#c59e60" d="M2 65H220L216 70H6Z" />
      </svg>
      <div className={styles.counter} aria-live="polite">
        <strong>{count}</strong>
        <span>/</span>10冊
      </div>
    </div>
  );
}

function position(index: number) {
  const { x, y, width, height } = slot(index);
  return {
    left: x / 10 + "%",
    top: y / 10 + "%",
    width: width / 10 + "%",
    height: height / 10 + "%",
  };
}

function BookIndex({ items }: { items: BookCollectionItem[] }) {
  const descriptionId = useId();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const selectedIndex = items.findIndex((item) => item.id === pendingId);
  const selected = items[selectedIndex];
  const removal = useMutation({
    mutationFn: removeFromBookTen,
    onSuccess: (collection) => {
      queryClient.setQueryData(
        ["book-collections"],
        collection ? [collection] : [],
      );
      setPendingId(null);
      router.push("/bookshelf");
    },
  });

  // Fill the left page first, in the same order as the two shelves above.
  const lines = Math.ceil(items.length / 2);
  return (
    <section className={indexStyles.index} aria-labelledby="selected-books">
      <header>
        <h2 id="selected-books">選んだ本</h2>
        <span>全 {items.length} 冊</span>
        <IndexCat />
      </header>
      <div
        className={indexStyles.pages}
        style={{ "--rows": lines } as CSSProperties}
      >
        <ol>
          {items.map((item, i) => (
            <li
              key={item.id}
              style={
                { "--binding": bindings[i % bindings.length] } as CSSProperties
              }
            >
              <Link href={bookHref(item)} className={indexStyles.entry}>
                <span className={indexStyles.number} aria-hidden="true">
                  {numbers[i]}
                </span>
                <Cover item={item} index={i} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{getBookAuthorLabel(item.author)}</p>
                </div>
              </Link>
              <button
                type="button"
                className={indexStyles.swap}
                aria-haspopup="dialog"
                aria-label={`「${item.title}」を入れ替える`}
                onClick={() => {
                  removal.reset();
                  setPendingId(item.id);
                }}
              >
                <ExchangeMark />
                入れ替え
              </button>
            </li>
          ))}
        </ol>
        <footer>
          {items.length < SIZE ? (
            <Link href="/bookshelf">
              <RiAddLine aria-hidden="true" />
              次の一冊を選ぶ
            </Link>
          ) : (
            <a href="#ten-plate">
              <RiArrowUpLine aria-hidden="true" />
              10選の本棚へ戻る
            </a>
          )}
        </footer>
      </div>
      {selected && (
        <ListDialog
          className={exchange.dialog}
          illustration={<ExchangeScene index={selectedIndex} />}
          describedBy={descriptionId}
          heading="10選から外しますか？"
          action="外して本棚へ"
          onDismiss={() => setPendingId(null)}
          onConfirm={() => removal.mutate(selected.id)}
          pending={removal.isPending}
          error={removal.isError}
        >
          <div id={descriptionId} className={exchange.details}>
            <div className={exchange.book}>
              <span
                aria-hidden="true"
                className={indexStyles.number}
                style={
                  {
                    "--binding": bindings[selectedIndex % bindings.length],
                  } as CSSProperties
                }
              >
                {numbers[selectedIndex]}
              </span>
              <Cover item={selected} index={selectedIndex} />
              <div>
                <strong>{selected.title}</strong>
                <span>{getBookAuthorLabel(selected.author)}</span>
              </div>
            </div>
            <p>
              <strong>本棚の本と読書記録は残ります。</strong>
            </p>
            <p>
              本棚で次の一冊を選び、詳細画面で
              <br />
              「10選に追加」を押してください。
            </p>
          </div>
        </ListDialog>
      )}
    </section>
  );
}

function Selection({ items }: { items: BookCollectionItem[] }) {
  const plateRef = useRef<SVGSVGElement>(null);
  const count = items.length;
  const complete = count === SIZE;
  return (
    <>
      <div className={styles.spread}>
        <section
          id="ten-plate"
          tabIndex={-1}
          className={styles.plate}
          aria-label="10選の本棚"
        >
          <TenPlate complete={complete} plateRef={plateRef} />
          {items.map((item, i) => (
            <Link
              className={styles.spine}
              key={item.id}
              href={bookHref(item)}
              style={position(i)}
              aria-label={`「${item.title}」の詳細`}
            >
              <Cover item={item} index={i} />
            </Link>
          ))}
          {!complete && (
            <Link
              className={styles.vacancies}
              href="/bookshelf"
              aria-label={`本棚から${count + 1}冊目を選ぶ`}
            >
              {numbers.slice(count).map((number, i) => (
                <span
                  key={number}
                  aria-hidden="true"
                  className={styles.vacancy}
                  style={position(count + i)}
                  data-next={i === 0 || undefined}
                >
                  {i === 0 ? <RiAddLine /> : number}
                </span>
              ))}
            </Link>
          )}
        </section>
        <section className={styles.desk} aria-labelledby="ten-progress">
          <Progress count={count} />
          <h2 id="ten-progress">
            {complete
              ? "わたしの10選、完成です"
              : count
                ? `あと${SIZE - count}冊で完成`
                : "最初の一冊を選びましょう"}
          </h2>
          {complete ? (
            <BookTenShareActions items={items} plateRef={plateRef} />
          ) : (
            <>
              <p>
                本棚で本を開き、<strong>「10選に追加」</strong>
                を押すと、ここに表紙が並びます。
              </p>
              <Link className={styles.action} href="/bookshelf">
                <RiAddLine aria-hidden="true" />
                本棚から本を選ぶ
              </Link>
              <p className={styles.note}>
                10冊そろうと、この本棚を一枚の画像にして
                <br />
                保存・共有できます。
              </p>
            </>
          )}
        </section>
      </div>
      {count > 0 && <BookIndex items={items} />}
    </>
  );
}

export default function BookCollectionsPage() {
  const { data, isLoading, error, refetch } = useGetCollections();
  const items = [...(data?.[0]?.items ?? [])].sort(
    (a, b) => a.position - b.position,
  );

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <Link href="/bookshelf">
          <RiArrowLeftLine aria-hidden="true" />
          本棚へ戻る
        </Link>
        <Link href="/guides/create-book-ten">
          <RiBookOpenLine aria-hidden="true" />
          10選のつくり方
        </Link>
      </div>
      <h1 className="sr-only">{CARD_TITLE}</h1>
      {isLoading ? (
        <ReadingLoader size="section">本10選を開いています</ReadingLoader>
      ) : error ? (
        <LoadError onRetry={refetch}>本10選を読み込めませんでした</LoadError>
      ) : (
        <Selection items={items} />
      )}
    </div>
  );
}
