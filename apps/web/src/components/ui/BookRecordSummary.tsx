import BookCoverImage from "./BookCoverImage";
import { JournalKeeper, MoonWindow } from "./JournalBookplate";
import styles from "./BookRecordSummary.module.css";

type Props = {
  label: string;
  title: string;
  author?: string | null;
  publisher?: string | null;
  series?: string | null;
  imageUrl?: string | null;
  preview?: boolean;
};

export default function BookRecordSummary({
  label,
  title,
  author,
  publisher,
  series,
  imageUrl,
  preview,
}: Props) {
  const publishingInfo = [publisher, series].filter(Boolean).join("・");

  return (
    <aside aria-label={label} className={styles.plate}>
      <div className={styles.arch}>
        <MoonWindow />
        <div className={styles.portrait}>
          <BookCoverImage
            imageUrl={imageUrl}
            variant="record"
            alt={title}
            width={180}
            height={270}
            className="absolute inset-0 h-full w-full object-contain"
          >
            <div className={styles.cover} aria-hidden="true">
              <span>{title}</span>
              <svg viewBox="0 0 120 72" fill="currentColor">
                <path d="M60 0q1 12 9 15-8 3-9 15-1-12-9-15 8-3 9-15ZM33 8l3 6-3 6-3-6Zm54 0 3 6-3 6-3-6Z" />
                <g fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M68 64Q29 53 12 22M52 64Q91 53 108 22" />
                </g>
                <path d="M19 33Q7 28 7 14q12 6 12 19Zm10 11Q16 44 9 33q12 1 20 11ZM41 52Q24 56 19 46q14 0 22 6ZM35 47Q21 34 25 24q10 6 10 23ZM50 56Q36 42 40 30q11 7 10 26Zm51-23q12-5 12-19-12 6-12 19ZM91 44q13 0 20-11-12 1-20 11ZM79 52q17 4 22-6-14 0-22 6ZM85 47q14-13 10-23-10 6-10 23ZM70 56q14-14 10-26-11 7-10 26Z" />
              </svg>
            </div>
          </BookCoverImage>
        </div>
      </div>
      <div className={styles.caption} data-preview={preview}>
        {preview && <span className={styles.preview}>プレビュー</span>}
        <h2>{title}</h2>
        {(author || publishingInfo) && (
          <svg
            className={styles.flourish}
            aria-hidden="true"
            viewBox="0 0 110 12"
            fill="currentColor"
          >
            <path d="M0 6l43-1v2ZM110 6 67 5v2ZM55 0q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Zm-9 6 2-2 1 2-1 2Zm18 0-2-2-1 2 1 2Z" />
          </svg>
        )}
        {author && <p>{author}</p>}
        {publishingInfo && <small>{publishingInfo}</small>}
      </div>
      <div className={styles.desk} aria-hidden="true">
        <JournalKeeper />
      </div>
    </aside>
  );
}
