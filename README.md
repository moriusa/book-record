# つみほん｜読書記録・積読管理アプリ

[つみほんを開く](https://tsumihon.com/) ・ [本を探す](https://tsumihon.com/books/search) ・ [使い方を見る](https://tsumihon.com/guides)

読みたい本、読みかけの本、読み終えた本をひとつの非公開の本棚に並べるWebアプリです。本好きな妹のために作り始めました。買ったままの本を思い出したり、読み終えたときの気持ちを自分だけのメモに残したりできます。

**ログイン前でも書籍検索を試せます。** 本棚への保存にはGoogleアカウントを使います。

<p>
  <img src="docs/screenshots/home.jpg" width="77%" alt="PCのホーム画面。月夜の本棚に10冊の見本が並ぶ様子">
  <img src="docs/screenshots/search.jpg" width="21%" alt="スマートフォンの検索画面。タイトル、著者名、ISBN、バーコード、手入力から選択できる">
</p>

## できること

| 場面 | 機能 |
| --- | --- |
| 本を見つけたとき | タイトル・著者名・ISBNで検索。手元の本はバーコードから最大30冊を一括登録。検索にない作品は手入力 |
| 次に読む本を選ぶとき | 「読みたい」「読んでいる」「読み終わった」「積読」で絞り込み。お気に入りやテーマ別リストで整理 |
| 読み終えたとき | 読了日、5段階評価、感想を記録。読書統計や「本10選」で振り返り |
| 新刊を探すとき | 著者やジャンルが本棚の傾向に近い新刊を、登録済みの本を除いて最大8冊表示 |

## システム構成

```mermaid
flowchart LR
    Browser["ブラウザ"] --> Web["Next.js / Vercel"]
    Browser <-->|"Googleログイン"| Auth["Amazon Cognito"]
    Browser -->|"アクセストークン"| Gateway["API Gateway"]
    Web --> Gateway
    Gateway --> API["Hono / AWS Lambda"]
    API -->|"JWT検証・ユーザー情報"| Auth
    API <--> DB[("PostgreSQL")]
    Web -->|"書籍検索"| Rakuten["楽天ブックス"]
    Scheduler["EventBridge Scheduler"] --> Job["新刊取得 Lambda"]
    Job --> NDL["国立国会図書館サーチ"]
    Job --> Rakuten
    Job -->|"候補と取得位置を保存"| DB
```

- **フロントエンド** — Next.js App Router、React、TypeScript。TanStack Queryで本棚の取得と更新後のキャッシュを管理し、React Hook Formで登録・編集フォームを共通化しています。
- **API** — Honoの同じルートをローカルのNode.jsとAWS Lambdaで使います。Zodで入力を検証し、Drizzle ORMでPostgreSQLのテーブル定義とマイグレーションを管理します。
- **インフラ** — Terraformの共通モジュールにAPI、認証、定期処理をまとめ、開発・本番でコールバックURLやスケジュールの有効化を切り替えます。

## 設計と実装

### 書誌情報は共有し、感想は本人だけに返す

```mermaid
erDiagram
    USERS ||--o{ USER_BOOKS : owns
    BOOKS ||--o{ USER_BOOKS : describes
    USERS |o--o{ BOOKS : manually_enters
```

楽天ブックスの書誌情報は `books` にISBNごとに1件だけ保存します。読書状況・評価・感想は `user_books` に分け、`(user_id, book_id)` の一意制約で二重登録を防ぎます。手入力の本には所有者と専用の識別子を付け、公開カタログの対象を `source = 'catalog'` に限定しています。

登録は書誌情報と読書記録をひとつのトランザクションで扱います。同じ本を再登録すると通常登録はHTTP 409、一括登録は登録済みのISBNをスキップして結果を返します。個別の取得・更新・削除では、記録IDと認証済みユーザーIDの両方を照合します。

[テーブル定義](apps/api/src/db/schema.ts) ・ [ER図](docs/database/er.md) ・ [書籍登録と所有者の確認](apps/api/src/services/book.ts) ・ [APIテスト](apps/api/test/books.test.ts)

### 新刊の取得とおすすめの選定を分ける

定期処理で国立国会図書館サーチと楽天ブックスから候補を集め、共有の一覧を保存します。ホームを開くたびに外部検索を行う必要がなく、取得が途中で止まっても既存の一覧を表示できます。

ログイン後はお気に入りや高評価の本から関心のある著者・ジャンルを集計します。関連度が同じなら前回表示していない本を優先し、一致する候補がなければ公開一覧を使います。

[選定ロジック](apps/api/src/lib/recommendRecentBooks.ts) ・ [定期処理](apps/api/src/services/recentBookFeed.ts) ・ [取得スケジュール・選定基準・動作確認](docs/recent-books.md)

## ローカルでの動作確認

### テストから試す

Node.js 24、pnpm 12.4.1を使用します。リポジトリのルートで実行してください。テストにはAWSアカウント、外部APIキー、Dockerは不要です。

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
```

APIの統合テストでは一時的なPGliteに実際のマイグレーションを適用し、Honoにリクエストを送ります。認証済みのケースはテスト用ユーザーを使い、未認証のケースは実際の認証ミドルウェアを通します。Webでは書影とサイトマップをテストします。[GitHub Actions](.github/workflows/ci.yml) でも型チェック、テスト、Lambdaのビルドを実行します。

### WebとAPIを起動する

1. Docker ComposeでPostgreSQL 17を起動し、環境変数の雛形をコピーします。既存の設定があれば保持してください。

   ```sh
   docker compose up -d postgres
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env.local
   ```

2. 開発用の設定を入力します。

   | 用途 | 設定 |
   | --- | --- |
   | DB | [APIの設定例](apps/api/.env.example) の `DATABASE_URL` はCompose用。マイグレーション前に接続先がローカルであることを確認 |
   | 認証 | 開発用CognitoのユーザープールID、クライアントID、ドメインをAPIと[Web](apps/web/.env.example)の両方に設定。ドメインはAPI側のみ `https://` 付き。Googleログインのコールバックとログアウト先は `http://localhost:3000` |
   | 書籍検索 | Webの `RAKUTEN_APPLICATION_ID` と `RAKUTEN_ACCESS_KEY` を設定。新刊取得処理を実行する場合はAPI側にも設定 |

3. DBの起動後にマイグレーションを実行し、APIとWebを別々のターミナルで起動します。

   ```sh
   pnpm --filter api db:migrate:dev
   pnpm --filter api dev
   ```

   ```sh
   pnpm --filter my-app dev
   ```

[Web](http://localhost:3000) と [公開カタログAPI](http://localhost:3001/books/catalog) を開きます。新規DBのカタログは空配列です。

### Lambdaのビルド

開発環境ではTerraformのplan前に、ルートで `pnpm --filter api build` を実行します。[archive_file](infra/terraform/modules/app/lambda.tf) が `apps/api/dist/lambda.js` を開発用の `lambda.zip` にまとめます。

本番では自動生成を行いません。`infra/terraform/environments/production/` を基準に、Web・iOS共通APIは `api/mobile/lambda.zip`、新刊は `lambda.zip`、削除ワーカーは `deletion/lambda.zip` を使います。`api/lambda.zip` は認可修正済みの旧Web専用版です。退会・Apple・課金を有効化した後は旧版へ切り戻せません。成果物はGit管理外です。新しい端末では保管済みの検証済みZIPを復元してください。各ZIPのSHA-256を[本番用設定](infra/terraform/environments/production/main.tf)の `release_digests` と照合します。差分がある場合は、対象の関数・認可対策・適用済みDB構造・復旧先を確認し、更新対象のZIPとダイジェストだけを一緒に更新してください。plan後にZIPを差し替えないでください。

## ディレクトリ

| パス | 内容 |
| --- | --- |
| [apps/web/src](apps/web/src) | 画面、コンポーネント、外部サービスとの連携 |
| [apps/api/src/routes](apps/api/src/routes) ・ [schemas](apps/api/src/schemas) ・ [services](apps/api/src/services) | HTTP処理、入力検証、業務処理 |
| [apps/api/drizzle](apps/api/drizzle) | DBマイグレーション |
| [infra/terraform](infra/terraform) | 開発・本番の環境設定と共通モジュール |
| [docs](docs) | データベースと新刊取得の技術資料 |

[つみほんブログの下書き編集とCodexスキルの設定](docs/blog.md)

次の改善候補は、ログインから本の登録・編集までをブラウザで確認するE2Eテストと、通信障害後に新刊の取得を再開する処理のテストです。
