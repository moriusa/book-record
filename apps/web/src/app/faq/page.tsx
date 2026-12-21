import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import {
  RiArrowDownLine,
  RiArrowRightLine,
  RiArrowUpLine,
  RiKey2Line,
  RiBookMarkedLine,
  RiEditLine,
  RiHeartLine,
} from "react-icons/ri";
import MastIcon from "@/components/layout/MastIcon";
import GuideIcon from "@/components/guides/GuideIcon";
import { getGuide } from "@/data/guides";
import TopicArt from "./TopicArt";
import FaqDesk from "./FaqDesk";
import PostageStamp from "./PostageStamp";
import styles from "./faq.module.css";

const faqTopics = [
  {
    id: "getting-started",
    title: "利用・ログイン",
    hint: "料金・アカウント",
    icon: RiKey2Line,
  },
  {
    id: "adding-books",
    title: "本の登録",
    hint: "検索・バーコード",
    icon: RiBookMarkedLine,
  },
  {
    id: "reading-records",
    title: "本棚・読書記録",
    hint: "公開・編集・削除",
    icon: RiEditLine,
  },
  {
    id: "lists-and-sharing",
    title: "リスト・本10選",
    hint: "お気に入り・共有",
    icon: RiHeartLine,
  },
] as const;

const faqs: {
  topic: (typeof faqTopics)[number]["id"];
  question: string;
  answer: [before: string, emphasis: string, after: string];
  note?: string;
  guide?: { slug: string; label: [string, string] };
}[] = [
  {
    topic: "getting-started",
    question: "つみほんとはどんなサービスですか？",
    answer: [
      "つみほんは、読みたい本・読んでいる本・読み終えた本を、自分のための本棚に記録できる",
      "無料のWebアプリ",
      "です。",
    ],
    note: "人に見せるためのSNSではなく、自分の読書の時間を整理することを大切にしています。",
  },
  {
    topic: "getting-started",
    question: "利用料金はかかりますか？",
    answer: ["つみほんは", "無料で利用できます", "。"],
    note: "本棚の作成や読書記録の登録に料金はかかりません。",
  },
  {
    topic: "getting-started",
    question: "登録しなくても本を検索できますか？",
    answer: ["はい。本の検索や書籍情報の閲覧は、", "登録なしで試せます", "。"],
    note: "本を自分の本棚に追加したり、読書記録を残したりするには、Googleアカウントでのログインが必要です。",
  },
  {
    topic: "reading-records",
    question: "本棚や読書記録は公開されますか？",
    answer: [
      "いいえ。つみほんにはSNS機能がなく、登録した本・読書ステータス・評価・メモは",
      "他の利用者には公開されません",
      "。",
    ],
  },
  {
    topic: "adding-books",
    question: "本はどのように登録できますか？",
    answer: ["", "タイトル・著者名・ISBN", "から検索して追加できます。"],
    note: "手元に本がある場合は、ISBNバーコードを読み取ってまとめて登録することもできます。",
    guide: {
      slug: "find-and-add-books",
      label: ["本を探して登録する", "手順を見る"],
    },
  },
  {
    topic: "adding-books",
    question: "検索で見つからない本も登録できますか？",
    answer: [
      "はい。同人誌や自費出版など、検索で見つからない本は",
      "手動で登録できます",
      "。",
    ],
    note: "タイトルを入力すれば本棚へ追加でき、著者名や出版社・頒布元も必要に応じて記録できます。",
    guide: {
      slug: "add-books-manually",
      label: ["手動で登録する", "手順を見る"],
    },
  },
  {
    topic: "reading-records",
    question: "どんな読書記録を残せますか？",
    answer: [
      "「読みたい」「読んでいる」「読み終わった」「積読」の読書ステータスに加え、",
      "評価や自分だけのメモ",
      "を残せます。",
    ],
    note: "あとから本棚内を検索したり、表示順を変えたりして振り返ることもできます。",
  },
  {
    topic: "reading-records",
    question: "本棚から本を削除できますか？",
    answer: [
      "はい。本棚の編集画面または本の詳細画面から削除できます。削除すると、",
      "その本に記録した読書ステータス・評価・メモも削除されます",
      "。",
    ],
  },
  {
    topic: "getting-started",
    question: "スマホとPCで同じ本棚を使えますか？",
    answer: [
      "はい。スマホでもPCでも、",
      "同じGoogleアカウント",
      "でログインすると同じ本棚と読書記録を確認できます。",
    ],
    note: "ログアウトしても、登録した本や記録は残ります。",
  },
  {
    topic: "adding-books",
    question: "バーコードを読み取れないときはどうすればいいですか？",
    answer: [
      "カメラが起動しない場合は、ブラウザの設定で",
      "カメラの利用を許可",
      "してください。",
    ],
    note: "読み取りにくい場合は、明るい場所で裏表紙のISBNバーコードを枠内に合わせます。読み取れないときは「本を探す」でISBNを入力して検索できます。",
    guide: {
      slug: "barcode-book-registration",
      label: ["バーコード登録の", "手順を見る"],
    },
  },
  {
    topic: "adding-books",
    question: "検索結果に「登録済み」と表示されるのはなぜですか？",
    answer: ["その本は", "すでに自分の本棚に入っています", "。"],
    note: "読書ステータスやメモを変更したい場合は、本棚からその本を開いて記録を編集できます。",
  },
  {
    topic: "reading-records",
    question: "登録したあとで読書ステータスやメモを変えられますか？",
    answer: [
      "はい。",
      "本棚や書籍詳細から編集画面",
      "を開くと、読書ステータス・評価・メモを変更できます。",
    ],
    note: "読み始めたときや読み終えたときに更新して、読書の進み具合を記録できます。",
    guide: {
      slug: "edit-reading-record",
      label: ["読書記録を編集する", "手順を見る"],
    },
  },
  {
    topic: "reading-records",
    question: "本棚の中から特定の本を探したり、並び替えたりできますか？",
    answer: [
      "",
      "本棚の虫眼鏡",
      "から、登録した本をタイトル・著者名・ISBNなどで検索できます。",
    ],
    note: "読書ステータスでも絞り込めます。「並び順・まとめ方」では、登録日・タイトル・評価で並べ替え、著者別・出版社別・シリーズ別にまとめられます。発売日で並べると、発売年月ごとにまとまります。",
  },
  {
    topic: "reading-records",
    question: "本棚を一覧表示にできますか？",
    answer: [
      "はい。",
      "本棚の表示切り替えボタン",
      "で「一覧」を選ぶと、タイトルや著者も一緒に確認できます。「表紙」を選ぶと、表紙がグリッド状に並びます。",
    ],
    note: "選んだ表示形式は、同じブラウザで本棚を開き直したときも引き継がれます。",
  },
  {
    topic: "lists-and-sharing",
    question: "お気に入りやテーマ別のリストは作れますか？",
    answer: ["はい。本の詳細から", "お気に入りに追加できます", "。"],
    note: "テーマ別にまとめたい場合は、本棚の「リスト」で名前を付けて作成できます。同じ本を複数のリストに入れることができ、リストを削除しても本棚の本や読書記録は残ります。",
    guide: {
      slug: "organize-books-with-lists",
      label: ["お気に入りやリストの", "使い方を見る"],
    },
  },
  {
    topic: "lists-and-sharing",
    question: "「名刺代わりの本10選」とは何ですか？",
    answer: ["", "本棚から印象に残った本を10冊選ぶ", "機能です。"],
    note: "本の詳細の「10選に追加」から選び、10冊そろったら本棚の「本10選」で表紙をまとめた画像を保存できます。保存した画像はSNSなどで共有できます。",
    guide: {
      slug: "create-book-ten",
      label: ["本10選をつくる", "手順を見る"],
    },
  },
];

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer, note = "" }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: answer.join("") + note,
    },
  })),
};

export const metadata = publicPageMetadata({
  title: "よくある質問",
  description:
    "つみほんの料金やログイン、本の登録、読書記録、お気に入り・リストや本10選について、よくある質問にお答えします。",
  path: "/faq",
});

function TopicIndex() {
  return (
    <nav aria-label="質問のジャンル" id="faq-index" className={styles.index}>
      {faqTopics.map(({ id, title, hint, icon: Icon }) => (
        <a key={id} data-topic={id} href={`#${id}`}>
          <span className={styles.binding} aria-hidden="true">
            <Icon />
          </span>
          <span>
            <strong>{title}</strong>
            <span className={styles.hint}>{hint}</span>
          </span>
          <RiArrowDownLine aria-hidden="true" />
        </a>
      ))}
    </nav>
  );
}

function Question({ item }: { item: (typeof faqs)[number] }) {
  const {
    question,
    answer: [before, emphasis, after],
    note,
    guide,
  } = item;
  const book = guide && getGuide(guide.slug);
  return (
    <details className={styles.item}>
      <summary>
        <span aria-hidden="true" className={styles.initial}>
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 2C8 2 2 7 2 14c0 4 2 7 5 9l-2 7 9-4h2c8 0 14-5 14-12S24 2 16 2Z" />
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              d="M16 7.5c-7 0-8 12-1 12s8-12 1-12ZM14 17q2 0 4 3l3 2"
            />
          </svg>
        </span>
        <span>{question}</span>
        <span aria-hidden="true" className={styles.toggle} />
      </summary>
      <div className={styles.answer}>
        <span className={styles.initial} aria-hidden="true">
          A
        </span>
        <div>
          <p>
            {before}
            <strong>{emphasis}</strong>
            {after}
          </p>
          {note && <p>{note}</p>}
          {guide && (
            <Link className={styles.guide} href={`/guides/${guide.slug}`}>
              {book ? (
                <GuideIcon icon={book.icon} />
              ) : (
                <MastIcon item="/guides" />
              )}
              <span>
                {guide.label.map((part) => (
                  <span key={part}>{part}</span>
                ))}
              </span>
              <RiArrowRightLine aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </details>
  );
}

export default function FaqPage() {
  return (
    <div className={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData).replace(/</g, "\\u003c"),
        }}
      />
      <header className={styles.hero}>
        <div className={styles.intro}>
          <span className={styles.ornament}>
            <MastIcon item="/faq" />
          </span>
          <h1>よくある質問</h1>
          <Link href="/guides">
            使い方ガイドを見る <RiArrowRightLine aria-hidden="true" />
          </Link>
        </div>
        <FaqDesk />
      </header>
      <div className={styles.layout}>
        <TopicIndex />
        <div>
          {faqTopics.map(({ id, title, icon: Icon }) => (
            <section
              key={id}
              aria-labelledby={id}
              data-topic={id}
              className={styles.section}
            >
              <div className={styles.heading}>
                <h2 id={id} tabIndex={-1}>
                  <Icon aria-hidden="true" />
                  {title}
                </h2>
                <TopicArt topic={id} />
                <a href="#faq-index">
                  索引へ
                  <RiArrowUpLine aria-hidden="true" />
                </a>
              </div>
              {faqs
                .filter((item) => item.topic === id)
                .map((item) => (
                  <Question key={item.question} item={item} />
                ))}
            </section>
          ))}
        </div>
      </div>
      <section aria-labelledby="faq-contact" className={styles.contact}>
        <div>
          <h2 id="faq-contact">解決しない場合は</h2>
          <p>
            <span>使い方の疑問やご要望を、</span>
            <span>お気軽にお聞かせください。</span>
          </p>
        </div>
        <PostageStamp />
        <Link href="/contact">
          <MastIcon item="/contact" />
          お問い合わせへ
          <RiArrowRightLine aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
