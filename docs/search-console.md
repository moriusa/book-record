# つみほんブログの検索実績とインデックス検査

リポジトリ直下から Node.js 22.13 以降で動かします。PC上で実行する読み取り専用の連携です。サイトの再デプロイは不要です。Googleに記事の登録を申請する操作や、既存記事を変更する操作は含みません。

## Googleで初回に設定すること

1. [Google Cloud コンソール](https://console.cloud.google.com/apis/library/searchconsole.googleapis.com)で、GA4用のサービスアカウントを作成したプロジェクトを選び、「Google Search Console API」を有効にします。
2. [Search Console](https://search.google.com/search-console)で `tsumihon.com` または `https://tsumihon.com/` を選択します。未登録なら「プロパティを追加」から追加し、[所有権の確認](https://support.google.com/webmasters/answer/9008080?hl=ja)を完了します。すでに確認済みのプロパティがあればそれを使います。
3. 所有者が「設定」→「ユーザーと権限」→「ユーザーを追加」で、`apps/web/.env.local` の `GA4_CLIENT_EMAIL` にあるアドレスを追加します。まず「制限付き」で確認し、すでにアクセス権がある場合は変更不要です。[権限の公式説明](https://support.google.com/webmasters/answer/7687615?hl=ja)で検索パフォーマンスとURL検査の取得権限を確認できます。
4. 数分後に `node scripts/gsc.mjs doctor` を実行します。認証、つみほんのプロパティ、検索実績の取得、最新の公開記事1件のURL検査を順に確認します。検査結果が「除外」でも、応答が得られていれば接続自体は成功です。初回の全件照合は `node scripts/gsc.mjs daily` です。

認証には既存のGA4設定を使い、Googleへのリクエストは `webmasters.readonly` の範囲に限定します。鍵の送付は不要です。明示的な指定が必要な場合だけ、Gitの対象外の `.env.blog.local` に `GSC_SITE_URL` を設定します。選択順はドメイン、HTTPSのルート、HTTPSのブログ配下です。別アカウントを使う場合は `GSC_CLIENT_EMAIL` と `GSC_PRIVATE_KEY` を同じアカウントの組で設定します。プロパティを変更する場合は過去の検査記録と混ざらないように、以前の出力フォルダを別名で保管します。

## 依頼時の運用

ブログの定期実行は2件とも一時停止中です。企画・新規執筆・本文リライトを依頼されたときに、当日分の検索実績を確認します。未取得なら `node scripts/gsc.mjs daily` で単発の集計とダッシュボード更新を行います。検索実績を確認するだけでは記事の作成・公開や定期実行の再開は行いません。

### 停止中のスケジュール

| 日本時間 | 内容 |
| --- | --- |
| 毎朝7時 | 検索実績28日分と直前28日分、公開済み記事のURL検査、改善候補と新しい企画の整理 |
| 毎朝8時 | 当日の分析を参考に新規5記事を執筆・公開。サイトマップの確認後に当日公開した記事を検査 |
| 毎週月曜の朝の分析 | 直近の集計対象7日間を前の7日間と比較し、優先して見直す記事と修正案を報告 |
| 毎月1日の朝の分析 | 前月と前々月を比較し、今月の重点テーマを提案。確定前は速報とし、後日更新 |

`daily` を手動で実行したときも、その週の未作成レポートと前月分を補います。

記事ごとの検査は日本時間で公開当日・3日後・7日後・14日後が目安です。予定日を過ぎたら次回の検査で補います。14日以降は登録未確認や正規URLの相違があれば7日ごと、それ以外は30日ごとに再確認します。検査に成功した結果を1件ずつ保存します。日次の検査数は同じ日の記録を考慮して最大295件とし、公開後の検査用に5件分を残します。未検査の古い記事は翌日以降に順次処理します。API失敗時は前回の検査日を確認し、最新の判定とは区別してください。

## 保存先

すべて `.blog/search-console/` 内のローカルファイルです。検索語や検索実績を含むため、公開リポジトリや記事にはそのまま転載しません。

- `briefs/YYYY-MM-DD.md` は定期実行時の分析と投稿候補の保存先です。
- `latest.html` はグラフ付きの最新版です。ブラウザで開き、更新後は再読み込みします。`SEO-YYYY-MM-DD.html` に日付別の控えも残します。日付は日本時間です。
- `daily` は毎回、確定した直近7日・28日とそれぞれの直前の期間を比較します。月曜日に保存した週報とは別に毎日計算します。`daily/YYYY-MM-DD-chart.json` は日ごとの推移と検索語比較用のデータです。当日の集計があれば `after` と `index` も公開一覧・サイトマップ・URL検査結果をHTMLへ反映します。検索実績は朝の集計を使います。
- `status/` の `dashboard` で出力先・更新時刻・集計最終日・サイトマップ掲載数を確認します。検索データの取得に失敗した場合、最後に作成できたHTMLが残ります。サイトマップの取得失敗は未確認と表示します。検査は記事ごとの直近の記録です。
- `latest.md` と `daily/YYYY-MM-DD.md` は直近28日の集計。直近に成功した期間が記されているので、当日の成否は `status/` で確認します。
- `weekly/週の月曜日.md` と `monthly/YYYY-MM.md` は週間・月間の集計です。同名のJSONに期間別の記事、検索語、記事と検索語の組を保存します。
- `index.md` と `index.json` は各記事の直近の検査記録です。`inspections.jsonl` には検査結果を追記します。
- `status/YYYY-MM-DD-処理名.json` は処理結果とエラーです。

[検索実績](https://developers.google.com/webmaster-tools/v1/searchanalytics/query)は米国太平洋時間のウェブ検索を対象に、記事URLだけに絞ります。確定済みデータを使い、月末分が未確定なら集計期間を明示します。順位は表示回数で重み付けした平均値です。検索語には匿名化や上位行への制限があるため、検索語別の数値が合計と一致しない場合があります。検索実績に行がないことだけでは、未登録とは結論づけません。[URL検査](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect)が返すのはGoogleが把握している状態です。サイトマップ掲載、検索インデックスへの登録、実際の検索表示は別々に確認します。

## 手動実行と復旧

- `node scripts/gsc.mjs doctor` で接続だけを検査します。HTTP 403でAPI無効ならGoogle Cloudを、プロパティが見つからない場合は付与先のメールとプロパティを確認します。
- `node scripts/gsc.mjs daily` で当日の集計と必要なURL検査を実行します。認証が整った後は初回の実行に時間がかかります。
- `node scripts/gsc.mjs after` で当日公開分だけ、`node scripts/gsc.mjs index` で予定日が来た記事を再確認します。同じ日に確認済みの記事は省きます。
- `node scripts/gsc.mjs weekly` と `node scripts/gsc.mjs monthly` で集計を再作成します。
- `node --test scripts/gsc.test.mjs` でGoogleやmicroCMSに接続せず検証できます。
