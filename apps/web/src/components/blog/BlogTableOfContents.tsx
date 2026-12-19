"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RiArrowDownSLine, RiArrowRightSLine } from "react-icons/ri";

type Heading = { id: string; level: 2 | 3; text: string };

const mobilePreviewCount = 4;

export default function BlogTableOfContents({
  headings,
  variant,
}: {
  headings: Heading[];
  variant: "mobile" | "desktop";
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const firstRevealedLink = useRef<HTMLAnchorElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const sections = headings.filter((heading) => heading.level === 2);

  useEffect(() => {
    if (expanded) {
      firstRevealedLink.current?.focus();
    } else if (toggleButton.current === document.activeElement) {
      toggleButton.current?.scrollIntoView({ block: "center" });
    }
  }, [expanded]);

  useEffect(() => {
    if (variant !== "desktop") return;

    const elements = headings
      .filter((heading) => heading.level === 2)
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let current: string | null = null;
        for (const element of elements) {
          if (element.getBoundingClientRect().top > 96) break;
          current = element.id;
        }
        setActiveId(current);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [headings, variant]);

  if (sections.length === 0) return null;

  const desktop = variant === "desktop";
  const canExpand = !desktop && sections.length > 5;
  const visibleSections =
    canExpand && !expanded ? sections.slice(0, mobilePreviewCount) : sections;
  const contents = (
    <nav
      aria-label="目次"
      className={`border-t border-[#849487]/55 pt-3 before:absolute before:top-0 before:left-0 before:h-0.5 before:w-7 before:bg-[#b56d48] ${
        desktop
          ? "sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain"
          : "relative mt-6 border-b pb-1 sm:mt-8 lg:hidden"
      }`}
    >
      <p className="font-serif-jp text-base font-semibold text-[#20372f]">
        目次
      </p>
      <ol
        id={listId}
        className={desktop ? "mt-3" : "mt-1 divide-y divide-[#849487]/25"}
      >
        {visibleSections.map(({ id, text }, index) => {
          const active = activeId === id;
          return (
            <li key={id}>
              <a
                ref={
                  canExpand && index === mobilePreviewCount
                    ? firstRevealedLink
                    : undefined
                }
                href={`#${id}`}
                aria-current={active ? "location" : undefined}
                className={`flex items-start justify-between gap-3 wrap-anywhere underline-offset-4 hover:underline focus-visible:-outline-offset-2 ${
                  desktop
                    ? `border-s-2 py-1.5 ps-3 pe-1 text-sm leading-6 ${active ? "border-[#b56d48] font-semibold text-[#20372f]" : "border-[#849487]/30 text-[#40584e]"}`
                    : "min-h-11 py-2.5 text-sm leading-6 text-[#20372f]"
                }`}
              >
                <span className="min-w-0">{text}</span>
                {!desktop && (
                  <RiArrowRightSLine
                    className="mt-1 shrink-0 text-base text-[#526158]"
                    aria-hidden="true"
                  />
                )}
              </a>
            </li>
          );
        })}
      </ol>
      {canExpand && (
        <div className="flex justify-end border-t border-[#849487]/25">
          <button
            ref={toggleButton}
            type="button"
            aria-expanded={expanded}
            aria-controls={listId}
            onClick={(event) => {
              if (expanded) event.currentTarget.focus({ preventScroll: true });
              setExpanded(!expanded);
            }}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-[#40584e] underline decoration-[#849487] underline-offset-4 hover:text-[#20372f]"
          >
            {expanded ? "目次を折りたたむ" : "目次をすべて見る"}
            <RiArrowDownSLine
              className={`shrink-0 text-base ${expanded ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </nav>
  );

  return desktop ? (
    <div className="col-start-2 row-start-3 hidden pt-10 lg:block">
      {contents}
    </div>
  ) : (
    contents
  );
}
