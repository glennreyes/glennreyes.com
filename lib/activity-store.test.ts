import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock('@/lib/db', async () => {
  const { createClient } = await import('@libsql/client');
  const { drizzle } = await import('drizzle-orm/libsql');
  const { readFile } = await import('node:fs/promises');
  const path = await import('node:path');
  const schema = await import('@/drizzle/schema');
  const client = createClient({ url: 'file::memory:' });
  const migration = await readFile(
    path.resolve(process.cwd(), 'drizzle/activity-summaries.sql'),
    'utf8',
  );
  await client.executeMultiple(migration);
  return { db: drizzle(client, { schema }) };
});
import { activitySummaries } from '@/drizzle/schema';
import { db } from '@/lib/db';
import { getRunningActivities, saveRunningActivities } from './activity-store';

const run = {
  id: 'run-one',
  day: '2026-10-07',
  startedAt: 1791352800,
  distanceKm: 5,
  durationSeconds: 1800,
};
function storedRuns() {
  return db
    .select()
    .from(activitySummaries)
    .orderBy(activitySummaries.startedAt);
}
describe('Running journal storage', () => {
  beforeEach(async () => {
    vi.stubEnv('ACTIVITY_SYNC_TOKEN', 'test-token');
    await db.delete(activitySummaries);
  });
  afterAll(() => {
    vi.unstubAllEnvs();
    db.$client.close();
  });
  it('sends a full import in one client batch and skips empty imports', async () => {
    const batch = vi.spyOn(db.$client, 'batch');
    onTestFinished(() => batch.mockRestore());
    await saveRunningActivities([]);
    expect(batch).not.toHaveBeenCalled();

    const runs = Array.from({ length: 500 }, (_, index) => ({
      ...run,
      id: String(index),
      startedAt: run.startedAt + index * 3600,
    }));
    await saveRunningActivities(runs);
    expect(batch).toHaveBeenCalledTimes(1);
    expect(await db.$count(activitySummaries)).toBe(runs.length);
  });
  it('deduplicates two watch recordings arriving in different requests', async () => {
    await saveRunningActivities([run]);
    await saveRunningActivities([
      {
        ...run,
        id: 'run-from-other-watch',
        startedAt: run.startedAt + 30,
        durationSeconds: 1820,
      },
    ]);
    expect(await storedRuns()).toHaveLength(1);
  });
  it('matches an earlier repeated ID even when only a later run matches by distance', async () => {
    const updated = { ...run, distanceKm: 5.5 };
    const later = { ...updated, id: 'later', startedAt: run.startedAt + 60 };
    await saveRunningActivities([run, later]);
    await saveRunningActivities([updated]);
    expect(await storedRuns()).toEqual([updated, later]);
  });
  it('matches against a repeated ID moved earlier in the same import', async () => {
    const moved = {
      ...run,
      day: '2026-10-08',
      startedAt: run.startedAt + 86400,
    };
    const other = { ...moved, id: 'other', startedAt: moved.startedAt + 90 };
    await saveRunningActivities([run, moved, other]);
    expect(await storedRuns()).toEqual([{ ...other, id: run.id }]);
  });
  it('chooses by start time then insertion order even before an exact ID', async () => {
    const first = {
      ...run,
      id: 'z',
      startedAt: run.startedAt - 90,
      distanceKm: 4.85,
    };
    const tied = { ...first, id: 'a', distanceKm: 5.15 };
    const later = { ...run, startedAt: run.startedAt + 90, distanceKm: 7 };
    await db.insert(activitySummaries).values([later, first, tied]);
    await saveRunningActivities([run]);
    expect(await storedRuns()).toEqual([tied, { ...run, id: first.id }, later]);
  });
  it.each([
    { start: 90, duration: 120, from: 0.2, to: 0.4, rows: 1 },
    { start: -90, duration: -120, from: 5, to: 4.801, rows: 1 },
    { start: 91, duration: 0, from: 5, to: 5, rows: 2 },
    { start: 0, duration: -121, from: 5, to: 5, rows: 2 },
    // 5.2 - 5 is just over 0.2 in both JavaScript and SQLite.
    { start: 0, duration: 0, from: 5, to: 5.2, rows: 2 },
  ])(
    'checks start and duration offsets of $start s and $duration s with $from vs $to km',
    async ({ start, duration, from, to, rows }) => {
      const other = {
        ...run,
        id: 'other',
        startedAt: run.startedAt + start,
        durationSeconds: run.durationSeconds + duration,
        distanceKm: to,
      };
      await saveRunningActivities([{ ...run, distanceKm: from }, other]);
      expect(await db.$count(activitySummaries)).toBe(rows);
    },
  );
  it('rolls back earlier writes on failure and accepts a retry', async () => {
    const updated = { ...run, distanceKm: 6 };
    const next = { ...run, id: 'next', startedAt: run.startedAt + 3600 };
    await saveRunningActivities([run]);
    await db.$client.execute(`
      CREATE TRIGGER reject_run BEFORE INSERT ON ActivitySummary
      WHEN NEW.id = 'next' BEGIN SELECT RAISE(ABORT, 'rejected run'); END
    `);
    try {
      await expect(saveRunningActivities([updated, next])).rejects.toThrow(
        'rejected run',
      );
      expect(await storedRuns()).toEqual([run]);
    } finally {
      await db.$client.execute('DROP TRIGGER reject_run');
    }
    await saveRunningActivities([updated, next]);
    expect(await storedRuns()).toEqual([updated, next]);
  });
  it('keeps separate sessions and returns the latest first', async () => {
    await saveRunningActivities([
      run,
      { ...run, id: 'run-two', startedAt: run.startedAt + 7200, distanceKm: 7 },
    ]);
    expect(
      (await getRunningActivities()).map((activity) => activity.distanceKm),
    ).toEqual([7, 5]);
  });
  it('does not expose source timestamps in the public projection', async () => {
    await saveRunningActivities([run]);
    expect(await getRunningActivities()).toEqual([
      { id: 'run-one', day: run.day, distanceKm: 5, durationSeconds: 1800 },
    ]);
  });
  it('stays hidden when disconnected', async () => {
    await saveRunningActivities([run]);
    vi.stubEnv('ACTIVITY_SYNC_TOKEN', undefined);
    expect(await getRunningActivities()).toEqual([]);
  });
});
