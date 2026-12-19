import BookDetailHeader from "./BookDetailHeader";
import type { ViewMode } from "@/types/book";
import BookDetailLayout from "./BookDetailLayout";
import BookDetailSection, {
  BOOK_READING_RECORD_ID,
  BookDetailInformation,
} from "./BookDetailSection";
import ShelfEdition from "./ShelfEdition";
import { bookshelfGridClassName } from "./BookshelfSection";

const block =
  "animate-pulse rounded-sm bg-[#e4e2db] motion-reduce:animate-none";

export function BookRowsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="本を読み込み中"
      className="border-t border-[#293630]/10"
    >
      <span className="sr-only">読み込み中</span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-start gap-5 border-b border-[#293630]/10 py-6"
        >
          <div className={`${block} h-28 w-19 shrink-0`} />
          <div className="flex-1 space-y-3 pt-1">
            <div className={`${block} h-5 w-4/5 max-w-80`} />
            <div className={`${block} h-3 w-2/5 max-w-40`} />
            <div className={`${block} h-3 w-3/5 max-w-56`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BookshelfSkeleton({
  viewMode = "GRID",
}: {
  viewMode?: ViewMode;
}) {
  return (
    <section
      role="status"
      aria-label="本棚を読み込み中"
      className={viewMode === "LIST" ? "mt-5 sm:mt-8" : undefined}
    >
      <span className="sr-only">読み込み中</span>
      <div aria-hidden="true">
        {viewMode === "GRID" ? (
          <ShelfEdition filterStatus="ALL">
            <div className={bookshelfGridClassName}>
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="shelf-book">
                  <div
                    className={`${block} mx-auto aspect-2/3 w-full max-w-34 opacity-20`}
                  />
                </div>
              ))}
            </div>
          </ShelfEdition>
        ) : (
          <div className="mt-1">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="flex gap-5 border-b border-[#293630]/10 py-6 sm:items-center sm:gap-7"
              >
                <div className={`${block} h-24 w-17 shrink-0`} />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className={`${block} h-5 w-4/5 max-w-80`} />
                  <div className={`${block} h-3 w-2/5 max-w-40`} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function BookReadingRecordPlaceholder() {
  return (
    <div aria-hidden="true">
      <div className="mt-3 divide-y divide-[#344941]/12 border-y border-[#344941]/12">
        {[
          ["w-24", "w-20"],
          ["w-20", "w-24"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex min-h-11 items-center justify-between gap-3 py-2"
          >
            <div className={`${block} h-3 max-w-[45%] ${label}`} />
            <div className={`${block} h-4 max-w-[45%] ${value}`} />
          </div>
        ))}
        <div className="space-y-2 py-3">
          <div className={`${block} h-3 w-16`} />
          <div className={`${block} h-3 w-4/5`} />
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className={`${block} h-11 rounded-md`} />
        <div className={`${block} h-11 rounded-md`} />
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

export function BookDetailSkeleton({
  source = "manual",
}: {
  source?: "manual" | "catalog";
}) {
  const isManual = source === "manual";

  return (
    <main
      role="status"
      aria-label="本の情報を読み込み中"
      className="mx-auto max-w-270 px-5 pb-16 pt-7 text-[#293630] sm:px-8 sm:pb-24 sm:pt-10"
    >
      <span className="sr-only">読み込み中</span>
      <div aria-hidden="true">
        {isManual && (
          <div className="mb-3 flex h-11 items-center">
            <div className={`${block} h-3 w-24`} />
          </div>
        )}
        <BookDetailHeader
          isCoverLoading={!isManual}
          title={
            <span className="flex h-[1.375em] items-center">
              <span className={`${block} h-[1em] w-4/5 max-w-96`} />
            </span>
          }
        >
          <div className="mt-2 flex h-6 items-center sm:mt-4">
            <div className={`${block} h-3 w-2/5 max-w-48`} />
          </div>
        </BookDetailHeader>
        <BookDetailLayout
          recordFirst
          record={
            <BookDetailSection
              id={BOOK_READING_RECORD_ID}
              title="自分の記録"
              tone="record"
            >
              <BookReadingRecordPlaceholder />
            </BookDetailSection>
          }
          details={
            isManual ? (
              <BookDetailInformation
                rows={[
                  [
                    "出版社・頒布元",
                    <span
                      key="publisher-placeholder"
                      className="flex min-h-6 items-center"
                    >
                      <span className={`${block} h-3 w-24 max-w-full`} />
                    </span>,
                  ],
                  ["登録方法", "手動登録"],
                ]}
              />
            ) : (
              <div className="min-w-0 space-y-8 sm:space-y-10">
                <BookDetailSection id="book-description" title="作品紹介">
                  <div className="mt-4 space-y-3">
                    <div className={`${block} h-3 w-full`} />
                    <div className={`${block} h-3 w-11/12`} />
                    <div className={`${block} h-3 w-2/3`} />
                  </div>
                </BookDetailSection>
                <BookDetailInformation
                  rows={["出版社", "発売日", "シリーズ", "形式", "ISBN"].map(
                    (label) => [
                      label,
                      <span key={label} className="flex min-h-6 items-center">
                        <span className={`${block} h-3 w-24 max-w-full`} />
                      </span>,
                    ],
                  )}
                />
              </div>
            )
          }
          actions={
            isManual ? (
              <>
                <BookDetailSection
                  id="book-reading-lists"
                  title="お気に入り・リスト"
                  tone="paper"
                >
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className={`${block} h-11 rounded-lg`} />
                    <div className={`${block} h-11 rounded-lg`} />
                  </div>
                </BookDetailSection>
                <BookDetailSection
                  id="book-ten"
                  title="名刺代わりの本10選"
                  tone="paper"
                >
                  <div className={`${block} mt-3 h-11 rounded-md`} />
                  <div className="flex h-11 items-center justify-end">
                    <div className={`${block} h-3 w-16`} />
                  </div>
                </BookDetailSection>
              </>
            ) : (
              <BookDetailSection id="book-amazon" title="購入先" tone="paper">
                <div className={`${block} mt-3 h-11 rounded-lg`} />
              </BookDetailSection>
            )
          }
        />
      </div>
    </main>
  );
}

export function EditBookSkeleton() {
  return (
    <div
      role="status"
      aria-label="読書記録を読み込み中"
      className="grid items-start gap-4 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-6"
    >
      <span className="sr-only">読み込み中</span>
      <div
        aria-hidden="true"
        className="flex gap-4 rounded-xl border border-[#344941]/12 bg-[#ede9dc] p-4 sm:p-5 lg:block"
      >
        <div
          className={`${block} aspect-2/3 w-20 shrink-0 lg:mx-auto lg:w-34`}
        />
        <div className="flex-1 space-y-3 lg:mt-4">
          <div className={`${block} h-5 w-4/5`} />
          <div className={`${block} h-3 w-1/2`} />
        </div>
      </div>
      <div
        aria-hidden="true"
        className="min-w-0 space-y-8 rounded-xl border border-[#344941]/12 bg-[#faf9f5] p-4 sm:p-7"
      >
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="space-y-4">
            <div className={`${block} h-5 w-32`} />
            <div className={`${block} h-14 w-full`} />
          </div>
        ))}
        <div className={`${block} h-12 w-full`} />
      </div>
    </div>
  );
}

export function ReadingListSkeleton() {
  return (
    <main className="mx-auto max-w-225 px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="h-4 w-24 rounded-sm bg-[#e4e2db]" />
        <div className="mt-8 h-9 w-48 rounded-sm bg-[#e4e2db]" />
      </div>
      <div className="mt-8">
        <BookRowsSkeleton />
      </div>
    </main>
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
