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
import { storePolicy } from "./storeDeployment.js";
export const limits = { lists: 3, books: 30 };
export type Membership = {
  account: string;
  available: boolean;
  purchasesEnabled?: boolean;
  listLimits?: typeof limits;
} & (Subscription | { state: "free" });
export function hasAccess(m: Membership) {
  return m.available && m.state !== "free" && entitled(m);
}
export async function membership(
  account: string,
  proof?: string,
): Promise<Membership> {
  const policy = storePolicy(process.env);
  if (!policy.enabled) {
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
  // Pausing new purchases must not disable settlement, restoration or access.
  const base = {
    account,
    available: true,
    purchasesEnabled: policy.purchases,
    ...(policy.limits ? { listLimits: limits } : {}),
  };
  if (!links.length && proof === undefined) {
    if (!policy.purchases) return { ...base, state: "free" };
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
