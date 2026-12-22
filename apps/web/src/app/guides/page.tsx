import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import { RiArrowRightLine } from "react-icons/ri";
import GuideIcon from "@/components/guides/GuideIcon";
import GuideDesk from "@/components/guides/GuideDesk";
import styles from "@/components/guides/guide.module.css";
import MastIcon from "@/components/layout/MastIcon";
import { guides, type Guide } from "@/data/guides";

export const metadata = publicPageMetadata({
  title: "つみほんの使い方",
  description:
    "本の探し方、登録方法、本棚の整理など、つみほんの機能と使い方を紹介します。",
  path: "/guides",
  image: {
    url: "/share/guides",
    alt: "つみほんの使い方｜眼鏡の看板猫が読書机で本を開く案内図",
  },
});

const guideGroups: { id: string; title: string; icons: Guide["icon"][] }[] = [
  {
    id: "add-books",
    title: "本を探す・登録する",
    icons: ["search", "barcode", "manual"],
  },
  {
    id: "manage-books",
    title: "本棚を整理する・記録する",
    icons: ["edit", "list", "bookTen"],
  },
];

export default function GuidesPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.intro}>
          <span className={styles.ornament}>
            <MastIcon item="/guides" />
          </span>
          <h1>つみほんの使い方</h1>
          <p>本の登録から、読書の記録や整理まで。</p>
          <Link href="/guides/find-and-add-books" className={styles.start}>
            最初の一冊を登録する手順
            <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
        <GuideDesk />
      </header>

      <div className={styles.catalogue}>
        {guideGroups.map(({ id, title, icons }, index) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id}>
              <span aria-hidden="true">{index + 1}</span>
              {title}
            </h2>
            <ul>
              {icons
                .flatMap((icon) =>
                  guides.filter((guide) => guide.icon === icon),
                )
                .map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={`/guides/${guide.slug}`}
                      className={styles.entry}
                    >
                      <GuideIcon icon={guide.icon} />
                      <div>
                        <h3>
                          {guide.titleParts.map((part) => (
                            <span key={part}>{part}</span>
                          ))}
                        </h3>
                        <p>{guide.hint}</p>
                      </div>
                      <RiArrowRightLine aria-hidden="true" />
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <Link href="/faq" className={styles.faq}>
        <MastIcon item="/faq" />
        よくある質問を見る
        <RiArrowRightLine aria-hidden="true" />
      </Link>
    </div>
  );
}
