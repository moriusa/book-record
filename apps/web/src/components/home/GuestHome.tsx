import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import Link from "next/link";
import { RiArrowRightLine } from "react-icons/ri";
import MastIcon from "../layout/MastIcon";
import BookshopCat from "../ui/BookshopCat";
import LoginButton from "../ui/LoginButton";
import ShelfEdition from "../ui/ShelfEdition";
import HomeNews, { type Update } from "./HomeNews";
import PostOffice from "./PostOffice";
import { daylight, type Daylight } from "./daylight";
import RecentBooks from "./RecentBooks";
import { GrowingBook, ReadingStudy, ShelfGrove } from "./GuestArt";
import { MoonSprig } from "./RoomArt";
import "../ui/shelves.css";
import "./home.css";
import "./guest-home.css";

// Cover origins in the existing 1448 × 1086 sample photo. Both shelves share one request.
const titles = [
  { title: "こころ", x: 39, y: 156 },
  { title: "森の奥", x: 323, y: 156 },
  { title: "猫の日", x: 600, y: 156 },
  { title: "潮騒", x: 875, y: 156 },
  { title: "草枕", x: 1158, y: 156 },
  { title: "銀河鉄道の夜", x: 31, y: 596 },
  { title: "坂の町", x: 316, y: 596 },
  { title: "鳥の歌", x: 594, y: 596 },
  { title: "水の音", x: 880, y: 596 },
  { title: "山月記", x: 1162, y: 596 },
];
const features = [
  {
    icon: "/books/search",
    title: "気になったら、その場で本棚へ",
    text: "タイトルや著者名、ISBNで検索。手元にある本はバーコードで、見つからない本は手入力で追加できます。",
  },
  {
    icon: "/bookshelf",
    title: "次の一冊は、積読の中から",
    text: "「読みたい」「読んでいる」「積読」。読書状況で絞り込めば、買ったまま忘れていた一冊にも出会えます。",
  },
  {
    icon: "/blog",
    title: "読み終えた日の気持ちを、ひと言",
    text: "読み終わった日や評価と一緒に、心に残った場面をメモ。感想は非公開だから、自分の言葉で書き残せます。",
  },
] as const;

function SampleShelf({ phone = false }: { phone?: boolean }) {
  const columns = phone ? 3 : 5;
  const books = phone ? titles.slice(0, 9) : titles;
  return (
    <div
      className={phone ? "sample-shelf sample-phone" : "sample-shelf"}
      role="img"
      aria-label={`月夜の湖と看板猫が飾る本棚の見本。「こころ」「銀河鉄道の夜」など${books.length}冊の表紙が並んでいます。`}
    >
      <ShelfEdition books={books} filterStatus="ALL">
        {Array.from({ length: books.length / columns }, (_, row) => {
          const start = row * columns;
          return (
            <div className="sample-row" key={row}>
              {books.slice(start, start + columns).map(({ title, x, y }) => {
                const height = y === 156 ? 360 : 372;
                return (
                  <span
                    key={title}
                    style={{
                      backgroundPosition: `${(100 * x) / (1448 - 250)}% ${(100 * y) / (1086 - height)}%`,
                      backgroundSize: `${(100 * 1448) / 250}% ${(100 * 1086) / height}%`,
                    }}
                  />
                );
              })}
            </div>
          );
        })}
      </ShelfEdition>
    </div>
  );
}

function ShelfDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  function showFallback() {
    setPlaying(false);
    setFailed(true);
  }

  function toggleDemo() {
    const player = video.current;
    if (!player) return;
    if (playing) {
      player.pause();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    // The player stays available if the browser requires a second gesture.
    void player.play().catch(() => {
      if (player.error) showFallback();
    });
    requestAnimationFrame(() => {
      player.focus({ preventScroll: true });
      player.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <div className="guest-film">
      <div className="guide-theatre">
        <ShelfGrove />
        <div className="guide-phone">
          <video
            onError={showFallback}
            ref={video}
            controls
            playsInline
            preload="none"
            tabIndex={playing ? 0 : -1}
            aria-hidden={!playing}
            aria-label="本を検索して本棚に登録する操作の動画"
            width={1080}
            height={1920}
          >
            <source
              src="/videos/introduction.mp4"
              type="video/mp4"
              onError={showFallback}
            />
            お使いのブラウザは動画の再生に対応していません。
          </video>
          {!playing && <SampleShelf phone />}
        </div>
      </div>
      {failed ? (
        <p role="alert">
          動画を読み込めませんでした。使い方のページでも登録手順を確認できます。
        </p>
      ) : (
        <>
          <button type="button" onClick={toggleDemo}>
            {playing ? (
              <MastIcon item="/bookshelf" />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 28 28"
                width="26"
                height="26"
              >
                <circle cx="14" cy="14" r="13" fill="currentColor" />
                <path fill="#fffaec" d="M11 8v12l9-6Z" />
              </svg>
            )}
            {playing ? "本棚の見本に戻る" : "登録の流れを動画で見る"}
          </button>
          <small>動画では旧デザインの画面を使用しています。</small>
        </>
      )}
    </div>
  );
}

function TitleOrnament() {
  return (
    <svg
      className="guest-ornament"
      viewBox="0 0 240 84"
      fill="currentColor"
      aria-hidden="true"
    >
      <path fill="#c18a3a" d="M122 3a19 19 0 1 0 16 30Q111 33 122 3" />
      <path
        className="guest-star"
        fill="#b7792e"
        d="M137 4q1 10 8 12-7 2-8 12-1-10-8-12 7-2 8-12"
      />
      {[false, true].map((mirror) => (
        <g
          key={String(mirror)}
          transform={mirror ? "translate(240 0) scale(-1 1)" : undefined}
        >
          <path d="M120 79q-20-13-54-10V46q29-1 54 14Z" />
          <path
            fill="#fff4d3"
            stroke="currentColor"
            strokeWidth="1.6"
            d="M120 74Q98 60 71 63V41q29 0 49 15Z"
          />
          <path
            fill="none"
            stroke="#ba833e"
            strokeWidth="1.4"
            d="M77 57q18-1 37 9m-37-15q17 0 37 9M59 65Q33 61 10 38"
          />
          <path
            fill="#9a682c"
            d="M6 34q13 2 15 12Q11 45 6 34m18 1q10 4 8 17-9-7-8-17m-10 20q9-5 20 1-12 5-20-1m24-12q12 4 10 17-9-4-10-17m-9 24q10-8 21-3-8 7-21 3M85 16q1 9 7 10-6 1-7 10-1-9-7-10 6-1 7-10"
          />
          <circle cx="60" cy="32" r="2.2" fill="#bd8435" />
        </g>
      ))}
      <path fill="#b65432" d="M91 61v21l6-4 6 5V65Z" />
    </svg>
  );
}

// The public homepage is prerendered. Keep its night scene until hydration.
function watchGuestSky(refresh: () => void) {
  let timer: number;
  const schedule = () => {
    window.clearTimeout(timer);
    const next = new Date();
    next.setHours(next.getHours() + 1, 0, 0, 0);
    timer = window.setTimeout(
      schedule,
      Math.max(0, next.getTime() - Date.now()),
    );
    refresh();
  };
  schedule();
  window.addEventListener("focus", schedule);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("focus", schedule);
  };
}

function GuestPostOffice() {
  const time = useSyncExternalStore<Daylight>(
    watchGuestSky,
    () => daylight(new Date().getHours()),
    () => "night",
  );
  return <PostOffice time={time} />;
}

function StartShelf() {
  return (
    <LoginButton
      className="guest-start"
      label={
        <>
          <MastIcon item="/bookshelf" />
          無料で本棚をつくる
          <RiArrowRightLine aria-hidden="true" />
        </>
      }
    />
  );
}

export type GuestHomeProps = {
  updates: Update[];
  questionCount: number;
  typeCount: number;
};

export default function GuestHome({
  updates,
  questionCount,
  typeCount,
}: GuestHomeProps) {
  preload("/reading-shelf.webp", { as: "image", fetchPriority: "high" });

  const opening = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = opening.current;
    const shelf = section?.querySelector<HTMLElement>(".sample-shelf");
    if (!section || !shelf) return;

    // Ignore height-only changes from mobile browser chrome. Re-read the
    // responsive layout on rotation or a change in the available width.
    const properties = [
      "--opening-top",
      "--opening-gap",
      "--opening-description",
      "--opening-actions",
      "--opening-kicker",
      "--opening-heading",
      "--opening-note",
    ];
    const clear = () => {
      for (const name of properties) section.style.removeProperty(name);
      section.style.removeProperty("--opening-shelf");
    };
    let width = 0;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      clear();
      if (!window.matchMedia("(max-width: 799px)").matches) return;
      const styles = getComputedStyle(section);
      // Explicitly keep the CSS fallback when the taller layout has no override.
      const values = properties.map(name => styles.getPropertyValue(name) || "initial");
      const maxWidth = getComputedStyle(shelf).maxWidth;
      properties.forEach((name, i) => section.style.setProperty(name, values[i]));
      section.style.setProperty("--opening-shelf", maxWidth);
    });
    observer.observe(section);
    return () => {
      observer.disconnect();
      clear();
    };
  }, []);

  return (
    <div className="guest-home">
      <section
        ref={opening}
        className="guest-opening"
        aria-labelledby="guest-title"
      >
        <div className="guest-title">
          <TitleOrnament />
          <p>読書記録・積読管理アプリ</p>
          <h1 id="guest-title">
            読みたい本も、読んだ本も、
            <br />
            <span>
              自分だけの<em>本棚</em>に。
            </span>
          </h1>
        </div>
        <SampleShelf />
        <div className="guest-invite">
          <p>
            一冊ずつ、好きな表紙が並んでいく。
            <br />
            読み終えた日も、その日の気持ちも一緒に。
          </p>
          <div className="guest-actions">
            <StartShelf />
            <Link href="/books/search">
              <MastIcon item="/books/search" />
              本を探す
            </Link>
          </div>
          <small>
            <MastIcon item="/privacy" />
            本棚は非公開・Googleアカウントで開始
          </small>
        </div>
      </section>

      <section className="guest-guide" aria-labelledby="guest-guide">
        <div className="guide-spread">
          <header>
            <GrowingBook />
            <h2 id="guest-guide">
              スマホで、一冊ずつ。
              <br />
              自分の本棚を育てる。
            </h2>
          </header>
          <ShelfDemo />
          <div className="guide-steps">
            <ol>
              {features.map(({ icon, title, text }) => (
                <li key={title}>
                  <MastIcon item={icon} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/guides">
              <MastIcon item="/guides" />
              使い方を読む
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="reading-room guest-journal">
        <Link
          href="/reading-quiz"
          className="guest-quiz"
          aria-labelledby="guest-reading-quiz quiz-invitation"
          aria-describedby="quiz-format guest-reading-quiz-description"
        >
          <BookshopCat pose="navigator" />
          <div>
            <small id="quiz-format">
              全{questionCount}問　・　{typeCount}タイプ
            </small>
            <h2 id="guest-reading-quiz">読書タイプ診断</h2>
            <p id="guest-reading-quiz-description">
              物語に泊まる読書家？
              <br className="quiz-break" />
              それとも、一文を集める読書家？
            </p>
          </div>
          <span id="quiz-invitation">
            診断をはじめる <RiArrowRightLine aria-hidden="true" />
          </span>
        </Link>
        <RecentBooks
          footer={
            <Link className="guest-book-search" href="/books/search">
              <MastIcon item="/books/search" />
              ほかの本も探す
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          }
        />
        <HomeNews updates={updates} masthead={<GuestPostOffice />} />
      </div>

      <section className="guest-ending" aria-labelledby="guest-start">
        <div className="guest-endpaper">
          <ReadingStudy />
          <div className="guest-last-page">
            <MoonSprig />
            <h2 id="guest-start">まずは、気になる一冊から。</h2>
            <div className="guest-actions">
              <StartShelf />
              <p>
                <MastIcon item="/privacy" />
                Googleアカウントで開始・本棚は非公開
              </p>
              <Link href="/faq">
                <MastIcon item="/faq" />
                よくある質問 <RiArrowRightLine aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
