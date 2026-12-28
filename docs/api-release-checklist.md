# Web 向け API の切り替え手順

対象は認可修正版の API から、読書記録の版管理などを含む API への移行。作業ごとに対象環境と実施許可を確認する。DB の自動移行、Lambda の自動配布は行わない。

## 1. 配布前に固定するもの

- 配布対象のコミット、API・新刊・削除処理それぞれの ZIP と SHA-256、DB の識別先と復元可能な時点を記録する。秘密値・トークン・利用者データ・Terraform state を Git や作業ログに残さない。
- 現行の認可修正版を復旧用に保全し、稼働中の API のコードハッシュと照合する。過去の共用 ZIP は API の復旧には使わない。復旧先や DB の復元方法が未確認なら中断する。
- 別作業の変更を含まないクリーンな配布元を使う。対象に [認可チェック](../apps/api/src/middleware/accessToken.ts)、本番の [ZIP 固定](../infra/terraform/modules/app/lambda.tf)、[環境別の承認値](../infra/terraform/environments/production/main.tf) がすべて含まれていることを確認する。
- 本番用の課金・リスト制限・退会・iOS 認証などは今回の切り替えで新たに有効化しない。アプリの設定と Terraform の両方で確認する。

## 2. 隔離環境での確認

- リポジトリ直下から `pnpm --filter api typecheck` と `pnpm --filter api test` を実行する。Web のテストと型検査も通す。
- 認可済みの使い捨て PostgreSQL がある場合は、`apps/api` から `TEST_PG_PORT` をそのポートに限定して `node --import tsx --test test/reading.test.mjs` を実行する。テスト用 DB を作成・削除するので共用 DB は使わない。
- Terraform は `modules/app` の隔離コピーを初期化し、`terraform test -filter=tests/release.tftest.hcl` を実行する。モックで未承認 ZIP の拒否と開発ビルドを確認する。
- 合成データで 0020 から移行し、旧 API と新 API の双方から本棚・読書リスト・10選・新刊が読めること、新 API で登録・編集ができることを確認する。先に検証環境で切り替えと復旧を試す。

## 3. DB を先に移行する

1. 移行前に対象 DB と 0000〜0020 の履歴を確認する。想定と異なる場合は再調査する。退避と復元の確認後、旧 API を維持したまま 0021〜0027 のうち未適用の Drizzle 移行だけを順に適用する。0026 適用済みの場合は、購読のアプリ識別に必要な 0027（`study_subscriptions.bundle_id`）を新 API より先に適用する。新 API を 0020 の DB に接続すると本棚やリストの読み込みが失敗する。
2. API の接続先と同じ DB を指す読み取り用接続情報を秘密管理から一時的に `RELEASE_DATABASE_URL` に渡し、`apps/api` で `node --import tsx scripts/checkReleaseSchema.ts` を実行する。接続情報をコマンド行に書かない。完了後に環境変数を解除する。
3. 終了コード 0 と `API migration history and columns match` の両方を確認する。チェックは読み取り専用で Drizzle の全履歴・SQL のハッシュ・列の型と NULL 制約・必要な既定値の有無を確認する。索引、外部キー、既定値の内容やデータの保全は別途確認する。失敗時は新 API を配布しない。
4. 移行後に合計件数と旧 API の動作を確認する。無料スタンプの補完は別の書き込み作業として扱う。

## 4. API と Web の順で切り替える

- 検証済みの API ZIP のみを `production/api/lambda.zip` に用意し、対応する `release_digests.api` だけをレビューする。現在の固定値は認可修正版の保全用。新刊用の `production/lambda.zip` で代用しない。
- 最新の稼働版と state の差分を確認する。計画に予定外の置換・削除・権限や認証設定の変更がある場合は止める。API のタイムアウトは 12 秒。承認後も実施直前に ZIP のハッシュを再照合し、途中で変更された場合は計画を破棄する。
- 切り替え後に API のコードハッシュ、認可、既存 Web の読み書き、5xx、タイムアウト、スロットリングを確認する。利用者のデータには触れず専用の確認用アカウントを使う。API の確認後に Web を切り替え、公開書籍・サイトマップ・OGP と再試行を確認する。
- 異常時は展開を止め、必要に応じて Web を前版に戻す。旧 API が退会・失効・更新競合など新しい状態を無視する場合は、書き込みを抑止して互換版で復旧する。認可修正前の版には戻さない。追加列や表を機械的に削除しない。
