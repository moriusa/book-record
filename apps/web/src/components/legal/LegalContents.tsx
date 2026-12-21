"use client";

import { useEffect, useRef, useState } from "react";
import {
  RiArrowDownSLine,
  RiArrowRightLine,
  RiCloseLine,
} from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import styles from "./legal.module.css";

type Heading = { id: string; title: string };

function ContentsTitle({ count }: { count: number }) {
  return (
    <div className={styles.label}>
      <MastIcon item="contents" />
      <h2>目次</h2>
      <span>全{count}項</span>
      <svg
        className={styles.books}
        aria-hidden="true"
        viewBox="0 0 90 48"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          fill="#ffdc88"
          d="M19 5a9 9 0 1 0 10 12Q17 17 19 5ZM63 7l3 6-3 6-3-6ZM8 26l2 4-2 4-2-4Z"
        />
        <g stroke="#f5cc89" strokeWidth="1.3">
          <path fill="#af5939" d="M22 43V25h13v18Z" />
          <path fill="#26625d" d="M35 43V12h12v31Z" />
          <path fill="#754157" d="M47 43V19h11v24Z" />
          <path fill="#28485a" d="M71 43l-10-20 10-5 10 20Z" />
          <path d="M26 30h5m8-13h4m-4 21h4m8-14h3m-3 14h3m13-12 4-2m1 13 4-2M14 44h71" />
        </g>
      </svg>
    </div>
  );
}

export default function LegalContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(0);
  const desktopList = useRef<HTMLOListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const items = headings.map(({ id }) => document.getElementById(id));
    let frame = 0;
    let anchor = 0;
    const update = () => {
      frame = 0;
      let current = 0;
      for (const [index, item] of items.entries()) {
        if (!item) continue;
        if (item.getBoundingClientRect().top > anchor) break;
        current = index;
      }
      // On a tall screen several final headings can share the same scroll limit.
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1
      ) {
        const target = headings.findIndex((h) => "#" + h.id === location.hash);
        current = target >= current ? target : headings.length - 1;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      if (items[0])
        anchor = parseFloat(getComputedStyle(items[0]).scrollMarginTop) + 2;
      if (
        dialog.current?.open &&
        window.matchMedia("(min-width: 800px)").matches
      )
        dialog.current.close();
      schedule();
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("resize", measure);
    };
  }, [headings]);

  useEffect(() => {
    const list = desktopList.current;
    if (!list || list.matches(":focus-within")) return;
    const row = list.children[active].getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
    else if (row.bottom > bounds.bottom)
      list.scrollTop += row.bottom - bounds.bottom;
  }, [active]);

  function open() {
    const sheet = dialog.current;
    if (!sheet) return;
    sheet.showModal();
    const current = sheet.querySelector<HTMLElement>(
      '[aria-current="location"]',
    );
    current?.focus({ preventScroll: true });
    current?.scrollIntoView({ block: "nearest" });
  }

  const rows = headings.map(({ id, title }, index) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={index === active ? "location" : undefined}
        onClick={() => dialog.current?.close()}
      >
        <span>{String(index + 1).padStart(2, "0")}</span>
        <span>{title}</span>
        <RiArrowRightLine aria-hidden="true" />
      </a>
    </li>
  ));

  return (
    <div className={styles.contents} id="legal-contents">
      <nav aria-label="目次" className={styles.index}>
        <ContentsTitle count={headings.length} />
        <ol ref={desktopList}>{rows}</ol>
      </nav>
      <button
        type="button"
        aria-haspopup="dialog"
        className={styles.open}
        aria-label={`目次を開く、全${headings.length}項中${active + 1}項目、${headings[active].title}`}
        onClick={open}
      >
        <MastIcon item="contents" />
        目次を開く
        <span className={styles.track} aria-hidden="true">
          {headings.map(({ id }, i) => (
            <span
              key={id}
              className={
                i === active
                  ? styles.star
                  : i < active
                    ? styles.past
                    : undefined
              }
            />
          ))}
        </span>
        <span className={styles.count}>
          {active + 1} / {headings.length}
        </span>
        <RiArrowDownSLine aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className={styles.sheet}
        aria-label="目次"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div>
          <ContentsTitle count={headings.length} />
          <ol>{rows}</ol>
          <button type="button" onClick={() => dialog.current?.close()}>
            <RiCloseLine aria-hidden="true" />
            閉じる
          </button>
        </div>
      </dialog>
    </div>
  );
}
