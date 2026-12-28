# つみほん iOS 1.0 ｜ 2環境構成 STEP 1 実施報告とMac側への実装依頼

2026年12月28日 JST ／ Windows → Mac

**開発APIへの反映完了。次はMacで接続先の切替と保存領域の分離を実装してください。** このファイル全体をMac側のCodexに渡せます。後半が実装依頼です。以前のValidation構築案・接続予定値は廃止しました。TestFlightへのアップロード、実購入、審査提出の許可は含みません。

## 1. 接続設定

AWSは東京リージョン。バックエンドは開発と本番の2つです。開発では同一のAPIとUser Poolに、アプリ別の公開クライアントを用意しました。IDは秘密鍵ではありません。

| 項目 | Debug | 配布版のSandbox | 配布版のProduction |
| --- | --- | --- | --- |
| API_HOST | `7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com` | `7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com` | `vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com` |
| COGNITO_HOST | `book-record-development-auth.auth.ap-northeast-1.amazoncognito.com` | `book-record-development-auth.auth.ap-northeast-1.amazoncognito.com` | `book-record-production-auth.auth.ap-northeast-1.amazoncognito.com` |
| COGNITO_CLIENT_ID | `45035cvns274ul66apmngljde1` | **`2idoigq75psuusfcfko8sdoq7a`** | `7rgh8mpf56dmt2ldmfg3a4bc54` |
| OAuth callback | `jp.tsumihon.ios.dev://oauth/callback` | `jp.tsumihon.ios://oauth/callback` | `jp.tsumihon.ios://oauth/callback` |
| Bundle ID | `jp.tsumihon.ios.dev` | `jp.tsumihon.ios` | `jp.tsumihon.ios` |
| App Apple ID | 6852816227 | 6852963909 | 6852963909 |
| 購読グループ | 22767051 | 22769109 | 22769109 |
| 月額 | `jp.tsumihon.ios.dev.study.monthly` | `jp.tsumihon.study.monthly` | `jp.tsumihon.study.monthly` |
| 年額 | `jp.tsumihon.ios.dev.study.yearly` | `jp.tsumihon.study.yearly` | `jp.tsumihon.study.yearly` |
| 認証 | Google / Apple | Google / Apple（実機未確認） | 既存設定維持、Apple有効化は別作業 |
| 新規購入 | 開発用Sandbox | 配布用Sandboxのみ有効 | 本番販売は今回開始していない |

本番欄は既存の引継ぎ値で、今回の本番への接続・再検証はありません。配布版は認証先、API、キャッシュ、購入処理の設定を一組で選びます。Cognito Hosted UI Classic、認可コード、PKCE S256、state、スコープ `openid email profile`、一時ブラウザ、APIへのAccess Token送信を維持します。

**同じ開発アカウントであれば、DebugとTestFlightの本棚・リスト・獲得済み蔵書印・退会対象は共通です。** 購読の判定はアプリごとに分かれます。APIのクライアントIDは端末やTestFlightからのインストールを証明しません。配布試験は専用の利用者を使い、退会用にはさらに別の使い捨て利用者を用意してください。開発の本棚は本番に移りません。

## 2. Windows側の変更と結果

- 既存の開発用プールに公開クライアント `book-record-development-testflight` を1つ追加。元のWeb / iOS用クライアントは維持。APIは検証済みAccess Tokenの `client_id` でアプリを選択します。リクエスト本文・クエリで検証先は指定できません。
- 開発用Lambda `book-record-development-api` だけを更新。配布用アプリの検証器、Apple照会、再利用中の通信をDebugから分離。署名・環境・Bundle・グループ・商品・所有者・最新購読状態を検証。開発はSandboxだけ、本番設定ではProductionだけを許可。検証が失敗しても他方に切り替えません。
- 既存の開発用Secretを開発内だけで共用。鍵・JSON・権限は変更せず、Debugの登録グループは維持し、配布商品の検証は22769109に固定。Appleの通知履歴の短時間の照会に両Bundleで成功。購入・復元や署名付き通知の実配送は未試験です。
- 開発Neonだけに `0027_subscription_bundle.sql` を適用。`study_subscriptions.bundle_id` はNULL許容のtext。既存NULLは従来のアプリに限定し、新規は検証済みのアプリに対応するBundleを記録します。従来の環境と元取引IDの一意制約を維持し、異なる所有者・アプリとの衝突時は409。既存のリンクを上書きしません。
- 開発DBでは0000〜0026が全件一致。0014と0015の間にあった既存の履歴2件はそのまま保持。対象SQLと列の未作成を確認し、0027とその履歴を同じトランザクションで追加しました。前後とも利用者2、本棚120、リスト2、10選項目11、購読1（Sandbox）。購読の旧3列の一致まで照合。読書データは更新していません。
- **本番DBは今回未移行。次にこの版のAPIを本番へ出す前に、別承認で本番スキーマを照合し、未適用なら0027を先に適用します。** 現行の本番API・公開Webは変更していません。
- 全体planの新刊・退会ワーカーは共通ZIPの差分なので除外。Validation用の未反映Terraformや共通失効テーブル案は現行構成から外し、開発・本番のApple連携解除は各環境の既存DBで扱います。新しいNeon、Gateway、Lambda、Secret、定期実行、共有テーブルは作成していません。追加固定費を伴う専用基盤はなく、既存サービスの利用量は増えます。

## 3. 検証結果

| 対象 | 結果 |
| --- | --- |
| API型チェック・Lambdaビルド | 成功 |
| APIテスト（隔離DB・模擬Appleを含む） | 29成功 |
| PostgreSQL 17.11 一時コンテナ | 84成功 |
| Webテスト | 20成功。TypeScriptとESLintも成功 |
| Terraform | モック7成功。開発・本番のローカルvalidate成功 |
| 新クライアント | GoogleとAppleへ各302、Cognitoの戻り先一致。認証完了前に停止 |
| 資格なしの開発API | 本棚、リスト、10選、会員の4経路で401 |
| 配布アプリとDebugの照合 | 両方で `sandboxAuthenticated`。配布版の新規購入フラグのみ後から有効化 |
| 反映後の差分 | 開発API限定は0件。全体は新刊・退会ワーカーのコード差分2件が残り、どちらも未反映です。 |

Webの本番ビルド、実利用者でのログイン・更新、Appleの実購入・復元・通知送信、実退会、App Reviewは行っていません。検証中にユーザーのアカウントを作成していません。

## 4. 会員APIと運用

通常の `GET /membership` と `POST /membership` を使います。POST本文は `{"signedTransaction":"<StoreKitの署名付き取引>"}` の1項目だけです。例は形の説明で、ダミー値を送信しないでください。成功時は同じ会員形式が返ります。アプリごとの切替用ヘッダーや追加の秘密値は不要です。

- `available` と `purchasesEnabled` の両方がtrueであることを購入直前にも確認。新規購入の停止と成立済み取引の照合・復元を分けます。`accountDeletionEnabled` は明示true時のみ退会を許可。省略時は両ボタンとも安全側に扱います。`listLimits` の省略・nullは件数制限なし。制限はサーバー応答を尊重します。
- 400 INVALID_TRANSACTIONは署名・内容・対象を確認、409 ACCOUNT_MISMATCHは紐付けを変更せず本人確認、503 STORE_UNAVAILABLEは一時保留。401は既存の認証更新規則を維持します。購入失敗や不明状態で別アカウントに自動再送しません。
- 配布アプリのApp Store Server Notifications V2のSandbox URL候補は **`https://7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications/testflight`**。Debugは既存の `/app-store/notifications` を維持。Appleログインの解除通知 `/auth/apple/notifications` は別です。今回はApp Store Connectで保存していません。後日、本人承認後に配布アプリのSandbox URLを先に設定し、公式TESTと受信204を照合します。[Appleの通知先設定](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/enter-server-urls-for-app-store-server-notifications/)
- 配布テスト用の新規購入停止は開発Terraformの `testflight_purchases_enabled=false` で行います。既定はfalse、今回のWindowsではGit対象外の `testflight.auto.tfvars` にtrueを設定。再構築時に確認してください。障害時はまず新規購入を止め、状態照会と復元を維持します。旧APIへ戻す必要があれば配布テストも停止し、配布用購読が1件でもある場合はアプリを区別しない旧版へ戻さず修正版で復旧します。DB列・既存履歴は削除しません。

---

# Mac側のCodexへの実装依頼

この報告書の接続設定を正として、Version 1.0のリリースに必要なiOS側の変更とローカル試験まで進めてください。以前依頼したValidation環境への切替は中止です。既存の作業差分を確認し、必要な修正だけを統合してください。Windows側のバックエンド・Terraform・DBはMacで変更しません。

## A. 接続先とデータ保護

1. 本体・Widgetのビルド設定、認証、ReaderSession、ServiceClient、StoreKit監視、起動処理、Keychain、キャッシュを調査。現在の変更を保ち、上記3通りの設定を2つの接続先に対応させてください。Debugは従来設定です。
2. 配布版では署名検証済みの [AppTransaction.shared](https://developer.apple.com/documentation/storekit/apptransaction/shared) とBundle・取得環境を、認証復元・本棚通信・会員照会・取引処理の前に確認してください。Sandboxなら開発APIと新しいTestFlightクライアント、Productionなら本番用の一組です。初回未判定、署名不正、識別子不一致、Xcode環境では送信や購入を保留します。手動選択や本番への自動フォールバックは導入しません。[refresh()](https://developer.apple.com/documentation/storekit/apptransaction/refresh%28%29) は本人操作時のみ。
3. 同一の配布Bundleを上書きする前提で、環境・クライアント・利用者ごとにトークン、暗号鍵、保存本棚、書影、会員資格、記念品、Widget、未確定取引を分離。切替時に旧リクエストの完了が新しい画面へ反映されないようにします。判別できない旧キャッシュは自動移送せず、未確定の購入を消さないでください。
4. 認証開始後のコールバックは開始時の設定と照合し、PKCE・state・既存の401再試行上限と503時の状態保持を維持します。Appleの認証は開発プールの既存IdPを通します。配布アプリからの表示名、同意、戻り先、本人照合が成立するかは後日の実機確認対象です。

## B. 購入・復元と審査

1. 月額・年額の取得、購入、未完了取引、復元、更新通知のすべてで、検証済み取引の環境・Bundle・商品ID・購読グループ・所有者を確認してください。購入時は接続先の会員APIから得た本人のUUIDをappAccountTokenに渡します。Appleの購入用アカウントとつみほんのログインを混同しません。
2. 未検証・別環境・別人の取引を送信・完了・自動移送しないでください。サーバーで権利が確認でき、サービスを提供した後に購入取引を完了します。返金・失効時は既存の状態更新を保ちます。[Appleの取引完了仕様](https://developer.apple.com/documentation/storekit/transaction/finish%28%29)
3. 本番で購入や退会のボタンを強制的に有効にしないでください。会員APIの新旧応答をGETとPOSTの両方で試験します。テスト用本棚の内容が一般公開版には移らないことを、テスター向け案内に明記します。
4. [TestFlightの課金](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testing-subscriptions-and-in-app-purchases-in-testflight/) と [審査時の課金](https://developer.apple.com/help/app-review/before-submitting-for-review/configure-in-app-purchases/) はSandboxですが、審査中にアプリ取得環境と全購入の環境が必ず同一になる保証は確認できていません。異なるケースを模擬して安全に止め、未解決なら提出前に報告してください。審査用の隠しスイッチは入れません。審査担当者へのアクセス提供方法も整理してください。

## C. 完了条件と報告

- 本体とWidgetのDebug / Releaseビルド、既存回帰テスト、今回の境界テストを実行してください。未購入初回、圏外、再起動、両版の上書き、アカウント変更、遅延応答、未完了取引、復元、別アプリの商品、販売停止、期限切れ、401・409・503を重視します。テストはローカルの模擬通信で進めます。
- 今回の依頼だけでTestFlightへのアップロード、実機上書き、ログイン、実購入・復元、連携解除、削除、実データ変更、通知送信、Apple設定変更、審査提出、Gitコミット・プッシュは行いません。後日の個別承認後に、内部テスターで未購入起動 → 接続先確認 → 認証 → Sandbox購入・復元 → 状態変化の順に確認します。
- Windows側への報告はMarkdown 1本にまとめ、変更ファイル、ビルド・試験件数、未確認事項、実機での再開地点、本人操作、Windows側の対応事項を明記してください。模擬試験と実測を区別し、認証情報、通知本文、購入証明、個人情報、読書内容は含めません。重大な問題以外はリリース後の候補として短く残してください。
