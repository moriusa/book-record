"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { RiCloseLine } from "react-icons/ri";
import { useAuth } from "../providers/AuthProvider";
import BookshopCat from "../ui/BookshopCat";
import AuthButton from "../ui/AuthButton";
import LoginButton from "../ui/LoginButton";
import { Brand, discoverLinks, supportLinks } from "./Bookends";
import MastIcon from "./MastIcon";
import "./bookends.css";

const home = { href: "/", label: "ホーム" } as const;
const search = { href: "/books/search", label: "本を探す" } as const;
const shelf = { href: "/bookshelf", label: "本棚" } as const;
const stats = { href: "/bookshelf/stats", label: "振り返り" } as const;
const memberItems = [home, shelf, search, stats];
const guestItems = [
  home,
  { href: "/guides", label: "使い方" },
  search,
  { href: "/blog", label: "ブログ" },
] as const;
const libraryLinks = [
  { href: "/bookshelf/lists", label: "リスト" },
  { href: "/bookshelf/collections", label: "本10選" },
] as const;

function inSection(path: string, href: string) {
  if (
    href === shelf.href &&
    (path === stats.href || path.startsWith(stats.href + "/"))
  )
    return false;
  if (
    href === search.href &&
    path.startsWith("/books/") &&
    path.endsWith("/register")
  )
    return true;
  return path === href || path.startsWith(href + "/");
}

export default function Header() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const contents = useRef<HTMLDialogElement>(null);
  const [showContents, setShowContents] = useState(false);

  useLayoutEffect(() => {
    if (showContents) contents.current?.showModal();
  }, [showContents]);

  const items = user ? memberItems : guestItems;
  const shortcuts = user ? [...memberItems, ...libraryLinks] : [home, search];
  const sections = [
    { label: "ガイド・お知らせ", links: discoverLinks },
    { label: "サポート", links: supportLinks },
  ];
  // Match a list or collection before its parent bookshelf.
  const active = [
    ...(user ? libraryLinks : []),
    ...items,
    ...discoverLinks,
    ...supportLinks,
  ].find(({ href }) => inSection(pathname, href));
  const current = (href: string) =>
    pathname === href ? "page" : active?.href === href ? "location" : undefined;
  const inContents =
    !items.some(({ href }) => inSection(pathname, href)) &&
    sections.some(({ links }) =>
      links.some(({ href }) => inSection(pathname, href)),
    );

  return (
    <header className="site-head">
      <div className="site-mast" data-member={Boolean(user)}>
        <Brand />
        <nav aria-label="メインナビゲーション" className="site-nav">
          {items.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={
                pathname === href
                  ? "page"
                  : inSection(pathname, href)
                    ? "location"
                    : undefined
              }
            >
              <MastIcon item={href} />
              {label}
            </Link>
          ))}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="site-contents"
            aria-current={inContents ? "location" : undefined}
            onClick={() => setShowContents(true)}
          >
            <MastIcon item="contents" />
            目次
          </button>
        </nav>
        <div className="site-account">
          {!isLoading &&
            (user ? (
              <AuthButton compact />
            ) : (
              <LoginButton
                className="site-signin"
                label={
                  <>
                    <MastIcon item="login" />
                    ログイン
                  </>
                }
              />
            ))}
        </div>
      </div>

      <dialog
        className="site-contents"
        id="site-contents"
        ref={contents}
        aria-labelledby={showContents ? "contents-title" : undefined}
        onClose={() => setShowContents(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) contents.current?.close();
        }}
      >
        {showContents && (
          <div className="contents-sheet">
            <div className="contents-title">
              <svg aria-hidden="true" viewBox="0 0 108 60" fill="currentColor">
                <path d="M41 7a19 19 0 1 0 21 25Q39 34 41 7" />
                <path d="M15 12q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8M73 9q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10" />
                <circle cx="57" cy="12" r="1.5" />
                <circle cx="91" cy="28" r="1.5" />
                <circle cx="16" cy="43" r="1.5" />
                <path d="M43 54Q76 49 104 29Q83 48 43 54" />
              </svg>
              <h2 id="contents-title" tabIndex={-1}>
                目次
              </h2>
              <BookshopCat pose="contents" />
              <button
                type="button"
                aria-label="目次を閉じる"
                onClick={() => contents.current?.close()}
              >
                <RiCloseLine aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="サイト内の目次">
              <section className="contents-library">
                <div className="contents-account">
                  <h3>{user ? "わたしの書斎" : "つみほん"}</h3>
                  {user && (
                    <AuthButton onLoggedOut={() => contents.current?.close()} />
                  )}
                </div>
                <ul>
                  {shortcuts.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={current(href)}
                        onClick={() => contents.current?.close()}
                      >
                        <MastIcon item={href} />
                        <span>{label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              {sections.map(({ label, links }) => (
                <section key={label} className="contents-index">
                  <h3>{label}</h3>
                  <ul>
                    {links.map(({ href, label: name }) => (
                      <li key={href}>
                        <Link
                          href={href}
                          aria-current={current(href)}
                          onClick={() => contents.current?.close()}
                        >
                          <MastIcon item={href} />
                          <span>{name}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </nav>
            <div className="contents-actions">
              <button
                className="contents-dismiss"
                type="button"
                onClick={() => contents.current?.close()}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                >
                  <path d="m4 10 8 6 8-6" stroke="currentColor" strokeWidth="1.8" />
                  <path
                    d="M12 2q.6 4 4 5-3.4 1-4 5-.6-4-4-5 3.4-1 4-5"
                    fill="var(--site-gold)"
                  />
                </svg>
                目次を閉じる
              </button>
            </div>
          </div>
        )}
      </dialog>
    </header>
  );
}
