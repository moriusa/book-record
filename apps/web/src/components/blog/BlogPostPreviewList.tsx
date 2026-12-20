import { StoryCover } from "./JournalArt";
import BookshopCat from "../ui/BookshopCat";
import Link from "next/link";
import type { BlogPostPreview } from "@/lib/microcms";

function PrizeVolume({ rank }: { rank: number }) {
  return (
    <span className="small-volume story-cover prize-volume" aria-hidden="true">
      <svg viewBox="0 0 86 116" fill="currentColor">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          d="M12 102V46a31 31 0 0 1 62 0v56ZM17 106h52"
        />
        {rank === 1 ? (
          <path d="M30 30l8 5 5-11 5 11 8-5-3 12H33Zm4 14h18v2H34Z" />
        ) : (
          <path d="M43 23q2 10 10 12-8 2-10 12-2-10-10-12 8-2 10-12ZM29 35l2 4-2 4-2-4Zm28 0 2 4-2 4-2-4Z" />
        )}
        <text
          x="43"
          y="79"
          textAnchor="middle"
          fontFamily="Times New Roman, serif"
          fontWeight="bold"
          fontSize="39"
        >
          {rank}
        </text>
        {[1, -1].map((side) => (
          <g
            key={side}
            transform={side === 1 ? undefined : "translate(86 0) scale(-1 1)"}
          >
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              d="M39 91Q20 83 22 61"
            />
            <path d="M22 65q-6-7 1-14 3 7-1 14ZM23 74q-7-2-7-10 6 2 7 10ZM25 80q-1-7 4-10 1 6-4 10ZM31 86q-9 0-11-7 7 0 11 7ZM38 91q-6 4-12-1 6-4 12 1Z" />
          </g>
        ))}
        <path d="M43 87l3 5-3 5-3-5Z" />
      </svg>
    </span>
  );
}

function TurningPage() {
  return (
    <svg
      className="turning-page"
      viewBox="0 0 84 48"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fill="#b78440"
        d="M31 2q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9ZM17 10l1.5 4 3.5 1-3.5 1.5L17 21l-1.5-4.5L12 15l3.5-1Z"
      />
      <path d="M7 24q22-2 35 10 13-12 35-10l4 16q-24-2-39 7-15-9-39-7Z" />
      <path
        fill="#fff1cc"
        stroke="#a9793b"
        strokeLinejoin="round"
        d="M42 42Q29 33 9 35l3-15q18-1 30 11 12-12 30-11l3 15q-20-2-33 7Z"
      />
      <path
        fill="#fffaf0"
        stroke="#a9793b"
        strokeLinejoin="round"
        d="M42 42Q43 20 61 6l4 18Q51 29 42 42Z"
      />
      <path fill="#b45434" d="M23 21l5 1-2 15-2-3-3 2Z" />
    </svg>
  );
}

export default function BlogPostPreviewList({
  headingId,
  heading,
  posts,
  ordered = false,
}: {
  headingId: string;
  heading: string;
  posts: readonly BlogPostPreview[];
  ordered?: boolean;
}) {
  if (posts.length === 0) return null;

  const List = ordered ? "ol" : "ul";

  return (
    <section
      className={
        ordered
          ? "journal-previews journal-ranking"
          : "journal-previews journal-related"
      }
      aria-labelledby={headingId}
    >
      {!ordered && <TurningPage />}
      <h2 id={headingId} className="journal-heading">
        {ordered ? (
          <>
            <span>
              {heading}
              <small>過去30日間</small>
            </span>
            <BookshopCat pose="stargazer" />
          </>
        ) : (
          <span>{heading}</span>
        )}
      </h2>
      <List>
        {posts.map(({ id, title, description }, index) => {
          const titleId = `${headingId}-${id}`;

          return (
            <li key={id}>
              <Link
                href={`/blog/${id}`}
                aria-labelledby={titleId}
                className="group flex min-h-11 items-start justify-between gap-2.5 py-4 text-ink sm:gap-6 sm:py-5"
              >
                {ordered ? (
                  <PrizeVolume rank={index + 1} />
                ) : (
                  <StoryCover index={index} numbered />
                )}
                <div className="min-w-0 flex-1">
                  <h3
                    id={titleId}
                    className="wrap-anywhere font-serif-jp text-base leading-[1.6] font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-lg"
                  >
                    {ordered && (
                      <span className="sr-only">第{index + 1}位　</span>
                    )}
                    {title}
                  </h3>
                  {description && (
                    <p className="mt-1.5 line-clamp-2 wrap-anywhere text-sm leading-6 text-[#526158]">
                      {description}
                    </p>
                  )}
                </div>
                <svg
                  className="next-story"
                  viewBox="0 0 32 16"
                  aria-hidden="true"
                >
                  <path fill="currentColor" d="M0 8l4-3 4 3-4 3Z" />
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    d="M5 8h24l-7-6m7 6-7 6"
                  />
                </svg>
              </Link>
            </li>
          );
        })}
      </List>
    </section>
  );
}
