"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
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
            onClick={() => contents.current?.showModal()}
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
              <LoginButton className="site-signin" />
            ))}
        </div>
      </div>

      <dialog
        className="site-contents"
        id="site-contents"
        ref={contents}
        aria-labelledby="contents-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) contents.current?.close();
        }}
      >
        <div>
          <div className="contents-title">
            <svg aria-hidden="true" viewBox="0 0 104 58" fill="currentColor">
              <path d="M42 8a20 20 0 1 0 20 27Q40 35 42 8M17 6q1 8 6 9-5 1-6 9-1-8-6-9 5-1 6-9M74 20q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10" />
              <circle cx="88" cy="12" r="2" />
              <circle cx="13" cy="42" r="1.5" />
              <path d="M51 50q18-3 47-17-22 14-47 17" />
            </svg>
            <h2 id="contents-title">目次</h2>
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
              <h3>{user ? "わたしの書斎" : "つみほん"}</h3>
              <ul>
                {shortcuts.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={current(href)}
                      onClick={() => contents.current?.close()}
                    >
                      <MastIcon item={href} />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            {sections.map(({ label, links }) => (
              <section key={label}>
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
          {user && (
            <div className="contents-account">
              <AuthButton onLoggedOut={() => contents.current?.close()} />
            </div>
          )}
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
      </dialog>
    </header>
  );
}
