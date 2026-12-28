// Only verified Cognito access-token claims can select the second Sandbox app.
export function testFlightClient(env: NodeJS.ProcessEnv) {
  const id = env.COGNITO_TESTFLIGHT_CLIENT_ID?.trim();
  if (!id) return undefined;
  if (env.AWS_LAMBDA_FUNCTION_NAME !== "book-record-development-api" ||
      id === env.COGNITO_CLIENT_ID || id === env.COGNITO_IOS_CLIENT_ID)
    throw new Error("Invalid TestFlight client configuration");
  return id;
}

export function storeDeployment(env: NodeJS.ProcessEnv, testFlight = false) {
  const fn = env.AWS_LAMBDA_FUNCTION_NAME;
  const production = fn === "book-record-production-api";
  if (testFlight && !testFlightClient(env)) throw new Error("TestFlight disabled");
  const release = production || testFlight;
  const stage = production ? "production" : "development";
  const product = release ? "jp.tsumihon.study" : "jp.tsumihon.ios.dev.study";
  const group = testFlight ? "22769109" : production ? env.APP_STORE_GROUP_ID : "22767051";
  const appleId = testFlight ? "6852963909" : production ? env.APP_STORE_APPLE_ID : undefined;
  const environment = production ? "Production" : "Sandbox";
  const arn = env.APP_STORE_SECRET_ARN;
  const matches =
    fn === `book-record-${stage}-api` &&
    env.APP_STORE_ENVIRONMENT === environment &&
    new RegExp(
      `^arn:aws:secretsmanager:ap-northeast-1:[0-9]{12}:secret:book-record-${stage}/app-store-[a-zA-Z0-9]{6}$`,
    ).test(arn ?? "");
  const validIds = !release || (group === "22769109" && appleId === "6852963909");
  return {
    // The shared development credential retains its original registration.
    // The verifier and status requests use the selected app's group instead.
    credentialGroup: production ? group : "22767051",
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
