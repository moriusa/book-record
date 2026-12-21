import {
  Book,
  FilterStatus,
  GroupOption,
  SortDirection,
  SortOption,
  ViewMode,
} from "@/types/book";
import { memo } from "react";
import ShelfEdition from "./ShelfEdition";
import { filterOptions } from "./StatusStamp";
import Link from "next/link";
import BookshelfSection from "./BookshelfSection";
import { RiArrowGoBackLine, RiSearchLine } from "react-icons/ri";

type Props = {
  books: Book[];
  onResetFilters: () => void;
  filterStatus: FilterStatus;
  searchQuery: string;
  sortOption: SortOption;
  sortDirection: SortDirection;
  groupOption: GroupOption;
  viewMode: ViewMode;
};

const getSalesDateGroup = (salesDate: string | null | undefined) => {
  const match = salesDate?.match(/^(\d{4})[年/-](\d{1,2})(?:[月/-](\d{1,2}))?/);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3] ?? 1);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return {
    key: `${year}-${String(month).padStart(2, "0")}`,
    label: `${year}年${month}月`,
    year,
    month,
    timestamp: date.getTime(),
  };
};

const BookshelfList = ({
  books,
  onResetFilters,
  filterStatus,
  searchQuery,
  sortOption,
  sortDirection,
  groupOption,
  viewMode,
}: Props) => {
  // ① フィルター
  const booksByStatus =
    filterStatus === "ALL"
      ? books
      : books.filter((book) => book.status === filterStatus);
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("ja-JP");
  const filteredBooks = normalizedQuery
    ? booksByStatus.filter((book) =>
        [book.title, book.author, book.publisher, book.series, book.isbn]
          .filter(Boolean)
          .some((value) =>
            value?.toLocaleLowerCase("ja-JP").includes(normalizedQuery),
          ),
      )
    : booksByStatus;

  // ② ソート
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortOption === "SALES_DATE") {
      const aSalesDate = getSalesDateGroup(a.salesDate);
      const bSalesDate = getSalesDateGroup(b.salesDate);

      if (!aSalesDate) {
        return bSalesDate ? 1 : 0;
      }

      if (!bSalesDate) {
        return -1;
      }

      const comparison = aSalesDate.timestamp - bSalesDate.timestamp;
      return sortDirection === "ASC" ? comparison : -comparison;
    }

    const comparison = (() => {
      switch (sortOption) {
        case "CREATED":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "TITLE":
          return a.title.localeCompare(b.title, "ja");
        case "RATING":
          return (a.rating ?? 0) - (b.rating ?? 0);
      }
    })();

    return sortDirection === "ASC" ? comparison : -comparison;
  });

  if (sortedBooks.length === 0) {
    const isFirstBook = books.length === 0;
    const message = normalizedQuery
      ? `「${searchQuery.trim()}」に一致する本はありません。`
      : "この条件に当てはまる本はありません。";

    return (
      <ShelfEdition
        filterStatus={filterStatus}
        books={sortedBooks}
        viewMode="LIST"
      >
        <section className="shelf-blank">
          <p className="font-serif-jp text-lg font-medium sm:text-2xl">
            {isFirstBook ? "最初の一冊を、本棚へ。" : message}
          </p>
          <p className="mt-3 text-sm leading-7 text-muted">
            {isFirstBook
              ? "気になる本を検索して、あなたの本棚をはじめましょう。"
              : "検索語やステータスを変更してみてください。"}
          </p>
          {isFirstBook ? (
            <Link href="/books/search" className="primary-action mt-5">
              <RiSearchLine className="text-lg" aria-hidden="true" />
              本を探す
            </Link>
          ) : (
            <button
              type="button"
              className="primary-action mt-5"
              onClick={onResetFilters}
            >
              <RiArrowGoBackLine aria-hidden="true" />
              すべての本を表示
            </button>
          )}
        </section>
      </ShelfEdition>
    );
  }

  const sections = () => {
    if (sortOption === "SALES_DATE") {
      const groupedBooks = Map.groupBy(sortedBooks, (book) => {
        const salesDateGroup = getSalesDateGroup(book.salesDate);
        return salesDateGroup?.key ?? "unknown";
      });

      return (
        <div>
          {[...groupedBooks.entries()].map(([groupKey, groupedBooks]) => {
            const salesDateGroup = getSalesDateGroup(
              groupedBooks[0]?.salesDate,
            );

            return (
              <BookshelfSection
                key={groupKey}
                title={salesDateGroup?.label ?? "発売日不明"}
                books={groupedBooks}
                viewMode={viewMode}
                salesDateGroup={salesDateGroup ?? undefined}
              />
            );
          })}
        </div>
      );
    }

    // ③ グループなし
    if (groupOption === "NONE") {
      return (
        <BookshelfSection
          hideTitle
          title={
            filterOptions.find(({ value }) => value === filterStatus)?.label ??
            "すべて"
          }
          books={sortedBooks}
          viewMode={viewMode}
        />
      );
    }

    const groupBooks = (books: Book[], groupOption: GroupOption) => {
      switch (groupOption) {
        case "NONE":
          return new Map([["すべて", books]]);
        case "AUTHOR":
          return Map.groupBy(books, (book) => book.author || "作者不明");
        case "PUBLISHER":
          return Map.groupBy(books, (book) => book.publisher || "出版社不明");
        case "SERIES":
          return Map.groupBy(books, (book) => book.series || "シリーズ不明");
      }
    };

    const groupedBooks = groupBooks(sortedBooks, groupOption);

    return (
      <div>
        {[...groupedBooks.entries()].map(([groupName, books]) => (
          <BookshelfSection
            key={groupName}
            title={groupName}
            books={books}
            viewMode={viewMode}
          />
        ))}
      </div>
    );
  };

  return (
    <ShelfEdition
      viewMode={viewMode}
      books={sortedBooks}
      filterStatus={filterStatus}
    >
      {sections()}
    </ShelfEdition>
  );
};

export default memo(BookshelfList);
