// Release workstation only. Not imported by Lambda. Never print a key, response,
// notification token, request headers or SDK exception (even on failure).
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { AppStoreServerAPIClient, Environment } from "@apple/app-store-server-library";
import { awsSecretMetadata, checkRuntime, productionConfig, readRelease } from "./productionStoreStage.mjs";

export async function checkOnce(api, operation, wait = sleep) {
  if (operation === "--approved-history-once") {
    const endDate = Date.now() - 60_000;
    await api.getNotificationHistory(null, { startDate: endDate - 1000, endDate });
    return "history-accepted";
  }
  if (operation !== "--approved-v2-test-once") throw new Error();
  // Never retry a POST, including after a timeout. Poll only the returned token.
  const { testNotificationToken } = await api.requestTestNotification();
  if (!testNotificationToken) throw new Error();
  for (const ms of [3000, 7000, 15000]) {
    await wait(ms);
    const result = await api.getTestNotificationStatus(testNotificationToken);
    if (result.sendAttempts?.some(attempt => attempt.sendAttemptResult === "SUCCESS"))
      return "test-delivered-check-lambda-logs";
  }
  return "test-unconfirmed-do-not-resend";
}

async function run() {
  const [operation] = process.argv.slice(2);
  if (process.argv.length !== 3 ||
      !["--approved-history-once", "--approved-v2-test-once"].includes(operation)) {
    console.error("No live operation selected. Use the offline test suite for rehearsal.");
    process.exitCode = 2;
    return;
  }
  const release = readRelease();
  const arn = awsSecretMetadata();
  const config = productionConfig(release, arn);
  const history = operation === "--approved-history-once";
  if (release.purchases || (history ? release.store_secret_arn != null : release.store_secret_arn !== arn))
    throw new Error();
  checkRuntime(release, arn);

  // Use the exact production parser without importing a database or dotenv.
  Object.assign(process.env, config);
  const { purchaseConfig, environment, bundle } = await import("../src/services/appStore.ts");
  if (environment !== "Production" || bundle !== "jp.tsumihon.ios") throw new Error();
  const secret = execFileSync("aws", [
    "secretsmanager", "get-secret-value", "--region", "ap-northeast-1",
    "--secret-id", arn, "--version-stage", "AWSCURRENT",
    "--query", "SecretString", "--output", "text", "--no-cli-pager",
  ], { stdio: ["ignore", "pipe", "pipe"], timeout: 20000,
    env: { ...process.env, AWS_IGNORE_CONFIGURED_ENDPOINT_URLS: "true", AWS_MAX_ATTEMPTS: "1" } });
  let credentials;
  try {
    credentials = purchaseConfig(secret.toString("utf8"));
  } finally {
    secret.fill(0);
  }
  const { pem, keyId, issuerId } = credentials;
  const api = new AppStoreServerAPIClient(pem, keyId, issuerId, bundle, Environment.PRODUCTION);
  const result = await checkOnce(api, operation);
  console.log(result);
  if (result.startsWith("test-unconfirmed")) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run().catch(error => {
    const status = error?.httpStatusCode;
    console.error("STOP: production check failed. No retry.",
      Number.isInteger(status) && status >= 400 && status <= 599 ? "HTTP " + status : "");
    process.exitCode = 1;
  });
}
