import Link from "next/link";

export const discoverLinks = [
  { href: "/blog", label: "ブログ" },
  { href: "/reading-quiz", label: "読書タイプ診断" },
  { href: "/guides", label: "つみほんの使い方" },
  { href: "/updates", label: "更新履歴" },
] as const;

export const supportLinks = [
  { href: "/faq", label: "よくある質問" },
  { href: "/contact", label: "お問い合わせ" },
  { href: "/privacy", label: "プライバシーポリシー" },
  { href: "/terms", label: "利用規約" },
] as const;

export function Brand() {
  return (
    <Link href="/" className="site-brand" aria-label="つみほん ホーム">
      <svg
        className="brand-mark"
        viewBox="7 5 114 117"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="64" cy="55" r="47" fill="#e7cc91" />
        <path
          transform="translate(64 22) scale(7.5)"
          fill="#102f39"
          d="M0-1Q.13-.13 .8 0Q.13.13 0 1Q-.13.13-.8 0Q-.13-.13 0-1"
        />
        <g transform="translate(-1 1) rotate(-9 64 60)">
          <path
            d="M23 74Q23 66 29 55L32 26L50 36Q64 32 78 36L96 26L99 55Q105 66 105 74L101 94H27Z"
            fill="#102f39"
          />
          <path d="M36 34L44 39L35 45ZM92 34L84 39L93 45Z" fill="#ce7952" />
          <path
            d="M64 44Q61 61 38 65L43 68L40 70Q64 96 88 70L85 68L90 65Q67 61 64 44Z"
            fill="#fff2d8"
          />
          <path
            d="M33 49Q45 55 57 52Q45 66 33 49ZM95 49Q83 55 71 52Q83 66 95 49Z"
            fill="#f1cd80"
          />
          <path d="M59 64Q64 62 69 64L64 70Z" fill="#bb694f" />
        </g>
        <path
          d="M11 77Q40 74 64 89Q88 74 117 77V107Q88 105 64 119Q40 105 11 107Z"
          fill="#bf6748"
          stroke="#102f39"
          strokeWidth="3"
        />
        <path
          d="M18 70Q43 69 64 85Q85 69 110 70V98Q85 97 64 110Q43 97 18 98ZM64 85V110"
          fill="#fff2d8"
          stroke="#102f39"
          strokeWidth="3"
        />
        <path
          d="M24 92Q43 92 56 101M104 92Q85 92 72 101"
          fill="none"
          stroke="#c49956"
          strokeWidth="2"
        />
        <g transform="translate(41 81) rotate(-18)">
          <path
            d="M-8 -5C-8 -16 8 -16 8 -5L8.5 0C9 10 -9 10 -8.5 0Z"
            fill="#fff2d8"
            stroke="#102f39"
            strokeWidth="3.6"
          />
        </g>
        <g transform="translate(94 74) rotate(-6)">
          <path
            d="M-9 0C-9 -11 9 -11 9 0Q9 7 0 7Q-9 7 -9 0Z"
            fill="#fff2d8"
            stroke="#102f39"
            strokeWidth="3.6"
          />
        </g>
      </svg>
      <svg
        className="brand-name"
        viewBox="0 0 202 50"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M2 15Q5 18 10 16C19 13 25 11 31 11C51 11 51 39 13 41L13 39C43 34 43 14 30 14C21 14 13 21 8 23Q4 24 2 15Z" />
        <path d="M55 6Q58 9 68 7L71 5L77 9Q78 10 75 12Q69 23 63 35C58 45 49 43 50 33Q52 18 76 24Q85 26 92 30 Q97 38 91 36C80 29 71 25 62 26C51 27 52 39 57 36C61 33 67 17 69 10L60 13Q56 13 55 6Z" />
        <path d="M81 15Q92 15 89 20C86 33 80 41 68 45L67 44Q82 34 82 19Q82 17 81 15Z" />
        <path d="M107 5Q115 10 112 15Q106 26 109 34L113 26L114 27Q111 36 112 40Q112 47 107 43Q102 36 105 20Q109 8 107 5Z" />
        <path d="M130.5 11L135.7 11L136 35Q136 46 123 43C110 39 117 24 141 34Q148 37 146 41Q145 43 142 41C132 32 119 32 120 37C121 41 131 41 131 35Z" />
        <path d="M172 4Q182 7 179 11L166 30Q181 17 182 33C183 45 195 34 201 24L202 25C199 41 178 53 176 35Q176 20 166 33L161 43Q155 47 156 39L172 10Q173 7 172 4Z" />
        <path
          fill="var(--brand-gold)"
          d="M122 8L140 5.7Q138.2 8.6 140.7 11.3L122.6 13.7C117.9 14.3 117.3 8.6 122 8Z"
        />
        <path
          fill="var(--brand-copper)"
          d="M117 18.3H143.5C148.3 18.3 148.3 24 143.5 24H117Q119.4 21.15 117 18.3Z"
        />
        <path
          className="brand-glint"
          fill="var(--brand-gold)"
          d="M145.2 1.2Q145.7 5 149.2 5.9Q145.7 6.7 145.2 10.4Q144.6 6.7 141.3 5.9Q144.6 5 145.2 1.2Z"
        />
      </svg>
    </Link>
  );
}
