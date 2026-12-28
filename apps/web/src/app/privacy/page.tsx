import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import LegalDocument, {
  type LegalSection,
} from "@/components/legal/LegalDocument";
import LegalPageLayout from "@/components/legal/LegalPageLayout";

export const metadata = publicPageMetadata({
  title: "プライバシーポリシー",
  description: "つみほんのプライバシーポリシーです。",
  path: "/privacy",
});

const sections: LegalSection[] = [
  {
    id: "information",
    title: "取得する情報",
    paragraphs: [
      "つみほんのWeb版とiOS版（以下「本サービス」）は、認証にAmazon Cognitoを利用し、GoogleやAppleから利用者の識別子やメールアドレスを取得します。Appleでメールアドレスを非公開にすると、転送用アドレスが認証に使われることがあります。",
      "本棚に登録した書籍情報、読書状況、評価、感想・メモ、読了日、お気に入り、リストと装丁、本10選、蔵書印の獲得履歴などを保存します。獲得した印は、該当する読書記録を変更・削除しても残る場合があります。",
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
      "バーコードの読み取りには、許可を得たうえで端末のカメラを使用します。映像は端末内で処理し、サーバーには送信しません。読み取ったISBNは書籍の検索や登録に使用します。",
    ],
  },
  {
    id: "analytics",
    title: "Web版のアクセス解析とブラウザへの保存",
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
    title: "Web版のブログの広告配信",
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
    id: "purchases",
    title: "iOS版の購入履歴と会員資格",
    paragraphs: [
      "決済にはAppleのアプリ内課金を利用します。購入と利用者を結び付けるため、アカウントの識別子をAppleに渡します。購入の確認、復元、会員機能の提供、不正利用の防止のため、Appleの署名付き取引情報、商品、期間、更新・返金の状況などを確認します。",
      "つみほんのデータベースには利用者の識別子、取引環境、元の取引番号を関連付けて保存します。クレジットカード番号はつみほんでは取得しません。",
    ],
  },
  {
    id: "operation",
    title: "検索とサービスの運用記録",
    paragraphs: [
      "本棚の保存や通信処理にはAWSとNeonを利用します。障害対応や不正利用の防止のため、処理の種類、応答結果、所要時間、リクエストの識別子などを記録します。通信先ではIPアドレスなどの接続情報も処理されます。",
      "iOS版の書籍検索では、書名・著者名・ISBNなどをAPI経由で楽天に送信します。検索語をつみほんの利用者別の検索履歴として保存していません。本棚に追加した本のISBNなどは書誌情報として保存します。",
      "Web版の広告・アクセス解析はiOSアプリの本棚には組み込んでいません。アプリからWebページや外部の購入先を開いた場合は、移動先の情報の取扱いをご確認ください。",
    ],
  },
  {
    id: "retention",
    title: "アカウント削除後の情報",
    paragraphs: [
      "削除受付時に、本棚、読書記録、リスト、獲得履歴、購入との紐付けなどをサービスのデータベースから削除します。複数の利用者が参照する書誌情報や、Appleが管理する購入履歴は削除の対象外です。",
      "認証先の削除が完了するまで、手続きに必要な識別情報と処理状況を保持します。受付票による完了確認は処理完了から7日間です。再利用防止やApple連携停止の反映のために変換した識別子や日時が残るほか、運用ログやバックアップに情報が残る場合があります。",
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

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      kind="privacy"
      updatedAt="2026-12-05"
      title={
        <>
          プライバシー
          <wbr />
          ポリシー
        </>
      }
      description={
        <>
          つみほんが取得する情報と、
          <span>その利用・管理方法について説明します。</span>
        </>
      }
    >
      <LegalDocument sections={sections} />
    </LegalPageLayout>
  );
}
