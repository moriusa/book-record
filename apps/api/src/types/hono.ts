import { users } from "../db/schema.js";
import type { AppleSessionCheck } from "../services/appleNotifications.js";

export type AppEnv = {
  Bindings: {
    lambdaContext?: { awsRequestId?: string };
    requestContext?: { requestId?: string };
  };
  Variables: {
    testFlight: boolean;
    user: typeof users.$inferSelect;
    phase: "jwt" | "user" | "userInfo" | "register" | "handler";
    jwtMs: number;
    userMs: number;
    appleNotification: string;
    appleSession: AppleSessionCheck;
  };
};
