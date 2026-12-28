import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { StoreError, verifyStoreNotification } from "../services/appStore.js";
import type { AppEnv } from "../types/hono.js";

const router = new Hono<AppEnv>();
router.post("/notifications", bodyLimit({ maxSize: 131072 }), async (c) => {
  c.header("Cache-Control", "private, no-store");
  if (process.env.APP_STORE_ENABLED !== "true") return c.body(null, 404);
  const input = await c.req.json().catch(() => null);
  if (typeof input?.signedPayload !== "string" ||
    !/^[-\w]+\.[-\w]+\.[-\w]+$/.test(input.signedPayload)) return c.body(null, 400);
  try {
    const result = await verifyStoreNotification(input.signedPayload);
    console.info(JSON.stringify({ event: "store_notification", result }));
    return c.body(null, 204);
  } catch (e) {
    return c.body(null, e instanceof StoreError && e.status === 400 ? 400 : 503);
  }
});
export default router;
