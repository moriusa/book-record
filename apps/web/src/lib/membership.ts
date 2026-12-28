export const statusLabels = {
  free: "無料会員",
  active: "会員",
  ending: "自動更新停止中",
  grace: "請求猶予中",
  retry: "お支払いの再試行中",
  expired: "期限切れ",
  revoked: "利用終了",
};

export type Membership = {
  account: string;
  available: boolean;
  state: keyof typeof statusLabels;
  product?: string;
  until?: number;
  listLimits?: { lists: number; books: number };
};

export function membershipDisplay(data: Membership | undefined, nowMs: number) {
  const until = data?.until;
  const validTime =
    typeof until === "number" &&
    Number.isSafeInteger(until) &&
    until > 0 &&
    until < 10000000000;
  const paid = !!(
    data?.available === true &&
    ["active", "ending", "grace"].includes(data.state) &&
    validTime &&
    until * 1000 > nowMs &&
    /^jp\.tsumihon\.(?:ios\.dev\.)?study\.(monthly|yearly)$/.test(
      data.product ?? "",
    )
  );
  return {
    paid,
    until: validTime ? until : undefined,
    limits: data?.available && !paid ? data.listLimits : undefined,
  };
}
