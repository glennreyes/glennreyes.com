import { desc, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/sqlite-core';
import { cacheLife, cacheTag } from 'next/cache';

import { activitySummaries } from '@/drizzle/schema';
import type { RunningActivity } from '@/lib/activities';
import { runMatchTolerance } from '@/lib/activities';
import { db } from '@/lib/db';

const excluded = alias(activitySummaries, 'excluded');

function upsertRun(run: RunningActivity) {
  const { startedAt, durationSeconds, distanceKm } = activitySummaries;
  const { startSeconds } = runMatchTolerance;
  // Match the first candidate in start-index order, including ties. Subtract
  // before comparing distance to preserve the rounding of isDuplicateRun.
  const matchingId = sql`(
    select ${activitySummaries.id} from ${activitySummaries}
    where ${startedAt} between ${run.startedAt - startSeconds} and ${run.startedAt + startSeconds}
      and (${activitySummaries.id} = ${run.id} or (
        abs(${durationSeconds} - ${run.durationSeconds}) <= ${runMatchTolerance.durationSeconds}
        and abs(${distanceKm} - ${run.distanceKm}) <= ${runMatchTolerance.distanceKm}
      ))
    order by ${startedAt}, rowid
    limit 1
  )`;
  return db
    .insert(activitySummaries)
    .values({ ...run, id: sql`coalesce(${matchingId}, ${run.id})` })
    .onConflictDoUpdate({
      target: activitySummaries.id,
      set: {
        day: excluded.day,
        startedAt: excluded.startedAt,
        distanceKm: excluded.distanceKm,
        durationSeconds: excluded.durationSeconds,
      },
    });
}
function bindValue(value: unknown): string | number {
  if (typeof value === 'string' || typeof value === 'number') {
    return value;
  }
  throw new TypeError('Unexpected running activity parameter');
}
function upsertStatement(run: RunningActivity) {
  const query = upsertRun(run).toSQL();
  return { sql: query.sql, args: query.params.map(bindValue) };
}
export async function saveRunningActivities(activities: RunningActivity[]) {
  if (activities.length === 0) {
    return;
  }
  // Run every upsert in one write-mode libSQL batch so each lookup sees prior
  // writes and concurrent writers queue with BEGIN IMMEDIATE.
  await db.$client.batch(activities.map(upsertStatement), 'write');
}
export async function getRunningActivities() {
  'use cache';
  cacheLife('hours');
  cacheTag('activities');
  if (process.env.ACTIVITY_SYNC_TOKEN === undefined) {
    return [];
  }
  try {
    return await db
      .select({
        id: activitySummaries.id,
        day: activitySummaries.day,
        distanceKm: activitySummaries.distanceKm,
        durationSeconds: activitySummaries.durationSeconds,
      })
      .from(activitySummaries)
      .orderBy(desc(activitySummaries.startedAt))
      .limit(60);
  } catch {
    return [];
  }
}
