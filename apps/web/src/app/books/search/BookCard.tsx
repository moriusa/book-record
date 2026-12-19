import type { RakutenBookItem } from "@/lib/fetchRakutenBooks";
import { ShelfCover } from "@/components/ui/BookCard";
import { LuBookPlus } from "react-icons/lu";
import Link from "next/link";
import { RiCheckLine } from "react-icons/ri";
import LoginButton from "@/components/ui/LoginButton";

interface Props {
  book: RakutenBookItem;
  onRegister: (book: RakutenBookItem, trigger: HTMLButtonElement) => void;
  isRegistered: boolean;
  isAuthenticated: boolean;
}

export const BookCard = ({
  book,
  onRegister,
  isRegistered,
  isAuthenticated,
}: Props) => {
  return (
    <article className="finder-book">
      <Link
        href={`/books/${book.isbn}`}
        className="finder-details"
        title={`『${book.title}』の詳細を見る`}
      >
        <div className="catalogue-cover" aria-hidden="true">
          <ShelfCover
            source="catalog"
            title={book.title}
            imageUrl={book.largeImageUrl}
          />
        </div>
        <div className="min-w-0">
          <h3>{book.title}</h3>
          {book.author && <p>{book.author}</p>}
        </div>
      </Link>
      <div className="catalogue-action">
        {isAuthenticated ? (
          <button
            type="button"
            className="finder-add"
            disabled={isRegistered}
            onClick={(event) => onRegister(book, event.currentTarget)}
            aria-label={`『${book.title}』${isRegistered ? "登録済み" : "を本棚に追加"}`}
            aria-haspopup="dialog"
          >
            {isRegistered ? (
              <>
                <RiCheckLine aria-hidden="true" />
                登録済み
              </>
            ) : (
              <>
                <LuBookPlus aria-hidden="true" />
                本棚に追加
              </>
            )}
          </button>
        ) : (
          <LoginButton
            label={
              <>
                <LuBookPlus aria-hidden="true" />
                ログインして登録
              </>
            }
            className="finder-add finder-login"
          />
        )}
      </div>
    </article>
  );
};
