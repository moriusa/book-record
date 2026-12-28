import { handle } from "hono/aws-lambda";
export { refreshRecentBookFeed } from "./services/recentBookFeed.js";

let apiHandler: Promise<ReturnType<typeof handle>> | undefined;

export const handler = async (
  ...args: Parameters<ReturnType<typeof handle>>
) => {
  const event: unknown = args[0];
  // API Gateway wraps all input in an HTTP event. Only an IAM invocation
  // of this specific development function can request the fixed probe.
  if (
    process.env.AWS_LAMBDA_FUNCTION_NAME === "book-record-development-api" &&
    typeof event === "object" &&
    event !== null &&
    !("requestContext" in event) &&
    Object.keys(event).length === 1 &&
    "check" in event &&
    (event.check === "sandbox-store" || event.check === "testflight-store")
  ) {
    const { sandboxHealth, testFlightStore } = await import("./services/appStore.js");
    if (event.check === "testflight-store")
      return { check: await testFlightStore?.sandboxHealth() ?? "disabled" };
    return { check: await sandboxHealth() };
  }
  apiHandler ??= import("./index.js").then(({ default: app }) => handle(app));
  return (await apiHandler)(...args);
};

export { retryDeletions } from "./services/deletionWorker.js";
