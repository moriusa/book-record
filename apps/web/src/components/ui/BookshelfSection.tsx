import { Book, ViewMode } from "@/types/book";
import "./shelves.css";
import BookCard from "./BookCard";
import ShelfEntry from "./ShelfEntry";

export const bookshelfGridClassName = "shelf-grid";

type Props = {
  title: string;
  hideTitle?: boolean;
  books: Book[];
  viewMode: ViewMode;
  salesDateGroup?: { year: number; month: number };
};

const BookshelfSection = ({
  title,
  hideTitle,
  books,
  viewMode,
  salesDateGroup,
}: Props) => {
  if (books.length === 0) {
    return null;
  }

  return (
    <section className="shelf-section">
      <h2
        className={
          hideTitle
            ? "sr-only"
            : "flex gap-2 border-b border-current/20 pb-3 sm:pb-4"
        }
      >
        {salesDateGroup ? (
          <>
            <span className="text-sm font-medium tracking-wide">
              {salesDateGroup.year}年
            </span>
            <span className="font-serif-jp text-2xl font-medium tracking-tight">
              {salesDateGroup.month}月
            </span>
          </>
        ) : (
          <span className="font-serif-jp text-xl font-medium wrap-anywhere">
            {title}
          </span>
        )}
        {!hideTitle && (
          <span className="shelf-group-count">
            {books.length.toLocaleString("ja-JP")} 冊
          </span>
        )}
      </h2>

      {viewMode === "GRID" ? (
        <div className={bookshelfGridClassName}>
          {books.map((book) => (
            <BookCard
              key={book.id}
              id={book.id}
              isbn={book.isbn}
              source={book.source}
              title={book.title}
              imageUrl={book.imageUrl}
            />
          ))}
        </div>
      ) : (
        <ul className="shelf-catalogue">
          {books.map((book) => (
            <li key={book.id}>
              <ShelfEntry book={book} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default BookshelfSection;
