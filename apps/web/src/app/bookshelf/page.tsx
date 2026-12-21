"use client";

import {
  Suspense,
  useCallback,
  useDeferredValue,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import "./shelf-controls.css";
import { useGetBooks } from "./hooks/useGetBooks";
import BookshelfList from "@/components/ui/BookShelfList";
import BookshelfToolbar from "@/components/ui/BookshelfToolbar";
import { BookshelfSkeleton } from "@/components/ui/LoadingSkeleton";
import { LoadError } from "@/components/ui/Recovery";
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
  // Keep typing responsive even when hundreds of covers need to be rearranged.
  const deferredQuery = useDeferredValue(searchQuery);
  const resetFilters = useCallback(() => {
    setSearchQuery("");
    setFilterStatus("ALL");
  }, []);

  const handleViewModeChange = (mode: ViewMode) => {
    try {
      window.localStorage.setItem(BOOKSHELF_VIEW_STORAGE_KEY, mode);
    } catch {
      // Keep the selected view for this render when local storage is unavailable.
    }
    window.dispatchEvent(new Event(BOOKSHELF_VIEW_CHANGE_EVENT));
  };

  const { data, isPending, error, refetch } = useGetBooks();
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
        <LoadError onRetry={refetch}>本棚を読み込めませんでした</LoadError>
      ) : (
        <BookshelfList
          books={data ?? []}
          onResetFilters={resetFilters}
          filterStatus={filterStatus}
          searchQuery={deferredQuery}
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
  <div className="mx-auto max-w-295 px-1 pb-24 text-ink sm:px-6">
    <header>
      <h1 className="sr-only">わたしの本棚</h1>
      <div className="shelf-actions">
        <nav aria-label="本棚のメニュー">
          <Link href="/bookshelf/lists">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M9 4h17v24H9a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" />
              <path d="M10 4v19m16 0H9a3 3 0 0 0-3 3m8-14h8m-8 4h6" />
              <path className="shelf-foil" d="M18 3h5v7l-2.5-1.8L18 10Z" />
            </svg>
            リスト
          </Link>
          <Link href="/bookshelf/collections">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="m10 18-4 11 6-2 3 3 2-9m5-3 4 11-6-2-3 3-1-4" />
              <circle cx="16" cy="12" r="9.5" fill="var(--color-paper)" />
              <path
                className="shelf-foil"
                d="m16 5 2 4.6 5 .5-3.8 3.5 1 5-4.2-2.5-4.2 2.5 1-5L9 10l5-.5Z"
              />
            </svg>
            本10選
          </Link>
          <Link href="/bookshelf/stats">
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M3 28h26M5 25v-8h4v8m5 0V12h4v13m5 0V7h4v18" />
              <path
                className="shelf-foil"
                d="M8 1q.8 5.6 6 6-5.2.5-6 6-.6-5.5-6-6 5.4-.4 6-6Z"
              />
            </svg>
            <span className="hidden sm:inline">読書の振り返り</span>
            <span className="sm:hidden">振り返り</span>
          </Link>
        </nav>
        <Link href="/books/search" className="shelf-add" aria-label="本を追加">
          <svg viewBox="0 0 36 32" aria-hidden="true">
            <path d="M2 29h32M5 26V8h6v18zm6 0V4h6v22Z" />
            <path d="M5 12h6m0 9h6" stroke="var(--gold)" />
            <g className="shelf-incoming">
              <path
                d="M20 12h6v14h-6Z"
                fill="var(--gold)"
                stroke="var(--gold)"
              />
              <path d="M21 16h4" stroke="var(--night)" />
            </g>
            <path
              d="M30 2v9m-4.5-4.5h9"
              stroke="var(--gold)"
              strokeWidth="2.5"
            />
          </svg>
          本を追加
        </Link>
      </div>
    </header>

    <Suspense fallback={<BookshelfSkeleton />}>
      <BookshelfContent />
    </Suspense>
  </div>
);

export default Page;
