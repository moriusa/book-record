import { and, eq, or, isNull } from "drizzle-orm";
import { db } from "../db/index.js";
import { lockReader, type BookDatabase } from "../db/lockReader.js";
import { studySubscriptions } from "../db/schema.js";
import {
  entitled,
  environment,
  StoreError,
  storeFor,
  testFlightStore,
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
  return m.available && m.state !== "free" &&
    (entitled(m) || testFlightStore?.entitled(m) === true);
}
export async function subscriptionLinks(conn: Pick<BookDatabase, "select">, account: string, testFlight: boolean) {
  const app = storeFor(testFlight);
  // Before 0027 only the default app could create a link in each database.
  const sameBundle = eq(studySubscriptions.bundleId, app.bundle);
  const scope = testFlight ? sameBundle : or(isNull(studySubscriptions.bundleId), sameBundle);
  const links = await conn
    .select({ id: studySubscriptions.originalTransactionId })
    .from(studySubscriptions)
    .where(
      and(
        eq(studySubscriptions.userId, account),
        eq(studySubscriptions.environment, environment),
        scope,
      ),
    )
    .orderBy(studySubscriptions.originalTransactionId);
  return { app, scope, links };
}

export async function membership(
  account: string,
  proof?: string,
  testFlight = false,
): Promise<Membership> {
  const policy = storePolicy(process.env);
  if (!policy.enabled) {
    if (proof !== undefined) throw new StoreError();
    return { account, available: false, state: "free" };
  }
  const { app, scope, links } = await subscriptionLinks(db, account, testFlight);
  // Pausing new purchases must not disable settlement, restoration or access.
  const base = {
    account,
    available: true,
    purchasesEnabled: policy.purchases && (!testFlight || process.env.TESTFLIGHT_PURCHASES_ENABLED === "true"),
    ...(policy.limits ? { listLimits: limits } : {}),
  };
  if (!links.length && proof === undefined) {
    if (!base.purchasesEnabled) return { ...base, state: "free" };
    // Do not advertise purchases until a valid key and group are configured.
    try {
      await app.store.gateway();
    } catch {
      throw new StoreError();
    }
    return { ...base, state: "free" };
  }
  const { best, original } = await app.verifyStore(
    account,
    links.map((x) => x.id),
    proof,
  );
  await db.transaction(async (tx) => {
    await lockReader(tx, account);
    if (!original) return;
    await tx
      .insert(studySubscriptions)
      .values({ userId: account, environment, bundleId: app.bundle, originalTransactionId: original })
      .onConflictDoNothing();
    const [match] = await tx
      .select({ owner: studySubscriptions.userId })
      .from(studySubscriptions)
      .where(
        and(
          eq(studySubscriptions.environment, environment),
          scope,
          eq(studySubscriptions.originalTransactionId, original),
        ),
      );
    if (match?.owner !== account) throw new StoreError(409);
  });
  return { ...base, ...best };
}
