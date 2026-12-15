"use client";

import { Suspense, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  RiAddLine,
  RiBarChartLine,
  RiBookmark3Line,
  RiListCheck2,
} from "react-icons/ri";
import { useGetBooks } from "./hooks/useGetBooks";
import BookshelfList from "@/components/ui/BookShelfList";
import BookshelfToolbar from "@/components/ui/BookshelfToolbar";
import { BookshelfSkeleton } from "@/components/ui/LoadingSkeleton";
import {
  FilterStatus,
  SortDirection,
  SortOption,
  ViewMode,
  GroupOption,
} from "@/types/book";

const BOOKSHELF_VIEW_STORAGE_KEY = "tsumihon:bookshelf-view-mode";
const BOOKSHELF_VIEW_CHANGE_EVENT = "bookshelf-view-mode-change";

const getStoredViewMode = (): ViewMode => {
  try {
    return window.localStorage.getItem(BOOKSHELF_VIEW_STORAGE_KEY) === "LIST"
      ? "LIST"
      : "GRID";
  } catch {
    return "GRID";
  }
};

const subscribeToViewMode = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(BOOKSHELF_VIEW_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(BOOKSHELF_VIEW_CHANGE_EVENT, callback);
  };
};

const BookshelfContent = () => {
  const searchParams = useSearchParams();
  const statusFromQuery = searchParams.get("status");
  const isFilterStatus = (status: string | null): status is FilterStatus =>
    status === "ALL" ||
    status === "WANT_TO_READ" ||
    status === "READING" ||
    status === "COMPLETED" ||
    status === "ON_HOLD";
  const [filterStatus, setFilterStatus] = useState<FilterStatus>(() =>
    isFilterStatus(statusFromQuery) ? statusFromQuery : "ALL",
  );
  const [sortOption, setSortOption] = useState<SortOption>("CREATED");
  const [sortDirection, setSortDirection] = useState<SortDirection>("DESC");
  const [groupOption, setGroupOption] = useState<GroupOption>("NONE");
  const viewMode = useSyncExternalStore<ViewMode>(
    subscribeToViewMode,
    getStoredViewMode,
    () => "GRID",
  );
  const [searchQuery, setSearchQuery] = useState("");

  const handleViewModeChange = (mode: ViewMode) => {
    try {
      window.localStorage.setItem(BOOKSHELF_VIEW_STORAGE_KEY, mode);
    } catch {
      // Keep the selected view for this render when local storage is unavailable.
    }
    window.dispatchEvent(new Event(BOOKSHELF_VIEW_CHANGE_EVENT));
  };

  const { data, isPending, error } = useGetBooks();
  const statusCounts: Record<FilterStatus, number> | undefined = data && {
    ALL: data.length,
    WANT_TO_READ: data.filter((book) => book.status === "WANT_TO_READ").length,
    READING: data.filter((book) => book.status === "READING").length,
    COMPLETED: data.filter((book) => book.status === "COMPLETED").length,
    ON_HOLD: data.filter((book) => book.status === "ON_HOLD").length,
  };
  const handleSortChange = (option: SortOption) => {
    setSortOption(option);

    if (option === "SALES_DATE") {
      setGroupOption("NONE");
    }
  };

  return (
    <>
      <BookshelfToolbar
        filterStatus={filterStatus}
        statusCounts={statusCounts}
        searchQuery={searchQuery}
        sortOption={sortOption}
        sortDirection={sortDirection}
        groupOption={groupOption}
        viewMode={viewMode}
        onFilterChange={setFilterStatus}
        onSearchChange={setSearchQuery}
        onSortChange={handleSortChange}
        onSortDirectionChange={setSortDirection}
        onGroupChange={setGroupOption}
        onViewModeChange={handleViewModeChange}
      />

      {isPending ? (
        <BookshelfSkeleton viewMode={viewMode} />
      ) : error && !data ? (
        <p role="alert" className="mt-7 text-sm text-[#526158]">
          本棚を取得できませんでした。
        </p>
      ) : (
        <BookshelfList
          books={data ?? []}
          filterStatus={filterStatus}
          searchQuery={searchQuery}
          sortOption={sortOption}
          sortDirection={sortDirection}
          groupOption={groupOption}
          viewMode={viewMode}
        />
      )}
    </>
  );
};

const Page = () => (
  <main className="mx-auto max-w-295 px-5 pb-24 pt-7 text-[#293630] sm:px-8 sm:pt-12">
    <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="font-serif-jp text-3xl font-semibold tracking-[-0.04em] sm:text-[42px]">
            わたしの本棚
          </h1>
          <p className="mt-2 text-xs leading-6 text-[#526158] sm:text-sm">
            読みたい気持ちも、読んだ思い出も。
          </p>
        </div>
        <Image
          src="/loose-library.png"
          alt=""
          width={128}
          height={128}
          sizes="(min-width: 1024px) 128px, (min-width: 640px) 112px, (min-width: 386px) 104px, (min-width: 320px) 27vw, 84px"
          className="size-[clamp(84px,27vw,104px)] shrink-0 object-contain sm:size-28 lg:size-32"
        />
      </div>

      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3 md:w-auto md:justify-end">
        <Link
          href="/bookshelf/lists"
          className="inline-flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#344941]/15 bg-[#faf9f5] px-2.5 py-2 text-xs font-medium text-[#43584e] transition-colors hover:border-[#344941]/35 hover:bg-white sm:min-h-0 sm:w-fit sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
        >
          <RiListCheck2 className="text-lg" aria-hidden="true" />
          リスト
        </Link>
        <Link
          href="/bookshelf/collections"
          className="inline-flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#344941]/15 bg-[#faf9f5] px-2.5 py-2 text-xs font-medium text-[#43584e] transition-colors hover:border-[#344941]/35 hover:bg-white sm:min-h-0 sm:w-fit sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
        >
          <RiBookmark3Line className="text-lg" aria-hidden="true" />
          本10選
        </Link>
        <Link
          href="/bookshelf/stats"
          className="inline-flex min-h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg border border-[#344941]/15 bg-[#faf9f5] px-2.5 py-2 text-xs font-medium text-[#43584e] transition-colors hover:border-[#344941]/35 hover:bg-white sm:w-fit sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
        >
          <RiBarChartLine className="shrink-0 text-lg" aria-hidden="true" />
          読書の振り返り
        </Link>
        <Link
          href="/books/search"
          className="inline-flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#344941] px-2.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#263a33] sm:min-h-0 sm:w-fit sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
          aria-label="本を探して本棚に追加"
        >
          <RiAddLine className="text-lg font-light" aria-hidden="true" />
          本を追加
        </Link>
      </div>
    </header>

    <Suspense fallback={<BookshelfSkeleton />}>
      <BookshelfContent />
    </Suspense>
  </main>
);

export default Page;
