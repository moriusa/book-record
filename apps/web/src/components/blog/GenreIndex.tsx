import Link from "next/link";
import { RiArrowRightSLine } from "react-icons/ri";
import { blogCategories } from "@/data/blogCategories";
import { binding, type Genre } from "./JournalArt";

// One detail from each genre's opening illustration, cut down to bookmark size.
const motifs = {
  bookshelf: (
    <g>
      <path d="M3 35h42v4H3ZM6 11h8v22H6Zm10-5h9v27h-9Zm11 5 8-2 7 22-8 2Z" />
      <path
        stroke="var(--silk)"
        strokeWidth="2"
        d="M8 16h4m6-5h5m-5 17h5m8-12 4-1m-1 11 4-1"
      />
    </g>
  ),
  "reading-log": (
    <g>
      <path d="M8 26h13v4q5 2 5 10H3q0-8 5-10Zm-1-5h15v3H7Z" />
      <path d="M17 19Q21 5 45 2l-6 10-7 2 4 2q-6 5-16 5Z" />
      <path stroke="var(--silk)" strokeWidth="1.6" d="M18 21 36 9" />
      <path stroke="currentColor" strokeWidth="2" d="M14 23 19 19" />
      <path fill="var(--silk)" d="m14 30 4 5-4 4-4-4Z" />
    </g>
  ),
  "reading-habits": (
    <g>
      <path d="M7 2h34v4H7Zm0 35h34v4H7Zm9-25h16l-8 8Zm-2 22 10-8 10 8Z" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        d="M12 6q0 9 9 15-9 6-9 16M36 6q0 9-9 15 9 6 9 16"
      />
      <path stroke="currentColor" strokeWidth="2" d="M24 19v9" />
    </g>
  ),
  "book-reviews": (
    <g>
      <path d="M23 2v23H7Zm4 7 14 16H27ZM4 28h40l-8 7H12Z" />
      <path
        d="M4 39q5-3 10 0t10 0 10 0 10 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
    </g>
  ),
  literature: (
    <g>
      <path d="M2 15 24 2l22 13Zm5 3h34v3H7Zm3 4h5v12h-5Zm12 0h4v12h-4Zm11 0h5v12h-5ZM4 36h40v4H4Z" />
      <path fill="var(--silk)" d="M24 6l4 6h-8Z" />
    </g>
  ),
  "reading-tools": (
    <g fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M29 9V4H6v35h23v-9M11 11h8m-8 6h5m-5 6h5m-5 6h8" />
      <circle cx="29" cy="19" r="10" />
      <path d="M36 27l8 10" strokeWidth="5" />
    </g>
  ),
  "reading-life": (
    <g>
      <path d="M6 15h29q0 19-14 19T6 15ZM3 36h38l-5 4H8Z" />
      <path
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        d="M34 18q10-3 8 4-1 6-12 6M16 11c-5-4 5-6 1-10m8 10c-5-4 5-6 1-10"
      />
      <path fill="var(--silk)" d="M20 29q-9-6-5-9 3-2 5 1 2-3 5-1 4 3-5 9Z" />
    </g>
  ),
  tsumihon: (
    <g>
      <path d="M8 3h32v6H8ZM7 12h34l4 9H3ZM7 24h34v16H7Z" />
      <path fill="var(--silk)" d="M11 27h14v9H11Zm18 0h8v13h-8Z" />
      <path d="M13 31h2v5h-2Zm4-2h2v7h-2Zm3 2 2-1 2 5-2 1Z" />
      <path
        stroke="var(--silk)"
        strokeWidth="3"
        d="M15 11l-2 11m11-11v11m9-11 2 11"
      />
    </g>
  ),
} satisfies Record<Genre["slug"], React.ReactElement>;

function GenreBookmark({ slug }: { slug: Genre["slug"] }) {
  return (
    <svg
      className="genre-bookmark"
      viewBox="0 0 64 92"
      fill="currentColor"
      aria-hidden="true"
    >
      <path fill="var(--silk)" d="M0 0h64v92L32 78 0 92Z" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        d="M5 0v84l27-12 27 12V0M10 16h14m16 0h14"
      />
      <path d="M32 9q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Z" />
      <g transform="translate(8 25)">{motifs[slug]}</g>
    </svg>
  );
}

export default function GenreIndex({ current }: { current?: Genre }) {
  return (
    <ul className="journal-genres">
      {blogCategories.map((genre) => {
        const label = (
          <>
            <GenreBookmark slug={genre.slug} />
            <div>
              {genre.name}
              <small>{genre.description}</small>
            </div>
          </>
        );
        if (genre.slug === current?.slug) {
          return (
            <li
              key={genre.slug}
              className="genre-entry"
              aria-current="page"
              style={binding(genre)}
            >
              {label}
              <svg
                className="genre-check"
                viewBox="0 0 32 32"
                fill="currentColor"
                aria-hidden="true"
              >
                <circle cx="15" cy="17" r="11" />
                <path
                  d="m9.5 17 3.6 3.6 7.4-7.6"
                  fill="none"
                  stroke="var(--cloth)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M26 0q.7 5 5 6-4.3 1-5 6-.7-5-5-6 4.3-1 5-6ZM4 4l1 3 2 1-2 1-1 3-1-3-2-1 2-1Z" />
              </svg>
            </li>
          );
        }
        return (
          <li key={genre.slug}>
            <Link
              className="genre-entry"
              href={`/blog/category/${genre.slug}`}
              style={binding(genre)}
            >
              {label}
              <RiArrowRightSLine aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
