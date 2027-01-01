import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { AppEnv } from "../types/hono.js";
import { authMiddleware } from "../middleware/auth.js";
import { hasAccess, membership } from "../services/membership.js";
import { datesFor, days, giftDays, syncAnniversaries } from "../services/anniversaries.js";

import { insights, studyBooks } from "../services/readingInsights.js";
import { grantSeals } from "../services/studySeals.js";
import { db } from "../db/index.js";

const router = new Hono<AppEnv>();
router.use("*", authMiddleware);

// GET and settlement/restore replace the same cached object on iOS.
async function memberResponse(account: string, testFlight: boolean, proof?: string) {
  const member = await membership(account, proof, testFlight);
  // Missing means "retain the last good dates", distinct from an empty album.
  const dates = member.available &&
    member.state !== "free" && member.state !== "revoked"
    ? await datesFor(db, account, testFlight).catch(() => undefined)
    : undefined;
  return {
    ...member,
    ...(dates && { anniversaryDates: dates }),
  };
}

router.post(
  "/anniversaries",
  bodyLimit({ maxSize: 1024, onError: c => c.json({ code: "INVALID_REQUEST" }, 400) }),
  async c => {
    const input = await c.req.json().catch(() => null);
    if (!/^application\/json(?:;|$)/i.test(c.req.header("content-type") ?? "") ||
        new URL(c.req.url).search || !input || Object.keys(input).length !== 1 ||
        !days.includes(input.through))
      return c.json({ code: "INVALID_REQUEST" }, 400);
    return c.json(await syncAnniversaries(c.get("user").id, c.get("testFlight"), input.through));
  },
);

router.get("/anniversaries/gifts", async c => {
  if (new URL(c.req.url).search) return c.json({ code: "INVALID_REQUEST" }, 400);
  return c.json({ giftDays: await giftDays(c.get("user").id, c.get("testFlight")) });
});

router.get("/", async (c) => c.json(await memberResponse(c.get("user").id, c.get("testFlight"))));
router.post(
  "/",
  bodyLimit({
    maxSize: 32768,
    onError: (c) => c.json({ code: "INVALID_REQUEST" }, 400),
  }),
  async (c) => {
    const input = await c.req.json().catch(() => null);
    if (
      !/^application\/json(?:;|$)/i.test(c.req.header("content-type") ?? "") ||
      !input ||
      Object.keys(input).length !== 1 ||
      typeof input.signedTransaction !== "string" ||
      !/^[-\w]+\.[-\w]+\.[-\w]+$/.test(input.signedTransaction)
    )
      return c.json({ code: "INVALID_REQUEST" }, 400);
    return c.json(await memberResponse(c.get("user").id, c.get("testFlight"), input.signedTransaction));
  },
);
router.get("/insights", async (c) => {
  const { year, month } = c.req.queries();
  if (
    year?.length !== 1 ||
    !/^\d{4}$/.test(year[0]) ||
    Number(year[0]) === 0 ||
    (month && (month.length !== 1 || !/^(?:[1-9]|1[0-2])$/.test(month[0])))
  )
    return c.json({ code: "INVALID_REQUEST" }, 400);
  const m = await membership(c.get("user").id, undefined, c.get("testFlight"));
  if (!hasAccess(m)) return c.json({ code: "STUDY_REQUIRED" }, 403);
  const data = insights(
    await studyBooks(db, m.account),
    Number(year[0]),
    month ? Number(month[0]) : null,
  );
  return hasAccess(m) ? c.json(data) : c.json({ code: "STUDY_REQUIRED" }, 403);
});
router.post(
  "/seals",
  bodyLimit({
    maxSize: 1024,
    onError: (c) => c.json({ code: "INVALID_REQUEST" }, 400),
  }),
  async (c) => {
    if ((await c.req.text()).length || new URL(c.req.url).search)
      return c.json({ code: "INVALID_REQUEST" }, 400);
    const m = await membership(c.get("user").id, undefined, c.get("testFlight"));
    const seals = hasAccess(m) ? await grantSeals(m) : null;
    return seals ? c.json(seals) : c.json({ code: "STUDY_REQUIRED" }, 403);
  },
);
export default router;
