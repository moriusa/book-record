# つみほんブログの下書き編集

このリポジトリをCodexで開き、例えば「$tsumihon-blog で『雨の日に読みたい小説5選』を書いて、microCMSに下書き保存して」と依頼する。既存記事なら「この記事の冒頭を短くして、まず差分だけ見せて」のようにURLを添える。

## 初回設定

Node.js 22.13 以降と Git を使う。追加のnpmパッケージやWebサイトの再デプロイは不要。

1. `apps/web/.env.local` の `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` は既存のサイト用設定を使う。サイトに未公開の下書きが出ないよう、サイト用キーは公開記事の読み取り用にする。
2. microCMS管理画面のサイドバーから「○個のAPIキー」→「追加」を開き、ローカル編集用のキーを作る。コンテンツAPIの個別権限を `blog` のみに絞り、下表の操作を許可する。マネジメントAPIの取得権限はサービス単位。公開操作、削除、下書き全取得は不要。
3. ルートの `.env.blog.local` に `MICROCMS_BLOG_EDITOR_KEY=` の右辺を入力する。ファイルがなければ `.env.blog.example` をコピーして作る。キーをチャットやGit、Vercelの公開設定に載せない。環境変数を直接設定した場合はそちらが優先される。
4. `node scripts/blog.mjs doctor` で一覧の件数と管理APIの接続を確認する。データを変更しないため、書き込み権限は実際の入稿時に確認される。

| 操作 | 編集用キーに必要な権限 |
| --- | --- |
| 新規下書きの作成 | コンテンツAPIの `blog` POST |
| 記事・下書きの取得と修正 | コンテンツAPIの `blog` GET、PATCH とマネジメントAPIの「コンテンツの取得（一覧・詳細）」 |
| [書影の検索と登録](../skills/tsumihon-blog/references/covers.md) | マネジメントAPIの「メディアの取得」「メディアのアップロード」 |

[APIキーの作成方法](https://document.microcms.io/content-api/x-microcms-api-key)と[管理APIの取得項目](https://document.microcms.io/management-api/get-content)を参照。下書き専用の制約はこのツールで実装している。書き込みキー自体は公開にも使えるので、ローカル編集専用に保管する。

## コマンド

ルートで実行する。`node scripts/blog.mjs` は `pnpm blog` でも呼び出せる。

```powershell
node scripts/blog.mjs list
node scripts/blog.mjs list "喫茶店"
node scripts/blog.mjs read 記事ID
node scripts/blog.mjs new rain-books
node scripts/blog.mjs edit 記事ID cafe-revision
```

`.blog/作業名/` に原本 `original.json` と編集用の `article.json`、`body.html` ができる。原本と送信記録は変更せず、以下の2ファイルをUTF-8で編集する。作業フォルダ全体はGitの対象外。未公開原稿も含むので共有範囲に注意する。

- `article.json` にタイトル、説明文、カテゴリを記入する。カテゴリは `node scripts/blog.mjs --help` にある日本語名を使う。
- `body.html` に[リッチエディタ対応HTML](https://document.microcms.io/manual/rich-editor-write-api)を書く。保存時に装飾や画像が変換されることがあるので公開前に管理画面で確認する。既存のコードブロックや旧リンクは意図しない削除を防ぐために保護される。
- 読書用品には[商品紹介カード](../apps/web/README.md#ブログの商品紹介カード)を使う。通常の段落に `【Amazon】商品名｜分類｜紹介文｜検索語` と記入する。検索語だけ省略できる。保存後は下書きの段落を読み戻して確認する。

```json
{
  "title": "雨の日に読みたい小説5選",
  "description": "雨音を聞きながら楽しめる小説を、舞台と読み心地から選びました。",
  "category": ["おすすめ本・書評"]
}
```

```powershell
node scripts/blog.mjs diff rain-books
node scripts/blog.mjs save rain-books
node scripts/blog.mjs diff cafe-revision
node scripts/blog.mjs save cafe-revision
```

`diff` は検証結果と差分を表示する。`save` だけが書き込みを行い、[新規POST](https://document.microcms.io/content-api/post-content)と[修正PATCH](https://document.microcms.io/content-api/patch-content)の両方に `status=draft` を固定する。修正は変更項目だけを送る。公開はmicroCMSの管理画面から行う。

## 編集状態と復旧

- 編集用キーが未設定の場合、`edit` はサイト用キーで読める記事を `UNVERIFIED` として取り込む。後から編集用キーを設定した場合は、保存時に公開中かつ下書きなしで原本と一致した場合のみ送信できる。
- 編集用キーがある場合、`edit` は保存済みの下書きを優先する。公開予約・公開終了予約がある記事、公開終了済みの記事、状態が確認できない記事は止める。作業中の更新は送信直前の再取得で検出する。比較と送信は別の通信なので同じ記事の同時編集は避ける。
- 競合した場合は別の作業名で `edit` し、意図した変更だけを移す。元に戻す場合も、以前の `original.json` の内容を新しい作業に移して差分を確認し、下書きとして保存する。
- 成功時は `saved.json` の記事IDで管理画面を確認する。続けて編集する場合はそのIDと新しい作業名で `edit` する。401・403はキーの権限を確認する。400でも `PATCH is forbidden.` の場合は、デフォルト権限より優先される `blog` の個別権限で PATCH を確認する。それ以外の400は入力内容を確認する。
- 通信断などで `pending.json` が残った場合は再送せず、管理画面の該当記事・更新履歴を確認する。反映済みならその記事IDで続ける。未反映と確認できた場合だけ、別の作業名で作り直す。

## スキルとテスト

スキルの原本は [skills/tsumihon-blog](../skills/tsumihon-blog/SKILL.md)。別のPCで使う場合はフォルダごと `$CODEX_HOME/skills/tsumihon-blog`（既定は `~/.codex/skills/tsumihon-blog`）に配置する。更新時は同じ場所に同期する。

`node --test scripts/blog.test.mjs` で外部通信なしに検証できる。
