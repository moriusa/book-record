This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## ブログの人気記事

「よく読まれている記事」は、GA4の直近30日間（昨日まで）の閲覧数をもとに、公開中の記事を最大3件表示します。集計結果は1時間キャッシュします。

1. Google Cloudで [Google Analytics Data API](https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com) を有効にし、サービスアカウントとJSONキーを作成します。
2. GA4の「管理」→「プロパティのアクセス管理」で、サービスアカウントのメールアドレスに「閲覧者」権限を付与します。
3. Vercelの環境変数に下記の値を設定して再デプロイします。ローカルで試す場合は `.env.local` に設定します。

| 環境変数 | 設定する値 |
| --- | --- |
| `GA4_PROPERTY_ID` | GA4の「プロパティの詳細」にある数字のプロパティID |
| `GA4_CLIENT_EMAIL` | JSONキーの `client_email` |
| `GA4_PRIVATE_KEY` | JSONキーの `private_key`。改行は実際の改行と `\n` のどちらも使用できます。 |

集計対象のホスト名は `NEXT_PUBLIC_SITE_URL` から取得します。未設定時は `tsumihon.com` が対象です。環境変数はサーバー側で読み取ります。認証情報が未設定の場合や集計結果が空の場合、人気記事欄は非表示になります。

## ブログの商品紹介カード

microCMS のリッチエディタで、商品ごとに通常の段落を1つ置きます。書式は `【Amazon】商品名｜分類｜紹介文｜検索語` です。区切りは全角の `｜` です。検索語を省略すると商品名で検索します。段落内に装飾やリンクを入れないでください。

```html
<p>【Amazon】平芯の蛍光ペン｜筆記具｜一行をひと筆で引きたいときに。｜蛍光ペン 平芯</p>
```

看板猫、PR表記、「Amazonで探す」ボタンはサイト側で表示します。書籍詳細と同じ `AMAZON_ASSOCIATE_TAG` をビルド環境に設定してください。未設定の場合は紹介タグのない Amazon.co.jp の検索結果を開きます。

看板猫のイラストを修正する場合は、リポジトリのルートで `node scripts/product-preview/export-cats.mjs` を実行して `public/blog/product-cats.svg` を再生成します。

## ブログの文末広告をAdSenseに切り替える

1. [AdSense](https://www.google.com/adsense/) の「サイト」に本番ドメインを追加します。VercelのProduction環境に `ADSENSE_PUBLISHER_ID`（`pub-` で始まるパブリッシャーID）を設定して再デプロイします。
2. 本番の `/ads.txt` に自分のパブリッシャーIDが記載されていることを確認します。AdSenseのサイト設定で [ads.txtによる所有権確認](https://support.google.com/adsense/answer/12171612?hl=ja) を選び、審査をリクエストします。
3. サイトが「準備完了」になったら、「広告」→「広告ユニット単位」から [レスポンシブのディスプレイ広告ユニット](https://support.google.com/adsense/answer/9274025?hl=ja) を作ります。固定の文末1枠で比較できるよう、自動広告はオフにします。必要な地域向けの同意メッセージは [プライバシーとメッセージ](https://support.google.com/adsense/answer/10961068?hl=ja) で設定します。
4. 広告ユニットの `data-ad-slot` の数字を、VercelのProduction環境の `ADSENSE_BLOG_FOOTER_SLOT` に設定して再デプロイします。両方の環境変数が揃うとブログ記事の文末にAdSenseを表示します。未設定の場合は文末の広告枠を表示しません。

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
