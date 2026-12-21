import Link from "next/link";
import { RiGithubFill, RiTwitterXLine } from "react-icons/ri";
import { Brand, discoverLinks, supportLinks } from "./Bookends";
import MastIcon from "./MastIcon";

function NightWindow() {
  return (
    <svg className="night-window" aria-hidden="true" viewBox="0 0 360 146">
      <defs>
        <clipPath id="foot-window">
          <path d="M7 138V84C7-14 353-14 353 84V138Z" />
        </clipPath>
        <path
          id="foot-fir"
          d="M0 0-6 18h3l-7 14h5l-8 15h11v7h4v-7h11L5 32h5L3 18h3Z"
        />
        <path
          id="foot-star"
          d="M0-7Q1-1 5 0Q1 1 0 7Q-1 1-5 0Q-1-1 0-7"
        />
      </defs>
      <g clipPath="url(#foot-window)">
        <path fill="#134641" d="M0 0h360v140H0z" />
        <g fill="#f9d58d">
          <path d="M87 28a16 16 0 1 0 17 21Q83 52 87 28" />
          <use href="#foot-star" x="130" y="34" />
          <use href="#foot-star" x="236" y="43" />
          <use href="#foot-star" transform="translate(56 59) scale(.65)" />
          <use href="#foot-star" transform="translate(173 54) scale(.65)" />
          <circle cx="144" cy="58" r="1.2" />
          <circle cx="205" cy="24" r="1.2" />
          <circle cx="265" cy="37" r="1.3" />
          <circle cx="308" cy="60" r="1.3" />
          <path className="night-comet" d="M155 46Q175 33 202 29Q179 35 155 46" />
        </g>
        <path
          fill="#437568"
          d="M0 96Q40 62 88 84L142 63L156 67L206 44L252 75L300 64L360 81V122H0Z"
        />
        <path
          fill="#93ae91"
          d="M156 67L206 44L232 62L205 50L197 57L194 54ZM89 84L142 63L161 70L142 67Z"
        />
        <path fill="#245950" d="M0 92Q89 64 173 92Q249 52 360 76V120H0Z" />
        <path fill="#387167" d="M0 110H360V140H0Z" />
        <path
          stroke="#90b3a0"
          d="M37 115h26m14 9h44m8-6h25m-19 11h44m-21-15h28m-19 8h33M52 128h17"
        />
        <path stroke="#f5c876" strokeWidth="2" d="M82 114h21m-16 5h9m-3 5h16m-31 6h18" />

        {/* The last train crosses the lake towards the light in the study. */}
        <path
          fill="#0b302e"
          d="M0 89H185V110H166a14 14 0 0 0-28 0h-6a14 14 0 0 0-28 0h-6a14 14 0 0 0-28 0h-6a14 14 0 0 0-28 0H0Z"
        />
        <path stroke="#dfba72" strokeWidth="1.5" d="M0 89H174" />
        <g fill="#0a2727">
          <path d="M0 74h58v12H0ZM61 74h37v12H61ZM102 72h13v5h14q5 0 5 6l4 3h-36Z" />
          <path d="M100 70h17v3h-17zm21-1h9l-2 9h-5Z" />
          <circle cx="109" cy="85" r="3.5" />
          <circle cx="123" cy="85" r="3.5" />
          <circle cx="132" cy="86" r="2.5" />
        </g>
        <path stroke="#ffdc8b" strokeWidth="5" strokeDasharray="5 3" d="M30 80h27m8 0h30m11-2h5" />
        <path fill="#f5d89c" d="M133 79h3v4h-3Z" />
        <path fill="#aec3a5" d="M126 67Q121 60 113 62T99 62Q105 68 115 65Q120 64 126 67" />
        <g fill="#143d38">
          <use href="#foot-fir" transform="translate(185 63) scale(.72)" />
          <use href="#foot-fir" transform="translate(239 59) scale(.74)" />
          <use href="#foot-fir" transform="translate(305 55) scale(1.12)" />
          <path d="M132 110Q185 83 230 90Q297 68 360 80V116Z" />
        </g>
        <path fill="#0c2d2b" d="M193 95V81L205 68H222L232 81V95ZM221 73V59H226V77Z" />
        <path fill="#d27949" d="M189 81L205 65H224L237 81H217L205 70L194 81Z" />
        <path fill="#ffe099" d="M201 94V87a3.5 3.5 0 0 1 7 0v7ZM215 84h5v6h-5zm8 0h5v6h-5Z" />
        <circle fill="#ffe099" cx="205" cy="77" r="2.3" />
        <path fill="#dcaf67" d="M201 94h7q-13 4-1 6 18 3-7 10 14-7 0-8-14-2 1-8" />

        <g fill="#092726">
          <use href="#foot-fir" transform="translate(23 49) scale(1.65)" />
          <use href="#foot-fir" transform="translate(49 88) scale(.96)" />
          <use href="#foot-fir" transform="translate(337 52) scale(1.6)" />
          <path d="M0 112Q57 116 78 138H0ZM173 138Q277 103 360 106V138Z" />
        </g>
        <g
          transform="translate(56 36)"
          strokeLinejoin="round"
          stroke="#e6cd99"
          strokeWidth="1.4"
        >
          <g fill="none" strokeLinecap="round">
            <path d="M232 91C261 103 283 85 272 71Q267 65 259 69" strokeWidth="12" />
            <path d="M232 91C261 103 283 85 272 71Q267 65 259 69" stroke="#102829" strokeWidth="9" />
            <path d="M272 71Q267 65 259 69" stroke="#f5e6bf" strokeWidth="9" />
          </g>
          <path fill="#102829" d="M190 103Q182 86 206 56Q193 50 195 39L196 20L209 32Q217 29 225 32L239 20L238 41Q239 52 228 57Q252 88 241 103Z" />
          <path d="M195 45l-13-3m15 7-13 1m52-6 12-4m-12 8h12" />
          <path fill="#ce5a38" stroke="none" d="M204 55q13 5 26 0l3 6q-16 6-32 0Z" />
        </g>
      </g>
      <g fill="none" stroke="currentColor">
        <path d="M7 138V84C7-14 353-14 353 84V138" />
        <path strokeWidth="2" d="M2 138V84C2-21 358-21 358 84V138M0 138H360" />
        <path d="M12 143h336" />
      </g>
      <g fill="currentColor">
        <use href="#foot-star" x="24" y="23" />
        <use href="#foot-star" x="336" y="23" />
        <circle cx="38" cy="14" r="1.6" />
        <circle cx="322" cy="14" r="1.6" />
      </g>
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="site-endpaper">
        <div className="site-colophon">
          <Brand />
          <NightWindow />
        </div>
        <nav aria-label="フッターナビゲーション">
          <FooterLinkGroup label="ガイド・お知らせ" links={discoverLinks} />
          <FooterLinkGroup label="サポート" links={supportLinks} />
        </nav>
        <a href="#page-top" className="site-return" aria-label="ページの先頭へ">
          <svg
            viewBox="0 0 28 28"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 4h18M6 16l8-8 8 8M14 8v17" />
          </svg>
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
  links: typeof discoverLinks | typeof supportLinks;
}) {
  return (
    <div>
      <h2>{label}</h2>
      <ul>
        {links.map(({ href, label: linkLabel }) => (
          <li key={href}>
            <Link href={href}>
              <MastIcon item={href} />
              <span>{linkLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
