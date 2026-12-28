import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import {
  RiArrowUpLine,
  RiFileTextLine,
  RiQuillPenLine,
  RiSparkling2Line,
  RiToolsLine,
} from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import updatesData from "@/data/updates.json";
import NightPost from "./NightPost";
import { LetterBundle, MonthStamp, monthInk } from "./ArchivePost";
import styles from "./updates.module.css";

export const metadata = publicPageMetadata({
  title: "更新履歴",
  description: "つみほんの新機能、改善、修正のお知らせです。",
  path: "/updates",
  image: {
    url: "/share/updates",
    alt: "つみほんの更新履歴｜看板猫がお知らせの手紙を届けます",
  },
});

type UpdateKind = "新機能" | "改善" | "修正" | "規約改定";

type Update = {
  id?: string;
  date: string;
  version: string;
  title: string;
  changes: { kind: UpdateKind; text: string }[];
};

const [latest, ...previous] = updatesData as Update[];
const months = Object.entries(
  Object.groupBy(previous, ({ date }) => date.slice(0, 7)),
);

function monthName(month: string) {
  const [year, number] = month.split(".");
  return `${year}年${Number(number)}月`;
}

const icons = {
  規約改定: RiFileTextLine,
  新機能: RiSparkling2Line,
  改善: RiQuillPenLine,
  修正: RiToolsLine,
};

function Changes({ changes }: Pick<Update, "changes">) {
  // Combine adjacent labels without rearranging the release notes.
  const groups: { kind: UpdateKind; texts: string[] }[] = [];
  for (const { kind, text } of changes) {
    const last = groups.at(-1);
    if (last?.kind === kind) last.texts.push(text);
    else groups.push({ kind, texts: [text] });
  }

  return (
    <dl className={styles.changes}>
      {groups.map(({ kind, texts }) => {
        const Icon = icons[kind];
        return (
          <div key={texts[0]} data-kind={kind}>
            <dt>
              <Icon aria-hidden="true" />
              {kind}
            </dt>
            <dd>
              <ul>
                {texts.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
              {kind === "規約改定" && (
                <div className="mt-2 flex flex-wrap gap-x-6 font-medium underline-offset-4">
                  <Link className="py-2 underline" href="/terms">利用規約の全文</Link>
                  <Link className="py-2 underline" href="/privacy">プライバシーポリシーの全文</Link>
                </div>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function IssueDate({ update }: { update: Update }) {
  return (
    <span className={styles.date}>
      <time dateTime={update.date.replaceAll(".", "-")}>{update.date}</time>
      <span>{update.version}</span>
    </span>
  );
}

function Latest({ update }: { update: Update }) {
  return (
    <article className={styles.latest} id={update.id}>
      <div className={styles.postmark} aria-hidden="true">
        <svg
          viewBox="0 0 68 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          {[6, 16, 26].map((y) => (
            <path key={y} d={`M0 ${y}q17-9 34 0t34 0`} />
          ))}
        </svg>
        <span>
          <MastIcon item="/updates" />
        </span>
      </div>
      <div className={styles.issue}>
        <span className={styles.label}>最新の更新</span>
        <IssueDate update={update} />
      </div>
      <h2>{update.title}</h2>
      <Changes changes={update.changes} />
    </article>
  );
}

function ArchiveEntry({ update }: { update: Update }) {
  return (
    <li>
      <details id={update.id}>
        <summary>
          <svg className={styles.mail} viewBox="0 0 32 30" aria-hidden="true">
            <use href="#sealed-letter" />
            <use href="#open-letter" />
          </svg>
          <IssueDate update={update} />
          <span className={styles.title}>{update.title}</span>
          <span className={styles.toggle} aria-hidden="true" />
        </summary>
        <Changes changes={update.changes} />
      </details>
    </li>
  );
}

export default function UpdatesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.cover}>
        <NightPost />
        <div className={styles.heading}>
          <svg aria-hidden="true" viewBox="0 0 160 28" fill="currentColor">
            <path d="M0 14 58 13v2ZM160 14l-58-1v2ZM80 0q2 12 11 14-9 2-11 14-2-12-11-14 9-2 11-14ZM63 9l3 5-3 5-3-5Zm34 0 3 5-3 5-3-5Z" />
          </svg>
          <h1>更新履歴</h1>
          <p>
            <span>つみほんの新機能や改善、</span>
            <span>修正をお届けします。</span>
          </p>
        </div>
      </header>
      {latest && <Latest update={latest} />}
      {months.length > 0 && (
        <section className={styles.archive} id="archive">
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <g
                id="sealed-letter"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              >
                <path fill="#fff8e5" d="M2 6h28v19H2Z" />
                <path fill="none" d="m2 25 14-11 14 11M2 6l14 11L30 6" />
                <circle fill="#ad5134" stroke="none" cx="16" cy="16" r="3.6" />
              </g>
              <g
                id="open-letter"
                stroke="#eccc88"
                strokeWidth="1.5"
                strokeLinejoin="round"
              >
                <path fill="#ba713d" d="M2 12 16 2l14 10v15H2Z" />
                <path fill="#fffae7" d="M6 6h20v19H6Z" />
                <path stroke="#97592e" d="M10 11h12m-12 4h8" />
                <path fill="#f2ce8a" d="m2 12 14 9 14-9v15H2Z" />
                <path fill="#ffeabe" d="m2 27 14-9 14 9Z" />
              </g>
            </defs>
          </svg>
          <div className={styles.index}>
            <h2>
              <LetterBundle />
              過去の更新
            </h2>
            <nav aria-label="月別の更新履歴">
              {months.map(([month]) => (
                <MonthStamp key={month} month={month} />
              ))}
            </nav>
          </div>
          {months.map(([month, entries]) => (
            <section
              className={styles.month}
              key={month}
              id={`month-${month}`}
              style={monthInk(month)}
            >
              <div className={styles.monthHeading}>
                <h3>{monthName(month)}</h3>
                <span>{entries?.length}件</span>
                <a href="#archive">
                  <RiArrowUpLine aria-hidden="true" />
                  月を選ぶ
                </a>
              </div>
              <ol>
                {entries?.map((entry) => (
                  <ArchiveEntry key={entry.id ?? entry.version} update={entry} />
                ))}
              </ol>
            </section>
          ))}
        </section>
      )}
      <a className={styles.back} href="#page-top">
        <RiArrowUpLine aria-hidden="true" />
        最新の更新へ
      </a>
    </div>
  );
}
