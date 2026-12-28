# つみほん iOS Version 1.0｜STEP 4 実機照合結果とSTEP 5 本番移行準備

2026年12月29日 JST ｜ Windows → Mac ｜ TestFlight 1.0（1）・iPhone 16e・iOS 26.6

**STEP 5の準備を進めてよい。** 配布用Sandboxの購入・復元・自動更新・通常V2通知は成立。今回の検証で本番移行を止める課金処理の不具合は見つからなかった。本番反映・審査提出の許可は含まない。Mac側の作業依頼は末尾⑯。

## ① 総合判定

| 項目 | Mac実機 | Windowsログ | DB・Apple | 最終判定 | 残課題 |
| --- | --- | --- | --- | --- | --- |
| 配布環境判定 | 未購入時からSandbox | 開発の配布通知経路と会員API成功 | 配布BundleでSandbox一致 | 合格 | 審査時の組合せは⑮ |
| Googleログイン | 既存本棚、切替後も復帰 | 本棚200、Apple対象外 | 既存本棚と整合 | 合格 | 認証交換の直接追跡なし |
| Appleログイン | 空本棚、再起動後も維持 | 本棚200・newer 2回 | 空本棚1件と整合 | 合格 | 本番設定は別 |
| 利用者分離 | 購入前に切替確認 | 対象判定も切替 | 購読所有者は1人、空本棚側への付与なし | 検証範囲で合格 | 購入後の別利用者表示は実機未確認 |
| 購入前の無料状態 | 配布版で無料 | 会員GET 200 | 以前のSandbox購読はDebug扱い | 合格 | GET本文は非記録 |
| 月額購入 | 本人1回、加入表示 | 会員POST 200・分析200 | 本人・商品一致、配布購読1件 | 合格 | 年額は商品取得まで |
| 会員資格維持 | 再起動後も会員1日目 | 会員GET 200 | 初回日維持、更新で期限延長 | 合格 | 継続日数の翌日表示は未確認 |
| 購入復元 | 本人1回、加入維持 | 復元時間帯のPOST 2件とも200 | 配布1件のまま | 合格 | 各POSTの起動理由は非記録 |
| 通常通知V2 | 月額の実取引 | verified、204 | 初回・更新ともV2署名確認 | 合格 | Connect設定画面の保存値とは区別 |
| 自動更新 | 更新後の端末表示は未照合 | 継続して204 | DID_RENEWと期限の前進 | サーバー合格 | ⑧ |
| 失効 | 自然失効後は未確認 | 強制操作なし | 最終状態は③ | 保留 | ⑧ |

## ② 実機と開発AWSの時系列照合

東京の開発API `7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com` と `book-record-development-api` を照合。00:55〜01:30 JST（前日15:55〜16:30 UTC）のAPI Gateway・Lambda・完了ログは各39件。4xx、5xx、Lambda Errors、Throttlesはいずれも0。以下はアプリの完了ログ時刻と処理時間で、端末の往復時間やLambdaの初期化時間を含まない。

| JST | 経路 | HTTP | 処理時間 ms | 件数 | 期待と実測 | 再試行・照合の確度 |
| --- | --- | --- | --- | --- | --- | --- |
| 01:01:39〜01:17:27 | GET /books | 200 | 421〜2,521 | 9 | Google→Apple→Googleに対応。01:11:58.498と01:12:24.307はnewer、残り7件はnot_applicable | 拒否なし。操作との対応は推定 |
| 01:01:46〜01:14:35 | GET /membership | 200 | 141〜5,060 | 12 | 購入前の状態取得成功 | 無料表示は端末で確認。複数回の理由は不明 |
| 01:02:16、01:14:51 | GET /reading-lists | 200 | 750、218 | 2 | 購入前後とも取得成功 | 個別端末との対応は推定 |
| 01:02:16、01:14:52 | GET /collections | 200 | 218、658 | 2 | 同上 | 同上 |
| 01:14:47.798 | POST /app-store/notifications/testflight | 204 | 1,200 | 1 | 通常通知を検証。購入登録の完了より先 | Apple初回の配送と整合、詳細④ |
| 01:14:51.167 | POST /membership | 200 | 3,619 | 1 | 購入案内時間帯の検証成功 | 取引とDB照合済み。操作と時刻は整合 |
| 01:14:56.559 | GET /membership/insights | 200 | 1,091 | 1 | 会員専用の分析取得が許可された | サーバー側の資格判定の根拠 |
| 01:15:05.324 | GET /membership | 200 | 1,046 | 1 | 再起動案内開始と重なる | 対応する起動は確定不可 |
| 01:17:11.732、01:17:35.502 | GET /membership | 200 | 1,525、633 | 2 | 復元時間帯の取得成功 | 状態値は端末・Appleで補完 |
| 01:17:34.624、01:17:38.189 | POST /membership | 200 | 1,157、783 | 2 | 復元時間帯の検証成功 | 更新と時間帯が重なる |
| 01:18:01.458 | POST /membership | 200 | 1,711 | 1 | 復元報告の約14秒後も成功 | 復元操作そのものとは断定しない |
| 01:17:30〜01:29:30 | 配布通知POST | 204 | 2〜862 | 5 | すべてverified | 延長分は④ |

Macの購入案内は01:13:50〜01:15:05、再起動は01:15:05〜01:16:15、復元は01:16:15〜01:17:47。端末のリクエストIDがなく、サーバーも生の認証情報、クエリ、応答本文、呼び出し元の画面を記録しない。HTTP結果・件数は実測。Cognitoの交換、クライアント選択の個別値、各GETの返却内容、再試行回数は時刻だけでは特定できない。失敗からの再試行を示すHTTPエラーはなかった。

## ③ Sandbox購入・復元の検証結果

**月額を購入した本人と配布購読の所有者は一致。ユーザーの購入1回・復元1回に対して、会員POSTは4回、配布用の新規紐付けは1件。** 年額購入・追加復元・新しい試験通知は行っていない。

- **実照合**　Apple公式ライブラリでSandboxの[最新購読状態](https://developer.apple.com/documentation/appstoreserverapi/get-all-subscription-statuses)を取得し、署名付き取引と更新情報を検証。DBに結び付いた元取引、所有者と購入時の本人確認値、`jp.tsumihon.ios`、グループ `22769109`、`jp.tsumihon.study.monthly`、自動更新型、本人購入が一致。状態応答のアプリ番号は省略、通常通知で配布アプリ番号一致を別途確認。
- **01:44:19 JSTの状態**　Appleステータス1、APIの計算はactive・利用可、自動更新オン。初回購入と継続開始は01:14:45。最新の取引開始は01:41:45、期限と次回更新予定は01:44:45。初回期限01:17:45から延長し、初回日付は維持。最新の署名取引の通貨はJPYだったが、初回商品画面のドル表示の理由は推定しない。
- **データの所在**　DBに保管するのは購読の環境・元取引・所有者・対象アプリ等の紐付け。期限・会員開始日・通知履歴の複製はない。会員APIはAppleの最新情報から状態・商品・期限（Unix秒）を判定する。会員1日目は初回・継続開始と同日の実機表示に整合する。サーバーで継続日数を永続化しているわけではない。
- **コード上の保証**　検証済みCognitoクライアントで課金対象を決定。リクエストの自己申告で切り替えない。未指定の旧行は開発ではDebugだけに使う。同じ環境・元取引への挿入は一意制約・競合時の所有者再照合で守り、別所有者なら409。再送・復元でも元の所有者を書き換えない。状態取得・購入検証時にAppleの最新状態を照合する。古い通知や古い取引だけで期限を上書きする経路がない。
- **限界**　復元操作とStoreKitの更新・未完了取引の再処理は既存ログから区別できない。復元前後のApple応答を全件保存していないため、各POSTでの開始日・期限は断定しない。応答喪失時は再照合を優先し、別人への移管や再購入で解決しない。

## ④ App Store Server Notifications V2の検証結果

**STEP 2の通常通知の持ち越しは合格。** 配布先 `POST /app-store/notifications/testflight` で通常通知9件の検証成功・HTTP 204を記録（00:55〜01:40:26）。[Appleの通知履歴](https://developer.apple.com/documentation/appstoreserverapi/get-notification-history)で01:44台に取得できたのは7件。すべてV2.0で外側と取引の署名、Sandbox、配布アプリ番号・Bundle、商品・グループ、元取引、本人の対応が一致。Apple側の7件は各1試行で成功、通知・取引とも一意で再配送0件。

| Appleの配送試行 JST | 署名履歴の種別 | 取引開始 → 期限 | 対応候補のAWS完了 JST | ms |
| --- | --- | --- | --- | ---: |
| 01:14:45.946 | SUBSCRIBED / INITIAL_BUY | 01:14:45 → 01:17:45 | 01:14:47.798 | 1,200 |
| 01:17:29.644 | DID_RENEW | 01:17:45 → 01:20:45 | 01:17:30.269 | 8 |
| 01:19:56.876 | DID_RENEW | 01:20:45 → 01:23:45 | 01:19:58.410 | 862 |
| 01:23:14.193 | DID_RENEW | 01:23:45 → 01:26:45 | 01:23:14.926 | 39 |
| 01:26:08.274 | DID_RENEW | 01:26:45 → 01:29:45 | 01:26:09.508 | 641 |
| 01:29:29.575 | DID_RENEW | 01:29:45 → 01:32:45 | 01:29:30.250 | 2 |
| 01:32:45.057 | DID_RENEW | 01:32:45 → 01:35:45 | 01:32:46.429 | 702 |
| 未照合 | 種別未確定 | — | 01:34:57.646 | 39 |
| 未照合 | 種別未確定 | — | 01:38:27.509 | 781 |

AWSの通知検証記録は `store_notification` の `verified`。Apple履歴の反映には時間差があり、AWSとの共通IDを保存していない。時刻は対応候補であり、未照合分を更新や重複と断定しない。通常V2配送と署名検証の実証が得られた。App Store Connectの保存欄自体は直接取得していない。

通知は検証・応答のみで購読を作成せず、会員資格を直接付けない。購入登録より先に初回通知が完了しても正しい所有者が購入時に紐付く。重複・順序逆転によるDBの巻き戻しはなく、資格の判断には通知到達順よりAppleの最新状態を優先する。

## ⑤ 既存データへの影響

STEP 2の既存集計と今回の開発DBの読み取り専用集計を比較した。実利用者の情報・書名・感想は取得結果に含めていない。

| 対象 | 以前 → 今回 | 判定 |
| --- | --- | --- |
| 利用者 | 2 → 3 | 観測時間内に作成1、更新日時が範囲内の行1。空の本棚1。Apple初回ログインの報告と整合。両集計を別々の2人とは数えない |
| 書誌・本棚 | 126・120 → 126・120 | 本棚の新規・更新日時が範囲内の行は0 |
| マイリスト・項目 | 2・3 → 2・3 | リストの新規・更新0、所有者不整合0 |
| 10選・項目 | 2・11 → 2・11 | 2つの10選の合計。グループの新規・更新0、所有者不整合0 |
| 蔵書印 | 21 → 21 | 無料21、会員0、参照不整合0。期間中に会員印付与APIへのPOSTなし |
| 購読 | 1 → 2 | 旧SandboxのBundle未指定1、配布Sandbox 1、Production 0、重複・孤立0。所有者は同じ1人で空本棚側の購読なし |

会員加入だけで会員印が増える設計ではない。購入・復元・通知で既存読書データが意図せず変わった兆候はない。集計であり、過去の全行の内容一致を証明するものではない。開発DB履歴30件中、リポジトリの28件は最終分まで一致。過去の追加2件はそのまま保持。

## ⑥ 発見した問題と修正内容

| 優先度 | 条件・判断 | 対応と反映要否 |
| --- | --- | --- |
| P0 本番移行 | 0026の本番で0027を前提とするAPIを先行すると列が存在しない。従来の最新状態向け検査だけでは移行前を区別できない | ⑪の事前検査とテストを追加。隔離DBで確認済み。本番はDB先行。検査ツールのデプロイは不要 |
| P0 審査・運用 | 審査時の環境組合せは未確定。退会、Apple、課金は本番で未開放 | ⑫〜⑮の確認・承認が必要。テスト用の認可例外は追加しない |
| P1 回帰防止 | 期限の異なる通知の到着、再配送、退会準備前の有効化、環境の取り違え | ⑪にテストを追加。今回の正常な取引で実行コードの修正・再配布が必要な不具合は確認されず |
| P1 価格・応答 | 商品表示は月額$1.99・年額$19.99。会員GET最長5,060 ms、失敗なし | 表示通貨の原因は未確定。JPY固定拒否なし。本人方針に沿い日本での本番確認へ。単発の遅延を理由とした増強なし |
| P2 | 大規模本棚の差分同期・ETag、追加の特典や管理機能 | 今回は対象外 |

今回のローカル変更は検査スクリプト、テストと報告書のみ。Web・実行中のAPI・共有DB・インフラの変更なし。開発再デプロイ不要。Webへの将来の影響は⑩。

## ⑦ 自動テスト結果

| Windows側 | 既存 | 追加 | 成功 | 失敗 |
| --- | ---: | ---: | ---: | ---: |
| API単体・モック | 31 | 2 | 33 | 0 |
| 隔離PostgreSQL 17.11結合 | 84 | 0 | 84 | 0 |
| Web回帰 | 20 | 0 | 20 | 0 |
| Terraformモック | 7 | 3 | 10 | 0 |
| 合計 | 142 | 5 | 147 | 0 |

別枠で本番移行候補のモック4ケース、隔離DBの0026事前検査→0027移行→既存紐付け保持・事後検査を確認。API・Webの型チェック、Lambdaビルド、Terraformのfmt確認・validate成功。外部サービスに依存するNext.jsの本番ビルド、実環境のTerraform plan・applyは行っていない。Mac報告の67件成功は合計に含めていない。

既存の `phaseH.mjs` では初回・再送・所有者相違、購入応答喪失と再照合、返金・取消の再送、課金猶予と再請求、タイムアウト後の遅延応答、Appleの401・429・5xx、退会との競合、同じ本人へのWeb反映を検証。今回の追加分では配布Sandboxに絞って更新、通知の同時到着・再配送、失効・取消・再加入まで確認した。これらの異常系は模擬通信・隔離DBでの結果で、実アカウントに対して発生させていない。

## ⑧ 自動更新・失効の残検証

[AppleのTestFlight標準](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testing-subscriptions-and-in-app-purchases-in-testflight/)は1日ごとに最大6回。[Sandboxの更新設定](https://developer.apple.com/help/app-store-connect/test-in-app-purchases/manage-sandbox-apple-account-settings/)には月額を3分で更新する条件もある。今回は署名取引の期間が実際に3分で、Debugの設定やテスターの種別を当てはめていない。何回で停止するかは未確定。

**次の目安は12月29日01:50 JST以降。** 01:44:19に取得した更新予定01:44:45を過ぎた時点で最新状態を再確認する。すでに時刻を過ぎていれば次の作業時に確認。これは失効予告でも監視予約でもない。

1. Windowsは既存の開発ログとSandboxの最新状態・通知履歴で、更新時の同じ元取引、初回・継続開始、期限前進、紐付け1件、失効時の状態・期限・EXPIRED等の実際の種別を確認。通知の遅延や自動更新オフだけで失効と判定しない。障害時の503と確定失効を区別する。
2. Macは同じテスト利用者で会員情報を更新し、期限と会員日数、失効後の無料表示、詳細分析・有料装丁・会員印の新規利用停止、Widget期限を確認。既存の本棚・印・記念品・設定・超過リストを維持し、無料枠超過の追加だけを制限することを確認。該当データがない場合と再加入は模擬試験を使う。
3. 本人の再購入・解約・履歴消去は不要。端末操作とアカウント切替は本人同意の範囲内。定期リソースは追加せず、STEP 5の設定調査、DB移行準備、審査照会案の整理を並行する。

## ⑨ STEP 4の完了判定

**時間経過による更新・失効確認のみ残して完了。** 自動更新はサーバーで確認済み。自然失効と、更新・失効後の実機反映を残す。表示通貨の再確認は本番確認時に行う。STEP 5は本番DB・APIの整合、監視下での退会、Apple認証・解除、課金検証と運用判断が揃えば完了。STEP 6では審査経路の成立、最終ビルドの接続先・署名、復元・退会導線、申請情報と商品を確認し、本人承認後に提出・公開する。

## ⑩ STEP 5 本番環境との差分一覧

**本番は12月28日の反映記録とローカルの管理情報に基づく。今回、本番のAWS・DB・APIへ新たに接続していない。** 当日の作業前に、別途承認を得て実環境と一致するか確認する。過去資料にあるValidation環境・両環境でのApple失効テーブル共有案は採らない。

| 項目 | 現在の本番（最終記録） | 必要な状態・開発との差 | 対応内容 | 担当 | 月額増分の目安 | 優先度 |
| --- | --- | --- | --- | --- | --- | --- |
| 認証 | 東京の `book-record-production-users`、WebとiOSはGoogle | 開発はiOS 2クライアントでGoogle・Apple。本番のiOSだけにApple追加 | ⑫、⑬。Webクライアントは維持、TestFlightクライアントは作らない | 本人・Mac・Windows | MAU従量 | P0 |
| HTTP API | `vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com` | 開発と同じHTTPプロキシ。既定ステージ、外部通知にCognitoを要求しない | 統合30秒、Lambda 12秒。CORSは本番 `https://tsumihon.com`、開発 `http://localhost:3000` のまま。認可は各ルートで確認 | Windows | リクエスト従量 | P0 |
| API Lambda | Node.js 22、128 MB、旧承認ZIP。iOS Google・検索・Apple解除受信を準備済み | 開発の配布用経路は本番で無効。両環境共通の最新処理に更新 | 認可修正、Web互換、退会フラグ、0027対応を含むZIPを別承認。新刊ZIPは固定 | Windows | 実行従量 | P0 |
| DB | 本番0000〜0026の27件一致、無料印7人48件補完済み | 開発0000〜0027の28件に対応。開発固有の過去履歴2件は触らない | 本番では0027だけを候補とし、履歴・実列を事前再確認 | Windows | 既存枠 | P0 |
| 退会 | 専用ロール・ワーカー・ルール・警報は作成済み、受付・定期起動停止 | 開発は受付・起動有効。双方とも管理記録上警報の通知先なし | 本番に確認済みSNS通知先を用意。ワーカー先行、受付後行 | 本人・Windows | SNS、起動・DB従量 | P0 |
| 課金 | 専用Secret・API専用ロールは既存記録になし。検証・販売・制限停止 | 開発はSandboxで両Bundleを検証。本番はProduction配布アプリだけ | 本人が本番Secretを用意し、専用IAMを設定。検証、販売、制限は別段階 | 本人・Windows | Secret約$0.40＋従量 | P0 |
| 通知 | Apple解除の期待宛先は配布Primary。課金受信は停止 | Apple側の登録状況は未確認。開発の配布・Debug両通知先は維持 | 解除用と課金用を別々に照合し、検証可能になってから登録 | Mac・本人 | 通信従量 | P0 |
| リスト | 本番で3件・30冊を強制していない | 開発は3件・各30冊。導入判断は本人 | 告知・既存超過再集計まで `limits=false` | 本人・Windows | 追加固定費なし | P0判断 |
| ログ・監視 | 退会14日、API・新刊は既存調査で保持期限の指定なし | 既存標準メトリクスを優先 | 承認後に保持期限を点検。APIエラー・失効処理・DB枠の確認 | Windows | ⑭ | P1 |

### Web版とiOS版の境界

- 本番は同じCognito利用者ならWeb・iOSで同じ本棚と購読を参照できる。アプリ間で同じメールが見えても統合しない。サーバーは認証済みの利用者を基準に判定する。開発のDebugとTestFlightは同じ利用者でも購読の対象Bundleが異なる。
- 本番過去集計では12人、380冊、リスト0件、上限超過0件。当日の再集計で3件・30冊ちょうど、超過、Web側のエラー表示を確認する。**当初は両端末とも件数制限を停止**する案を推奨。Webに課金導線を追加しない。制限導入時は告知日・発効日・iOSを使えない人への対応を本人が決め、両端末の共通APIで同時に有効化する。iOSだけの制限ではWebから追加できる。
- 有効化後も既存の超過データを削除しない。閲覧、改名、並べ替え、取り外し、削除、標準装丁への復元を維持。無料での4件目・31冊目の追加、新たな有料装丁の設定を制限する。上限内操作と課金判定を分離し、判定障害時に既存データを消さない。Webで403や503の説明が不十分なら制限を先送りする。
- サーバーは月額・年額を同じ資格として扱い、詳細分析、装丁変更、会員印付与、必要時の上限を判定。装丁・印・由来・リスト完読情報はDBに残る。書斎や窓辺、猫、個別表紙、アイコン、Widget期限、継続日数・記念品の表示と配置は端末側の確認対象。無料記念品は無料でも使用可能、失効で既得印・記念品や保存済み設定を消さないことをMac側で再確認する。サーバーに配置や継続日数の専用同期機能は追加していない。

## ⑪ 今回のローカル準備と未反映事項

| 対象 | 内容・状態 |
| --- | --- |
| `apps/api/scripts/checkReleaseSchema.ts` | 既存の読取専用検査に、0026直後限定の事前モードと本番購読の混入検査、購読主キー・所有者FKと連鎖削除の検査を追加。実APIには組み込まない |
| `apps/api/test/releaseSchema.test.ts` | 履歴だけ進んだ状態、先行列、制約欠落、Sandbox・Debug混入、旧NULL行を検査 |
| `apps/api/test/testFlightStore.test.ts` | 最新状態、更新通知との競合・再配送、遅延失効、再加入、別アプリの拒否を追加 |
| `infra/terraform/modules/app/tests/release.tftest.hcl` | 退会未整備でのApple有効化、開発Secret流用の拒否、検証開始で販売や無料枠が自動で始まらないことを追加 |
| API・ワーカー | 開発の現行Lambdaと今回の再ビルドは内部ファイルが一致。本番で保全中のAPI・退会ZIPとは異なる。隔離ディレクトリに更新候補のみを作成し、既存の本番ZIP・承認値は維持 |
| DB・インフラ | 既存の `0027_subscription_bundle.sql` と `ios_release` を利用。新しい移行番号や常駐リソースは不要。実環境向けplan、apply、マイグレーション、鍵発行、配布はすべて未実施 |

本番APIと退会の保全ZIPは双方 `f20d3ce51675f38fb205a74d677b1ac13e82146b164415329f3817063955f699`。ローカル候補は `dist/step4-check/staged/api/mobile/lambda.zip` と `dist/step4-check/staged/deletion/lambda.zip`、両方 `1e861c498bd948d039248e8c5894fb66170852a06eb50b15e20b10ffcda5b684`。これは照合用で、デプロイ承認を意味しない。作業ツリーには以前からの退会処理・会員応答・Terraform等の未コミット差分があり、候補にはビルド時点のAPI差分を含む。リリース対象ソースを確定し、クリーンな再ビルドと差分審査後の値を採用する。作業中の他の変更は破棄していない。

**DBの依存順**　0021は読書版番号、0022はリスト装丁、0023は無料印、0024は退会受付、0025はApple失効、0026は購読・印の由来・リスト完読、0027は購読の `bundle_id text NULL`。既存行の再計算やバックフィルは不要。旧NULLは各環境の元のアプリに限定する。0027後も購読主キーは環境と元取引の組、所有者FKは退会時CASCADE、利用者・環境索引を維持。受付票一意制約・未処理の期限索引、Apple失効の主キーと期限索引、蔵書印の利用者・コード主キー、由来書籍削除時のSET NULLも確認する。本番DBでの制約・索引再照合は本番作業の承認後に行う。



**適用時の確認箇所**　Terraformの入口は `infra/terraform/environments/production/main.tf`。共通モジュール `infra/terraform/modules/app/` の `ios.tf` はCognito、`app-store.tf` は課金用IAM、`account-deletion.tf` は退会と警報、`lambda.tf` は実行設定、`api-gateway.tf` は統合とCORSを担当する。今回これらの実リソース定義を変更する必要はなかった。DB移行は `apps/api/drizzle/0027_subscription_bundle.sql`。課金の照合先は `apps/api/src/routes/membership.ts` と `apps/api/src/services/appStore.ts`。

## ⑫ Apple関連の正確な登録項目と本人操作

### サインイン用

| 項目 | 設定する値 |
| --- | --- |
| Apple DeveloperのPrimary App ID | `jp.tsumihon.ios`。Mac報告で独立Primary。Widget `jp.tsumihon.ios.window` を選ばない |
| Services ID | `jp.tsumihon.ios.auth` を採用予定。Apple側の既登録・利用可否は本人確認待ち。重複時は勝手に変更しない |
| Domains and Subdomains | `book-record-production-auth.auth.ap-northeast-1.amazoncognito.com` |
| Return URLs | `https://book-record-production-auth.auth.ap-northeast-1.amazoncognito.com/oauth2/idpresponse` |
| Primaryに設定する連携解除通知 | `https://vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com/auth/apple/notifications` |
| Cognito | 東京、`book-record-production-users`、プロバイダー `SignInWithApple`、スコープ `email`、email ← email、username ← sub（自動対応を確認） |
| iOSアプリの戻り先 | `jp.tsumihon.ios://oauth/callback`。Appleに入力するHTTPSのReturn URLと区別 |
| 本番iOS公開Client ID | `7rgh8mpf56dmt2ldmfg3a4bc54`（ローカル本番管理情報）。Googleを維持し、Appleは退会・解除準備後 |
| TestFlight専用の開発公開Client ID | `2idoigq75psuusfcfko8sdoq7a`。開発Hosted UIと開発APIの組で維持 |
| iOS | 認可コード、PKCE S256、state、openid・email・profile、一時ブラウザ。Apple表示と退会可能表示は本番準備完了後のビルドで切替。退会はAPIの明示許可も必要 |

1. 本人がApple DeveloperのIdentifiersで配布Primaryとの紐付け、Services IDのWeb Authentication、既存通知先の有無を確認する。[CognitoのApple連携設定](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-social-idp-apple.html)と[Appleの通知設定](https://developer.apple.com/help/account/capabilities/enabling-server-to-server-notifications/)を参照。通知の期待宛先はPrimaryで、ログイン用Services IDと別。
2. [Sign in with Apple専用鍵](https://developer.apple.com/help/account/capabilities/create-a-sign-in-with-apple-private-key/)を配布Primaryに関連付ける。本人が発行・保管し、AWSコンソールの対象プールのAppleプロバイダーにServices ID、Team ID、Key IDと鍵を直接入力する。1つのPrimaryに鍵2本まで。更新時は新鍵を先に登録し疎通後に旧鍵を取り下げる。TerraformにこのIdPの秘密値を取り込まず、既存のGoogleとWeb設定を保つ。
3. Cognitoの利用者識別子を基準に登録し、AppleではDBのメール欄を空にする。非公開メール・再ログインでメールが来ない場合もメール名寄せをしない。同時初回登録は排他と一意制約で保護。実機では初回、再ログイン、Google切替、旧セッションの拒否、更新後も同じ認証時刻なら再拒否、再同意後の復帰を確認する。
4. 解除イベントはApple署名、発行者、単一宛先、時刻を検証し、新しい失効時刻だけを反映する。古い認証は401、より新しい本人認証で復帰。32日経過分は清掃対象。配布アプリのProduction購読通知とは関係しない。TestFlightのログインは開発のApple連携を使い続ける。

### 課金用

| 対象 | 設定 |
| --- | --- |
| 配布アプリ | `jp.tsumihon.ios`、App Apple ID `6852963909`、グループ `22769109` |
| 商品 | `jp.tsumihon.study.monthly` と `jp.tsumihon.study.yearly`。日本向け月額300円、年額3,000円。変更しない |
| 本番Production通知 V2 | `https://vbn5q77m58.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications` |
| 配布Sandbox通知 V2 | `https://7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications/testflight` を維持 |
| Debug Sandbox通知 | `https://7ahzwzl0ia.execute-api.ap-northeast-1.amazonaws.com/app-store/notifications` を維持 |
| Apple API | 本番 `https://api.storekit.apple.com`、開発 `https://api.storekit-sandbox.apple.com`。公式Nodeライブラリ、Apple Root CA・G2・G3、オンライン検証有効 |
| 本番AWS保存先 | 東京Secrets Manager、名前 `book-record-production/app-store`。Terraformには実値を渡さずARNだけを渡す |
| JSONの4項目 | `issuerId` はIssuer ID、`keyId` はKey ID、`privateKey` は本人が入力するPEM、`subscriptionGroupId` は文字列 `22769109` |

[アプリ内課金キーの発行](https://developer.apple.com/help/app-store-connect/configure-in-app-purchase-settings/generate-keys-for-in-app-purchases/)はApp Store Connectのユーザとアクセス → 統合 → アプリ内課金から行う。本人が一度だけダウンロードできる鍵を安全に保管し、Secretに直接入力。サインイン用鍵、Connect API用鍵と混用しない。[App Store Server APIの認証](https://developer.apple.com/documentation/appstoreserverapi/creating-api-keys-to-authorize-api-requests)に従う。

**本番専用の課金鍵を推奨。** 既存鍵は開発の両Bundleに対するSandbox利用実績がある。Apple側でSandbox専用に技術的に制限されているとは確認できず、本番で使えるかも試していない。再利用すると管理する鍵は減るが、漏えい・更新・失効の影響が両環境に及ぶ。本番専用鍵でもApple側の権限が自動的にアプリ単位に縮むとはみなさない。どちらでもAWSのSecretは分離し、開発と本番の専用APIロールには各自の1件だけを許可する。

検証器と鍵はLambda実行環境ごとに5分再利用。Secret取得は1試行・2秒、状態照会の待ち時間は6.5秒、検証全体は7.5秒が上限。待ち時間超過は外部通信自体の即時中断を保証しない。障害時は503で保留し、資格を無料に書き換えない。ローテーションは新鍵でSecretを更新後、キャッシュ更新と疎通を確認する。問題時は旧版に戻し、漏えい時は失効を優先する。

アプリケーション側でApple状態照会の即時リトライは重ねない。同じ利用者・同じ元取引への進行中の照会を検証器ごとにまとめ、最大4件ずつ処理する。資格があるのは対象商品で期限内の active、ending、grace。自動更新停止だけでは即座に無料に戻らない。retry、expired、revoked は資格なし。503は失効の確定に使わず、後の再照会で復旧を確認する。

## ⑬ 本番移行と復旧の順序

**以下は承認後の手順。現時点では未適用。** 各段階で対象、差分、費用、停止条件を提示し本人承認を得る。実環境のplanやDB確認を含む新たな本番アクセスは先に確認する。

1. **現状保全**　AWS所属、東京、本番API・プール・DBの対応、履歴、制約・索引、無料枠超過者、退会待ち、旧ZIP、stateを照合する。Neonは両プロジェクトの既定枝名が同じためプロジェクトと接続先で識別。暗号化した隔離バックアップと復元先を確保し、復元確認ができなければ停止。生のstate・plan・接続情報は出力しない。
2. **DB先行**　`apps/api` で本人管理の安全な経路から一時的に `RELEASE_DATABASE_URL` を注入し、`node --import tsx scripts/checkReleaseSchema.ts --before-0027` で0026を確認する。0027適用済みなら事前モードを使わず `--production` で確認し、重複実行しない。未適用なら承認後に正規のDrizzle移行で0027だけを追加し、同スクリプトの `--production` で再確認。前後の件数と既存行を照合する。差分不明・ロック待ち・混入は中断。確定後の列は残し旧API互換を維持する。
3. **停止状態で更新**　本番用 `infra/terraform/environments/production/main.tf` の承認ハッシュを更新対象ごとに見直し、`api/mobile/lambda.zip` と `deletion/lambda.zip` を別々に保全・差し替え。`ios_release.api=true` と `worker=true` を維持。新刊、Google、Web、他環境、不要な置換・削除がplanにあれば停止。APIとワーカーを個別反映し、既存Web・Google認証・所有者拒否を確認。失敗時は対象の旧承認ZIPとハッシュへ戻す。
4. **Appleと監視の準備**　担当者が⑫のServices ID・Apple IdP・解除通知先を設定。iOSクライアントでAppleはまだ開かない。退会のSNS通知先を選定し、本人が購読を確認。空キューを確認後に限り、承認を得てワーカーの空試験、`alarm_topic_arn` 設定と `schedule=true`、定期成功・アラーム到達を順に確認。既存キューがあれば空試験を行わない。未確認なら受付停止を維持。
5. **退会、次にApple**　個別承認で `deletion=true`。専用アカウントで完了まで確認してから `apple=true`。既存WebのGoogleを保持し、連携解除・再認証・データ分離を確認。障害時はAppleの新規入口を閉じ、必要なら受付を停止。受付済みの処理・状態照会は維持する。
6. **課金検証だけ開始**　本番Secretを本人が作成し、`store_secret_arn` で専用IAMとAPIを接続。`purchases=false`、`limits=false` を明示。検証器の準備後にProduction URLをV2で設定。別承認で公式Production TESTと配送照会、署名・204・購読不変を確認する。実取引がある段階では販売停止時も検証・復元を止めない。
7. **販売・無料枠・審査**　本人が商品設定、契約、審査での接続方法と操作案内を確認後、アプリ内の新規購入許可を個別に判断。Apple側の商品公開とAPIの `purchases` は別管理。無料枠 `limits` はWeb影響と告知を確認して独立判断。障害時は新規購入を停止し、制限起因なら制限を戻す。未処理取引を破棄せず追跡する。

### 退会の運用とApple対応

- `DELETE /users/me` は同じ本人・クライアントの別セッションで、元より新しく5分以内の再認証と双方の有効性が必要。受付のDB取引で本人データを削除し、要求を `account_deletions` に記録して202。二重受付を防止。読書記録、リスト、10選、印、所有する手動書誌、購読紐付けも対象。**受付後にフラグを戻しても削除済みデータは復元されない。**
- 専用ロールは本番プールへの利用者参照・全端末サインアウト・削除と専用ログ書き込みだけ。毎時10分・40分、90秒以内、最大10件。処理権は2分、待ち時間5〜60分、最大8試行。処理直前に本人を再照合。`blocked` または2時間超の未処理はワーカーを異常終了させ、1時間単位のErrors警報で検知。定期起動時はメトリクス欠落も異常扱い。担当者がIAM・プール・DB・部分完了を照合し、別承認なしに直接削除や再投入をしない。
- 受付票で `GET /users/me/deletion-status` を照会。pending、delayed、deletedを区別。完了分は7日間照会可能で、その後清掃。Apple連携解除は古い認証の拒否で、退会や契約解約とは別。退会してもAppleの請求は自動停止しない。退会前に契約管理を案内し、退会は妨げない。再登録した別の所有者へ旧購入を自動移管しない。旧購入の復元は409となり得るため事前説明と問い合わせ手順を用意する。
- 現行Cognito経由ではApple自身の失効用トークンをアプリで保有していない。[Apple TN3194](https://developer.apple.com/documentation/technotes/tn3194-handling-account-deletions-and-revoking-tokens-for-sign-in-with-apple)に沿い、取得できない場合も退会処理を完遂し、本人にApple側での手動解除を案内して、解除通知時に未認証に戻す。本番で退会後の案内、端末内データ消去、他端末・再登録時の挙動を確認する。Appleトークンを保持する構成になればAppleの失効APIも必要。Cognitoだけの削除でAppleの権限も取り消されたとは表示しない。



## ⑭ 運用費用と監視

**今回の追加固定費は0。** 以下は12月28日までの既存集計と、今回確認した公開料金による予算。新たな請求照会はしていない。米ドル表示で、為替・税・実際の無料枠配賦により変動する。

| 項目 | 実績または見積もり |
| --- | --- |
| AWS既存請求 | 対象アカウントの11月 $0.592741、12月途中 $0.647005。12月はRoute 53約$0.5075を含み、別用途分もある。開発と本番の専用請求ではない。過去のHTTP API概算は開発$0.006934、本番$0.016953 |
| [Secrets Manager](https://aws.amazon.com/jp/secrets-manager/pricing/) | 開発1件＋本番1件で合計約$0.80/月、増分約$0.40/月。取得等1万回$0.05。Appleログイン用鍵はCognitoへ本人が登録。重複保管用のAWS Secretは想定しない |
| [Lambda](https://aws.amazon.com/lambda/pricing/) | 12月途中17,172要求・2,606.854 GB秒。通常の月100万要求・40万GB秒枠内なら追加$0。本番退会を30日毎時2回、128 MBで平均5秒と仮定すると1,440回・900 GB秒追加 |
| [API Gateway](https://aws.amazon.com/api-gateway/pricing/)・[転送](https://aws.amazon.com/about-aws/global-infrastructure/global-network/faqs/) | 前回の東京小要求単価$1.29/100万件を試算用に使用。追加1万件で約$0.013。実際の段階単価は適用時に再確認。対外転送100 GB/月はAWS全体共有。東京と外部DBの通信や超過は別途見積もる |
| [CloudWatch](https://aws.amazon.com/cloudwatch/pricing/)・[SNS](https://aws.amazon.com/sns/pricing/) | 標準アラーム既存2指標は合計10指標の無料枠内なら$0。超過時は1指標約$0.10/月を予算化。ログは無料枠の取り込み・保存・検索と保持期間を監視。通知先は既存を優先し、不足時は作成とメール確認を別承認 |
| [EventBridge](https://aws.amazon.com/eventbridge/pricing/)・[Cognito](https://aws.amazon.com/cognito/pricing/) | 退会の既存スケジュールルールを使い、追加の常時実行は作らない。API起動とDB利用を別計上。既存Essentialsの直接・ソーシャル認証は月1万MAUの共有無料枠が目安。重複アカウントや他用途も合算 |
| [Neon Free](https://neon.com/docs/introduction/plans) | 開発・本番は別プロジェクト。各100 CU時間/月、1 GB、外向き5 GB/月。直近既存集計は開発14.87 CU時間・33.50 MB・421.86 MB、本番47.74 CU時間・33.61 MB・540.99 MB。契約画面の実際の上限・期間を適用前に照合 |

**月額の目安**　2環境のSecret合計$0.80、両環境合計で小要求2万回とSecret取得1,000回、他は枠内と仮定すると、対象分は約$0.83/月。既存の共通費を除く。アカウント全体の前月実績を単純な土台にし、Secret両方の満月分と上記従量分を上乗せした目安は約$1.42/月（1ドル150円の仮定で約213円）。既存月と一部重複する概算で、請求上限ではない。Webホスティング、ドメイン、Apple年会費、販売手数料は別。Webの商用利用条件も公開前に確認する。

Neonを毎回休止から起こし0.25 CUで5分動かす場合、30分おきの退会起動で本番約30 CU時間/月。5分おきで常時起動になると約180 CU時間/月になり得るため増やさない。既存集計と新しい起動時間は重なるので単純合算を実測扱いしない。既存本番DBの瞬間接続1・設定上限901は保証枠ではない。[プーラー](https://neon.com/docs/connect/connection-pooling)の最大1万クライアントと同時実行可能なDB接続は別。復元はFreeで最大6時間、変更履歴1 GBまでの制約がある。復元可能時点を確認し、独立した退避と隔離復元の試験を行う。復旧で新しい読書記録や退会済みデータを巻き戻さない。

最低限、APIの5xx・Lambda Errors/Throttles・処理時間、通知400/503、会員503、退会の未処理・警報通知、NeonのCU時間・接続数・転送・容量を確認する。既存標準指標と必要時だけの履歴照会を優先。購読ごとのポーリング、追加の常駐環境や独自ログ基盤は作らない。

## ⑮ 本人の判断事項と審査

1. 本番のサインイン専用鍵と購入専用鍵を分け、本人管理とするか。本番課金用Secret約$0.40/月と専用IAMの追加、必要な監視先の用意を許可するか。
2. WebとiOSで本番会員資格を共通に扱い、件数制限だけは事前告知・影響調査後に有効化する案を採用するか。Web上の購入導線は今回追加しない。
3. 本番DB・APIの準備、監視・退会、Apple、課金検証、販売の順に段階承認するか。退会と課金の実証は本人が指定した専用アカウントを用い、個別の操作許可を得る。
4. **Appleへの既存問い合わせ案の送信を推奨。** [審査の課金案内](https://developer.apple.com/help/app-review/before-submitting-for-review/configure-in-app-purchases/)はSandbox課金を明記している。[AppTransaction.environment](https://developer.apple.com/documentation/storekit/apptransaction/environment)はアプリ取得取引の署名環境を表す。両者が審査で必ず一致する保証は確認できない。今回確認したのはTestFlightでのSandbox同士。取得Production・購入Sandboxなら現行アプリは取引の送信・finishを止めるため、提出前にこのケースを解決する。
5. 代替として、混在が実際に起きるとAppleから回答された場合に限り、署名済みSandbox取引を端末内で独立検証し、本人と環境を安全に結び付けられる範囲で本番と分離した一時利用を提供できるか設計を見直す。現状は分析・印・リストにサーバー認可が必要なため、端末だけでは全機能を再現できない。本人の安全な分離が示せない限り採用しない。**現段階で本番利用者を開発へ転送する方式や、端末の申告だけで本番権利を与える方式は採用しない。**
6. [審査用アクセス](https://developer.apple.com/help/app-review/before-submitting-for-review/complete-review/)は、審査員が通常のサインインで再現できるかを確認。必要なら個人のGoogle・Apple資格を共有せず、制御できる専用デモ利用者と操作手順を準備する。二要素認証や地域で行き止まりになる場合はAppleに事前相談する。審査専用の隠しスイッチ、手動切替、検証免除は入れない。

## ⑯ Mac側のCodexへそのまま渡す依頼

```text
つみほん iOS 1.0（1）のSTEP 4残確認とSTEP 5のMac側準備をお願いします。
添付のWindows報告書を読み、既存のDevelopment・Productionの2環境を維持してください。
配布用Sandboxで月額の初回購入と自動更新、通常V2の実配送、開発APIでの204、
同じ本人への配布購読1件をWindowsで確認済みです。再購入・追加復元は不要です。
通知履歴には反映の遅れがあります。標準の1日更新を今回の取引時刻に当てはめないでください。

1. STEP 4の続き
   ⑧の最新時刻と状態を先に見てください。本人が実機利用に同意した範囲で、
   元のTestFlight版と同じ検証用Googleで開発側の会員情報を再取得し、
   更新・失効の表示、期限、会員日数、未完了取引、Widgetの期限を確認してください。
   失効済みなら再加入せず、無料への移行、書籍・既得印・記念品・装丁の保持、
   有料分析等の停止を読み取り中心で確認してください。起動時に自動書き込みが
   起き得る場合は先に説明してください。別利用者への権利漏れはまず模擬試験で確認。
   実アカウントの切替が必要なら本人の許可を取ってください。
   ドル表示の原因は未確定。Product.displayPriceを維持し価格や地域を変更しません。

2. Mac側のコード
   取得と取引の環境不一致、Apple状態が端末より古い時、503や409での未完了保持、
   更新から失効、会員日数、取引の重複配信、利用者切替後の遅延応答をローカルで確認。
   必要な不具合修正だけを実施し、テストを再実行してください。本番のApple・退会・
   購入のフラグを先行有効化せず、既存の署名検証と接続先分離を維持してください。
   退会時にAppleの契約が継続し得ること、手動解除、退会後再登録すると旧購入を
   自動移管できないこと、端末内データの消去と再ログイン導線を確認してください。

3. Apple DeveloperとApp Store Connectの読み取り確認
   ⑫のPrimary、Services ID、Cognitoドメイン、Return URL、通知先、鍵の有無、
   本番サブスクリプション商品の審査準備、価格、販売地域、契約・税務・銀行の
   残項目を確認してください。既存設定と未設定、本人操作、Windowsの反映待ちを
   区別してください。鍵本体を閲覧・転記させないでください。
   設定変更や鍵発行・失効、Production通知登録・送信は別途本人承認とします。

4. 本人に判断してもらうこと
   既存のApple Developer Support問い合わせ案を最新化し、審査時に取得がProduction、
   課金がSandboxになる可能性、初回起動前の環境判断、推奨される安全な対応を
   質問してください。送信は本人が承認してから。審査用アクセス方法も整理してください。
   本番サインイン鍵と課金鍵の発行・安全な入力は本人が行う前提です。

5. Windows反映待ち
   本番DBの0027、API更新、監視・退会、Apple有効化、課金検証と販売開始はWindows担当。
   今回AWS・DB・Terraform・本番API・Webを変更しません。Apple設定変更、再配布、提出、
   実購入、解約・返金、連携解除、退会、履歴リセット、Gitコミット・プッシュも行いません。
   認証情報・識別子・取引番号・本文を含めず、JST時刻、状態、試験数、未確認事項、
   本人操作、次にWindowsへ依頼する項目をMarkdown 1本にまとめてください。
```
