import Image from "next/image";
import BookshopCat from "./BookshopCat";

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
    <aside aria-label={label} className="record-form-plate">
      <div className="record-form-portrait">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(min-width: 860px) 168px, 76px"
            className="object-contain"
          />
        ) : (
          <div className="record-form-cover" aria-hidden="true">
            <span>{title}</span>
            <svg viewBox="0 0 160 94" fill="currentColor">
              <path d="M100 9a17 17 0 1 0 19 23 20 20 0 0 1-19-23M40 21q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8M71 6l2 5-2 5-2-5zm63 36 2 5-2 5-2-5Z" />
              <path d="M0 48Q30 38 85 69Q124 50 160 62V94H0" fill="#578580" />
              <path d="M0 85Q23 57 68 73Q125 84 160 50V94H0" fill="#143837" />
              <path
                d="M0 82Q30 55 80 74T160 66"
                stroke="currentColor"
                fill="none"
              />
            </svg>
          </div>
        )}
      </div>
      <div className="record-form-caption">
        <h2>{title}</h2>
        {author && <p>{author}</p>}
        {publishingInfo && <small>{publishingInfo}</small>}
      </div>
      <div className="record-form-rest" aria-hidden="true">
        <BookshopCat pose="nap" />
      </div>
      {preview && <span className="record-form-preview">プレビュー</span>}
    </aside>
  );
}
