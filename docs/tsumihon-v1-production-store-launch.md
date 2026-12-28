# つみほん iOS 1.0｜公開当日の本番課金チェックリスト

2026年12月29日 JST　Windows → 本人・Mac側Codex

**現在は本番課金の接続保留中。** 公開を検知して自動で接続する仕組みはありません。Appleの課金APIへの通信、秘密値の取得、TEST送信、本番の設定変更・販売開始は今回行っていません。この文書は将来の操作手順であり、実行の承認を兼ねません。

## 1. 当日の分担と開始条件

| 順序 | 担当 | 開始条件と次へ進む基準 |
| --- | --- | --- |
| 公開前 | Mac・本人 | 実際に公開するBuild、審査用の購入・復元経路、有料契約、販売地域・両商品、公開方法、公開直後の加入停止表示を確認。初回公開前の制限についてAppleの回答があれば共有 |
| A 履歴照会 | Windows | 本人が接続保留の解除範囲を承認。Appleが指定した利用条件を満たした後、履歴照会1回が200 |
| B 検証と復元 | Windows | 対象限定の承認後に専用IAM・本番APIを接続。販売と上限は停止したまま。稼働・認証・通知経路を確認 |
| C 通知登録 | Mac・本人 | Windowsが受信準備完了を連絡し、本人が承認してから本番URLをV2で登録。保存後に開き直して一致 |
| D 配送確認 | Windows | 本人の許可後に公式TEST 1回。Apple側の配送成功とLambda側の204・testを照合 |
| E 新規販売 | Windows・Mac | 本人の販売承認後に販売フラグだけを変更。円価格、課金導線、復元、エラーを確認。リスト上限は引き続き無効 |

**待ち時間の短縮**　公開前にMacでアプリ情報の通知設定画面を開ける状態にし、本人とWindows担当が同時に対応できる時間を決める。承認は各段階の条件を示して事前にまとめて確認してもよい。結果が条件と違う場合は次に進まない。Apple側の反映時間やIAMの伝播時間は保証できない。自動公開のままなら、担当が不在の間は販売を停止した状態が続く。公開方法の変更は本人判断とする。

**公開と販売の区別**　上記はアプリ内の加入導線とサーバーの切替手順。App Store上の商品状態は別管理。アプリ外の購入経路や既存取引の扱いも確認し、権利を検証・復元できない状態で課金を誘導しない。現行版では本番検証停止中に料金・加入・復元が非表示。初回審査での購入は[Sandbox](https://developer.apple.com/help/app-review/before-submitting-for-review/configure-in-app-purchases/)を使う。アプリ取得がProduction、取引がSandboxとなる場合の問題は本番接続だけでは解決しない。TestFlightの成功と本番経路を混同しない。

## 2. 公開前に完了した作業

- 本人による購入鍵・Key ID・Issuer IDの照合は完了。前回の401はWindowsからの本番履歴照会で発生。初公開前の利用制限が最有力だが、履歴APIでの原因は未確定。[Apple技術担当者の説明](https://developer.apple.com/forums/thread/806452)を参照。鍵の再発行・再登録は不要。
- 本番APIは東京の `book-record-production-api`。通常権限でLambda設定とSecretの版情報を確認。稼働ZIPと `infra/terraform/environments/production/api/mobile/lambda.zip` のハッシュ一致、退会有効、課金検証・販売・上限は無効。Secretの現行版は1つ。秘密値は未取得。
- [Terraformの予行](https://developer.hashicorp.com/terraform/cli/commands/plan)は `-refresh=false -lock=false -input=false` で、既存stateとメモリ上の候補を比較。保留中は追加0・更新0・削除0。検証接続は**追加2・更新1・削除0**。stateと現行設定は実施前後で同一。実環境全体を更新取得する通常planは当日に実施する。今回の予行計画は保存していない。
- 接続候補の `verify --check` は成功。候補ファイルは未作成。新たな自動読込変数・AWSリソース・DB移行・定期監視・固定費の追加なし。
- ローカルのAPIテストは既存34件と今回追加した5件の計39件成功、失敗0、スキップ0。API TypeScriptの型確認成功。Terraform既存モック10件成功。追加試験は候補の遷移、稼働設定の食い違い、使い捨て鍵でのSDK署名、401や応答不明時の再送防止、TESTの単発送信と状態照会を模擬。実際のApple受理・通知配送・課金は未検証。

### 対象の固定値

| 項目 | 値 |
| --- | --- |
| Bundle ID / App Apple ID | `jp.tsumihon.ios` / `6852963909` |
| グループ | つみほんの書斎・`22769109` |
| 商品 | `jp.tsumihon.study.monthly` 月額300円、`jp.tsumihon.study.yearly` 年額3,000円 |
| Secret | 東京の `book-record-production/app-store` のAWSCURRENTのみ |
| 本番課金通知 | `https://vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications` |
| 変更禁止 | 既存Sandbox、Appleログイン解除通知 `/auth/apple/notifications`、Google、退会、Web、新刊、読書データ |

## 3. Windows用の操作手順

Nodeコマンドはすべて `apps/api` で実行する。Node.js 22、既存のtsx、AWS CLI、Terraformを使う。AWSの通常権限で対象アカウント・東京リージョンを確認する。IAMの読取・更新に管理者権限が必要な場合は、今回の対象リソースと復旧に限定して本人の承認を確認する。管理者プロファイルを購入鍵の照会には使わない。デバッグログ・全文トレースを切り、資格情報、ARN全文、計画JSON、購入証明をチャットに貼らない。

### 保留中にも可能な確認

```powershell
node --import tsx scripts/productionStoreStage.mjs verify --check
```

通常権限の設定・メタデータ確認だけ。候補の作成、秘密値の読み出し、課金接続なし。

### A　承認後に限り本番履歴を1回照会

以降のNodeコマンドの作業場所は `apps/api`。本番の実効設定と配布物を照合し、専用Secretをそのプロセス内でのみ使う。コマンド実行のたびに実通信が発生するため、1回ずつ単独で実行する。

```powershell
node --import tsx scripts/productionStoreProbe.mjs --approved-history-once
```

- `history-accepted` と終了コード0を確認。過去1秒幅の[通知履歴照会](https://developer.apple.com/documentation/appstoreserverapi/get-notification-history)で空の200も認証成功。新規購入やTEST送信は発生しない。
- 401、タイムアウト、権限不足などは停止。401を理由にSandboxへ切り替えない。時刻・HTTP・エンドポイント・公開状態だけを記録。問い合わせ後の再試行は改めて承認を確認。自動再試行なし。

### B　検証・復元だけを接続

A成功と対象変更の承認を確認してから実施。

```powershell
node --import tsx scripts/productionStoreStage.mjs verify --candidate
```

`step5.auto.tfvars` の現在値を読み、SecretのARNだけを設定した **自動読込されない** `store.stage.tfvars` を本番Terraformディレクトリに新規作成する。既存の候補は上書きしない。下記の共通手順で差分を確認する。想定は以下の3件のみ。

| 操作 | Terraformアドレス | 内容 |
| --- | --- | --- |
| 追加 | `module.app.aws_iam_role.study_api[0]` | API用の専用実行ロール |
| 追加 | `module.app.aws_iam_role_policy.study_api[0]` | 本番専用Secretの読取と本番APIのログ出力のみ |
| 更新 | `module.app.aws_lambda_function.api` | 実行ロール、Productionの識別子、検証有効、販売・上限false。ZIP変更なし |

#### 各段階共通のTerraform確認

作業場所は `infra/terraform/environments/production`。一段階ずつ独立して処理する。

1. 現行 `step5.auto.tfvars` の退避を利用者専用の安全な場所に用意する。候補と退避ファイルはGitに含めない。候補と現行の差を値を出さず確認する。
2. `terraform validate` 後に `terraform plan -input=false "-var-file=store.stage.tfvars" "-out=store-stage.tfplan"`。予行と違いrefreshは有効。計画には機密情報が含まれ得るためアクセスを限定し、リポジトリ外の保護された一時領域への保存を推奨。保存先変更時は以降も同じパスを指定。計画ファイルの上書き・使い回しを避ける。
3. 計画の対象アドレス、追加・更新・削除数、IAM権限、環境変数の差分、ZIPハッシュを確認。想定外の変更・置換・削除があれば止める。必要な本人承認がそろってから確認した保存済み計画だけを適用する。スクリプトはapplyしない。
4. 実環境で更新成功と想定した値を確認後、承認済み候補の内容を現行 `step5.auto.tfvars` に反映し、候補だけを片付ける。候補を現行化するまで、引数なしのapplyは禁止。最終planが差分0件になることを確認し、機密を含む一時計画を削除する。
5. 失敗・部分反映時は候補を現行化せず、リソース・state・実効設定を再照合。前の設定への復旧は新しいplanで影響と承認を確認する。IAM伝播待ちなどで失敗しても古い計画を再適用しない。

B後は `node --import tsx scripts/productionStoreStage.mjs sell --check` で検証専用状態とZIPを照合。実行ロール・専用Secretの一致、既存Web・未認証401・公開新刊の疎通、5xxを確認する。許可済みの本人確認が可能なら無料会員の `GET /membership` が `available=true`、`purchasesEnabled=false`、退会有効・上限なしであることを確認。無料アカウントのGETだけでは鍵の読み取り成功を証明できない。偽の購入・通知で試験しない。

### C　Macへの連絡文

**Bの確認が完了するまで以下を実行しない。** 受信準備完了後にWindowsから本人・Mac側に連絡する。

> Windowsで本番APIの検証・復元を接続しました。新規販売とリスト上限は停止中です。本人が許可した場合だけApp Store Connect → つみほん → 一般 → アプリ情報 → App Store Server Notificationsで、Production Server URL に https://vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications をVersion 2として登録してください。保存後に開き直し、URL・末尾スラッシュなし・V2・既存Sandbox維持を確認してください。Apple Developerのログイン解除通知先は変更しません。登録結果だけをWindowsに返し、TESTを自分で送信しないでください。

### D　承認後に限り公式TESTを1回送信

登録完了の報告後、本人のTEST承認を確認してWindowsから実行。作業場所は `apps/api`。

```powershell
node --import tsx scripts/productionStoreProbe.mjs --approved-v2-test-once
```

[公式TESTの要求](https://developer.apple.com/documentation/appstoreserverapi/request-a-test-notification)は1回。[配送状態の読取](https://developer.apple.com/documentation/appstoreserverapi/get-test-notification-status)は同じトークンで最大3回。スクリプトはAppleの応答本文・トークン・署名本文をファイルに保存しない。成功表示は `test-delivered-check-lambda-logs`。東京のCloudWatch Logs `/aws/lambda/book-record-production-api` で同じLambda実行の `store_notification` の `result=test` と `POST /app-store/notifications` の204を照合。これは通知の受理証明で、実取引や購読の付与までは証明しない。

未確認・タイムアウト・配送失敗時はコマンドを繰り返さず、送信時刻と既存ログで調査する。トークンを保持しないため、終了後に同じトークンを使う照会はできない。

### E　販売開始と緊急停止

D成功、両商品の状態、契約、復元、監視、本人の販売承認を確認。作業場所は `apps/api`。

```powershell
node --import tsx scripts/productionStoreStage.mjs sell --candidate
```

Bの共通手順で **追加0・更新1・削除0**、API Lambdaの `APP_STORE_PURCHASES_ENABLED` がfalseからtrueになるだけであることを確認。実効設定・会員状態の再取得、日本円の月額・年額、加入と復元の導線、Apple・Google認証、APIの5xx・タイムアウトを確認。既存ユーザーのデータ変更や実購入は別承認。既存の会員状態のキャッシュには再取得が必要な場合がある。

**緊急時のみ**　新規加入を閉じる操作は `node --import tsx scripts/productionStoreStage.mjs pause --candidate`。同じ共通手順で販売フラグだけをfalseに戻す。Secretの取得なし。実行時は復旧権限を確認する。検証・復元・通知、購読の紐付け、読書記録、退会処理を保護する。既存契約の解約、進行中のStoreKit取引取消、App Store側の商品停止はこの操作に含まれない。

## 4. 本人からの連絡に必要な情報

公開時は実際のストア公開状態、対象Build、有料契約と商品2件の状態、Appleの回答の要旨を共有してください。鍵の再照合は不要です。次のどこまで許可するかを明示してください。

- Aの本番履歴照会1回と、そのためのSecretのプロセス内利用。
- A成功時のBの専用IAM・APIに限ったplan、反映、必要時の復旧と、必要な権限の範囲。
- B完了後のMacでのV2登録、登録後のWindowsでの公式TEST 1回と最大3回の配送状態照会、照合用ログ確認。
- 全条件が整った時点の販売開始と、問題時の販売停止。リスト上限・実購入は対象外。

契約者情報、鍵、識別子の値、トークン、署名データは連絡に含めないでください。
