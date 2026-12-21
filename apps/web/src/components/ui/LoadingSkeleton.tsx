import type { ViewMode } from "@/types/book";
import ShelfEdition from "./ShelfEdition";
import { bookshelfGridClassName } from "./BookshelfSection";
import styles from "./ReadingLoader.module.css";

const block =
  "animate-pulse rounded-sm bg-[#e4e2db] motion-reduce:animate-none";

export function BookshelfSkeleton({
  viewMode = "GRID",
}: {
  viewMode?: ViewMode;
}) {
  return (
    <section role="status" aria-label="本棚を読み込み中">
      <span className="sr-only">読み込み中</span>
      <div aria-hidden="true">
        <ShelfEdition filterStatus="ALL" viewMode={viewMode}>
          {viewMode === "GRID" ? (
            <div className={bookshelfGridClassName}>
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="shelf-book">
                  <div
                    className={`${styles.cover} mx-auto aspect-2/3 w-full max-w-34`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-1">
              {Array.from({ length: 3 }, (_, index) => (
                <div
                  key={index}
                  className="flex gap-5 border-b border-[#293630]/10 py-6 sm:items-center sm:gap-7"
                >
                  <div className={`${styles.cover} h-24 w-17 shrink-0`} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className={`${block} h-5 w-4/5 max-w-80`} />
                    <div className={`${block} h-3 w-2/5 max-w-40`} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </ShelfEdition>
      </div>
    </section>
  );
}

function BookReadingRecordPlaceholder() {
  return (
    <div aria-hidden="true">
      <div className={`${block} float-right -mt-8 size-20 rounded-full!`} />
      <div className="mt-4 min-h-20">
        <div className={`${block} h-4 w-20`} />
        <div className={`${block} mt-2 h-5 w-28`} />
      </div>
      <div className="journal-note space-y-4">
        <div className={`${block} h-4 w-20`} />
        <div className={`${block} h-4 w-full`} />
        <div className={`${block} h-4 w-3/4`} />
      </div>
      <div className="journal-buttons">
        <div className={`${block} h-11`} />
        <div className={`${block} h-11 w-16`} />
      </div>
    </div>
  );
}

export function BookReadingRecordSkeleton() {
  return (
    <div role="status" aria-label="読書記録を読み込み中">
      <BookReadingRecordPlaceholder />
    </div>
  );
}

export function ReadingListCardsSkeleton() {
  return (
    <div role="status" aria-label="リストを読み込み中" className="contents">
      <span className="sr-only">読み込み中</span>
      {Array.from({ length: 2 }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="flex min-h-24 items-center gap-3 rounded-xl border border-[#344941]/15 bg-[#faf9f5] p-4"
        >
          <div className={`${block} size-10 shrink-0 rounded-full`} />
          <div className="flex-1">
            <div className={`${block} h-5 w-3/4`} />
            <div className={`${block} mt-2 h-3 w-10`} />
          </div>
        </div>
      ))}
    </div>
  );
}
