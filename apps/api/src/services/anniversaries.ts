import { and, eq, sql } from "drizzle-orm";
import { HTTPException } from "hono/http-exception";
import { db } from "../db/index.js";
import { lockReader, type BookDatabase } from "../db/lockReader.js";
import { stampTracking, studyAnniversaries as awards } from "../db/schema.js";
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
    const saved = await datesFor(db, userId, testFlight);
    if (saved[through]) return { recorded: true, anniversaryDates: saved };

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
      // PostgreSQL has microsecond precision, Apple timestamps use milliseconds.
      const [cutoff] = await tx.select({
        ms: sql<string>`ceil(extract(epoch from ${stampTracking.startedAt}) * 1000)::bigint::text`,
      }).from(stampTracking).where(eq(stampTracking.name, "anniversaries"));
      if (!cutoff || !Number.isSafeInteger(Number(cutoff.ms))) throw new StoreError();
      const rows = [...first].filter(([, at]) => at >= Number(cutoff.ms)).map(([day, at]) => ({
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
