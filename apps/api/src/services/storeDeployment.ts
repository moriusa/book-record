// Lambda supplies the function name. A request or a receipt never selects a store.
export function storeDeployment(env: NodeJS.ProcessEnv) {
  const fn = env.AWS_LAMBDA_FUNCTION_NAME;
  const production = fn === "book-record-production-api";
  const validation = fn === "book-record-validation-api";
  const release = production || validation;
  const stage = production
    ? "production"
    : validation ? "validation" : "development";
  const product = release ? "jp.tsumihon.study" : "jp.tsumihon.ios.dev.study";
  const group = release ? env.APP_STORE_GROUP_ID : "22767051";
  const appleId = release ? env.APP_STORE_APPLE_ID : undefined;
  const environment = production ? "Production" : "Sandbox";
  const arn = env.APP_STORE_SECRET_ARN;
  const matches =
    fn === `book-record-${stage}-api` &&
    env.APP_STORE_ENVIRONMENT === environment &&
    new RegExp(
      `^arn:aws:secretsmanager:ap-northeast-1:[0-9]{12}:secret:book-record-${stage}/app-store-[a-zA-Z0-9]{6}$`,
    ).test(arn ?? "");
  const numericId = /^[1-9][0-9]{0,14}$/;
  const validIds =
    !release ||
    (numericId.test(group ?? "") &&
      group !== "22767051" &&
      numericId.test(appleId ?? "") &&
      appleId !== "6852816227");
  return {
    bundle: release ? "jp.tsumihon.ios" : "jp.tsumihon.ios.dev",
    environment,
    products: new Set([product + ".monthly", product + ".yearly"]),
    group,
    appAppleId: appleId ? Number(appleId) : undefined,
    secretArn: matches && validIds ? arn : undefined,
  };
}

export function storePolicy(env: NodeJS.ProcessEnv) {
  const enabled = env.APP_STORE_ENABLED === "true";
  // Preserve Phase H defaults only for development and local test fixtures.
  const legacy =
    !env.AWS_LAMBDA_FUNCTION_NAME ||
    env.AWS_LAMBDA_FUNCTION_NAME === "local-test" ||
    env.AWS_LAMBDA_FUNCTION_NAME === "book-record-development-api";
  const flag = (value?: string) =>
    enabled && (value === "true" || (legacy && value === undefined));
  return {
    enabled,
    purchases: flag(env.APP_STORE_PURCHASES_ENABLED),
    limits: flag(env.STUDY_LIST_LIMITS_ENABLED),
  };
}
