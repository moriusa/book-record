export type Guide = {
  slug: string;
  icon: "search" | "edit" | "barcode" | "bookTen" | "manual" | "list";
  title: string;
  titleParts: string[];
  hint: string;
  description: string;
  lead: string;
  sections: {
    heading: string;
    body: string;
    example:
      | "manual"
      | "title"
      | "manualShelf"
      | "newList"
      | "favorites"
      | "remove"
      | "search"
      | "detail"
      | "status"
      | "shelf"
      | "edit"
      | "save"
      | "camera"
      | "scan"
      | "bulk"
      | "pick"
      | "collection"
      | "share";
  }[];
};

// Keep titles in metadata and the preferred line breaks in the guide in sync.
function title(...titleParts: string[]) {
  return { title: titleParts.join(""), titleParts };
}

export const guides: Guide[] = [
  {
    slug: "add-books-manually",
    icon: "manual",
    ...title("本を手動で", "登録する"),
    hint: "検索にない本や同人誌の登録に。",
    description:
      "同人誌や自費出版など、検索で見つからない本を手動で本棚に追加する方法を紹介します。",
    lead: "検索で見つからない本も、自分の本棚に残せます。ISBNのない同人誌や自費出版の本も登録できます。",
    sections: [
      {
        heading: "「手動で追加」を開く",
        body: "「本を探す」で「手動で追加」を選びます。検索結果に本がないときは「見つからない本を手動で登録」からも進めます。登録にはログインが必要です。",
        example: "manual",
      },
      {
        heading: "タイトルと読書ステータスを入力する",
        body: "本のタイトルを入力して、今の読書ステータスを選びます。必要に応じて著者・サークル名や出版社・頒布元も記入します。評価や感想は後からでも残せます。",
        example: "title",
      },
      {
        heading: "本棚に追加して確認する",
        body: "「本棚に追加」を押します。手動登録した本には表紙画像や外部リンクが付かず、本棚にはタイトル入りの表紙が並びます。本を開くと読書記録を編集できます。",
        example: "manualShelf",
      },
    ],
  },
  {
    slug: "organize-books-with-lists",
    icon: "list",
    ...title("お気に入りや", "リストで本をまとめる"),
    hint: "好きな本をテーマごとに整理。",
    description:
      "お気に入りへの追加や、名前を付けたリストで本棚の本を整理する方法を紹介します。",
    lead: "お気に入りの本や、同じテーマの本を自分だけのリストにまとめられます。ひとつの本を複数のリストに追加することもできます。",
    sections: [
      {
        heading: "リストを作成する",
        body: "本棚で「リスト」を開き、「新しいリストを作る」を選びます。「旅に持っていく本」などの名前を入力して「作成する」を押します。",
        example: "newList",
      },
      {
        heading: "本をお気に入りやリストに追加する",
        body: "本棚から本を開き、「お気に入り・リスト」で「リスト」を押して、入れたいリストにチェックを付けます。「お気に入り」はハートを押すだけで追加できます。",
        example: "favorites",
      },
      {
        heading: "リストを確認・整理する",
        body: "本棚の「リスト」から、作成したリストやお気に入りを開きます。本を外すには、その本の三点メニューを使います。リストの名前は変更でき、削除しても本棚の本や読書記録は残ります。",
        example: "remove",
      },
    ],
  },
  {
    slug: "find-and-add-books",
    icon: "search",
    ...title("本を探して", "本棚に追加する"),
    hint: "タイトル・著者名・ISBNで検索。",
    description:
      "タイトル・著者名・ISBNから本を探し、自分の本棚に登録する手順を紹介します。",
    lead: "本の検索はログイン前でもできます。本棚に追加するときはGoogleアカウントでログインしてください。利用は無料で、本棚は自分だけに見えます。",
    sections: [
      {
        heading: "「本を探す」で検索する",
        body: "メニューの「本を探す」を開きます。スマホでは画面下にあります。「タイトル」「著者名」「ISBN」のどれかを選び、キーワードを入力して「検索」を押します。",
        example: "search",
      },
      {
        heading: "本を選び、書籍情報を確認する",
        body: "検索結果の表紙かタイトルを押して、作品紹介や出版社、発売日、ISBNを確認します。目的の本なら「本棚に追加」を押します。ログインを求められたら、Googleアカウントでログインしてください。",
        example: "detail",
      },
      {
        heading: "読書ステータスを選んで追加する",
        body: "これから読みたい本なら「読みたい」、手元にあってまだ開いていない本なら「積読」を選びます。「本棚に追加」で登録完了です。ステータスは後から変更できます。",
        example: "status",
      },
    ],
  },
  {
    slug: "edit-reading-record",
    icon: "edit",
    ...title("読書記録を", "編集する"),
    hint: "読了日や星の評価、感想を記録。",
    description:
      "読書の状態、評価、メモを編集して、読んだときの気持ちを記録する方法を紹介します。",
    lead: "本を読んでいる途中の気づきや、読み終えたときの感想を残しておくと、あとから自分の読書の時間を振り返りやすくなります。",
    sections: [
      {
        heading: "本棚から一冊選ぶ",
        body: "ログイン後に「本棚」を開き、記録したい本を選びます。本が多いときは「読んでいる」などのステータスで絞り込めます。",
        example: "shelf",
      },
      {
        heading: "「自分の記録」を開く",
        body: "本の詳細にある「自分の記録」で「記録を書く」を押します。すでに感想やメモを書いた本では「記録を編集」と表示されます。",
        example: "edit",
      },
      {
        heading: "ステータスや感想を保存する",
        body: "読み始めたら「読んでいる」を選びます。「読み終わった」を選ぶと読了日も入力できます。星の評価や「感想・メモ」を添えて「変更を保存」を押します。",
        example: "save",
      },
    ],
  },
  {
    slug: "barcode-book-registration",
    icon: "barcode",
    ...title("バーコードで本を", "まとめて登録する"),
    hint: "手元の本をカメラで連続読み取り。",
    description:
      "本のISBNバーコードを使って、つみほんに書籍を登録する手順を紹介します。",
    lead: "本棚の前で一冊ずつタイトルを入力する必要はありません。ISBNバーコードを読み取れば、複数の本をまとめて本棚に追加できます。",
    sections: [
      {
        heading: "「バーコードで追加」を開く",
        body: "「本を探す」で「バーコードで追加」を選びます。カメラの利用を求められたら許可してください。",
        example: "camera",
      },
      {
        heading: "裏表紙のバーコードを読み取る",
        body: "明るい場所で、978または979で始まるISBNバーコードを枠に合わせます。複数冊を続けて読み取り、冊数を確認して「登録へ進む」を押します。",
        example: "scan",
      },
      {
        heading: "本と読書状況を確認する",
        body: "ログインして、読み取った本の一覧を確認します。全冊に設定する読書状況を選び、冊数の付いた「本棚に登録」を押します。まだ本がある場合は、登録前に「さらに読み取る」を選べます。",
        example: "bulk",
      },
    ],
  },
  {
    slug: "create-book-ten",
    icon: "bookTen",
    ...title("「名刺代わりの", "本10選」をつくる"),
    hint: "大切な10冊の表紙を一枚の画像に。",
    description:
      "本棚にある本から10冊を選び、振り返りや共有に使える画像をつくる方法を紹介します。",
    lead: "印象に残った本を10冊選ぶと、自分の読書を気軽に振り返れます。つみほんでは、選んだ本を一枚の画像として保存・共有できます。",
    sections: [
      {
        heading: "本の詳細で「10選に追加」を押す",
        body: "本棚で一冊選び、詳細の「名刺代わりの本10選」にある「10選に追加」を押します。入れ替えるときは「10選から外す」を押して別の本を選びます。",
        example: "pick",
      },
      {
        heading: "本棚の「本10選」を開く",
        body: "「本10選」で選んだ本の一覧と冊数を確認します。10冊に満たないときも、途中までの内容を確認できます。",
        example: "collection",
      },
      {
        heading: "画像として保存・共有する",
        body: "10冊そろったら「画像を保存・共有」を押し、仕上がりを確認して「画像を保存」を選びます。対応端末では「共有する」から送り先を選べます。iPhoneで写真アプリに保存するには、共有メニューの「画像を保存」を選びます。",
        example: "share",
      },
    ],
  },
];

export const getGuide = (slug: string) =>
  guides.find((guide) => guide.slug === slug);
