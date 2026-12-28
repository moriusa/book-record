import { and, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { lockReader } from "../db/lockReader.js";
import { studySubscriptions } from "../db/schema.js";
import {
  entitled,
  environment,
  StoreError,
  verifyStore,
  type Subscription,
} from "./appStore.js";
export const limits = { lists: 3, books: 30 };
export const selling = () => process.env.APP_STORE_ENABLED === "true";
export type Membership = {
  account: string;
  available: boolean;
  listLimits?: typeof limits;
} & (Subscription | { state: "free" });
export function hasAccess(m: Membership) {
  return m.available && m.state !== "free" && entitled(m);
}
export async function membership(
  account: string,
  proof?: string,
): Promise<Membership> {
  if (!selling()) {
    if (proof !== undefined) throw new StoreError();
    return { account, available: false, state: "free" };
  }
  const links = await db
    .select({ id: studySubscriptions.originalTransactionId })
    .from(studySubscriptions)
    .where(
      and(
        eq(studySubscriptions.userId, account),
        eq(studySubscriptions.environment, environment),
      ),
    );
  const base = { account, available: true, listLimits: limits };
  if (!links.length && proof === undefined) {
    // Do not advertise purchases until a valid key and group are configured.
    const { store } = await import("./appStore.js");
    try {
      await store.gateway();
    } catch {
      throw new StoreError();
    }
    return { ...base, state: "free" };
  }
  const { best, original } = await verifyStore(
    account,
    links.map((x) => x.id),
    proof,
  );
  await db.transaction(async (tx) => {
    await lockReader(tx, account);
    if (!original) return;
    await tx
      .insert(studySubscriptions)
      .values({ userId: account, environment, originalTransactionId: original })
      .onConflictDoNothing();
    const [match] = await tx
      .select({ owner: studySubscriptions.userId })
      .from(studySubscriptions)
      .where(
        and(
          eq(studySubscriptions.environment, environment),
          eq(studySubscriptions.originalTransactionId, original),
        ),
      );
    if (match?.owner !== account) throw new StoreError(409);
  });
  return { ...base, ...best };
}
