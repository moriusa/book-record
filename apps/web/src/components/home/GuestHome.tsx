import Image from "next/image";
import Link from "next/link";
import { RiArrowRightLine, RiLockLine, RiSearchLine } from "react-icons/ri";
import LoginButton from "@/components/ui/LoginButton";
import HomeNews from "./HomeNews";
import RecentBooks from "./RecentBooks";

const features = [
  {
    icon: (
      <>
        <path d="M8 14v35h27M13 9h23v9M13 9v35h15M18 15h12M18 21h7" />
        <circle cx="38" cy="32" r="12" />
        <path d="m47 41 10 10" strokeWidth="4" />
      </>
    ),
    title: "気になる本を、すぐに残す",
    description:
      "タイトルや著者名、ISBNで検索。手元の本はバーコードで、見つからない本は手入力で追加できます。",
  },
  {
    icon: (
      <>
        <path d="M5 51h54M9 50V14h10v36M23 50V8h10v42M38 16l9-3 10 34-9 3zM9 21h10m4 20h10m7-18 9-3M23 15h10" />
        <path stroke="var(--color-ribbon)" d="M12 44h4m10-32h4m18 30 4-1" />
      </>
    ),
    title: "積読の中から、次の一冊を",
    description:
      "読みたい本も、読みかけの本も、ひとつの本棚に。読書状況を切り替えながら、次の一冊を選べます。",
  },
  {
    icon: (
      <>
        <path d="M5 16q13-4 26 3v33q-12-7-26-3zM31 19q8-5 17-4M31 52q12-7 26-3V23M11 24l13 2m-13 5 13 2m-13 5 8 1" />
        <path
          stroke="var(--color-ribbon)"
          d="m37 38 2-8L54 6l5 3-16 25zM51 11l5 3"
        />
      </>
    ),
    title: "読んだ日の気持ちを残す",
    description:
      "読み終えたら、評価や感想を記録。本棚もメモも非公開なので、自分の言葉で気軽に書き残せます。",
  },
];

export default function GuestHome() {
  return (
    <div className="-m-3 bg-paper text-ink">
      <section className="mx-auto grid max-w-310 items-center gap-8 px-5 py-9 sm:px-8 sm:py-14 md:grid-cols-[44fr_56fr] md:gap-6 lg:gap-10 lg:py-17">
        <div className="max-md:mx-auto lg:pl-3">
          <p className="flex items-center gap-3 text-xs font-medium tracking-[.14em] text-muted sm:text-sm">
            <span className="ribbon" aria-hidden="true" />
            読書記録・積読管理アプリ
          </p>
          <h1 className="mt-4 font-literary text-[clamp(1.7rem,9vw,3.35rem)] leading-normal font-semibold tracking-[.035em] md:text-[clamp(1.875rem,3.95vw,3.125rem)]">
            読みたい本も、
            <br />
            読んだ本も、
            <br />
            自分だけの本棚に。
          </h1>
          <p className="mt-4 text-sm leading-7 tracking-wide text-muted lg:text-base lg:leading-8">
            気になる本を集めて、積読を整理して。
            <br />
            読み終えた一冊には、その日の感想を。
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 min-[360px]:gap-5 lg:mt-8 lg:gap-8">
            <LoginButton
              label="無料で本棚をつくる"
              className="primary-action min-h-13 px-4 min-[360px]:px-5 tracking-wide lg:min-h-14 lg:px-8 lg:text-base"
            />
            <Link
              href="/books/search"
              className="inline-flex min-h-12 items-center gap-2 text-sm font-medium underline-offset-6 hover:underline"
            >
              <RiSearchLine className="text-lg" aria-hidden="true" />
              本を探す
            </Link>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-muted">
            <RiLockLine aria-hidden="true" className="text-base" />
            本棚は非公開・Googleアカウントで開始
          </p>
        </div>
        <Image
          src="/reading-shelf.webp"
          width={1448}
          height={1086}
          priority
          alt="木の棚に色とりどりの装丁が並ぶ本棚のイメージ"
          className="h-auto w-full rounded-sm"
        />
      </section>

      <section className="bg-linen" aria-label="つみほんでできること">
        <ul className="mx-auto grid max-w-310 divide-y divide-ink/15 px-6 py-3 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-12">
          {features.map(({ icon, title, description }) => (
            <li
              key={title}
              className="grid grid-cols-[3rem_1fr] gap-4 py-6 md:block md:px-6 md:py-0 lg:px-10"
            >
              <svg
                viewBox="0 0 64 60"
                className="w-12 md:mb-4 md:w-14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {icon}
              </svg>
              <div>
                <h2 className="text-balance font-literary text-lg font-semibold lg:text-xl">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-muted">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section
        className="bg-paper px-5 py-12 sm:px-8 sm:py-16"
        aria-labelledby="guest-guide"
      >
        <div className="mx-auto grid max-w-265 items-center gap-7 md:grid-cols-[0.8fr_1fr] md:gap-12">
          <div>
            <h2
              id="guest-guide"
              className="mb-5 font-literary text-2xl font-semibold leading-relaxed sm:text-3xl"
            >
              スマホで、一冊ずつ。
              <br />
              自分の本棚を育てる。
            </h2>
            <p className="text-sm leading-7 text-[#526158]">
              検索結果から読みたい本を選んで、読書状況を設定するだけ。実際の操作を動画で見られます。
            </p>
            <Link
              href="/guides"
              className="mt-5 flex w-fit min-h-11 items-center gap-2 text-sm font-medium text-[#344941] underline underline-offset-4 hover:text-[#263a33]"
            >
              使い方を読む <RiArrowRightLine aria-hidden="true" />
            </Link>
          </div>
          <div className="flex items-center justify-center gap-4 sm:gap-7">
            <Image
              src="/shelf-preview.webp"
              width={390}
              height={702}
              alt="スマホの本棚画面。読書状況ごとに絞り込み、表紙とタイトルを一覧で確認できます。"
              className="w-[44%] max-w-56 rounded-xl border-4 border-ink shadow-cover"
            />
            <video
              controls
              playsInline
              preload="metadata"
              aria-label="本を検索して本棚に登録する操作の動画"
              width={1080}
              height={1920}
              className="max-h-112 w-[44%] max-w-56 rounded-xl border border-[#293630]/15 bg-[#293630] shadow-sm"
            >
              <source src="/videos/introduction.mp4" type="video/mp4" />
              お使いのブラウザは動画の再生に対応していません。
            </video>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-225 px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href="/reading-quiz"
          aria-labelledby="guest-reading-quiz"
          aria-describedby="guest-reading-quiz-description"
          className="group mb-9 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-y border-ink/20 px-4 py-5 transition-colors hover:border-[#aab9a9] hover:bg-[#f0ebdf] sm:gap-6 sm:px-7 sm:py-6"
        >
          <div>
            <h2
              id="guest-reading-quiz"
              className="font-serif-jp text-xl leading-snug font-semibold sm:text-2xl"
            >
              読書タイプ診断
            </h2>
            <p
              id="guest-reading-quiz-description"
              className="mt-2 text-sm leading-7 text-[#526158]"
            >
              本の選び方や読み方から、自分に近い読書タイプを見つけてみませんか。
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#344941] underline decoration-[#85988a] underline-offset-4 group-hover:decoration-current">
              診断をはじめる
              <RiArrowRightLine className="shrink-0" aria-hidden="true" />
            </span>
          </div>
          <Image
            src="/loose-checklist.png"
            alt=""
            width={112}
            height={112}
            className="size-18 object-contain min-[380px]:size-22 sm:size-28"
          />
        </Link>
        <RecentBooks />
        <HomeNews className="text-left" />
      </section>

      <section
        className="bg-ink px-5 py-11 text-center text-[#fffbef] sm:px-8 sm:py-14"
        aria-labelledby="guest-start"
      >
        <h2
          id="guest-start"
          className="font-serif-jp text-2xl font-semibold sm:text-3xl"
        >
          まずは、気になる一冊から。
        </h2>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <LoginButton
            label="無料で本棚をつくる"
            className="min-h-12 rounded-lg bg-[#fffbef] px-5 py-3 text-sm font-medium text-[#344941] transition-colors hover:bg-[#e7ebdc]"
          />
          <Link
            href="/faq"
            className="inline-flex min-h-12 items-center gap-2 px-2 text-sm underline underline-offset-4 hover:text-[#e7ebdc]"
          >
            よくある質問 <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
