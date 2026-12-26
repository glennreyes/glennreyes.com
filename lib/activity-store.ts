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
export async function saveRunningActivities(activities: RunningActivity[]) {
  const [first, ...rest] = activities;
  if (first === undefined) {
    return;
  }
  // Each lookup sees preceding writes in the same atomic libSQL batch.
  await db.batch([upsertRun(first), ...rest.map(upsertRun)]);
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
