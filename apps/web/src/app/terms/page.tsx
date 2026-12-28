import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import LegalDocument, {
  type LegalSection,
} from "@/components/legal/LegalDocument";
import LegalPageLayout from "@/components/legal/LegalPageLayout";

export const metadata = publicPageMetadata({
  title: "利用規約",
  description: "つみほんの利用規約です。",
  path: "/terms",
});

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "本規約の適用",
    paragraphs: [
      "この利用規約（以下「本規約」）は、つみほんのWeb版とiOS版（以下「本サービス」）の利用条件を定めます。利用者は、本規約に同意したうえで本サービスを利用するものとします。",
      <>
        iOSアプリの使用許諾には、App Storeで別途使用許諾契約が示される場合を除き、
        <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Appleの標準使用許諾契約</a>
        が適用されます。
      </>,
    ],
  },
  {
    id: "accounts",
    title: "アカウント",
    paragraphs: [
      "Web版ではログインせずに本の検索や書籍情報の閲覧ができます。本棚の利用にはログインが必要です。iOS版ではGoogleまたはAppleでサインインします。",
      "Web版の本棚をiOS版でも使うには、同じGoogleアカウントでログインしてください。メールアドレスが同じでも、GoogleとAppleでログインした本棚は自動で統合されません。",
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
    id: "subscription",
    title: "無料の機能と「つみほんの書斎」",
    paragraphs: [
      "本棚や読書記録などの基本機能は無料です。iOS版の有料会員プラン「つみほんの書斎」では、詳しい読書分析や装丁の変更などを利用できます。",
      "日本での料金は月額300円または年額3,000円（年額一括払い）です。どちらも特典は同じで、無料体験はありません。購入前にApp Storeの確認画面で金額と期間をご確認ください。",
      "代金はApple Accountに請求されます。解約しない限り、選択した期間ごとに自動更新されます。更新を希望しない場合は、現在の期間が終了する24時間前までにお手続きください。",
      <>
        iPhoneの「設定」からご自身の名前、「サブスクリプション」の順に開き、つみほんを選んで
        <a href="https://support.apple.com/ja-jp/118428">解約</a>
        できます。返金を希望する場合は
        <a href="https://support.apple.com/ja-jp/118223">Appleの返金申請窓口</a>
        をご利用ください。返金の可否はAppleが判断します。
      </>,
      "機種変更や再インストールの際は、購入時と同じApple Accountとつみほんのアカウントで「購入を復元」をお試しください。会員期間の終了後は会員限定の機能が使えなくなりますが、終了だけを理由に登録済みの本やリスト、獲得履歴を削除することはありません。",
    ],
  },
  {
    id: "deletion",
    title: "アカウントの削除",
    paragraphs: [
      "iOS版のアカウント画面から本人確認を経て削除を申請できます。同じアカウントを使うWeb版の本棚や読書記録も削除の対象です。受付後は利用できなくなり、削除した記録は復元できません。",
      "アプリの削除、ログアウト、アカウントの削除では、Appleの定期購読は解約されません。更新を止めるには、アカウントを削除する前にAppleで解約してください。削除後に再登録しても、以前の購入を新しいアカウントへ自動で移すことはできません。",
      <>購入や削除についてお困りのときは、<Link href="/contact">お問い合わせ</Link>からご相談ください。</>,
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

export default function TermsPage() {
  return (
    <LegalPageLayout
      kind="terms"
      updatedAt="2026-11-27"
      title="利用規約"
      description={
        <>
          つみほんの利用条件と、登録した内容や
          <span>外部サービスの取扱いについて説明します。</span>
        </>
      }
    >
      <LegalDocument sections={sections} />
    </LegalPageLayout>
  );
}
