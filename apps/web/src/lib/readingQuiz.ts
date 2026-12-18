type Axis = "choice" | "pace" | "after";
export type QuizAnswer = 0 | 1;

type Question = {
  axis: Axis;
  title: string;
  options: readonly [
    { label: string; value: QuizAnswer },
    { label: string; value: QuizAnswer },
  ];
};

export const readingQuestions: readonly Question[] = [
  {
    axis: "choice",
    title: "本屋で、買う予定のなかった本が気になったら？",
    options: [
      { label: "普段は選ばない本でも、面白そうなら手に取る", value: 1 },
      { label: "まずは目当ての本や、好きな作家の棚を見る", value: 0 },
    ],
  },
  {
    axis: "pace",
    title: "おもしろい本を読み始めた夜、どうすることが多い？",
    options: [
      { label: "切りのいいところで閉じて、明日の楽しみにする", value: 0 },
      { label: "続きが気になって、つい予定より長く読む", value: 1 },
    ],
  },
  {
    axis: "after",
    title: "心に残る本を読み終えた直後、したくなることは？",
    options: [
      { label: "少しぼんやりして、読んだあとの気分を味わう", value: 0 },
      { label: "何が心に残ったのか、言葉にしてみる", value: 1 },
    ],
  },
  {
    axis: "choice",
    title: "人に本をすすめてもらうなら、どちらがうれしい？",
    options: [
      { label: "以前好きだった本に近い、一冊を選んでもらう", value: 0 },
      { label: "自分ではまず見つけなさそうな、一冊を教えてもらう", value: 1 },
    ],
  },
  {
    axis: "pace",
    title: "ひとりで過ごせる休日。読書に時間を使うなら？",
    options: [
      { label: "まとまった時間を取って、本の世界に入り込む", value: 1 },
      { label: "朝や夕方など、生活の合間に少しずつ読む", value: 0 },
    ],
  },
  {
    axis: "after",
    title: "忘れたくない一文に出会ったら？",
    options: [
      { label: "一文やページ番号をメモしておく", value: 1 },
      { label: "その場で読み返し、しばらくその言葉に浸る", value: 0 },
    ],
  },
  {
    axis: "choice",
    title: "次に読む本を一冊だけ持って出かけるなら？",
    options: [
      { label: "今まで読んだことのないテーマの本", value: 1 },
      { label: "好きなジャンルで、前から気になっていた本", value: 0 },
    ],
  },
  {
    axis: "pace",
    title: "忙しい週にも、本を読みたいと思ったら？",
    options: [
      { label: "短い時間でも開けるように、手元に置いておく", value: 0 },
      { label: "まとまって読める日を楽しみに取っておく", value: 1 },
    ],
  },
  {
    axis: "after",
    title: "前に読んだ本をふと思い出したとき、うれしいのは？",
    options: [
      { label: "読んだときの空気や情景がふっと戻ってくること", value: 0 },
      { label: "昔のメモや感想を読んで、今の自分と比べられること", value: 1 },
    ],
  },
  {
    axis: "choice",
    title: "図書館で自由に一冊借りるなら、どこから探す？",
    options: [
      { label: "以前借りて面白かったジャンルの棚", value: 0 },
      { label: "まだじっくり見たことのない棚", value: 1 },
    ],
  },
  {
    axis: "pace",
    title: "一話ずつ独立した短編集。どんなふうに読む？",
    options: [
      { label: "時間を取って、続けて何話か読む", value: 1 },
      { label: "一話ずつ、違う日に分けて読む", value: 0 },
    ],
  },
  {
    axis: "after",
    title: "読んだ本を友だちにすすめるなら、まず何を伝える？",
    options: [
      { label: "その本の空気感や、読んでどんな気分になったか", value: 0 },
      { label: "どの部分が面白くて、どうしてそう思ったか", value: 1 },
    ],
  },
  {
    axis: "choice",
    title: "好きな作家の未読本と、初めて知った作家の本。どちらも気になったら？",
    options: [
      { label: "初めて知った作家の本を開いて、新しい読み味を試す", value: 1 },
      { label: "好きな作家の未読本を開いて、またあの文体を楽しむ", value: 0 },
    ],
  },
  {
    axis: "pace",
    title: "読みかけの本がある日に、予定まで15分空いたら？",
    options: [
      { label: "読めるところまで、今のうちに少し進める", value: 0 },
      { label: "本は閉じたままにして、落ち着いて読める時間を待つ", value: 1 },
    ],
  },
  {
    axis: "after",
    title: "結末の解釈が分かれそうな物語を読んだら？",
    options: [
      { label: "気になった箇所をたどり、自分なりの解釈を言葉にする", value: 1 },
      { label: "答えを決めず、引っかかった場面をしばらく思い返す", value: 0 },
    ],
  },
];

type ReadingType = {
  slug: string;
  illustration: `/loose-${string}.png`;
  name: string;
  description: string;
  habit: string;
  tip: string;
};

// 本選び・読む時間・読後の過ごし方の順に、各軸の多数派を 0/1 で表す。
export const readingTypes = [
  {
    slug: "familiar-reader",
    illustration: "/loose-reader.png",
    name: "お気に入りを巡る読書家",
    description:
      "好きな作家やジャンルに何度も戻りながら、日々の合間に読書を楽しむタイプ。少しずつ読んだ本の情景が、暮らしの中に長く残ります。",
    habit: "気に入った作家の未読本があると、それだけでちょっとうれしい。",
    tip: "昔好きだった一冊を、いまの自分でもう一度読んでみる。",
  },
  {
    slug: "notebook-reader",
    illustration: "/loose-notepad-pen.png",
    name: "一文を集める読書家",
    description:
      "好きなテーマを少しずつ深め、気になった言葉や考えを残すタイプ。読んだ日の短いメモも、あとから見返すと発見になります。",
    habit: "ページ数は進んでいなくても、いい一文に会えた日は満足する。",
    tip: "一冊読み切る前でも、好きな一文と日付だけメモしてみる。",
  },
  {
    slug: "immersed-reader",
    illustration: "/loose-reading-books.png",
    name: "物語に泊まる読書家",
    description:
      "好きな世界に深く入り込み、たっぷり時間をかけて余韻まで味わうタイプ。読み終えてからも、登場人物のことを考える時間が好きです。",
    habit: "読み終わった直後は、次の本を開くのが少し惜しい。",
    tip: "お気に入りの長編を一冊だけ選び、読書の予定を先に空けてみる。",
  },
  {
    slug: "close-reader",
    illustration: "/loose-data-guess.png",
    name: "物語をひもとく読書家",
    description:
      "好きなテーマや作家をじっくり読み、気になったことを言葉にして楽しむタイプ。感想を書きながら、一冊の見え方が変わることもあります。",
    habit: "最後まで読み終えてから、意味が変わった冒頭の場面を確かめたくなる。",
    tip: "読む前に気になったことを一つ書き、読後に答え合わせしてみる。",
  },
  {
    slug: "wandering-reader",
    illustration: "/loose-map.png",
    name: "寄り道する読書家",
    description:
      "思いがけない出会いを楽しみ、その日の気分で少しずつ読むタイプ。たまたま手に取った本の断片が、意外と長く心に残ります。",
    habit: "別の本を探しに行ったはずなのに、知らない作家の本が気になっている。",
    tip: "よく見る棚の隣から、普段は選ばない一冊を試し読みしてみる。",
  },
  {
    slug: "collecting-reader",
    illustration: "/loose-discovery.png",
    name: "発見を拾う読書家",
    description:
      "新しい話題にも気軽に手を伸ばし、面白かった発見を書き留めるタイプ。違う本に出てきた話が、あとでつながるのも楽しみの一つです。",
    habit: "別々の本で似た考えに出会うと、前のメモを探したくなる。",
    tip: "知らないテーマの本を選び、すでに知っていることとの接点を一つメモする。",
  },
  {
    slug: "adventuring-reader",
    illustration: "/loose-trip-family.png",
    name: "知らない世界へ旅する読書家",
    description:
      "新しい題材にひかれ、読み始めたらまとまった時間で没頭するタイプ。普段の暮らしから少し離れられる一冊に出会うと、読後の余韻も楽しめます。",
    habit: "面白そうな設定に出会うと、長さを確かめる前に読み始めている。",
    tip: "行ったことのない土地が舞台の小説を選び、時間のある日に読んでみる。",
  },
  {
    slug: "mapping-reader",
    illustration: "/loose-read-book-man.png",
    name: "本から地図を広げる読書家",
    description:
      "知らないテーマをじっくり読み、そこで生まれた疑問を次の読書につなげるタイプ。一冊が終わるたびに、読みたいものが増えていきます。",
    habit: "読み終わるころには、参考文献や関連する作家が気になっている。",
    tip: "読後に残った疑問を一つ選び、その疑問から次の一冊を探す。",
  },
] as const satisfies readonly ReadingType[];

export function getReadingType(answers: readonly (QuizAnswer | undefined)[]) {
  if (answers.length !== readingQuestions.length) return null;
  const scores: Record<Axis, number> = { choice: 0, pace: 0, after: 0 };
  for (const [index, { axis }] of readingQuestions.entries()) {
    const answer = answers[index];
    if (answer === undefined) return null;
    scores[axis] += answer === 1 ? 1 : -1;
  }

  const typeIndex =
    (scores.choice > 0 ? 4 : 0) +
    (scores.pace > 0 ? 2 : 0) +
    (scores.after > 0 ? 1 : 0);
  return readingTypes[typeIndex];
}
