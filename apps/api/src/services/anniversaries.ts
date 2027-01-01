import { and, eq, sql } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../db/index.js";
import { lockReader, type BookDatabase } from "../db/lockReader.js";
import { studyAnniversaries as awards } from "../db/schema.js";
import { StoreError, storeFor } from "./appStore.js";
import { subscriptionLinks } from "./membership.js";
import { storePolicy } from "./storeDeployment.js";

export const days = [1, 30, 100, 180, 270, 365, 450, 540, 630, 730];
const dayMs = 86400000;
const jst = 9 * 3600000;

// Apple periods are half-open. Check continuity in milliseconds before
// counting calendar days, so even a short lapse resets the current run.
export function firstMilestones(periods: { start: number; end: number }[], now: number) {
  const first = new Map<number, number>();
  let start = 0;
  let end = -Infinity;
  for (const period of [...periods].sort((a, b) => a.start - b.start)) {
    if (period.start >= period.end || period.start > now) continue;
    if (period.start > end) start = period.start;
    end = Math.max(end, period.end);
    const midnight = Math.floor((start + jst) / dayMs) * dayMs - jst;
    for (const day of days) {
      const at = day === 1 ? start : midnight + (day - 1) * dayMs;
      if (at < end && at <= now && !first.has(day)) first.set(day, at);
    }
  }
  return first;
}

export async function datesFor(conn: Pick<BookDatabase, "select">, userId: string, testFlight: boolean) {
  const { environment, bundle } = storeFor(testFlight);
  const rows = await conn.select({
    day: awards.day,
    date: sql<string>`to_char(${awards.earnedAt} at time zone 'Asia/Tokyo','YYYY-MM-DD')`,
  }).from(awards).where(and(
    eq(awards.userId, userId), eq(awards.environment, environment), eq(awards.bundleId, bundle),
  )).orderBy(awards.day);
  return Object.fromEntries(rows.map(r => [r.day, r.date]));
}

export async function syncAnniversaries(userId: string, testFlight: boolean, through: number) {
  if (!storePolicy(process.env).enabled) return { recorded: false };
  try {
    const { app, links } = await subscriptionLinks(db, userId, testFlight);
    if (!links.length) return { recorded: false };
    // No external calls while holding the reader lock. Recheck the exact
    // set of links before committing any first dates.
    const periods = await app.verifiedPeriods(userId, links.map(l => l.id));
    const first = firstMilestones(periods, Date.now());
    if (!first.has(through)) return { recorded: false };
    return await db.transaction(async tx => {
      await lockReader(tx, userId);
      const current = await subscriptionLinks(tx, userId, testFlight);
      if (current.links.length !== links.length || links.some((l, i) => l.id !== current.links[i].id))
        throw new StoreError();
      const rows = [...first].map(([day, at]) => ({
        userId, environment: app.environment, bundleId: app.bundle, day, earnedAt: new Date(at),
      }));
      if (rows.length) await tx.insert(awards).values(rows).onConflictDoNothing();
      return { recorded: true, anniversaryDates: await datesFor(tx, userId, testFlight) };
    });
  } catch (error) {
    if (error instanceof HTTPException && error.status === 401) throw error;
    throw new StoreError();
  }
}

const gifts = [180, 365, 540, 730];

// A stored milestone alone is never proof of a gift or of current membership.
export async function giftDays(userId: string, testFlight: boolean) {
  if (!storePolicy(process.env).enabled) return [];
  try {
    const saved = await datesFor(db, userId, testFlight);
    const candidates = gifts.filter(day => saved[day]);
    if (!candidates.length) return [];
    const { app, links } = await subscriptionLinks(db, userId, testFlight);
    if (!links.length) return [];
    const periods = await app.verifiedPeriods(userId, links.map(link => link.id));
    const verified = firstMilestones(periods, Date.now());
    return candidates.filter(day => verified.has(day));
  } catch (error) {
    if (error instanceof HTTPException && error.status === 401) throw error;
    throw new StoreError();
  }
}
