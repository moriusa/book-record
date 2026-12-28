import Link from "next/link";
import type { LegalSection } from "./LegalDocument";

// Preserve both published texts during advance notice without a timed deployment.
const terms: LegalSection[] = [
  {
    id: "scope",
    title: "本規約の適用",
    paragraphs: [
      "この利用規約（以下「本規約」）は、つみほん（以下「本サービス」）の利用条件を定めるものです。利用者は、本規約に同意したうえで本サービスを利用するものとします。",
    ],
  },
  {
    id: "accounts",
    title: "アカウント",
    paragraphs: [
      "書籍の検索や書籍情報の閲覧は、ログインせずに利用できます。本棚への登録や読書記録の保存など、一部の機能には Google アカウントでのログインが必要です。",
      "利用者は、自己の責任においてアカウントを管理し、第三者に利用させないものとします。",
    ],
  },
  {
    id: "user-content",
    title: "登録内容と画像の共有",
    paragraphs: [
      "利用者は、自身の読書記録として書籍情報、読書状況、評価、メモなどを登録できます。登録する内容については、利用者が責任を負います。",
      "「本10選」で作成した画像を外部サービスへ共有する場合は、他者の権利に配慮し、共有先の利用条件に従ってください。",
    ],
  },
  {
    id: "prohibited-actions",
    title: "禁止事項",
    paragraphs: [
      "法令または公序良俗に反する行為、不正アクセス、第三者へのなりすまし、他者の権利や利益を侵害する行為、本サービスに過度な負荷をかけるなど運営を妨げる行為を禁止します。",
    ],
  },
  {
    id: "availability",
    title: "サービスの変更・停止",
    paragraphs: [
      "運営者は、保守、障害への対応、外部サービスの変更などにより、本サービスの内容を変更し、または提供を停止することがあります。可能な限り事前にお知らせしますが、緊急の場合はこの限りではありません。",
    ],
  },
  {
    id: "rights",
    title: "知的財産権",
    paragraphs: [
      "本サービスの名称、デザイン、プログラムなどに関する権利は、運営者または正当な権利者に帰属します。書影や書誌情報などの外部コンテンツに関する権利は、それぞれの権利者に帰属します。",
    ],
  },
  {
    id: "external-links",
    title: "外部サイトと広告",
    paragraphs: [
      "本サービスには、外部サイトへのリンクやアフィリエイト広告が含まれます。リンクを経由した購入などにより、運営者が報酬を受け取る場合があります。外部サイトでの購入や利用には、当該サイトの取引条件や利用規約が適用されます。",
    ],
  },
  {
    id: "liability",
    title: "書誌情報と責任の範囲",
    paragraphs: [
      "書誌情報には、取得元の更新時期などにより差異が生じることがあります。購入などの判断に必要な情報は、出版社や販売先でもご確認ください。",
      "本サービスに関して運営者が損害賠償責任を負う場合は、消費者契約法その他の適用される法令に従います。",
    ],
  },
  {
    id: "privacy",
    title: "個人情報の取扱い",
    paragraphs: [
      <>
        個人情報は、<Link href="/privacy">プライバシーポリシー</Link>
        に従って取り扱います。
      </>,
    ],
  },
  {
    id: "changes",
    title: "規約の変更",
    paragraphs: [
      "運営者は、法令で認められる範囲で本規約を変更することがあります。変更する場合は、変更内容と効力発生日を、効力が生じる前に本サービス上でお知らせします。",
    ],
  },
];

const privacy: LegalSection[] = [
  {
    id: "information",
    title: "取得する情報",
    paragraphs: [
      "つみほん（以下「本サービス」）は、Google アカウントでのログインに伴い、アカウントの識別子やメールアドレスを取得します。認証には Amazon Cognito を利用します。",
      "本棚に登録した書籍情報、読書状況、評価、メモ、読了日、お気に入り、リスト、本10選などを保存します。",
      "お問い合わせをいただいた場合は、送信された内容と、入力された返信先などの情報を取得します。",
    ],
  },
  {
    id: "purposes",
    title: "利用目的",
    paragraphs: [
      "取得した情報は、本人の認証とアカウントの管理、本棚や読書記録などの機能の提供、お問い合わせへの回答、不具合や不正利用への対応、利用状況の分析とサービスの改善に利用します。",
    ],
  },
  {
    id: "bookshelf-and-camera",
    title: "本棚の公開範囲とカメラの利用",
    paragraphs: [
      "本棚や読書記録は、他の利用者に公開されません。「本10選」で作成した画像は、利用者自身が保存し、端末の機能などを使って共有できます。共有先では、画像が第三者に閲覧されることがあります。",
      "バーコードの読み取りを開始すると、許可を得たうえで端末のカメラを使用します。映像はブラウザ内で読み取りに使い、サーバーには送信しません。読み取った ISBN は書籍の検索に使用します。",
    ],
  },
  {
    id: "analytics",
    title: "アクセス解析とブラウザへの保存",
    paragraphs: [
      "サービスの利用状況を把握するために Google アナリティクスを利用します。ページの閲覧や本棚への追加などの操作が計測され、Cookie などが使われることがあります。本棚の表示形式などの設定は、ご利用のブラウザ内に保存されます。",
      <>
        Google による情報の取扱いは、
        <a href="https://policies.google.com/privacy?hl=ja">
          Google のプライバシーポリシー
        </a>
        をご確認ください。計測を無効にしたい場合は、対応ブラウザで
        <a href="https://tools.google.com/dlpage/gaoptout?hl=ja">
          Google アナリティクス オプトアウト アドオン
        </a>
        を利用できます。
      </>,
    ],
  },
  {
    id: "advertising",
    title: "ブログの広告配信",
    paragraphs: [
      "ブログでは、Amazonアソシエイトや Google AdSense を利用して広告を表示する場合があります。Google などの第三者配信事業者は、Cookie、ウェブビーコン、IP アドレスなどを使用して広告の配信や効果測定を行うことがあります。Google とそのパートナーは、広告 Cookie を使用し、本サービスや他のサイトへの過去のアクセスに基づいて広告を表示することがあります。",
      <>
        パーソナライズド広告は、
        <a href="https://myadcenter.google.com/">Google の広告設定</a>
        で無効にできます。詳しくは、
        <a href="https://policies.google.com/technologies/partner-sites?hl=ja">
          Google のサービスを使用するサイトやアプリから収集した情報の使用
        </a>
        をご確認ください。
      </>,
    ],
  },
  {
    id: "external-services",
    title: "外部サービスと第三者提供",
    paragraphs: [
      "本サービスの運営に必要な範囲で、認証、サーバー・データベースの運用、アクセス解析などの外部サービスを利用します。書籍検索では、入力されたタイトル・著者名・ISBN などの検索条件を楽天の書籍検索サービスに送信することがあります。お問い合わせフォームに入力して送信した内容は、Google フォーム上でも取り扱われます。",
      "書籍詳細などから外部サイトに移動すると、移動先のプライバシーポリシーが適用されます。",
      "運営者は、本人の同意がある場合や、法令に基づく場合など法令で認められる場合を除き、個人データを第三者に提供しません。",
    ],
  },
  {
    id: "security",
    title: "安全管理",
    paragraphs: [
      "本棚データの閲覧や変更には認証を求め、利用者ごとにアクセスできる範囲を制限します。取得した情報の漏えい、滅失または毀損を防ぐため、適切な安全管理措置を講じます。",
    ],
  },
  {
    id: "requests",
    title: "開示・訂正などの請求とお問い合わせ",
    paragraphs: [
      <>
        ご自身の情報の開示、訂正、利用停止、消去などの請求や、個人情報の取扱いに関するご相談・苦情は、
        <Link href="/contact">お問い合わせ窓口</Link>
        へご連絡ください。請求の内容に応じてご本人であることを確認したうえで、法令に従って対応します。
      </>,
    ],
  },
  {
    id: "changes",
    title: "ポリシーの改定",
    paragraphs: [
      "本ポリシーは、法令やサービス内容の変更に応じて改定することがあります。重要な変更は、本サービス上でお知らせします。",
    ],
  },
];

export default function LegalRevision({ kind }: { kind: "terms" | "privacy" }) {
  const isTerms = kind === "terms";
  const name = isTerms ? "利用規約" : "プライバシーポリシー";
  return (
    <aside
      aria-label="改定のお知らせ"
      className="mt-6 border-l-2 border-[#b58140] bg-[#fffaef] px-4 py-3 text-sm leading-7 sm:px-6"
    >
      <p>
        このページの{name}は
        <strong>
          <time dateTime="2026-12-30T00:00:00+09:00">2026年12月30日 午前0時（日本時間）</time>
        </strong>
        から適用します。{" "}
        <Link href="/updates#legal-202612" className="underline underline-offset-4">
          主な変更点を見る
        </Link>
      </p>
      <details className="mt-2 border-t border-[#d1c3a7]">
        <summary className="cursor-pointer py-2 font-medium focus-visible:outline-2">
          改定前の{name}（2026年12月29日まで適用）
        </summary>
        <div className="space-y-5 pb-4 [&_a]:underline [&_a]:underline-offset-4">
          {(isTerms ? terms : privacy).map(({ id, title, paragraphs }, index) => (
            <section key={id} className="space-y-2">
              <h2 className="text-base">{index + 1}. {title}</h2>
              {paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </section>
          ))}
        </div>
      </details>
    </aside>
  );
}
