import type {
  JWSTransactionDecodedPayload as TransactionInfo,
  JWSRenewalInfoDecodedPayload as Renewal,
  StatusResponse,
  HistoryResponse,
  ResponseBodyV2DecodedPayload,
} from "@apple/app-store-server-library";
import { createPrivateKey } from "node:crypto";
import { appleRoots } from "./appleRoots.js";
import { storeDeployment, testFlightClient } from "./storeDeployment.js";

export type Subscription = {
  state: "active" | "ending" | "grace" | "retry" | "expired" | "revoked";
  product: string;
  until: number;
};
export class StoreError extends Error {
  constructor(readonly status: 400 | 409 | 503 = 503) {
    super("Store verification failed");
  }
}

function check(ok: unknown, status: 400 | 409 | 503 = 503): asserts ok {
  if (!ok) throw new StoreError(status);
}
type Gateway = {
  group: string;
  checkConnection: () => Promise<void>;
  transaction: (jwt: string) => Promise<TransactionInfo>;
  renewal: (jwt: string) => Promise<Renewal>;
  notification: (jwt: string) => Promise<ResponseBodyV2DecodedPayload>;
  statuses: (original: string) => Promise<StatusResponse>;
  history: (original: string, revision: string | null) => Promise<HistoryResponse>;
};

// Configuration failures never carry the input, SDK error, key or token.
class ConfigurationError extends StoreError {
  constructor(readonly field: string) {
    super();
  }
}

function createStore(deployment: ReturnType<typeof storeDeployment>) {
  const { bundle, environment, products } = deployment;
  function entitled(s: Subscription | undefined, now = Date.now()) {
    return (
      !!s &&
      products.has(s.product) &&
      ["active", "ending", "grace"].includes(s.state) &&
      Number.isSafeInteger(s.until) &&
      s.until < 10000000000 &&
      s.until * 1000 > now
    );
  }

  function purchaseConfig(secret: string) {
    let parsed;
    try {
      parsed = JSON.parse(secret);
    } catch {
      throw new ConfigurationError("json");
    }
    const { issuerId, keyId, privateKey, subscriptionGroupId } = parsed ?? {};
    if (
      typeof issuerId !== "string" ||
      !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(issuerId)
    )
      throw new ConfigurationError("issuerId");
    if (typeof keyId !== "string" || !/^[A-Z0-9]{10}$/.test(keyId))
      throw new ConfigurationError("keyId");
    if (!deployment.group || subscriptionGroupId !== deployment.credentialGroup)
      throw new ConfigurationError("subscriptionGroupId");
    const pem =
      typeof privateKey === "string"
        ? privateKey.replace(/\\n/g, "\n").trim()
        : "";
    try {
      if (
        !pem.startsWith("-----BEGIN PRIVATE KEY-----") ||
        !pem.endsWith("-----END PRIVATE KEY-----") ||
        createPrivateKey(pem).asymmetricKeyDetails?.namedCurve !== "prime256v1"
      )
        throw new Error();
    } catch {
      throw new ConfigurationError("privateKey");
    }
    return { issuerId, keyId, pem, group: deployment.group };
  }

  async function connect(): Promise<Gateway> {
    const arn = deployment.secretArn;
    check(arn);
    // Node.js 22 Lambda supplies the modular AWS SDK. Never package a local credential.
    const sdkName = "@aws-sdk/client-secrets-manager";
    const { SecretsManagerClient, GetSecretValueCommand } = await import(sdkName);
    const secrets = new SecretsManagerClient({
      region: "ap-northeast-1",
      maxAttempts: 1,
    });
    const result = await secrets.send(
      new GetSecretValueCommand({ SecretId: arn }),
      { abortSignal: AbortSignal.timeout(2000) },
    );
    const { issuerId, keyId, pem, group } = purchaseConfig(result.SecretString);
    const {
      AppStoreServerAPIClient,
      SignedDataVerifier,
      Environment,
      GetTransactionHistoryVersion,
      ProductType,
      VerificationException,
      VerificationStatus,
    } = await import("@apple/app-store-server-library");
    const endpoint =
      environment === "Production" ? Environment.PRODUCTION : Environment.SANDBOX;
    const api = new AppStoreServerAPIClient(
      pem,
      keyId,
      issuerId,
      bundle,
      endpoint,
    );
    const verifier = new SignedDataVerifier(
      appleRoots,
      true,
      endpoint,
      bundle,
      deployment.appAppleId,
    );
    const verified = async <T>(operation: () => Promise<T>) => {
      try {
        return await operation();
      } catch (err) {
        if (
          err instanceof VerificationException &&
          err.status !== VerificationStatus.RETRYABLE_VERIFICATION_FAILURE
        )
          throw new StoreError(400);
        throw new StoreError();
      }
    };
    return {
      group,
      // Read-only Sandbox probe. No user transaction or test notification required.
      checkConnection: async () => {
        const endDate = Date.now() - 60000;
        await api.getNotificationHistory(null, {
          startDate: endDate - 1000,
          endDate,
        });
      },
      statuses: (id) => api.getAllSubscriptionStatuses(id),
      history: (id, revision) => api.getTransactionHistory(id, revision, {
        productTypes: [ProductType.AUTO_RENEWABLE],
        subscriptionGroupIdentifiers: [group],
      }, GetTransactionHistoryVersion.V2),
      notification: (jwt) => verified(() => verifier.verifyAndDecodeNotification(jwt)),
      transaction: (jwt) => verified(() => verifier.verifyAndDecodeTransaction(jwt)),
      renewal: (jwt) => verifier.verifyAndDecodeRenewalInfo(jwt),
    };
  }

  let cached: { expires: number; gateway: Promise<Gateway> } | undefined;
  const store = {
    async gateway(): Promise<Gateway> {
      if (!cached || cached.expires <= Date.now()) {
        const current = { expires: Date.now() + 300000, gateway: connect() };
        cached = current;
        current.gateway.catch(() => {
          if (cached === current) cached = undefined;
        });
      }
      return cached.gateway;
    },
  };

  // No entitlement snapshot exists. Membership always checks Apple's current
  // status. Push deliveries never bind purchases, grant seals or change a user.
  // A replay or an older event is therefore harmless even across cold starts.
  async function verifyStoreNotification(signed: string) {
    return deadline((async () => {
      const g = await store.gateway();
      const event = await g.notification(signed);
      const { data, notificationType, notificationUUID } = event;
      check(event.version === "2.0" && notificationType && notificationUUID &&
        data?.bundleId === bundle && data.environment === environment, 400);
      if (environment === "Production" || data.appAppleId !== undefined)
        check(data.appAppleId === (deployment.appAppleId ?? 6852816227), 400);
      if (notificationType === "TEST") return "test";
      check(data.signedTransactionInfo, 400);
      const tx = await g.transaction(data.signedTransactionInfo);
      check(tx.environment === environment && tx.bundleId === bundle &&
        tx.subscriptionGroupIdentifier === g.group && tx.productId &&
        products.has(tx.productId), 400);
      return "verified";
    })(), 7500);
  }

  // IAM direct invocation only. Never expose raw responses or exception details.
  async function sandboxHealth() {
    if (
      environment !== "Sandbox" ||
      process.env.APP_STORE_ENABLED !== "true" ||
      process.env.APP_STORE_ENVIRONMENT !== environment
    )
      return "disabled";
    try {
      const g = await store.gateway();
      try {
        await deadline(
          g.checkConnection().catch((error: unknown) => {
            const status = (error as { httpStatusCode?: number })?.httpStatusCode;
            if (status === 401 || status === 403)
              throw new ConfigurationError("appleAuth");
            if (status === 429) throw new ConfigurationError("appleRate");
            throw new ConfigurationError("appleRequest");
          }),
          6500,
        );
        return "sandboxAuthenticated";
      } catch (error) {
        return error instanceof ConfigurationError ? error.field : "appleTimeout";
      }
    } catch (error) {
      return error instanceof ConfigurationError ? error.field : "secretOrSdk";
    }
  }

  function millis(v: unknown): v is number {
    return (
      typeof v === "number" &&
      Number.isSafeInteger(v) &&
      v >= 1000000000000 &&
      v < 10000000000000
    );
  }
  function assertTransaction(
    t: TransactionInfo,
    user: string,
    group: string,
    invalid: 400 | 503,
  ) {
    check(
      t.environment === environment &&
        t.bundleId === bundle &&
        t.productId &&
        products.has(t.productId) &&
        t.subscriptionGroupIdentifier === group &&
        t.inAppOwnershipType === "PURCHASED" &&
        t.type === "Auto-Renewable Subscription",
      invalid,
    );
    check(t.appAccountToken?.toLowerCase() === user, 409);
    check(
      typeof t.originalTransactionId === "string" &&
        /^\d{1,64}$/.test(t.originalTransactionId) &&
        typeof t.transactionId === "string" &&
        /^\d{1,64}$/.test(t.transactionId),
      invalid,
    );
    check(
      millis(t.purchaseDate) &&
        millis(t.expiresDate) &&
        t.expiresDate > t.purchaseDate &&
        t.purchaseDate <= Date.now() + 60000 &&
        (t.revocationDate === undefined || millis(t.revocationDate)),
      invalid,
    );
    return t.originalTransactionId;
  }

  function subscriptionState(
    t: TransactionInfo,
    r: Renewal,
    status: number,
    now = Date.now(),
  ): Subscription {
    check(millis(t.expiresDate) && t.productId && products.has(t.productId));
    check(
      r.environment === environment &&
        r.originalTransactionId === t.originalTransactionId &&
        r.productId === t.productId &&
        (!r.autoRenewProductId || products.has(r.autoRenewProductId)),
    );
    if (r.appAccountToken !== undefined)
      check(
        r.appAccountToken.toLowerCase() === t.appAccountToken?.toLowerCase(),
        409,
      );
    const base = {
      product: t.productId,
      until: Math.floor(t.expiresDate / 1000),
    };
    if (status === 5 || t.revocationDate !== undefined)
      return { ...base, state: "revoked" };
    if (t.isUpgraded || status === 2) return { ...base, state: "expired" };
    if (status === 4) {
      check(millis(r.gracePeriodExpiresDate));
      const until = Math.floor(r.gracePeriodExpiresDate / 1000);
      return {
        ...base,
        until,
        state:
          until * 1000 > now
            ? "grace"
            : r.isInBillingRetryPeriod
              ? "retry"
              : "expired",
      };
    }
    if (status === 3 || r.isInBillingRetryPeriod)
      return { ...base, state: "retry" };
    check(status === 1 && (r.autoRenewStatus === 1 || r.autoRenewStatus === 0));
    return {
      ...base,
      state:
        base.until * 1000 <= now
          ? "expired"
          : r.autoRenewStatus === 1
            ? "active"
            : "ending",
    };
  }

  // A receipt selects an original purchase. Only the live signed status may grant access.
  function checkApp(result: StatusResponse | HistoryResponse) {
    check(result.environment === environment && result.bundleId === bundle);
    if (
      environment === "Production" ||
      (result.appAppleId !== undefined && deployment.appAppleId !== undefined)
    )
      check(
        deployment.appAppleId !== undefined &&
          result.appAppleId === deployment.appAppleId,
      );
  }

  async function latest(g: Gateway, user: string, id: string) {
    const result = await g.statuses(id);
    checkApp(result);
    const rows = result.data
      ?.filter((x) => x.subscriptionGroupIdentifier === g.group)
      .flatMap((x) => x.lastTransactions ?? [])
      .filter((x) => x.originalTransactionId === id);
    check(rows?.length === 1);
    const [row] = rows;
    check(
      row.signedTransactionInfo &&
        row.signedRenewalInfo &&
        typeof row.status === "number",
    );
    const [tx, renewal] = await Promise.all([
      g.transaction(row.signedTransactionInfo),
      g.renewal(row.signedRenewalInfo),
    ]);
    check(assertTransaction(tx, user, g.group, 503) === id);
    return { tx, state: subscriptionState(tx, renewal, row.status) };
  }

  // History is app-wide, even when requested by original transaction ID.
  // Verify each JWS but count only this reader's linked purchase chains.
  async function chain(g: Gateway, user: string, id: string, stop: number) {
    const seen = new Set<string>();
    const records = new Map<string, TransactionInfo>();
    let revision: string | null = null;
    for (;;) {
      check(Date.now() < stop);
      const page: HistoryResponse = await g.history(id, revision);
      checkApp(page);
      check(Array.isArray(page.signedTransactions) && typeof page.hasMore === "boolean");
      const verified = await Promise.all(page.signedTransactions.map((signed) => {
        check(typeof signed === "string" && signed.length > 0);
        return g.transaction(signed);
      }));
      for (const tx of verified) {
        check(tx.environment === environment && tx.bundleId === bundle);
        if (tx.originalTransactionId !== id) continue;
        assertTransaction(tx, user, g.group, 503);
        // A later page may repeat a transaction after a refund or upgrade.
        records.set(tx.transactionId!, tx);
      }
      if (!page.hasMore) break;
      check(typeof page.revision === "string" && page.revision.length && !seen.has(page.revision));
      revision = page.revision;
      seen.add(revision);
    }
    // Do not infer first dates from only a subset of linked purchase chains.
    check(records.size > 0);
    check(Date.now() < stop);
    const { tx: current, state } = await latest(g, user, id);
    // History and status must describe the same latest period. Retry on a
    // renewal racing pagination rather than persisting a partial first date.
    const snapshot = records.get(current.transactionId!);
    check(snapshot && snapshot.purchaseDate === current.purchaseDate &&
      snapshot.expiresDate === current.expiresDate && snapshot.productId === current.productId &&
      snapshot.revocationDate === current.revocationDate);
    const ordered = [...records.values()].sort((a, b) => a.purchaseDate! - b.purchaseDate!);
    return ordered.flatMap((tx, i) => {
      const last = tx.transactionId === current.transactionId;
      if (tx.revocationDate !== undefined || (last && state.state === "revoked")) return [];
      let end = last && state.state === "grace" ? state.until * 1000 : tx.expiresDate!;
      if (tx.isUpgraded) {
        // The old plan's nominal expiry cannot bridge a later lapse.
        const next = ordered[i + 1];
        check(next);
        end = Math.min(end, next.purchaseDate!);
      }
      return [{ start: tx.purchaseDate!, end }];
    });
  }

  function verifiedPeriods(user: string, ids: string[]) {
    const stop = Date.now() + 7500;
    return deadline((async () => {
      const g = await store.gateway();
      const periods: { start: number; end: number }[] = [];
      for (let i = 0; i < ids.length; i += 3) {
        const batch = await Promise.all(ids.slice(i, i + 3).map(id => chain(g, user, id, stop)));
        periods.push(...batch.flat());
      }
      return periods;
    })(), 7500);
  }
  const pending = new Map<string, Promise<Subscription>>();
  async function deadline<T>(p: Promise<T>, ms: number) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        p,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new StoreError()), ms);
        }),
      ]);
    } catch (err) {
      throw err instanceof StoreError ? err : new StoreError();
    } finally {
      clearTimeout(timer);
    }
  }
  function shared(g: Gateway, user: string, id: string) {
    const key = user + "/" + id;
    let call = pending.get(key);
    if (!call) {
      call = deadline(latest(g, user, id).then(({ state }) => state), 6500).finally(() =>
        pending.delete(key),
      );
      pending.set(key, call);
    }
    return call;
  }

  async function verifyStore(user: string, ids: string[], proof?: string) {
    // Limit only external work. A late response after timeout cannot reach a DB write.
    return deadline(
      (async () => {
        const g = await store.gateway();
        const original =
          proof === undefined
            ? undefined
            : assertTransaction(await g.transaction(proof), user, g.group, 400);
        const all = [...new Set(original ? [original, ...ids] : ids)];
        const states: Subscription[] = [];
        for (let i = 0; i < all.length; i += 4) {
          try {
            states.push(
              ...(await Promise.all(
                all.slice(i, i + 4).map((id) => shared(g, user, id)),
              )),
            );
          } catch (err) {
            if (err instanceof StoreError && err.status === 409) throw err;
            throw new StoreError();
          }
        }
        const best = states.sort(
          (a, b) =>
            Number(entitled(b)) - Number(entitled(a)) || b.until - a.until,
        )[0];
        check(best);
        return { original, best };
      })(),
      7500,
    );
  }

  return { bundle, environment, store, entitled, verifyStore, verifiedPeriods,
    verifyStoreNotification, sandboxHealth, subscriptionState, purchaseConfig };
}

// Caches and in-flight calls belong to a single verified app, including on warm Lambdas.
const primary = createStore(storeDeployment(process.env));
export const { bundle, environment, store, entitled, verifyStore,
  verifyStoreNotification, sandboxHealth, subscriptionState, purchaseConfig } = primary;
export const testFlightStore = testFlightClient(process.env)
  ? createStore(storeDeployment(process.env, true))
  : undefined;
export function storeFor(testFlight: boolean) {
  if (!testFlight) return primary;
  if (!testFlightStore) throw new StoreError();
  return testFlightStore;
}
