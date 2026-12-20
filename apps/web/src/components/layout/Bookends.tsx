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
      <svg className="brand-mark" viewBox="8 12 112 110" aria-hidden="true">
        <circle fill="#f0bf68" cx="64" cy="56" r="41" />
        <path
          fill="#093631"
          d="M64 18q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9M28 78l4-16 2-33 20 14q10-3 20 0l20-14 2 33 4 16v20H28Z"
        />
        <path fill="#d88056" d="m38 38 10 8-10 5zm52 0-10 8 10 5Z" />
        <path
          fill="#ffda8c"
          d="M41 57q10-4 16 6-11 4-16-6m46 0q-10-4-16 6 11 4 16-6"
        />
        <path stroke="#093631" strokeWidth="2.7" d="M49 55v10m30-10v10" />
        <path
          fill="#ffefc9"
          d="M64 51q2 18 22 21l-8 2 6 4-6 2 2 3-16 7-16-7 2-3-6-2 6-4-8-2q20-3 22-21"
        />
        <path fill="#bd5337" d="M60 71h8l-4 5Z" />
        <path
          fill="#f0bf68"
          stroke="#093631"
          strokeWidth="3"
          d="M12 72q29-3 52 13 23-16 52-13v34q-30-3-52 11-22-14-52-11Z"
        />
        <path
          fill="#fff2d2"
          stroke="#093631"
          strokeWidth="3"
          d="M18 66q25-1 46 17 21-18 46-17v31q-25-1-46 13-21-14-46-13ZM64 83v27"
        />
      </svg>
      <svg
        className="brand-name"
        viewBox="0 0 202 50"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M1 18C7 21 16 10 29 10C52 10 51 39 13 41C7 41 6 36 10 34C13 33 15 36 18 36C41 31 42 13 28 13C17 13 11 26 6 26Q1 26 1 18Z" />
        <path d="M53 6C57 10 65 4 69 4C71 4 76 8 73 11C67 17 62 42 53 42C45 42 42 21 65 21C78 21 92 27 92 33C92 36 90 37 87 34C76 24 51 18 51 32C51 38 54 38 57 33L67 9C61 11 54 16 53 6Z" />
        <path d="M76 14C91 12 84 40 63 46Q61 46 62 44C75 37 82 19 76 14Z" />
        <path d="M101 5C115 12 101 21 105 33L110 23L111.5 24C106 38 112 43 106 43C102 43 99 36 99 28C99 19 104 11 101 5Z" />
        <path d="M115 9C123 10 131 5 135 5C140 5 142 9 136 10C128 12 117 16 115 9ZM114 19C122 20 134 15 138 15C144 15 145 19 139 20C129 22 116 27 114 19Z" />
        <path d="M125 11L131 10C130 22 139 44 122 44C108 44 108 29 122 29C132 29 143 34 143 40C143 43 141 44 138 41C132 34 117 28 117 36C117 41 127 42 127 35C127 26 127 18 125 11Z" />
        <path d="M165 4C169 4 177 8 173 12C169 16 165 22 162 27C170 21 177 23 177 33C177 45 193 34 199 22L201 23C196 44 170 53 170 34C170 22 161 28 156 41C154 48 147 44 150 37C156 25 170 9 165 4Z" />
        <path
          className="brand-glint"
          fill="var(--brand-accent)"
          d="M188 3Q189 11 195 12Q189 13 188 21Q187 13 181 12Q187 11 188 3Z"
        />
      </svg>
    </Link>
  );
}
