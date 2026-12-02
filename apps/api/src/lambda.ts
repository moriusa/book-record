import { handle } from "hono/aws-lambda";
export { refreshRecentBookFeed } from "./services/recentBookFeed.js";

let apiHandler: Promise<ReturnType<typeof handle>> | undefined;

export const handler: ReturnType<typeof handle> = async (...args) => {
  apiHandler ??= import("./index.js").then(({ default: app }) => handle(app));
  return (await apiHandler)(...args);
};
