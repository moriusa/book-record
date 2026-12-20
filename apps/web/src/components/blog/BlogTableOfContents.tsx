"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { RiArrowDownSLine, RiArrowRightSLine } from "react-icons/ri";

type Heading = { id: string; level: 2 | 3; text: string };

const mobilePreviewCount = 4;

function NightStation() {
  return (
    <svg
      className="toc-station"
      aria-hidden="true"
      viewBox="0 0 148 74"
      fill="#ffdc93"
    >
      <path d="M48 7a10 10 0 1 0 11 13Q46 21 48 7ZM22 17l1.5 5L27 24l-3.5 2-1.5 5-1.5-5-4-2 4-2ZM119 6l1 4 4 1-4 2-1 4-1-4-4-2 4-1Z" />
      <circle cx="8" cy="37" r="1" />
      <circle cx="73" cy="13" r="1.4" />
      <circle cx="104" cy="20" r="1" />
      <circle cx="135" cy="25" r="1" />
      <path
        fill="var(--leaf)"
        opacity=".64"
        d="M0 70Q27 41 56 46L94 31l27 8 27-12v47H0Z"
      />
      <path fill="#0b302f" d="M0 74Q18 55 40 56l40-6 68-10v34Z" />
      <path
        fill="#09252a"
        d="M8 70l8-15h-4l8-17 8 17h-4l8 15ZM119 65l9-20h-4l9-22 9 22h-4l10 20Z"
      />
      <g stroke="#f6d492" strokeWidth="1.3" strokeLinejoin="round">
        <path fill="#1c3942" d="M52 66V44h63v22Z" />
        <path fill="#96453a" d="M45 45l9-11h59l9 11Z" />
        <path fill="#193440" d="M70 66V36l13-12 13 12v30Z" />
        <path fill="#ad5240" d="M64 39l19-19 19 19h-6L83 27 70 39Z" />
        <path fill="#f9ce81" d="M77 66V51h12v15M57 50h8v9h-8ZM101 50h8v9h-8Z" />
        <path stroke="#795334" d="M83 51v15M57 54h8m36 0h8" />
        <circle cx="83" cy="40" r="5.4" fill="#fff1bc" />
        <path stroke="#253948" fill="none" d="M83 36v4l3 1" />
        <path d="M36 66V45M27 66h99" />
        <path d="M32 40h8l-1 7h-6Z" />
      </g>
      <path fill="#0a212a" d="M0 69h148v5H0Z" />
    </svg>
  );
}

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
  const listRef = useRef<HTMLOListElement>(null);
  const firstRevealedLink = useRef<HTMLAnchorElement>(null);
  const toggleButton = useRef<HTMLButtonElement>(null);
  const sections = useMemo(
    () => headings.filter((heading) => heading.level === 2),
    [headings],
  );

  useEffect(() => {
    if (variant !== "mobile") return;
    const article = document.getElementById("blog-article-content");
    // Chapter links are part of the CMS markup. Keep the native hash jump and
    // reveal the corresponding stop even when reading from a deep link.
    const onReturn = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const id =
        target.closest<HTMLAnchorElement>(".chapter-return")?.dataset.chapter;
      if (!id) return;
      const index = sections.findIndex((chapter) => chapter.id === id);
      if (index < 0) return;
      setActiveId(id);
      if (index >= mobilePreviewCount) setExpanded(true);
    };
    article?.addEventListener("click", onReturn);
    return () => article?.removeEventListener("click", onReturn);
  }, [sections, variant]);

  useEffect(() => {
    if (variant !== "mobile") return;
    if (activeId) {
      const frame = requestAnimationFrame(() => {
        const row = listRef.current?.querySelector<HTMLAnchorElement>(
          '[aria-current="location"]',
        );
        row?.focus({ preventScroll: true });
        row?.scrollIntoView({ block: "nearest" });
      });
      return () => cancelAnimationFrame(frame);
    }
    if (toggleButton.current !== document.activeElement) return;
    if (expanded) {
      const first = firstRevealedLink.current;
      first?.focus({ preventScroll: true });
      if (first && first.getBoundingClientRect().top > window.innerHeight / 2) {
        first.scrollIntoView({ block: "center" });
      }
    } else {
      const toggle = toggleButton.current;
      if (toggle && toggle.getBoundingClientRect().top < 0) {
        toggle.scrollIntoView({ block: "center" });
      }
    }
  }, [expanded, activeId, variant]);

  useEffect(() => {
    if (variant !== "desktop") return;

    const elements = sections
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    if (!elements.length) return;
    let frame = 0;
    let anchor = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let current: string | null = null;
        for (const element of elements) {
          if (element.getBoundingClientRect().top > anchor) break;
          current = element.id;
        }
        setActiveId(current);
      });
    };
    const measure = () => {
      // A hash jump can land a fraction of a pixel below the scroll margin.
      anchor = parseFloat(getComputedStyle(elements[0]).scrollMarginTop) + 1;
      update();
    };
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [sections, variant]);

  // Follow the current chapter inside a long desktop index without moving the page.
  useEffect(() => {
    if (variant !== "desktop") return;
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>(
      '[aria-current="location"]',
    );
    if (!list || !current || list.querySelector(":focus-visible")) return;
    const row = current.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
    else if (row.bottom > bounds.bottom)
      list.scrollTop += row.bottom - bounds.bottom;
  }, [activeId, variant]);

  if (sections.length === 0) return null;

  const desktop = variant === "desktop";
  const canExpand = !desktop && sections.length > 5;
  const visibleSections =
    canExpand && !expanded ? sections.slice(0, mobilePreviewCount) : sections;
  const contents = (
    <nav
      id={desktop ? undefined : "article-toc"}
      tabIndex={desktop ? undefined : -1}
      aria-label="記事の目次"
      className={`journal-toc ${
        desktop
          ? "sticky top-24 max-h-[calc(100dvh-7rem)] toc-desktop"
          : "toc-mobile mt-6 sm:mt-8 lg:hidden"
      }`}
    >
      <div className="toc-title">
        <p>記事の目次</p>
        <span>全{sections.length}章</span>
        <NightStation />
      </div>
      <ol ref={listRef} id={listId}>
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
                onClick={desktop ? undefined : () => setActiveId(null)}
                aria-current={active ? "location" : undefined}
                className="toc-link"
              >
                <span className="journal-folio" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">{text}</span>
                {!desktop && <RiArrowRightSLine aria-hidden="true" />}
              </a>
            </li>
          );
        })}
      </ol>
      {canExpand && (
        <button
          ref={toggleButton}
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            setActiveId(null);
            setExpanded(!expanded);
          }}
          className="toc-toggle"
        >
          {expanded
            ? "目次を折りたたむ"
            : `残りの${sections.length - mobilePreviewCount}章を見る`}
          <RiArrowDownSLine aria-hidden="true" />
        </button>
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
