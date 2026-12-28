# つみほんのデータベース設計

[Drizzleのテーブル定義](../../apps/api/src/db/schema.ts) から、主な列と外部キーを抜粋しています。

## 本棚と書籍

```mermaid
erDiagram
    USERS ||--o{ USER_BOOKS : owns
    BOOKS ||--o{ USER_BOOKS : describes
    USERS |o--o{ BOOKS : manually_enters
    USERS {
        uuid id PK
        text cognito_sub UK
        varchar email UK
        varchar name
    }
    BOOKS {
        uuid id PK
        varchar isbn UK
        varchar source
        uuid owner_user_id FK
        varchar title
        varchar author
        varchar publisher
        varchar series
        varchar sales_date
        text books_genre_id
    }
    USER_BOOKS {
        uuid id PK
        uuid user_id FK
        uuid book_id FK
        varchar status
        smallint rating
        text review
        date completed_at
        boolean is_favorite
        timestamp updated_at
    }
```

- Cognitoの `sub` を `users.cognito_sub` に保存し、アプリ内の参照には `users.id` を使います。
- カタログの本はISBNで共有します。手入力の本は `source = 'manual'` とし、`owner_user_id` を設定してISBN欄に `manual-<UUID>` を保存します。
- `user_books` は `(user_id, book_id)` の組み合わせで一意です。書誌が同じでも、評価や感想は別の読書記録として保存されます。

## リストと本10選

```mermaid
erDiagram
    USERS ||--o{ READING_LISTS : creates
    READING_LISTS ||--o{ READING_LIST_ITEMS : contains
    USER_BOOKS ||--o{ READING_LIST_ITEMS : appears_in
    USERS ||--o| BOOK_COLLECTIONS : curates
    BOOK_COLLECTIONS ||--o{ BOOK_COLLECTION_ITEMS : contains
    USER_BOOKS ||--o{ BOOK_COLLECTION_ITEMS : appears_in
```

テーマ別のリストは複数作成できます。「本10選」のコレクションはユーザーごとに最大1件です。各項目は読書記録を参照し、同じリストやコレクション内での重複登録と表示位置の重複を制約で防ぎます。読書記録を削除すると、対応する項目も削除されます。

## 新刊とおすすめ

```mermaid
erDiagram
    USERS ||--o| RECENT_BOOK_RECOMMENDATIONS : receives
    RECENT_BOOK_RECOMMENDATIONS {
        uuid user_id PK, FK
        date shown_on
        jsonb shown_isbns
        jsonb previous_isbns
    }
    RECENT_BOOK_FEEDS {
        text id PK
        jsonb books
        integer next_record
        date refreshed_on
    }
```

`recent_book_feeds` はユーザーに依存しない候補や公開一覧を保持します。利用者ごとの表示履歴は `recent_book_recommendations` に保存し、次回の選定時にISBNで照合します。[取得と選定の詳細](../recent-books.md)
