// These are the public form's response fields, including Google's built-in
// email collection. The radio values must match the full option text.
export const topic = "entry.1731669501";
export const message = "entry.1165933069";
export const device = "entry.785119472";
export const defaultPrompt = "気になることや、お困りのことをお書きください。";
export const topics = [
  {
    art: "lens",
    label: "不具合の報告",
    value: "不具合・バグの報告（「本が正常に登録できない」など）",
    prompt: "どの画面で、何をしたときに、どんなことが起きましたか？",
  },
  {
    art: "idea",
    label: "ご要望・提案",
    value: "要望・改善アイデア（「こんな機能がほしい」など）",
    prompt: "どんな場面で、どんなことができるとうれしいですか？",
  },
  {
    art: "chat",
    label: "その他",
    value: "その他",
    prompt: "ご質問や、つみほんを使ってみた感想などをお書きください。",
  },
] as const;

export type Stamp = (typeof topics)[number]["art"];
