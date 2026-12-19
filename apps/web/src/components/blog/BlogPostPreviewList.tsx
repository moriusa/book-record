import Link from "next/link";
import { RiArrowRightSLine } from "react-icons/ri";
import type { BlogPostPreview } from "@/lib/microcms";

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
      className="relative mt-10 border-t border-[#849487]/55 pt-4 before:absolute before:-top-px before:left-0 before:h-0.5 before:w-9 before:bg-[#b56d48] sm:mt-14 sm:pt-5"
      aria-labelledby={headingId}
    >
      <h2
        id={headingId}
        className="font-serif-jp text-xl font-semibold text-[#20372f] sm:text-2xl"
      >
        {heading}
      </h2>
      <List className="mt-2 divide-y divide-[#849487]/35 border-b border-[#849487]/35 sm:mt-3">
        {posts.map(({ id, title, description }) => {
          const titleId = `${headingId}-${id}`;

          return (
            <li key={id}>
              <Link
                href={`/blog/${id}`}
                aria-labelledby={titleId}
                className="group flex min-h-11 items-start justify-between gap-2.5 py-4 text-[#20372f] sm:gap-6 sm:py-5"
              >
                <div className="min-w-0">
                  <h3
                    id={titleId}
                    className="wrap-anywhere font-serif-jp text-base leading-[1.6] font-semibold underline-offset-4 group-hover:underline group-focus-visible:underline sm:text-lg"
                  >
                    {title}
                  </h3>
                  {description && (
                    <p className="mt-1.5 line-clamp-2 wrap-anywhere text-sm leading-6 text-[#526158]">
                      {description}
                    </p>
                  )}
                </div>
                <RiArrowRightSLine
                  className="mt-1 shrink-0 text-lg text-[#526158] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </List>
    </section>
  );
}
