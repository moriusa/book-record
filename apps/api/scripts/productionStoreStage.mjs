// Operator-only helper. Builds a non-auto input for a separate reviewed Terraform plan.
// No state access, Terraform invocation, AWS writes or SecretString reads.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { storeDeployment } from "../src/services/storeDeployment.ts";

const root = new URL("../../../infra/terraform/environments/production/", import.meta.url);
const active = new URL("step5.auto.tfvars", root);
const candidate = new URL("store.stage.tfvars", root);

export function readRelease() {
  const text = readFileSync(active, "utf8").trim();
  // Only accept the current single JSON-object assignment. Never drop unrelated HCL.
  const assignment = /^ios_release\s*=\s*(\{[^{}]+\})$/.exec(text);
  if (!assignment) throw new Error("Unexpected release file format");
  const release = JSON.parse(assignment[1]);
  if (!["api", "worker", "schedule", "deletion", "apple"].every(k => release[k] === true) ||
      release.limits !== false || typeof release.purchases !== "boolean" ||
      !/^arn:aws:sns:ap-northeast-1:\d{12}:[\w-]+$/.test(release.alarm_topic_arn))
    throw new Error("Unexpected release settings");
  return release;
}

export function productionConfig(release, arn) {
  const config = {
    AWS_LAMBDA_FUNCTION_NAME: "book-record-production-api",
    APP_STORE_ENVIRONMENT: "Production",
    APP_STORE_SECRET_ARN: arn,
    APP_STORE_APPLE_ID: "6852963909",
    APP_STORE_GROUP_ID: "22769109",
  };
  if (!storeDeployment(config).secretArn ||
      arn.split(":")[4] !== release.alarm_topic_arn.split(":")[4])
    throw new Error("Unexpected account or secret");
  return config;
}

export function nextStage(stage, release, arn) {
  productionConfig(release, arn);
  const transitions = {
    verify: release.store_secret_arn == null && !release.purchases,
    sell: release.store_secret_arn === arn && !release.purchases,
    pause: release.store_secret_arn === arn && release.purchases,
  };
  if (transitions[stage] !== true || release.limits !== false)
    throw new Error("Unexpected store transition");
  return { ...release, store_secret_arn: arn, purchases: stage === "sell", limits: false };
}

export function awsSecretMetadata() {
  const output = execFileSync("aws", [
    "secretsmanager", "describe-secret", "--region", "ap-northeast-1",
    "--secret-id", "book-record-production/app-store",
    "--query", "{arn:ARN,versions:VersionIdsToStages,deleted:DeletedDate}",
    "--output", "json", "--no-cli-pager",
  ], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 20000,
    env: { ...process.env, AWS_IGNORE_CONFIGURED_ENDPOINT_URLS: "true" } });
  const { arn, versions, deleted } = JSON.parse(output);
  if (deleted || Object.values(versions).filter(x => x.includes("AWSCURRENT")).length !== 1)
    throw new Error("No unique current version");
  return arn;
}

// Catch stale local overrides before a live probe or a sales transition.
// Keep the CLI response in memory, selecting only release fields.
export function checkRuntime(release, arn) {
  const query = "{state:State,status:LastUpdateStatus,sha:CodeSha256,role:Role," +
    "store:Environment.Variables.APP_STORE_ENABLED,secret:Environment.Variables.APP_STORE_SECRET_ARN," +
    "app:Environment.Variables.APP_STORE_APPLE_ID,group:Environment.Variables.APP_STORE_GROUP_ID," +
    "env:Environment.Variables.APP_STORE_ENVIRONMENT,sales:Environment.Variables.APP_STORE_PURCHASES_ENABLED," +
    "limits:Environment.Variables.STUDY_LIST_LIMITS_ENABLED,deletion:Environment.Variables.ACCOUNT_DELETION_ENABLED}";
  const live = JSON.parse(execFileSync("aws", [
    "lambda", "get-function-configuration", "--region", "ap-northeast-1",
    "--function-name", "book-record-production-api", "--query", query, "--output", "json", "--no-cli-pager",
  ], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 20000,
    env: { ...process.env, AWS_IGNORE_CONFIGURED_ENDPOINT_URLS: "true" } }));
  const zip = readFileSync(new URL("api/mobile/lambda.zip", root));
  const sha = createHash("sha256").update(zip).digest("base64");
  assertRuntime(live, release, arn, sha);
}

export function assertRuntime(live, release, arn, sha) {
  const cfg = productionConfig(release, arn);
  const connected = release.store_secret_arn === arn;
  const role = connected ? "study-api" : "lambda-role";
  const prefix = "arn:aws:iam::" + arn.split(":")[4] + ":role/book-record-production-";
  if (live.state !== "Active" || live.status !== "Successful" || live.sha !== sha ||
      live.role !== prefix + role || live.deletion !== "true" ||
      live.secret !== (release.store_secret_arn ?? null) ||
      live.store !== (connected ? "true" : null) ||
      live.app !== (connected ? cfg.APP_STORE_APPLE_ID : null) ||
      live.group !== (connected ? cfg.APP_STORE_GROUP_ID : null) ||
      live.env !== (connected ? cfg.APP_STORE_ENVIRONMENT : null) ||
      live.sales !== (connected ? String(release.purchases) : null) ||
      live.limits !== (connected ? "false" : null))
    throw new Error("Production runtime does not match local stage");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [stage, mode] = process.argv.slice(2);
    if (process.argv.length !== 4 || !["verify", "sell", "pause"].includes(stage) ||
        !["--check", "--candidate"].includes(mode)) throw new Error();
    const release = readRelease();
    // Emergency pause must not depend on a healthy Secrets Manager.
    const arn = stage === "pause" ? release.store_secret_arn : awsSecretMetadata();
    const next = nextStage(stage, release, arn);
    if (stage !== "pause") checkRuntime(release, arn);
    if (mode === "--candidate")
      writeFileSync(candidate, "ios_release = " + JSON.stringify(next) + "\n", { flag: "wx", mode: 0o600 });
    console.log(JSON.stringify({ stage, candidateWritten: mode === "--candidate",
      verification: true, purchases: next.purchases, limits: next.limits }));
  } catch {
    console.error("STOP: check stage, Lambda, ZIP, secret metadata and existing store.stage.tfvars.");
    process.exitCode = 1;
  }
}
