# つみほん iOS Version 1.0 ｜ STEP 2 配布用Sandbox通知の検証結果とMac側への依頼

2026年12月28日 JST　Windows → Mac　開発・本番の2環境構成

**STEP 2は軽微な課題を残して完了。STEP 3のRelease確認とArchive作成に進めます。** 配布用アプリに対する公式TESTは1回で届き、開発APIがAppleの署名と配布用Sandboxの条件を検証して204を返しました。通常の購読通知の設定値は未確認です。本人が行う操作とMac側への依頼は末尾の⑪にまとめました。

## ① 総合結果

| 項目 | 結果 | 残課題・判定の根拠 |
| --- | --- | --- |
| Sandbox URLの登録 | 確認済み | Mac側が別タブで保存値を再確認。今回、対応する開発ルートに実際に到着 |
| 通知バージョンV2 | TESTは2.0。通常通知は未確認 | ②の設定照会またはSTEP 4の実配送で判定 |
| Apple公式TEST通知の送信 | 1回、HTTP 200 | 新しい送信要求なし |
| AWS側の通知受信 | 1実行、TEST 1件 | 同一実行の処理結果とHTTP応答を照合 |
| 署名検証 | 成功 | 稼働APIの検証成功に加え、配送照会が返した署名付き通知も手元で検証 |
| Bundle ID・環境 | 配布用、Sandbox一致 | TESTにはApp Apple IDと取引情報が含まれず、商品の実取引照合はSTEP 4 |
| HTTP 204 | 確認済み | 開発Lambdaのリクエスト完了ログ |
| Apple側の配送成功 | SUCCESS、試行1回 | ③の照会結果。照会時の一時的な404は配送失敗に数えない |
| 既存データ保護 | 対象9テーブルで差分なし | 会員資格の実照会は未実施 |
| Debugとの分離 | 配布用経路への実配送と双方向の模擬試験に合格 | Debugへ公式TESTは送っていない |
| TestFlight配布準備 | サーバー側でArchive・内部配布を妨げる問題なし | 署名・アップロード・内部テスターの実機確認はMac側 |

## ② 実際の設定確認結果

対象は「つみほん」配布用アプリ、SKU `tsumihon-ios`。Mac側の登録報告と、現在の開発Lambdaに入っている固定値を照合しました。App Store Connectの商品販売状況はWindows側で直接再取得していません。

| 設定 | 配布用Sandbox | Debug用Sandbox |
| --- | --- | --- |
| Bundle ID | `jp.tsumihon.ios` | `jp.tsumihon.ios.dev` |
| App Apple ID | 6852963909 | 6852816227 |
| 購読グループ | 22769109 | 22767051 |
| 月額 | `jp.tsumihon.study.monthly` | `jp.tsumihon.ios.dev.study.monthly` |
| 年額 | `jp.tsumihon.study.yearly` | `jp.tsumihon.ios.dev.study.yearly` |
| 通知パス | `/app-store/notifications/testflight` | `/app-store/notifications` |

開発用の登録先は `https://7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications/testflight` です。末尾のスラッシュはありません。Sign in with Appleの解除通知は別の `/auth/apple/notifications` です。Mac側報告では配布アプリの本番通知先は未設定。今回、本番には接続していません。

### 通常通知のバージョンを確認する方法

[Appleの登録手順](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/enter-server-urls-for-app-store-server-notifications/)と[通知の有効化](https://developer.apple.com/documentation/appstoreservernotifications/enabling-app-store-server-notifications)には環境ごとのバージョン選択の説明があります。[TN3180](https://developer.apple.com/documentation/technotes/tn3180-reverting-app-store-server-notifications-v1)でもV1は非推奨で、V1に戻すAPIが案内されています。新規登録が常にV2になるという保証や、今回選択欄が表示されなかった理由は公式資料から特定できません。**V1を設定していてもTESTはV2形式で届く**ため、今回の成功だけで通常通知の保存値は確定できません。[AppleのTEST仕様](https://developer.apple.com/documentation/appstoreserverapi/request-a-test-notification)

既存のApp Store Connect API読み取り権限があれば、[Read app information](https://developer.apple.com/documentation/appstoreconnectapi/get-v1-apps-_id_) で [App.Attributes](https://developer.apple.com/documentation/appstoreconnectapi/app/attributes-data.dictionary) を確認できます。

```http
GET https://api.appstoreconnect.apple.com/v1/apps/6852963909?fields[apps]=bundleId,subscriptionStatusUrlForSandbox,subscriptionStatusUrlVersionForSandbox
```

- 返却された `data.attributes` のBundle ID、Sandbox URL、`subscriptionStatusUrlVersionForSandbox` の3点を照合します。`V2` なら設定確認完了。`V1` なら購入試験前に本人へ変更を相談します。欠落・null・権限エラーでは確定しません。
- このWindows作業環境には使用可能と確認できた専用のConnect API資格がなく、照会は未実施です。課金用の既存鍵はApp Store Server APIにだけ使用しました。新規発行・設定変更はありません。
- 読み取り手段がなければ、STEP 4で許可された配布用Sandbox購入の時刻と、同じ配布用ルートの `store_notification` の `verified` および204を照合します。通常のV2署名付き取引通知を受けられることの実証になります。現行ログだけではイベントの種類を特定できません。複数候補、未着、失敗時は断定せず、Apple側の通知履歴などで追加照合します。

## ③ Apple公式TEST通知の結果

開発用の既存課金鍵とApple公式ライブラリを使用し、配布BundleとSandboxに固定しました。照会用トークンは一時的にメモリで扱い、ログやファイルには保存していません。

| JST | 操作 | 実測 |
| --- | --- | --- |
| 17:29:05.738〜06.362 | [Request a Test Notification](https://developer.apple.com/documentation/appstoreserverapi/request-a-test-notification) | 送信1回、200 |
| 17:29:07.640 | Apple側の配送試行時刻 | 1回、`SUCCESS` |
| 17:29:08.869〜09.057 | [Get Test Notification Status](https://developer.apple.com/documentation/appstoreserverapi/get-test-notification-status) 1回目 | 404、`4040008` |
| 17:29:13.061〜13.264 | 同じ通知の照会2回目 | 404、`4040008` |
| 17:29:20.779〜21.666 | 同じ通知の照会3回目 | 200、配送成功を確認して終了 |

最初の2回は照会時点で結果を取得できず、いずれもAWSの204記録より前でした。Appleの最終応答に配送URLや個別のHTTPステータスは含まれていません。宛先はMacの保存値と開発Gateway・Lambdaの経路、204はAWS記録で確認しました。照会で受け取った署名付きTESTをAppleのルート証明書と公式検証器で再検証し、バージョン2.0、Sandbox、配布Bundleの一致を確認しました。

## ④ AWS側の受信結果

- 東京の開発HTTP APIの既定ステージで `ANY /{proxy+}` から `book-record-development-api` への統合を確認。GatewayでBearer認証を要求せず、Lambda内の通知ルートもCognito認証の対象外です。会員APIには引き続き認証が必要です。
- Lambdaの状態はActive、更新は成功、タイムアウト12秒。実行中のコードハッシュと開発用ZIPが一致し、ZIP内の `lambda.js` とローカルの再ビルド結果も一致しました。専用実行ロールと開発用Secret参照先が一致。通常権限ではIAMポリシー本文の直接確認はできませんでしたが、初期化を伴う今回の実行で鍵を必要とする検証とログ出力に成功しました。
- 起動記録は17:29:08.537。Appleの試行時刻の約0.90秒後です。Gatewayの正確な受信開始時刻は未計測です。17:29:12.373に遅延の中間記録、17:29:14.593に `test`、17:29:14.653に **`POST /app-store/notifications/testflight` 204** を同一実行で確認しました。
- リクエスト処理4,878 ms、Lambda実行6,495.75 ms、初期化310.14 ms。17:29台のGatewayは1件、4xx・5xxとも0件。Lambdaは1実行、エラー・スロットリングとも0件。17:28:55〜17:30:16のログで追加配送・重複処理は観測されませんでした。中間記録は同じ処理の経過を示します。
- 通知先のパスで検証器を選択し、クエリや未検証の本文から切り替えません。Appleの証明書・署名、2.0、通知種別・UUID、Bundle ID、環境を検証し、SandboxでApp Apple IDがある場合はこれも照合します。TESTはこの時点で終了します。コード上、署名検証に必要な通信以外の購読状態照会やDB書き込みを行いません。重複時も再検証して終了し、通知履歴テーブルへの保存や権利付与はありません。

## ⑤ 不具合と修正内容

今回の実配送で修正を要する受信障害は見つかりませんでした。照会の404は同じ通知の後続照会で解消し、受信処理の変更は不要です。実装の変更は回帰試験に限定しました。

| 今回の変更ファイル | 内容 |
| --- | --- |
| `apps/api/test/testFlightStore.test.ts` | 両通知先の再配送・誤配送・異常応答の試験を追加。既存試験に一時的なDB障害時の503と購読保持を追加 |
| `docs/tsumihon-step2-sandbox-notifications-handoff.md` | この報告とMac側への依頼 |

Lambda再配布、Terraform適用、DB変更、Apple設定変更、追加リソースは不要です。コミット・プッシュはしていません。既存の未コミット変更は保持しました。特に `apps/api/src/routes/membership.ts` のGET・POST両方に退会フラグを返す既存差分は、現在の開発稼働版には含まれています。今後別の作業コピーから再ビルドする際は取りこぼしを確認してください。

## ⑥ 回帰テスト結果

| Windows側 | 既存 | 新規 | 成功 | 失敗 | スキップ |
| --- | ---: | ---: | ---: | ---: | ---: |
| APIのTypeScriptテスト、隔離DB・模擬Appleを含む | 29 | 2 | 31 | 0 | 0 |
| 一時PostgreSQL 17.11での結合・回帰 | 84 | 0 | 84 | 0 | 0 |
| 合計 | 113 | 2 | **115** | **0** | **0** |

API型チェックとLambdaビルドも成功。既存試験内の追加アサーションは新規件数に含めていません。

- Debug・配布用それぞれのTESTで空の204、同一通知の再受信、取引照会なし、反対の検証器を指定するクエリの無効性を確認。両方向のBundle取り違え、Production混在、署名欠落・署名拒否、不正JSON、検証サービスの一時障害もローカルで確認しました。
- 会員取得、購入・復元、販売停止中の成立済み取引、所有者違い、商品・グループ不一致、AppleやDBの一時障害を回帰確認しました。異常通知を実環境へ送っていません。
- 今回のApple実通信は配布用SandboxのTESTとその照会のみ。通常の購読イベント、実際の購入・復元、実ユーザーでの会員照会、TestFlightでの認証・キャッシュ分離、審査時の環境は未検証です。Mac側の既報のiOS試験は上の件数に含めていません。

## ⑦ 既存データへの影響

開発Neonで送信前17:29:04.493と送信後17:29:25.564に読み取り専用の集計を完了しました。各時点で一貫したスナップショットを使い、行数と全列から作った比較値をメモリ内で突合しました。個々の行・比較値は記載しません。

| 対象 | 前 | 後 | 内容の差分 |
| --- | ---: | ---: | --- |
| 利用者 | 2 | 2 | なし |
| 書誌 | 126 | 126 | なし |
| 本棚、評価・感想・読了日・お気に入りを含む | 120 | 120 | なし |
| マイリスト | 2 | 2 | なし |
| マイリスト項目 | 3 | 3 | なし |
| 10選 | 2 | 2 | なし |
| 10選項目 | 11 | 11 | なし |
| 蔵書印 | 21 | 21 | なし |
| 購読の紐付け | 1 | 1 | なし |

購読は両時点とも、旧形式を含むDebug側Sandbox 1件、配布用Sandbox 0件、Production 0件です。現在の権利は紐付けとAppleの最新状態から都度判定されます。今回のTESTによる権利の書き換えはありません。既存契約の有効期限やApple側の状態自体は照会していません。通知履歴のDB行も追加されません。

移行履歴30件のうち、リポジトリの28件すべてが時刻と内容で一致し、`0027` と `study_subscriptions.bundle_id` を確認しました。既存の余分な履歴2件はそのままです。

## ⑧ App Review時の課金環境

[Appleの審査案内](https://developer.apple.com/help/app-review/before-submitting-for-review/configure-in-app-purchases/)では、審査のアプリ内課金にSandboxを使います。[TestFlightのアプリ内課金](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testing-subscriptions-and-in-app-purchases-in-testflight/)もSandboxです。一方、[AppTransaction.environment](https://developer.apple.com/documentation/storekit/apptransaction/environment) はアプリの取得取引に署名したサーバー環境を表します。審査中のすべての取得取引と購入取引が同じ環境になる保証は、調べた公式資料では確認できませんでした。

| 取得環境と課金環境 | 現行設計の挙動と判断 |
| --- | --- |
| Sandbox・Sandbox | 配布用開発クライアントと開発APIを使用。未購入で起動でき、購入・復元も成立するかSTEP 4で確認 |
| Production・Sandbox | 取得時点では本番を選択。購入の環境不一致を検出すると送信・finishを止めるため、審査で購入を完了できない可能性あり |
| 取得環境を安全に決定できない | 自動切替を行わず停止。未購入での初回起動時に特に確認 |

**提出前の最小対応**　未購入のTestFlight実機で取得環境の判定を確認し、取得Production・課金Sandboxの組み合わせは模擬試験でも確認します。TestFlightだけで審査環境まで実証できないため、審査ビルドでの署名済み取得環境の扱いをApple Developer Supportに照会するか、同等の公式根拠を得てください。混在する場合は、課金開始前に信頼できる環境判定が可能かを確認してから最小の修正を決めます。判定が確定しないまま本番利用者の資格で開発APIに取引を送らず、提出は保留してください。審査用スイッチ、手動切替、署名検証の緩和、本番でのSandbox許可は追加していません。

## ⑨ STEP 2の完了判定

**軽微な課題を残して完了。** URLの一致、TEST配送、署名付きV2の検証、HTTP 204、データ保護を確認しました。残る通常通知の設定確認は、既存権限で確認できればSTEP 3中に、できなければSTEP 4の初回Sandbox購入と併せて行います。追加TESTはこの疑問の解決に役立ちません。審査環境の確認は提出前の条件です。

## ⑩ STEP 3への移行可否

| 作業 | 判断 | 条件 |
| --- | --- | --- |
| Archive作成 | 進行可 | Release、配布署名、Widget、ビルド番号を確認 |
| TestFlightアップロード | 条件付きで可 | Xcodeの検証成功、対象アプリと自動配布先の確認、本人承認 |
| 内部テスターへの配布 | 条件付きで可 | 処理完了、必要なコンプライアンス回答と本人指定の内部グループを確認 |
| Sandbox購入試験 | STEP 4で条件付き | 未購入起動・開発接続・認証・商品取得・未処理取引の確認後、本人の許可を得て実施。V1と判明した場合は先に設定を解決 |
| App Review提出 | 保留 | STEP 4とSTEP 5の本番Apple認証・退会・課金基盤、審査時の環境とアクセス方法の確認を終えてSTEP 6で判断 |

### サーバー側の受け入れ条件

- 開発APIは `7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com`、Cognitoは `book-record-development-auth.auth.ap-northeast-1.amazoncognito.com`。専用公開クライアント `2idoigq75psuusfcfko8sdoq7a`、戻り先 `jp.tsumihon.ios://oauth/callback`、GoogleとSignInWithApple、code、openid・email・profileを開発AWSで確認しました。PKCE S256を維持。今回、本人の認証はしていません。
- `TESTFLIGHT_PURCHASES_ENABLED=true`、`APP_STORE_ENABLED=true`。未紐付け時の `GET /membership` は認証・鍵の準備成功時に200、`state=free`、`available=true`、`purchasesEnabled=true`、`accountDeletionEnabled=true`、`listLimits={"lists":3,"books":30}` と本人用の `account` を返す想定です。制限は開発環境の既定値です。退会の実行は含みません。
- `POST /membership` はJSONで `signedTransaction` だけを送ります。検証済みCognitoクライアントで検証器を決め、購入署名、Sandbox、Bundle、商品、グループ、本人のappAccountToken、Apple最新状態を確認。成功時は200で同じ会員情報に状態・商品・期限を含めて返します。通常の有効な購入は `active`。通知受信だけでは会員になりません。
- 新規購入前に未完了取引を照合します。400は入力・取引、409は所有者、503は一時障害を確認し、401は通常の認証更新規則を適用。応答不明、環境不一致、取引と権利状態の矛盾が残ればfinishしません。販売停止中も既存契約の照会・復元は独立して行えます。
- 同じ開発利用者ならDebugとTestFlightで本棚やリスト、退会対象が共通です。購読はBundleごとに判定し、旧形式のBundle未指定行はDebug側だけが参照します。配布用の試験には許可された専用アカウントを使ってください。追加のiOS環境変数や鍵は不要です。

## ⑪ Mac側への次の依頼

以下を報告書と一緒にMac側のCodexへ渡してください。

```text
つみほん iOS Version 1.0 のSTEP 3をお願いします。添付のWindows報告書を読み、
開発・本番の2環境を維持して、Releaseの最終確認、Archive、検証、本人承認後の
App Store ConnectへのアップロードとTestFlight内部配布まで進めてください。

配布アプリは「つみほん」jp.tsumihon.ios、App Apple ID 6852963909、
SKU tsumihon-ios。配布用Sandboxの公式TESTは1回で配送成功、開発APIで
署名検証と204を確認済みです。追加のTEST送信は不要です。

1. 作業前にGitの状態と前回のRelease 1.0 (1)、対象Team、配布アプリとWidgetの
   Bundle、署名、Provisioning、App Groups、Keychain、URL Scheme、拡張の
   バージョン整合、既存アップロードとの番号重複を確認してください。
   本人の別作業は保持し、確認用UI・通信記録・ローカルStoreKit構成・秘密値が
   配布物に含まれないことを確認。不要な変更や新規環境は追加しないでください。

2. 報告書②と⑩の設定をiOS実装と照合してください。署名済みAppTransactionの
   Bundle・App Apple ID・環境を確認し、Sandboxでは開発APIとTestFlight専用
   クライアント、Productionでは本番設定を一組で使うことを検証してください。
   判定不能・不一致・Xcodeの場合に本番への自動接続がないこと、未購入起動、
   キャッシュ分離、未完了取引、取得Production・購入Sandbox時の送信とfinishの
   停止をローカルで回帰確認してください。本番への実通信は行いません。

3. 既存の利用許可済みApp Store Connect API読み取り資格があれば、②のGETで
   配布用Sandbox URLとバージョンを照合してください。なければキーを新規発行せず、
   STEP 4の通常通知で確認する項目として記録し、Archive準備は続けてください。
   V1の明示、URL相違、対象アプリ不一致は報告し、勝手に変更しないでください。

4. 配布対象のReleaseをArchiveし、XcodeのValidate Appで確認してください。
   Appleへの認証や2要素認証が必要なら本人に画面上の操作を案内し、コードや
   秘密値は共有させないでください。証明書失効や権限変更が必要なら一旦停止。
   既知の警告、新しい警告、配布を妨げるエラーを区別してください。

5. アップロード前にアプリ名、ID、バージョン、ビルド、検証結果、自動配布の
   有無と対象グループを本人に提示し、明示承認を得てください。自動配布がある
   場合はその範囲も先に確認します。将来の審査利用を想定する場合、内部専用に
   限定する配布設定を本人の意図なく選ばないでください。承認後1回アップロードし、
   結果不明時は既存ビルドの処理状況を先に照合し、重複送信を避けてください。

6. 処理完了、輸出コンプライアンスなどの未回答事項を確認してください。
   本人が事実を確認して回答し、対象の内部グループと配布範囲を承認したら、
   許可された内部配布だけを行ってください。外部配布・審査提出・公開はしません。

7. STEP 4の実機試験は別途本人の許可を得て開始してください。最初は未購入で
   起動し、通信前に取得環境と選択先を安全に確認します。Productionや不明なら
   本番通信前に停止。Google・Appleの認証、本棚、リスト、蔵書印、GET /membership、
   月額・年額商品の取得と未処理取引を確認後、本人が許可したSandbox月額購入、
   復元、更新・失効などへ進む段取りを用意してください。今回は購入しません。
   初回購入時はWindows側がCloudWatchで通常のverifiedと204、会員APIの結果を
   照合できるよう、JST開始・終了、経路、HTTP、状態、再試行数のみを記録します。
   購入を繰り返して通知を作らないでください。

8. Apple審査時の取得環境と課金環境が一致する根拠が得られなければ、
   ⑧に沿ってAppleへの問い合わせ案を作り、送信は本人の承認を待ってください。
   隠しスイッチ、手動切替、検証緩和、Sandbox取引の本番送信は行いません。

AWS・DB・Terraform、通知設定、既存購読、退会、本番、Gitコミット・プッシュは
今回変更しません。結果はMarkdown 1本で、実施内容、試験件数、Archiveと検証、
アップロードと配布状況、残る本人操作、STEP 4の再開地点、Windowsへの依頼を
まとめてください。認証情報、署名付き本文、取引番号、個人情報、読書内容は不要です。
```
