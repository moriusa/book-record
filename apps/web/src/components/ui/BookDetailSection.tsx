import BookshopCat from "./BookshopCat";
import {
  RiBookOpenLine,
  RiQuillPenLine,
  RiFilePaper2Line,
  RiBarcodeLine,
  RiShoppingBagLine,
  RiPriceTag3Line,
  RiAwardLine,
} from "react-icons/ri";
import type { IconType } from "react-icons";
import type { ReactNode } from "react";

export const BOOK_READING_RECORD_ID = "book-reading-record";

type Props = {
  id: string;
  title: string;
  tone?: "plain" | "paper" | "record" | "colophon";
  headingAside?: ReactNode;
  children: ReactNode;
};

const sectionIcons: Record<string, IconType> = {
  "book-description": RiBookOpenLine,
  "book-information": RiFilePaper2Line,
  [BOOK_READING_RECORD_ID]: RiQuillPenLine,
  "book-amazon": RiShoppingBagLine,
  "book-reading-lists": RiPriceTag3Line,
  "book-ten": RiAwardLine,
};

export default function BookDetailSection({
  id,
  title,
  tone = "plain",
  headingAside,
  children,
}: Props) {
  const Icon = sectionIcons[id];
  return (
    <section aria-labelledby={id} className={`book-part book-part-${tone}`}>
      <div className="book-part-heading">
        <h2
          id={id}
          tabIndex={tone === "record" ? -1 : undefined}
          className="min-w-0 scroll-mt-24 font-serif-jp text-lg font-semibold leading-snug sm:text-xl"
        >
          {Icon && <Icon aria-hidden="true" />}
          {title}
        </h2>
        {headingAside}
      </div>
      {children}
    </section>
  );
}

export function BookDetailInformation({
  rows,
}: {
  rows: ReadonlyArray<readonly [label: string, value: ReactNode]>;
}) {
  return (
    <BookDetailSection
      id="book-information"
      tone="colophon"
      title="書籍情報"
      headingAside={<BookshopCat pose="nap" />}
    >
      <dl className="colophon-rows">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className={label === "ISBN" ? "colophon-isbn" : undefined}
          >
            <dt>{label}</dt>
            <dd>
              {label === "ISBN" && <RiBarcodeLine aria-hidden="true" />}
              <span>{value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </BookDetailSection>
  );
}
