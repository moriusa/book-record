# つみほん iOS 1.0 ｜ Phase I 本番接続結果と実機検証依頼

2026年12月28日 JST　Windows → Mac・運営者

**本番のGoogle認証を開始できます。最初の試験は既存Web利用者の読み取りだけです。** 確認版でのログインや購入をWindowsから行っていません。Appleログイン、退会受付、販売、リスト件数制限、審査提出は保留です。Macで使う設定は②、貼り付け用の依頼は⑫です。

## ① 総合結果

| 項目 | 実装 | 自動テスト | 本番反映 | 疎通確認 | 残課題 |
| --- | --- | --- | --- | --- | --- |
| Cognito | 既存プールにiOS公開クライアント | 設定検査・モック | 済 | 設定を再取得 | 実機でコード交換 |
| Google | 既存IdPと共用 | 同一subを照合 | 済 | 認可開始302 | 実ログインと本棚一致 |
| Apple | 通知と旧認証拒否 | 隔離試験 | 通知経路のみ | 本番の実配送なし | Services ID、IdP、解除・再同意 |
| API認証 | Web・iOSのAccess Token | 署名付きテスト、所有者検証 | 済 | 保護7経路401 | 実トークン |
| DB移行 | 0026まで既存 | 移行試験・本番読取 | 追加DDLなし | 27件・列定義一致 | 復元訓練未実施 |
| 読書管理 | A〜E | PostgreSQL合格 | 共通API済 | 公開新刊200 | 既存Web・iOS認証後の照合 |
| 蔵書印 | 18種54段階 | 閾値・再実行 | 7人48件 | DB再照合 | iOS復元 |
| 退会 | 権限分離・再試行 | 合成データで連鎖削除 | ワーカー作成、定期実行・受付停止 | 空で1回成功 | 通知先・監視と定期運転 |
| 課金 | 配布識別子固定、都度照会 | 模擬・署名不正拒否 | コードのみ、無効 | 実購入なし | キー・配布検証先・復元 |
| 課金通知 | V2署名検証 | 模擬再送・宛先違い | コードのみ、無効 | Apple実配送なし | 登録・TEST |
| 規約・プライバシー | Web原稿修正 | 型・Lint・Webテスト | 未公開 | 旧公開ページ200 | 本人レビュー・施行日 |
| 審査準備 | 資料と方針 | 対象外 | 未提出 | 未実施 | 審査アクセス、権利、申告 |

## ② Mac側で設定する値

`apps/ios/Config/Production.local.xcconfig` のRelease専用設定。下記は公開可能な値です。Debugには反映しないでください。

```xcconfig
API_HOST = vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com
COGNITO_HOST = book-record-production-auth.auth.ap-northeast-1.amazoncognito.com
COGNITO_CLIENT_ID = 7rgh8mpf56dmt2ldmfg3a4bc54
APPLE_LOGIN_ENABLED = NO
```

- APIはHTTPS・ステージ接頭辞なし。Cognitoは東京の `book-record-production-users`、アプリクライアント `book-record-production-ios`。シークレットなし。OAuth codeのみ、openid/email/profile、トークン失効あり。戻り先は `jp.tsumihon.ios://oauth/callback` だけ。末尾にスラッシュを足さないでください。iOS用ログアウトURLなし。
- 毎回のstate照合・PKCE S256・一時セッション・Keychain分離を維持。PKCEを送るのはアプリです。302だけでコード交換やPKCEの成功を判定しません。[Cognitoの認可仕様](https://docs.aws.amazon.com/cognito/latest/developerguide/authorization-endpoint.html)
- 追加の秘密値は不要。**別アカウントを選ぶと、ログインまたは最初のGETで新しい利用者を作成し得ます。** 本人が選択を確認できる既存Web Googleアカウント限定。開発の冊数を本番の期待値にしないでください。

## ③ Apple DeveloperとCognito

1. 開発と別のPrimary `jp.tsumihon.ios` を選択。Services IDは `jp.tsumihon.ios.auth` を指定します。これは採用予定値でApple側の取得・登録は未確認です。重複時に別の値で進めず共有してください。ウィジェットは `jp.tsumihon.ios.window`。
2. Sign in with AppleのWeb設定で同Primaryを関連付けます。Domains and Subdomainsは `book-record-production-auth.auth.ap-northeast-1.amazoncognito.com`。Return URLは `https://book-record-production-auth.auth.ap-northeast-1.amazoncognito.com/oauth2/idpresponse`。本番ドメインと[AWS公式の戻り先](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-social-idp-apple.html)を照合済みです。アプリのコールバックとは別です。
3. 発行枠と保管方法を確認し、本人承認後に本番Primaryに関連付けたサインイン用Keyを作成。Team ID、Key ID、.p8は本人管理。課金用鍵と区別し、チャット・Git・tfvars・state・ログに入れないでください。既存鍵を失効させないでください。
4. 別途承認後、本人がCognito東京の本番プールでサインイン用IdPにAppleを追加。Services ID、Team ID、Key ID、秘密鍵を管理画面へ直接入力。scopeはemail、email←email、username←sub（自動マッピングを確認）。GoogleとWebクライアントを変更しません。Mac側ではTerraformを実行しません。
5. 本番PrimaryのServer-to-Server Notification Endpointは `https://vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com/auth/apple/notifications`。POST専用。現行AWS側で稼働しています。既存通知先を上書きしないでください。検証環境も同じPrimaryを使うため、同じ失効を両系で処理する方法を合意し、登録は本人承認後に行います。
6. 署名・発行者・時刻・形式・**単一のPrimary宛先**を確認し、停止・Appleアカウント削除イベントの基準時刻を新しいものにだけ進めます。通知はCognito認証不要、署名必須。旧auth_timeは更新後でも401、より新しい再同意だけ許可。Appleのsubjectを照合しGoogleは対象外。メール一致で統合しません。
7. 退会稼働とIdP確認後、WindowsでiOSクライアントにだけAppleを追加。再計画・承認・転送確認までAppleはNO。Cognito経由でAppleの直接トークンを保持できない場合は、アカウント削除を妨げず利用者にApple側の解除方法を案内し通知を検証します。[Apple TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple)と[アカウント削除要件](https://developer.apple.com/support/offering-account-deletion-in-your-app/)を参照してください。

## ④ App Store Connectで準備するもの

| 項目 | 本番の確定値（Mac報告） |
| --- | --- |
| 本体 / App Apple ID / SKU | jp.tsumihon.ios / 6852963909 / tsumihon-ios |
| グループ | つみほんの書斎 / 22769109 |
| 月額 | jp.tsumihon.study.monthly / 6852964639 / 300円 |
| 年額 | jp.tsumihon.study.yearly / 6852964645 / 3,000円一括 |
| 対象 | 日本、同レベル、無料体験・家族共有なし |

商品Apple IDとApp Apple IDは異なります。APIが検証するのはBundle、App Apple ID、グループ、Product ID、署名済み取引とストア環境です。画面の価格では判定しません。契約・税務・銀行・販売可能状態と初回商品の審査添付を本人が確認してください。現状は自動リリース設定との報告なので、審査通過時期と本番開放を分ける場合は提出前に手動公開へ変更する判断が必要です。

**鍵の扱い**　開発キーの実権限・同一チーム範囲は未照合で、鍵自体は取得していません。Apple側のキーが複数アプリに使える可能性があっても、障害・失効時の影響と監査のため配布用は分離します。本人が[ユーザとアクセス → 統合 → アプリ内課金](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/generate-keys-for-in-app-purchases/)で発行可否を確認し、承認後に本人だけがダウンロードします。AWS東京のSecrets Managerで「その他のシークレットのタイプ」に以下の4項目を文字列で登録します。**現時点で作成不要です。** 費用は⑩。

- 本番 `book-record-production/app-store`、独立検証用 `book-record-validation/app-store`。開発のSecretは変更しません。JSONの項目は `issuerId`（発行者のUUID）、`keyId`（英大文字・数字10桁）、`privateKey`（PKCS#8のPEM全文、改行保持）、`subscriptionGroupId`（文字列「22769109」）。秘密値や画面コピーを送らず、登録完了と環境だけ報告します。
- API専用ロールに同アカウント・同環境・東京の該当SecretへのGetSecretValueだけを許可し、値はTerraformに渡しません。API実行環境内で最大5分再利用。ローテーション時は新鍵でテストし、キャッシュ切替と旧鍵への復旧可否を確認後に本人が旧鍵を失効させます。

**課金通知**　[App Store Connect → アプリ → アプリ情報 → App Store Server Notifications](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/enter-server-urls-for-app-store-server-notifications/)で両方Version 2を選びます。

- Production Server URLは `https://vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications` を予定。課金無効の間は404です。
- Sandbox Server URLは配布検証専用APIの `/app-store/notifications`。ホスト未発行のため未確定。開発アプリのURLを代用しません。両系が稼働する前は登録保留。先にSandbox側を設定し、承認後に各環境でApple公式テスト通知と結果照会を行います。擬似通知を本番送信しません。
- 審査前に⑧の分離、⑨のプライバシーと配信権、審査情報、年齢区分を確定してください。

## ⑤ Terraform・AWS変更と復旧

| 項目 | 開発 | 本番 | 必要な変更・既存Webへの影響 | 優先度 |
| --- | --- | --- | --- | --- |
| Cognito | Google・Apple | Google、WebとiOSの2クライアント | AppleはiOSだけ後日。WebのURLとクライアント維持 | 必須 |
| Gateway / API | 開発専用 / 12秒 | 本番専用HTTP API / 12秒・128MB | 既存ホストとCORSを維持。Webと共通API | 反映済み |
| IAM / Secrets Manager | 開発課金用と退会用 | APIと新刊は現状共用、退会は専用 | 課金前にAPIだけ分離、購入鍵未登録 | 課金前 |
| EventBridge / 新刊 | 開発設定 | 既存新刊は変更なし、退会は停止 | 退会の空起動費を抑制 | 公開前 |
| CloudWatch | APIログ無期限設定 | API同様、退会ログ14日、標準アラーム1 | 本番APIの保存期間見直しは既存ログ削除を伴い得るため別承認 | 要判断 |
| Neon | 別プロジェクト、0026 | 0026 | 本番だけ無料印補完。新規DBなし | 済 |
| Web・認証 | 独立設定 | Web環境変数・公開サイト未変更 | WebのGoogle認証維持、実ログインは本人 | 実機 |
| 課金・通知 | 開発Sandboxの既存実績 | 配布用コード、実行停止 | 検証先・鍵・Apple側設定待ち。制限オフ | 必須 |

承認に沿って①通常権限でCognito限定1追加、②API限定1更新、③退会関連8追加。各段階とも削除0。通常権限で既存IAMロールの参照が拒否されたため、全体plan、承認されたAPIとワーカーの作業だけ管理者プロファイルを使用しました。Googleのプール、Webクライアント、IdPや新刊を更新していません。全体planの最終差分ゼロ。一時planは削除しました。

- API変更はファイル名・コードハッシュ・環境変数4項目の追加。既存値は不変。COGNITO_IOS_CLIENT_ID、APPLE_NOTIFICATION_AUDIENCE、楽天のアプリIDとアクセスキー。平文値は共有しません。Terraformのローカルstateとバックアップは機密扱いです。
- 退会専用ロール・ポリシー、ロググループ、Lambda、停止中ルール、ターゲット、呼び出し許可、アラームを追加。IAMは本番プール限定でAdminGetUser、AdminUserGlobalSignOut、AdminDeleteUserと専用ログへの書き込み。実際のポリシーの対象を確認しました。
- 本番ルートの `ios_release` はAPI・ワーカーの準備だけ有効。schedule、deletion、apple、purchases、limitsはfalse、store_secret_arnは未設定。監視通知には既存の購読確認済み東京SNSトピックをalarm_topic_arnに指定する構成を用意。現在アクション0件です。エラーと欠測検知が担当者に届くことを確認してから受付します。
- 今後は運営者承認後、通知確認→定期起動のみ→成功・異常時の監視確認→受付→Appleの順で、それぞれplanを再確認します。案件詰まり時には受付を停止し、既存要求を維持。未処理・blockedを調査し、同一subとCognitoの実在を照合して再開。手作業で要求や本人を消しません。
- 再認証には同じ本人・利用者名・クライアント、別セッション、5分以内でより新しい認証、双方のUserInfo照合が必要です。DB処理は同じ取引内で受付票と本人の記録を処理し、受付後の旧資格を拒否。ワーカーはCognitoでsubを再照合。失敗は再試行し上限8回で要対応。新しい本人への同名再利用を防ぎます。受付票は本人ログインと独立します。

**復旧**　リリース資材はGit管理外です。production配下のapi/mobile/lambda.zipとdeletion/lambda.zipは別ファイルで同じ検証済み内容、SHA-256 `f20d3ce51675f38fb205a74d677b1ac13e82146b164415329f3817063955f699`。旧Web認可修正版はapi/lambda.zip、SHA-256 `a0771e21236c73e3bb882ee06db83f9eb833234465d777bb37b9dafd04933d40`。新刊のZIPを代用しません。

1. 異常時は配布と端末試験を止め、影響時間、5xx、Errors、Throttles、DBを照合。旧版は版番号・印・失効を扱えません。新しい状態が存在すれば書き込みを抑止し、互換修正版で復旧します。
2. 退会・Apple・課金を未開始で新規書き込みの安全を確認できる場合だけ、承認後にAPI設定をfalse、workerはtrue、定期実行と各機能はオフとしてAPIだけの差分を確認。退会ワーカー・本番プール・既存Webは残します。旧版への切替でiOSの認証は止まります。クライアント削除は通常の復旧には不要です。
3. DBの列・印は消しません。個別障害ではバックアップから別の復旧先に戻し必要な差分だけを検討します。[Neonの復元仕様](https://neon.com/docs/introduction/restore-window)でFreeは最大6時間・履歴量1GB上限。実際の復旧可能時刻、復元所要時間や従前のDDL実施時のバックアップは確認できていません。全体巻き戻しやデータ複製はしていません。

## ⑥ DB・APIの互換性

今回の接続時点で、以前のI.1資料の0020から既に進んでいました。稼働中LambdaとTerraformの接続先一致、開発と異なるNeon接続先を確認し、読み取り専用で0000〜0026の時刻とSQLハッシュ、列型・NULL・既定値の有無を照合。移行前後とも27件で今回のDDLは0件。過去のDDL実施者・所要時間は判定していません。新規列の重複追加や履歴修正はしていません。

| 機能 | 開発 | 本番 | データ移行と今後の確認 | 1.0 |
| --- | --- | --- | --- | --- |
| A〜D | 実機実績あり | 共通認証、初回競合防止、記録・お気に入り、409 | 0021 reading_revision。Web旧形式を維持し、iOSはexpectedRevisionを送る | 必須 |
| E | 実機・模擬 | タイトル・著者・ISBN検索、手動PUTと旧POST、通常登録、bulk、compact、order、装丁 | 0022 appearance。旧13桁商品番号の棚照会は許容。新検索はISBN検査 | 必須 |
| F | 実機実績あり | 54コード・履歴、旧配列とinclude=stamps | 0023 reading_stamps。5記念品は履歴から端末が復元 | 必須 |
| G | 開発実機と隔離試験 | 受付停止、Apple連携待ち | 0024 account_deletions、0025 apple_revocations | 必須 |
| H | 開発Sandbox | 購入照合・分析・会員印・リスト制御コード、課金停止 | 0026 study_subscriptions、seal_completion、memory。継続日数の実表示はMac確認 | 販売前必須 |

**本番匿名集計（補完前→後）**　利用者12→12、本棚380→380、読了338→338、版番号が0以外0→0、リスト・所属各0→0、10選3組18冊→3組18冊、所有者不一致0→0、同一利用者と書誌IDの重複0→0。購読・退会・Apple失効行も各0。未検証制約と無効索引の検出0。全行の内容を取得・複製して比較する方法は使っていません。

API切替後に旧実行のタイムアウト以上を空け、無料印だけを同一トランザクションで補完。想定48件、実際7人48件、再実行の追加0。獲得日と由来書籍、会員用memoryは全件NULL。利用者ロック、750msのロック待ち上限、SQLごと5秒の制限、件数不一致で中止。確定後に再度48件と所有者不整合0を確認。既存の読書記録は更新していません。取り消し済みの過去実績は推測していません。

## ⑦ 認証結果

署名・issuer・access用途・client_id・期限・subを検証し、利用者参照は本人に限定。署名付き合成トークンではWeb・iOSの同一sub、許可外クライアント・別issuer・ID Token・期限切れの拒否、隔離試験では同一メールの別プロバイダー分離を確認。実際の本番利用者のトークンをWindowsで使っていません。Googleの既存IdPを再利用し、Google Cloud側の戻り先変更は今回不要です。

## ⑧ 購入環境とAPI契約

| 配布 | Cognito・API・DB | Apple環境 | 判定 |
| --- | --- | --- | --- |
| 開発Debug | 開発専用 | Sandbox、dev商品、22767051 | 従来どおり。今回の配布検証には使わない |
| TestFlight | 独立検証環境を推奨 | Sandbox、配布商品、22769109 | 未構築 |
| 審査 | Sandbox取引は上と同じ独立領域 | 配布商品 | 未検証 |
| 一般公開 | 本番共通 | Production、配布商品、22769109 | 購入は停止 |

- [TestFlightの購入](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testing-subscriptions-and-in-app-purchases-in-testflight/)はSandbox。サーバーが配置先の関数名、署名、証明書チェーン、ストアの応答、Bundle・アプリ・グループ・商品を照合。Sandboxで数値App Apple IDが省略された場合と必須の本番を区別します。環境ヘッダーによる特典付与や、本番で失敗したらSandboxで付与する動作はありません。
- 配布検証は `book-record-validation-api` 用の検証条件を実装済み。独立DB・認証・Secret・ホストは未作成です。新規固定費と認証設計の合意が必要です。**今の本番ホストに接続したままTestFlight購入を成功させることはできません。** Macは未購入時の[検証済みAppTransaction](https://developer.apple.com/documentation/storekit/apptransaction)から配布環境を判別できるか確認してください。接続先の選択は権限の根拠には使いません。判別不能なら購入・同期・書き込み保留。環境変更時はセッション、鍵、キャッシュ、ウィジェット、未完了取引を分離し本番側へ自動移送しません。署名なしRelease試験と正式配布の検証経路を区別してください。
- 検証用に別プールを用意する場合、Appleの同じPrimaryに対する通知先は共通です。検証用ドメインのReturn URL、対象別の失効処理と再配送を別途決めます。現在の本番POSTは本番DBだけを更新します。
- GET /membership は本人の状態、POST /membership は `{"signedTransaction":"<signed JWS>"}`。本人のaccountをStoreKitのappAccountTokenに設定。availableとpurchasesEnabledの両方がtrueの時だけ購入開始。後者の省略・falseを購入停止として扱い、復元と既存権限は別に処理します。現在はavailable=false。GET /membership/insights、POST /membership/sealsは都度判定。400は不正、409は所有者不一致、503は一時停止・再確認。未確定取引を成功として完了させません。
- 元取引番号と環境が一意。transactionIdは検査しますが個々の更新ごとの台帳を作りません。署名済み証明だけで付与せず、Appleの最新状態・更新情報、購入日、期限、解約予定、猶予、請求再試行、失効・返金・取消を評価。会員状態は都度照会し、同時要求を集約。会員継続日数の端末側表示とサーバーの利用権判定は別です。
- V2通知は公式SDKで外側の署名・宛先、通常通知の内側の取引署名・商品を検査。検証成功204、形式・署名不正400、サービス障害503。TESTと購読取引を対象にしています。通知から会員資格、所有者、履歴を一切更新しないため、重複・順序逆転で付与や再付与は起きません。UUIDの永続的な受信台帳、即時プッシュ、非購読イベント全般への対応はありません。通知欠落時も次の会員照会で最新状態を取得します。Appleの実通知は未検証です。
- 上限はサーバーのlistLimitsがない限り適用しません。上限設定時のみ無料の新規追加を3件・各30冊に制限。既存の超過データの閲覧や整理を維持。装丁の変更は会員制御、初期化可能。期限切れで装丁や印を一括削除しません。Webに購入画面は設けず、公開中Webは今回変更していません。

## ⑨ 規約・プライバシー・審査情報

Webリポジトリの `apps/web/src/app/terms/page.tsx` と `privacy/page.tsx` をローカルで改定しました。公開は未実施です。本サービスとアプリ使用許諾、アカウント分離、無料・月額・年額、自動更新、復元、失効、解約、返金、再登録、退会、データ保存、カメラ、外部通信、Web専用の広告・解析を扱います。運営者が内容、適用範囲、施行日・告知期間、問い合わせと削除後の救済方針を確認してから更新日表示を直し公開してください。[標準EULA](https://www.apple.com/legal/internet-services/itunes/dev/stdeula/)と独自規約を区別し、[Appleの解約手順](https://support.apple.com/ja-jp/118428)と[返金手順](https://support.apple.com/ja-jp/118223)にリンクしました。

### App Store Connect申告候補

[Appleの定義](https://developer.apple.com/app-store/app-privacy-details/)に基づき、即時処理に必要な時間を超えて自社または連携先がアクセスできるデータを確認します。下表の外部先は技術的な送信先です。法的な第三者提供・委託の区分、国境を越える取扱い、保存義務は運営者が契約内容と照合してください。Macの報告とWindowsの実装調査に基づく案です。アプリのSDK・WebView・端末側の実装はMacで再確認してください。

| データ種類 | 取得 | 保存 | 本人との紐付け | 利用目的 | 外部先 | 追跡 | 保持期間 | Apple申告候補 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| メール | あり | Cognito、Googleは初回取得できればDB。Apple経由DB列はnull、転送アドレスの可能性 | あり | 認証 | Google、Apple、Cognito、Neon | なし想定 | アカウント管理中。認証先は非同期削除 | Email Address |
| Cognito sub、内部ID | あり | 認証・所有者、受付時は変換値 | あり | 本棚・認証・不正防止 | AWS、Neon、購入時AppleにappAccountToken | なし想定 | 利用中、退会処理中と下記例外 | User ID |
| 書誌・ISBN、本棚・評価・感想・日付・お気に入り・リスト・10選・印・分析 | あり | 本人の記録と共有書誌。分析はリクエスト時の計算あり | あり | アプリ機能 | AWS、Neon | なし想定 | 本人の削除まで。印は記録削除後も保持、共有書誌は残る | Other User Content、利用行動の分類も精査 |
| 検索語・検索用ISBN | あり | 検索ルートに履歴保存なし | 認証中に処理 | 検索 | AWS→楽天 | なし想定 | 自社は要求処理中。楽天側未確定 | Search Historyは連携先の保存確認後 |
| 取引・会員状態 | 有効化時あり | 環境＋元取引番号＋内部ID。個別の取引JWSや決済番号を保存しない | あり | 検証・復元 | Apple、AWS、Neon | なし想定 | アカウント削除時に紐付けを連鎖削除。Apple側は別管理 | Purchase History |
| リクエストID・処理時間・経路パターン・応答・障害分類 | あり | CloudWatch | アプリログに利用者IDなし、他ログとの突合可能性は未確認 | 性能・障害・セキュリティ | AWS | なし想定 | APIは期限未設定、ワーカー14日 | Performance Data、Other Diagnostic Data、経路はProduct Interactionも検討 |
| IP・端末ID | IPは通信で処理 | 自社APIの専用列なし。認証事業者、配信元は別 | 未確定 | 通信・保護 | AWS、IdP、画像配信元等 | 要確認 | 提供元の設定次第 | Device IDは実収集時。IPを直ちに端末IDとは扱わない |
| カメラ | 端末内のみ | 映像のAPI送信なし | なし | ISBN認識 | 読取後ISBNのみ | なし | 処理中 | 映像収集はなし想定 |
| 問い合わせ | 任意 | 送信先に本文、任意の返信先 | 内容次第 | サポート | Googleフォーム等 | なし想定 | 運営方針未確定 | Customer Support、Email Addressの該当性を確認 |
| Web広告・アクセス解析 | Webのみ | Cookie等 | 実装・外部先次第 | 広告・解析 | Google、Amazon、Vercel等 | Web側要確認 | 提供元次第 | iOSへの組込み・埋込ページの挙動次第 |

**10項目の判断根拠**

1. 検索語の自社履歴テーブルはありません。APIは正規化して楽天検索に使用。端末内の保存と楽天が処理後に保持するかは要確認です。
2. ISBNは検索履歴としては未保存。本棚登録、書誌・新刊用データは別目的で残ります。
3. 本番Gatewayのステージアクセスログは無効。現行APIの構造化ログは処理経路のパターンを使い、クエリ文字列・生URLを出しません。
4. 現行APIはメール、sub、感想、取引本文を構造化ログに含めません。旧版ログやAWS全体の認証・例外ログを全件調べていないため、過去の混入ゼロとは断定しません。
5. 現行のAPIログにIP、広告ID、端末IDの明示的な保存はありません。Cognitoや画像取得先、外部ページの接続ログは別です。
6. 楽天には書名・著者名・ISBN・ページ・並び等の検索条件とサービス認証情報、サービスのOrigin/Refererを送信。Cognitoトークン、利用者ID、感想、端末IPは検索パラメータに含めません。楽天側の用途・期間は利用条件と登録契約で確認が必要です。
7. 有効な購入の照会では署名付き取引・更新・有効期限・取消を処理し、サービスDBには上表の3項目だけを保存。カード番号やストアのパスワードは取得しません。
8. 退会受付で本人の本棚・記録・リスト・10選・印・購読紐付けを削除。共有書誌は残ります。処理中のCognito名は完了で消去。完了済み受付情報は7日後からワーカーの削除対象。処理未完了・blockedは運営対応が必要です。Apple失効の変換済み識別子と基準時刻は32日経過後から清掃対象。清掃の実行時刻は稼働状況によります。ログ・バックアップ・Appleの取引は別管理。退会だけでApple購読は解約されません。再登録で新しい内部IDが発行されると旧購入の本人照合は409になり得ます。手動付替えを約束せず、元アカウント、Appleの解約・返金窓口、問い合わせを案内します。
9. API側に広告追跡処理なし。WebのGoogle Analytics、AdSense、Amazon等のリンクは別です。Macで外部ブラウザか埋込か、SDK・ウィジェット・画像の直接通信を確認。意図しないトラッキングがなければTracking=falseを維持する方針です。
10. 申告の出発点はMac報告の4種（Email Address、User ID、Other User Content、Purchase History、本人関連あり、App Functionality）。検索履歴は楽天や端末からの二次送信を確認後に確定。処理時間やリクエストの分類を残すため、診断・操作情報の追加申告を優先確認します。紐付けなしと回答する前に再照合できない運用を確認してください。マニフェストだけで申告完了にはなりません。

### 審査経路・権利・年齢

- [審査ガイドライン2.1、3.1、4.8、5.1、5.2](https://developer.apple.com/app-store/review/guidelines/)を参照。本人のGoogle・二要素認証や個人情報を提供しません。審査員自身のAppleサインインを補助経路にし、稼働する審査専用アカウントを独立検証先に準備する案です。外部IdPの規約、MFA・地域制限を満たし、第三者が所有者の承認操作なしで使えることが条件です。提供不能ならAppleに事前相談し許可を得て完全なデモモードを検討。常設の認証迂回は作りません。
- 合成書誌・自作メモ・リスト・10選と試験用コードを用意し、審査メモにサインイン、検索、登録、記録、印、購入と復元、退会までの操作を記載。退会を試すアカウントと通常確認用を分け、審査後に許可を得て試験データを整理。審査用アカウントの作成や削除は未実施です。
- 書影・書誌には第三者コンテンツがあります。アプリ内表示、スクリーンショット14枚、SNS用画像やキャッシュの権利を個別に確認し、[楽天のクレジット要件](https://webservice.rakuten.co.jp/guide/credit)と[利用規約](https://webservice.rakuten.co.jp/guide/rule)に沿ってアプリ登録・表示・リンクなどを点検してください。API利用可だけを[配信権](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information/)の証明にしないでください。紙書籍の外部購入と、アプリのデジタル特典・電子書籍購入を区別します。後者の外部決済誘導は個別確認まで見送ります。
- [年齢指定質問票](https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating/)は書誌・書影検索に表示される成人向け内容、外部ブラウザの範囲、広告、ユーザー間の共有の実態で回答。個人の非公開メモと一般公開の投稿を区別し、年齢区分の数字は推定しません。

## ⑩ 費用と監視

既存調査のAWS全体は11月約0.593米ドル、12月途中約0.647米ドル。共通アカウントのため本アプリだけの金額ではありません。今回は追加のCost Explorer請求照会なし。以下は税・為替・既存契約を除く概算です。

| サービス | 現在の費用・利用 | 今回の追加 | 月額固定費 | 従量課金 | 削減余地 |
| --- | --- | --- | --- | --- | --- |
| [Cognito](https://aws.amazon.com/cognito/pricing/) | Essentials、Google | 公開クライアント1 | 追加なし | ソーシャル認証は対象合計1万MAU/月まで無料枠 | 既存プール共有 |
| [API Gateway](https://aws.amazon.com/api-gateway/pricing/) | 12月途中共用約$0.027 | 既存HTTP API | 追加なし | 要求・転送、期限付き無料枠は見込まず | compactと再取得抑制 |
| [Lambda](https://aws.amazon.com/lambda/pricing/) | 既存集計約1.72万要求、2607 GB秒 | 本番API更新・停止中ワーカー空1回 | 常駐なし | 月100万要求・40万GB秒の共有無料枠 | 常時起動なし |
| [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/) | APIログ無期限 | 退会ログ14日・標準アラーム1 | 標準10指標の枠内なら$0、枠外の目安約$0.10/月 | ログ取込・保存、通知先別 | APIログ短縮は削除影響を確認後 |
| [EventBridge](https://aws.amazon.com/eventbridge/pricing/) | 新刊は既存 | 退会ルール停止 | 停止中の実行費なし | 将来毎時10・40分、30日1,440回 | Schedulerとルールの料金を混同しない |
| [Secrets Manager](https://aws.amazon.com/secrets-manager/pricing/) | 開発Secret1 | 今回0 | 将来1個約$0.40/月。検証と本番で計約$0.80追加 | 1万呼出約$0.05 | 配布環境ごとに鍵分離、5分キャッシュ |
| [Neon](https://neon.com/pricing) | Free、本番47.74・開発14.87 CU時の前回集計 | DB新設なし | 現行プラン内$0 | 各プロジェクト月100 CU時、容量と転送も要監視 | 停止中は定期起動なし |
| Apple照会 | 開発のみ | 本番オフ | 既存の開発者契約・販売手数料は別 | Lambda・転送・外部API利用 | 同時照会の集約、通知で二重更新しない |

利用者ゼロでも新しい標準アラームと既存ログ保存には費用の可能性があります。今回の追加固定相当は月約$0〜0.10。将来2つのSecretを追加すると月約$0.80〜0.90に加えて通信・ログ・監視費用等。SNSや独立検証基盤の作成・見積確定は別です。退会ワーカーだけで0.25 CU・毎回5分稼働を仮定すると30分間隔で30 CU時/月、5分間隔なら180 CU時。実使用量は他のアクセスや起動時間で変動します。無料枠の枯渇に注意。Webの広告・有料事業利用は[Vercel Hobbyの商用制限](https://vercel.com/docs/plans/hobby)も契約者が確認してください。

## ⑪ 自動テスト・実通信

| 確認 | 結果 | 限界 |
| --- | --- | --- |
| API型検査・ビルド | 成功 | 本番認証情報なしのビルド |
| API自動テスト | 25成功、失敗0 | 合成JWT・PGlite・通知モック等 |
| PostgreSQL 18.7 | 84成功、失敗0、スキップ0 | 最終回。使い捨てDB・外部通信は模擬。実アカウント削除なし |
| Web | 20成功、失敗0、型検査と変更ページLint成功 | 公開Webの再配布・全体ビルドは未実施 |
| Terraform | fmt、開発・本番validate成功、モック14成功 | 5件はリポジトリ、9件は隔離用の追加試験 |
| ローカルLambda | 保護6経路で401 | 最初の試験環境でCORS設定を入れ忘れ500、設定を合わせ再実行 |
| 公開疎通 | /recent-booksとホーム・規約・プライバシー・問い合わせ200 | 新刊は配列確認 |
| 本番未認証 | /books、印付き本棚、/books/search、/membership、/users/me、/reading-lists、/collections は401 | 本人トークンなし |
| Google認証開始 | Cognitoからaccounts.google.comへ302 | 転送を追わず終了 |
| 退会専用Lambda | 同期呼出200、FunctionErrorなし、前後とも要求0・失効記録0 | 試験後もルールDISABLED、受付停止 |
| AWSの短時間集計 | 14:58〜15:03:50 JST、Gateway 8要求、5xx 0、Lambda 8実行、Errors・Throttlesとも0 | 自分の疎通を含む分単位、反映時刻14:58:15を含む。長期保証なし |

アラームは確認時OK、欠測は停止中のため正常扱い。起動後は欠測を異常とする構成。通知アクション0件のままでは担当者に届きません。異常通知試験や本番Apple解除・購入は行っていません。

## ⑫ Mac側Codexにそのまま渡す依頼

```text
つみほん iOS 1.0の本番Google連携の確認を最優先にお願いします。添付のWindows報告書を読み、既存の未コミット作業を保持してください。

1. ②の公開4値をRelease専用Production.local.xcconfigに設定してください。Debugは変更しません。AppleはNOのまま。ビルド設定と署名済みの端末用成果物で本体/Widget 1.0・build 1、戻り先、Keychain、API、Cognito、月額/年額商品を照合し、開発設定や秘密値が入っていないか確認してください。実機の上書きや資格消去の前には本人確認が必要です。
2. 本人の許可を得たうえで、本人が既存のWeb本番のGoogleアカウントを選択してください。新規登録の可能性がある場合は中止。既存端末への影響を説明し、所有者のGoogleパスワードやコードは本人だけが操作します。本番利用者のテスト書き込みは認められていません。自動同期や未送信処理、POST /membership/seals等の自動書き込みも止め、必要なら分離した確認ビルドを使ってください。
3. 認可コード＋PKCE S256・state・一時ブラウザとCognito Access Tokenで確認。GET /books?include=stamps&sync=1、GET /reading-lists?view=compact、GET /collections?view=compact、GET /membershipを読み取りで確認。Webと同じ本人の本棚、読書記録、印、無料記念品、リスト・10選の一致を端末内だけで比較。遡及分はearnedOnとuserBookIdがnullで演出しないこと、販売案内と件数制限なしを確認。退会ボタンは確認だけで実行しないでください。個人の書名・感想・ID・トークン・ハッシュ・署名本文は記録しないでください。
4. 復帰、ログアウト、通常更新、401と503の区別を許可範囲で確認。意図しない401・403・500、別本棚、競合、空データを検出したら再登録や上書きをせず停止し、JSTの時刻、HTTP、GatewayリクエストID、端末の結果だけを報告してください。
5. 同じReleaseでTestFlight・審査・公開を区別する案を⑧と照合してください。未購入・オフライン・アップデート直後のAppTransactionの検証可否、独立接続先、キャッシュや未完了取引の分離を調べ、purchasesEnabledとlistLimits省略時の挙動を確認。価格の表示はStoreKitの結果に合わせ、年額一括・無料体験なしを確認してください。現時点で本番にSandbox購入を送らないでください。
6. ③④に沿ってApple登録の空き・既存設定・鍵権限を調べ、運営者作業をまとめてください。鍵の発行、設定の保存、Appleの連携停止・再同意は操作直前の別承認が必要です。Windows側の確認後にのみAppleをYESにします。購入用とサインイン用の鍵を混同しないでください。
7. ⑨のプライバシー4種と追加候補、楽天クレジット・書影の権利、年齢、外部リンク、審査アクセス、ログイン画面と退会・課金説明を照合。本人の承認前に申告を確定したり規約を公開したりしないでください。
8. 後日、別途許可された隔離先で書き込み共有、購入・復元・返金・特典、退会導線を検証。本番で試験用の記録変更、新規アカウント作成、削除、購入、定期購読操作をしないでください。AWS、DB、Terraform、Gitコミット・プッシュ、TestFlightアップロード、審査提出、公開は対象外です。

実機で確認した結果、模擬だけの結果、未確認、Windows側の次作業、本人が決める事項を一つのMarkdownにまとめてください。今回の目標は既存Google本棚の本番疎通と、審査に必要な判断の確定です。
```

## ⑬ リリース判定

**Mac側実機検証待ち。Phase Iは継続中で、App Store提出・一般公開は保留です。**

- **リリース前に必須**　Google実機確認、Apple本番設定と解除検証、退会監視・定期稼働・受付の確認、独立した審査課金経路、購入・復元・失効、利用規約とプライバシーの承認・公開、審査用アクセス、配信権確認。Windowsでは検証先構築とApple通知の環境間の扱いが残ります。
- **本人の判断・操作**　監視通知先と費用上限、Apple権限と鍵、独立検証先、再登録後の購入救済と削除後のデータ方針、規約の施行日、プライバシー申告、審査と公開時期。今回の承認は本番クライアント、APIと無料印、停止中ワーカーと空試験までです。
- **公開後でもよいもの**　差分同期、ETag、規模別最適化、通知の永続受信台帳や管理画面。今の方式では長期の会員キャッシュや通知だけでの付与を行わないことが前提です。

今回Gitコミット・プッシュ、公開Webの反映、課金キー取得、購入、ユーザーの新規作成・削除、試験用の記録編集はしていません。
