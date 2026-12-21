"use client";
import { SearchBox } from "./SearchBox";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useBookSearch } from "./hooks/useBookSearch";
import { BookCard } from "./BookCard";
import { SCAN_LIMIT, ScanDialog } from "./ScanDialog";
import { BarcodeScannerDialog } from "./BarcodeScannerDialog";
import {
  fetchRakutenBooks,
  type RakutenBookItem,
} from "@/lib/fetchRakutenBooks";
import type { BookStatus } from "@/types/book";
import {
  useCreateBook,
  useCreateBooks,
} from "../../books/[isbn]/register/hooks/useCreateBook";
import { useGetBooks } from "@/app/bookshelf/hooks/useGetBooks";
import { useAuth } from "@/components/providers/AuthProvider";
import ReadingLoader from "@/components/ui/ReadingLoader";
import { LoadError } from "@/components/ui/Recovery";
import LoginButton from "@/components/ui/LoginButton";
import BookshopCat from "@/components/ui/BookshopCat";
import { StatusStamp } from "@/components/ui/StatusStamp";
import { ShelfCover } from "@/components/ui/BookCard";
import "@/components/ui/shelves.css";
import "./search.css";
import Link from "next/link";
import { RiArrowRightLine, RiBarcodeLine, RiEditLine } from "react-icons/ri";

const bookStatusOptions: { value: BookStatus; label: string }[] = [
  { value: "WANT_TO_READ", label: "読みたい" },
  { value: "READING", label: "読んでいる" },
  { value: "COMPLETED", label: "読み終わった" },
  { value: "ON_HOLD", label: "積読" },
];

type ScannedBook = {
  isbn: string;
  book: RakutenBookItem | null;
  state: "loading" | "found" | "not-found";
};

const SearchPage = () => {
  const { user } = useAuth();
  const {
    books,
    searchKeyword,
    searchField,
    hasSearched,
    hasMore,
    isError,
    retry,
    handleSearch: executeSearch,
    isLoading,
    loadMore,
  } = useBookSearch();
  const createBookMutation = useCreateBook();
  const createBooksMutation = useCreateBooks();
  const { data: bookshelfBooks = [] } = useGetBooks({
    enabled: hasSearched && Boolean(user),
  });
  const loadMoreTargetRef = useRef<HTMLDivElement>(null);
  const [registeringIsbn, setRegisteringIsbn] = useState<string | null>(null);
  const [registeredIsbns, setRegisteredIsbns] = useState<Set<string>>(
    new Set(),
  );
  const [bookToRegister, setBookToRegister] = useState<RakutenBookItem | null>(
    null,
  );
  const statusDialog = useRef<HTMLDialogElement>(null);
  const registrationTrigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (bookToRegister) {
      statusDialog.current?.showModal();
    } else if (registrationTrigger.current) {
      const trigger = registrationTrigger.current;
      const details = trigger.closest("article")?.querySelector("a");
      (trigger.disabled ? details : trigger)?.focus({ preventScroll: true });
      registrationTrigger.current = null;
    }
  }, [bookToRegister]);

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedBooks, setScannedBooks] = useState<ScannedBook[]>([]);
  const [isScannedBooksDialogOpen, setIsScannedBooksDialogOpen] =
    useState(false);
  const [bulkStatus, setBulkStatus] = useState<BookStatus>("WANT_TO_READ");
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [barcodeMessage, setBarcodeMessage] = useState<string | null>(null);
  const bookshelfIsbns = useMemo(
    () => new Set(bookshelfBooks.map((book) => book.isbn)),
    [bookshelfBooks],
  );

  useEffect(() => {
    const target = loadMoreTargetRef.current;

    if (!target || !hasMore || isLoading || isError) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: "240px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoading, isError, loadMore]);

  const registerBook = async (book: RakutenBookItem, status: BookStatus) => {
    try {
      setRegisteringIsbn(book.isbn);
      await createBookMutation.mutateAsync({
        ...book,
        status: status,
        rating: null,
        review: null,
        completedAt: null,
      });
      setRegisteredIsbns((current) => new Set(current).add(book.isbn));
      setBookToRegister(null);
    } catch (error) {
      console.error(error);
    } finally {
      setRegisteringIsbn(null);
    }
  };

  const handleBarcodeDetected = useCallback((isbn: string) => {
    setScannedBooks((current) => {
      if (
        current.some((book) => book.isbn === isbn) ||
        current.length >= SCAN_LIMIT
      ) {
        return current;
      }

      return [...current, { isbn, book: null, state: "loading" }];
    });

    void fetchRakutenBooks({ isbn })
      .then((result) => {
        const book =
          result.Items.find(
            (item) => item.isbn.replaceAll(/[-\s]/g, "") === isbn,
          ) ??
          result.Items[0] ??
          null;

        setScannedBooks((current) =>
          current.map((scannedBook) =>
            scannedBook.isbn === isbn
              ? {
                  ...scannedBook,
                  book,
                  state: book ? "found" : "not-found",
                }
              : scannedBook,
          ),
        );
      })
      .catch(() => {
        setScannedBooks((current) =>
          current.map((scannedBook) =>
            scannedBook.isbn === isbn
              ? { ...scannedBook, state: "not-found" }
              : scannedBook,
          ),
        );
      });
  }, []);

  const startBarcodeScanner = () => {
    setBarcodeMessage(null);
    setScannedBooks([]);
    setIsScannedBooksDialogOpen(false);
    setIsScannerOpen(true);
  };

  const completeBarcodeScan = () => {
    setIsScannerOpen(false);
    setIsScannedBooksDialogOpen(true);
  };

  const registerScannedBooks = async () => {
    const booksToRegister = scannedBooks.flatMap(({ book }) =>
      book
        ? [
            {
              ...book,
              status: bulkStatus,
              rating: null,
              review: null,
              completedAt: null,
            },
          ]
        : [],
    );

    if (booksToRegister.length === 0) {
      return;
    }

    try {
      setBulkError(null);
      const result = await createBooksMutation.mutateAsync(booksToRegister);
      setRegisteredIsbns(
        (current) =>
          new Set([...current, ...result.createdIsbns, ...result.skippedIsbns]),
      );
      setScannedBooks([]);
      setIsScannedBooksDialogOpen(false);
      setBarcodeMessage(
        result.skippedIsbns.length > 0
          ? `${result.createdIsbns.length}冊を登録しました。${result.skippedIsbns.length}冊はすでに登録済みです。`
          : `${result.createdIsbns.length}冊を本棚に登録しました。`,
      );
    } catch (error) {
      setBulkError(
        error instanceof Error ? error.message : "本の一括登録に失敗しました。",
      );
    }
  };

  return (
    <main className="book-finder" data-results={hasSearched || undefined}>
      <section className="finder-desk" aria-labelledby="book-search-heading">
        <header className="finder-title">
          <h1 id="book-search-heading">
            <svg className="finder-sky" viewBox="0 0 128 24" aria-hidden="true">
              <path stroke="currentColor" d="M2 12h33m58 0h33" />
              <path
                fill="currentColor"
                d="M67 2a10 10 0 1 0 7 16A12 12 0 0 1 67 2ZM45 6q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6M83 6q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6"
              />
            </svg>
            本を探す
          </h1>
          <BookshopCat pose="search" />
        </header>
        <SearchBox
          key={`${searchField}-${searchKeyword}`}
          onSearch={executeSearch}
          isLoading={isLoading}
          initialKeyword={searchKeyword}
          initialSearchField={searchField}
        />
        <div
          role="group"
          aria-label="本を登録するその他の方法"
          className="finder-methods"
        >
          <button
            type="button"
            onClick={startBarcodeScanner}
            aria-haspopup="dialog"
          >
            <RiBarcodeLine aria-hidden="true" />
            <span>
              バーコードで追加<small>手元の本をまとめて読み取る</small>
            </span>
            <RiArrowRightLine aria-hidden="true" />
          </button>
          <Link href="/books/manual/register">
            <RiEditLine aria-hidden="true" />
            <span>
              手動で追加<small>検索にない本や同人誌を登録</small>
            </span>
            <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
        {barcodeMessage && (
          <p className="finder-message" role="status">
            {barcodeMessage}
          </p>
        )}
      </section>

      {hasSearched && (
        <section
          className="finder-results"
          aria-labelledby="book-search-results"
        >
          <header className="catalogue-heading">
            <h2 id="book-search-results">「{searchKeyword}」の検索結果</h2>
            <span className="catalogue-count" role="status">
              {books.length > 0 && (
                <>
                  <strong>{books.length.toLocaleString("ja-JP")}</strong>
                  {hasMore || isError ? "冊表示中" : "冊"}
                </>
              )}
            </span>
          </header>
          {isError && !books.length && (
            <LoadError onRetry={() => retry()}>
              検索結果を読み込めませんでした
            </LoadError>
          )}
          {isLoading && books.length === 0 ? (
            <div className="mt-3">
              <ReadingLoader size="section">本を探しています</ReadingLoader>
            </div>
          ) : books.length === 0 && !isError ? (
            <div className="finder-empty">
              <BookshopCat pose="nap" />
              <p
                role="status"
                className="font-serif-jp text-lg font-medium text-[#293630]"
              >
                該当する本が見つかりませんでした
              </p>
              <p className="mt-2 text-sm leading-6 text-[#526158]">
                検索語を短くするか、別の表記で検索してみてください。
              </p>
              <Link
                href="/books/manual/register"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md border border-[#293630]/15 bg-[#faf9f5] px-5 text-xs font-medium text-[#40584e] transition hover:border-[#718078]"
              >
                <RiEditLine className="text-base" aria-hidden="true" />
                見つからない本を手動で登録
              </Link>
            </div>
          ) : (
            <div className="finder-list" aria-busy={isLoading}>
              {books.map((book) => (
                <BookCard
                  key={book.isbn}
                  book={book}
                  onRegister={(item, trigger) => {
                    registrationTrigger.current = trigger;
                    createBookMutation.reset();
                    setBookToRegister(item);
                  }}
                  isRegistered={
                    registeredIsbns.has(book.isbn) ||
                    bookshelfIsbns.has(book.isbn)
                  }
                  isAuthenticated={Boolean(user)}
                />
              ))}
            </div>
          )}
          {books.length > 0 && (
            <div
              ref={loadMoreTargetRef}
              className="catalogue-end"
              aria-live="polite"
            >
              {isError && !isLoading && (
                <LoadError onRetry={() => retry()}>
                  続きを読み込めませんでした
                </LoadError>
              )}
              {isLoading && (
                <div className="w-full">
                  <ReadingLoader size="inline">
                    続きを読み込んでいます
                  </ReadingLoader>
                </div>
              )}
              {!hasMore && !isLoading && !isError && (
                <p className="catalogue-finish">
                  すべての検索結果を表示しました
                </p>
              )}
            </div>
          )}
        </section>
      )}
      {bookToRegister && (
        <dialog
          ref={statusDialog}
          className="finder-dialog"
          aria-labelledby="book-status-dialog-title"
          onCancel={(event) => {
            event.preventDefault();
            if (!registeringIsbn) setBookToRegister(null);
          }}
        >
          <h2 id="book-status-dialog-title">読書状況を選択</h2>
          <div className="finder-selected">
            <ShelfCover
              source="catalog"
              title={bookToRegister.title}
              imageUrl={bookToRegister.largeImageUrl}
            />
            <div>
              <h3>{bookToRegister.title}</h3>
              <p>{bookToRegister.author}</p>
            </div>
          </div>
          <div className="finder-status">
            {bookStatusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => void registerBook(bookToRegister, option.value)}
                disabled={Boolean(registeringIsbn)}
              >
                <StatusStamp status={option.value} />
                {option.label}
              </button>
            ))}
          </div>
          {createBookMutation.isError && (
            <p role="alert">登録できませんでした。もう一度お試しください。</p>
          )}
          <button
            type="button"
            className="finder-cancel"
            onClick={() => setBookToRegister(null)}
            disabled={Boolean(registeringIsbn)}
          >
            {registeringIsbn ? "登録中…" : "キャンセル"}
          </button>
        </dialog>
      )}
      {isScannerOpen && (
        <BarcodeScannerDialog
          onClose={() => setIsScannerOpen(false)}
          onDetected={handleBarcodeDetected}
          onComplete={completeBarcodeScan}
          scannedCount={scannedBooks.length}
          latestIsbn={scannedBooks.at(-1)?.isbn}
        />
      )}
      {isScannedBooksDialogOpen && (
        <ScanDialog
          title="読み取った本を登録"
          closeLabel="登録画面を閉じる"
          busy={createBooksMutation.isPending}
          onClose={() => setIsScannedBooksDialogOpen(false)}
        >
          <p className="scan-summary" role="status">
            読み取り結果　{scannedBooks.length}冊
          </p>
          <ul className="scan-books">
            {scannedBooks.map(({ isbn, book, state }) => (
              <li key={isbn}>
                {book ? (
                  <>
                    <div aria-hidden="true">
                      <ShelfCover
                        source="catalog"
                        imageUrl={book.largeImageUrl}
                        title={book.title}
                      />
                    </div>
                    <div>
                      <h3>{book.title}</h3>
                      <p>{book.author}</p>
                      <p>ISBN {isbn}</p>
                    </div>
                  </>
                ) : (
                  <p
                    className={state === "loading" ? undefined : "scan-warning"}
                  >
                    ISBN {isbn} の書籍情報を
                    {state === "loading" ? "確認中…" : "取得できませんでした。"}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <div className="scan-footer">
            {!user ? (
              <>
                <p>まとめて登録するにはログインが必要です。</p>
                <LoginButton
                  label="Googleでログイン"
                  className="scan-primary"
                />
              </>
            ) : (
              <>
                <label className="scan-status">
                  <StatusStamp status={bulkStatus} />
                  読書状況
                  <select
                    value={bulkStatus}
                    aria-label="まとめて設定する読書状況"
                    onChange={(event) =>
                      setBulkStatus(event.target.value as BookStatus)
                    }
                  >
                    {bookStatusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                {bulkError && (
                  <p role="alert" className="scan-warning">
                    {bulkError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void registerScannedBooks()}
                  disabled={
                    createBooksMutation.isPending ||
                    scannedBooks.some((book) => book.state === "loading") ||
                    !scannedBooks.some((book) => book.book)
                  }
                  className="scan-primary"
                >
                  {createBooksMutation.isPending
                    ? "登録中…"
                    : `${scannedBooks.filter((book) => book.book).length}冊を本棚に登録`}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setIsScannedBooksDialogOpen(false);
                setIsScannerOpen(true);
              }}
              disabled={createBooksMutation.isPending}
              className="scan-again"
            >
              <RiBarcodeLine aria-hidden="true" />
              さらに読み取る
            </button>
          </div>
        </ScanDialog>
      )}
    </main>
  );
};

const Page = () => (
  <Suspense fallback={<ReadingLoader />}>
    <SearchPage />
  </Suspense>
);

export default Page;
