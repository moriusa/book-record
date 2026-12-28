"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiAddLine,
  RiMoreFill,
} from "react-icons/ri";
import BookListItem from "@/components/ui/BookListItem";
import type { ReadingListItem } from "@/types/readingList";
import { ShelfCover } from "@/components/ui/BookCard";
import { ListCat } from "./ListCat";
import { PopUpBook } from "./ListTableau";
import design from "./ListTableau.module.css";
import { bindingFor } from "./ListArt";
import { ListDialog } from "./ListDialog";
import "@/components/ui/shelves.css";
import styles from "./lists.module.css";

type Item = Omit<ReadingListItem, "position">;

function CoverShelf({ books }: { books: Item[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft < 1;
      const end = el.scrollWidth - el.clientWidth - el.scrollLeft < 1;
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [books.length]);

  function turn(direction: number) {
    const el = rail.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth });
  }
  return (
    <div
      className={design.shelf}
      role="group"
      aria-label="書影から一覧の本へ移動"
    >
      <a className={design.skip} href="#list-books">
        本の一覧へ移動
      </a>
      <button
        aria-label="前の書影を表示"
        type="button"
        disabled={edges.start}
        onClick={() => turn(-1)}
      >
        <RiArrowLeftSLine aria-hidden="true" />
      </button>
      <div className={`${design.rail} ${styles.bindings}`} ref={rail}>
        {books.map((book, index) => (
          <button
            key={book.id}
            type="button"
            aria-label={`「${book.title}」の項目へ`}
            onClick={() => {
              const entry = document.getElementById(`list-entry-${index}`);
              entry?.querySelector("a")?.focus({ preventScroll: true });
              entry?.scrollIntoView({ block: "center" });
            }}
          >
            <ShelfCover
              source={book.source}
              title={book.title}
              imageUrl={book.imageUrl}
            />
          </button>
        ))}
      </div>
      <button
        aria-label="次の書影を表示"
        type="button"
        disabled={edges.end}
        onClick={() => turn(1)}
      >
        <RiArrowRightSLine aria-hidden="true" />
      </button>
    </div>
  );
}

export function ListHeader({
  title,
  appearance,
  favorite = false,
  books,
}: {
  title: string;
  appearance?: import("@/types/readingList").ListAppearance | null;
  favorite?: boolean;
  books?: Item[];
}) {
  const binding = bindingFor(title, favorite, appearance);
  return (
    <header className={design.tableau} style={binding.cover}>
      <div className={design.sky}>
        <PopUpBook motif={binding.art} />
        <ListCat motif={binding.motif} />
        <h1>{title}</h1>
        {books && (
          <p aria-live="polite">
            <span>
              全 <b>{books.length}</b> 冊
            </span>
          </p>
        )}
      </div>
      {books && books.length > 0 && <CoverShelf books={books} />}
      <div className={design.ledge} aria-hidden="true" />
    </header>
  );
}

export function ListBooks({
  books,
  favorite = false,
  onRemove,
  pending,
  error,
  onReset,
}: {
  books: Item[];
  favorite?: boolean;
  onRemove: (id: string, close: () => void) => void;
  pending: boolean;
  error: boolean;
  onReset: () => void;
}) {
  const [selected, setSelected] = useState<Item | null>(null);
  const close = () => setSelected(null);
  const action = favorite ? "お気に入りから外す" : "リストから外す";
  const pick = (
    <Link href="/bookshelf" className={styles.choose}>
      <RiAddLine aria-hidden="true" />
      本棚から本を選ぶ
    </Link>
  );
  const guide = favorite
    ? "本の詳細でハートを押すと、ここに並びます。"
    : "本の詳細の「リスト」から追加できます。";
  return (
    <>
      {books.length ? (
        <>
          <div className={styles.guide}>
            <div>
              <h2 id="list-books" tabIndex={-1}>
                このリストの本
              </h2>
              <p>{guide}</p>
            </div>
            {pick}
          </div>
          <ol className={`${styles.items} ${styles.bindings}`}>
            {books.map((book, index) => (
              <li key={book.id} id={`list-entry-${index}`}>
                <BookListItem book={book} />
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`${book.title}のメニューを開く`}
                  onClick={() => {
                    onReset();
                    setSelected(book);
                  }}
                >
                  <RiMoreFill aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <div className={styles.empty}>
          <h2>
            {favorite
              ? "お気に入りの本はまだありません。"
              : "このリストにはまだ本がありません。"}
          </h2>
          <p>{guide}</p>
          {pick}
        </div>
      )}
      {selected && (
        <ListDialog
          heading={action}
          action="外す"
          pending={pending}
          error={error}
          onConfirm={() => onRemove(selected.id, close)}
          onDismiss={close}
        >
          <p className={styles.subject}>{selected.title}</p>
          <p>本棚の本や読書記録は削除されません。</p>
        </ListDialog>
      )}
    </>
  );
}
