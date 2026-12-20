import Link from "next/link";
import { RiArrowUpLine, RiGithubFill, RiTwitterXLine } from "react-icons/ri";
import { Brand, discoverLinks, supportLinks } from "./Bookends";

function NightShelf() {
  return (
    <svg className="night-shelf" aria-hidden="true" viewBox="0 0 300 106">
      <g fill="#f0cf92">
        <path d="M63 8a18 18 0 1 0 18 24Q60 31 63 8M22 31q1 8 7 9-6 1-7 10-1-9-7-10 6-1 7-9M115 16l2 7 5 2-5 2-2 7-2-7-5-2 5-2Z" />
        <circle cx="153" cy="11" r="1.6" />
        <circle cx="90" cy="49" r="1.4" />
        <path className="night-comet" d="M119 46Q150 35 182 13Q164 32 119 46" />
      </g>
      <path fill="#427064" d="M0 94Q40 30 104 74Q158 27 227 90Z" />
      <path fill="#204e47" d="M0 98Q77 45 180 95Q239 62 300 98Z" />
      <path
        d="M12 79Q44 38 102 73m3 0q32-28 79-10"
        fill="none"
        stroke="#d4bd83"
      />
      <path fill="#0a302e" d="M0 83h300v19H0Z" />
      <path d="M36 86h68m-88 7h57m12 0h39m-6-7h22" stroke="#81a495" />
      <path d="M45 86h17m3 4h9m-24 4h13" stroke="#f3d394" strokeWidth="2" />
      <g
        stroke="#e6cd99"
        strokeWidth="1.3"
        fill="#102829"
        strokeLinejoin="round"
      >
        <path
          d="M216 88C247 103 277 96 272 75Q270 65 259 69"
          strokeWidth="12"
          fill="none"
        />
        <path
          d="M216 88C247 103 277 96 272 75Q270 65 259 69"
          stroke="#102829"
          strokeWidth="9"
          fill="none"
        />
        <path
          d="M272 75Q270 65 259 69"
          stroke="#f5e6bf"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path d="M190 101Q182 86 206 56Q193 50 195 39L196 20L209 32Q217 29 225 32L239 20L238 41Q239 52 228 57Q252 88 241 101Z" />
        <path d="M195 45l-13-3m15 7-13 1m52-6 12-4m-12 8h12" />
      </g>
      <path fill="#c65739" d="M204 55q12 4 26 0l2 5q-12 6-30 0Z" />
      <path stroke="#eaca8c" strokeWidth="2" d="M0 103h300" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="site-endpaper">
        <div className="site-colophon">
          <Brand />
          <NightShelf />
        </div>
        <nav aria-label="フッターナビゲーション">
          <FooterLinkGroup label="ガイド・お知らせ" links={discoverLinks} />
          <FooterLinkGroup label="サポート" links={supportLinks} />
        </nav>
        <a href="#page-top" className="site-return" aria-label="ページの先頭へ">
          <RiArrowUpLine aria-hidden="true" />
          <span>上へ</span>
        </a>
        <div className="site-copyright">
          <small>© {new Date().getFullYear()} つみほん</small>
          <div>
            <span>運営・開発</span>
            <a
              href="https://x.com/tsumihon_dev"
              target="_blank"
              rel="noreferrer"
              aria-label="つみほんのXを開く"
            >
              <RiTwitterXLine aria-hidden="true" />
            </a>
            <a
              href="https://github.com/moriusa/book-record"
              target="_blank"
              rel="noreferrer"
              aria-label="つみほんのGitHubリポジトリを開く"
            >
              <RiGithubFill aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLinkGroup({
  label,
  links,
}: {
  label: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div>
      <h2>{label}</h2>
      <ul>
        {links.map(({ href, label: linkLabel }) => (
          <li key={href}>
            <Link href={href}>{linkLabel}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
