import {
  RiCloseLine,
  RiSearchLine,
  RiBook2Line,
  RiQuillPenLine,
  RiHashtag,
} from "react-icons/ri";
import { useRef, useState } from "react";
import type { BookSearchField } from "@/lib/bookSearch";
import type { BookSearchInput } from "./hooks/useBookSearch";

type SearchBoxProps = {
  onSearch: (input: BookSearchInput) => void;
  isLoading: boolean;
  initialKeyword: string;
  initialSearchField: BookSearchField;
};

const icons = { title: RiBook2Line, author: RiQuillPenLine, isbn: RiHashtag };

const searchFieldOptions: {
  value: BookSearchField;
  label: string;
  placeholder: string;
}[] = [
  { value: "title", label: "タイトル", placeholder: "タイトルを入力" },
  { value: "author", label: "著者名", placeholder: "著者名を入力" },
  { value: "isbn", label: "ISBN", placeholder: "ISBNを入力" },
];

export const SearchBox = ({
  onSearch,
  isLoading,
  initialKeyword,
  initialSearchField,
}: SearchBoxProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState(initialKeyword);
  const [searchField, setSearchField] =
    useState<BookSearchField>(initialSearchField);
  const activeSearchField = searchFieldOptions.find(
    (option) => option.value === searchField,
  );
  const handleSearch = () => {
    const trimmedKeyword = keyword.trim();

    if (!trimmedKeyword) {
      return;
    }

    onSearch({ keyword: trimmedKeyword, searchField });
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSearch();
      }}
      role="search"
      className="finder-form"
    >
      <div
        className="finder-fields"
        data-field={searchField}
        role="group"
        aria-label="検索対象"
      >
        {searchFieldOptions.map((option) => {
          const Icon = icons[option.value];
          const isActive = searchField === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={(event) => {
                setSearchField(option.value);
                if (event.detail > 0) inputRef.current?.select();
              }}
              aria-pressed={isActive}
            >
              <Icon aria-hidden="true" />
              {option.label}
            </button>
          );
        })}
      </div>
      <div className="finder-input">
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={activeSearchField?.placeholder}
          aria-label={`${activeSearchField?.label}を検索`}
        />
        {keyword && (
          <button
            className="finder-clear"
            type="button"
            aria-label="検索語を消す"
            onClick={() => {
              setKeyword("");
              inputRef.current?.focus();
            }}
          >
            <RiCloseLine aria-hidden="true" />
          </button>
        )}
        <button
          className="finder-submit"
          type="submit"
          disabled={isLoading || !keyword.trim()}
        >
          <RiSearchLine aria-hidden="true" />
          {isLoading ? "検索中…" : "検索"}
        </button>
      </div>
    </form>
  );
};
