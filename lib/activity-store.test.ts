import { and, gte, lte, sql } from 'drizzle-orm';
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
import type { RunningActivity } from '@/lib/activities';
import { isDuplicateRun, runMatchTolerance } from '@/lib/activities';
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
function storedRunsWithRowId() {
  return db
    .select({
      rowid: sql<number>`rowid`,
      id: activitySummaries.id,
      day: activitySummaries.day,
      startedAt: activitySummaries.startedAt,
      distanceKm: activitySummaries.distanceKm,
      durationSeconds: activitySummaries.durationSeconds,
    })
    .from(activitySummaries)
    .orderBy(sql`rowid`);
}
async function saveRunningActivitiesReference(activities: RunningActivity[]) {
  if (activities.length === 0) {
    return;
  }
  const { startSeconds } = runMatchTolerance;
  await db.transaction(async (transaction) => {
    for (const activity of activities) {
      const candidates = await transaction
        .select()
        .from(activitySummaries)
        .where(
          and(
            gte(activitySummaries.startedAt, activity.startedAt - startSeconds),
            lte(activitySummaries.startedAt, activity.startedAt + startSeconds),
          ),
        );
      const duplicate = candidates.find((candidate) =>
        isDuplicateRun(candidate, activity),
      );
      const row = { ...activity, id: duplicate?.id ?? activity.id };
      await transaction
        .insert(activitySummaries)
        .values(row)
        .onConflictDoUpdate({
          target: activitySummaries.id,
          set: {
            day: row.day,
            startedAt: row.startedAt,
            distanceKm: row.distanceKm,
            durationSeconds: row.durationSeconds,
          },
        });
    }
  });
}
function createGenerator(initialSeed: number) {
  let state = initialSeed >>> 0;
  return {
    next() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    },
    int(limit: number) {
      return Math.floor(this.next() * limit);
    },
  };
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
  it('sends a full import in one write-mode batch and skips empty imports', async () => {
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
    expect(batch.mock.calls[0]?.[1]).toBe('write');
    expect(await db.$count(activitySummaries)).toBe(runs.length);
  });
  it('uses the startedAt index without table scan or temporary sort', async () => {
    const batch = vi.spyOn(db.$client, 'batch');
    onTestFinished(() => batch.mockRestore());
    await saveRunningActivities([run]);
    const statement = batch.mock.calls[0]?.[0]?.[0];
    expect(statement).toBeDefined();
    if (
      statement === undefined ||
      typeof statement === 'string' ||
      Array.isArray(statement)
    ) {
      throw new Error('Expected parameterized statement object');
    }
    const { createClient } = await import('@libsql/client');
    const { readFile } = await import('node:fs/promises');
    const path = await import('node:path');
    const inspector = createClient({ url: 'file::memory:' });
    try {
      const migration = await readFile(
        path.resolve(process.cwd(), 'drizzle/activity-summaries.sql'),
        'utf8',
      );
      await inspector.executeMultiple(migration);
      const plan = await inspector.execute({
        sql: 'EXPLAIN QUERY PLAN ' + statement.sql,
        args: statement.args,
      });
      const details = plan.rows
        .map((row) => (typeof row.detail === 'string' ? row.detail : ''))
        .join('\n');
      expect(details).toContain(
        'SEARCH ActivitySummary USING INDEX ActivitySummary_startedAt',
      );
      expect(details).not.toContain('SCAN ActivitySummary');
      expect(details).not.toContain('TEMP B-TREE');
    } finally {
      inspector.close();
    }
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
    { start: 0, duration: 0, from: 0.1, to: 0.3, rows: 1 },
    { start: 0, duration: 0, from: 299.8, to: 300, rows: 1 },
    { start: 91, duration: 0, from: 5, to: 5, rows: 2 },
    { start: 0, duration: -121, from: 5, to: 5, rows: 2 },
    // 5.2 - 5 and 100.2 - 100 are just over 0.2 in both JavaScript and SQLite.
    { start: 0, duration: 0, from: 5, to: 5.2, rows: 2 },
    { start: 0, duration: 0, from: 100, to: 100.2, rows: 2 },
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
  it('replays a committed batch idempotently after a lost response', async () => {
    const existing = [
      { ...run, id: 'seed-0', startedAt: run.startedAt, distanceKm: 5 },
      {
        ...run,
        id: 'seed-1',
        startedAt: run.startedAt + 7200,
        distanceKm: 6.1,
      },
    ];
    await saveRunningActivities(existing);
    const incoming = [
      {
        ...run,
        id: 'watch-b',
        startedAt: run.startedAt + 45,
        distanceKm: 5.15,
        durationSeconds: 1840,
      },
      {
        ...run,
        id: 'seed-1',
        startedAt: run.startedAt + 7220,
        distanceKm: 6.2,
      },
      {
        ...run,
        id: 'brand-new',
        startedAt: run.startedAt + 14400,
        distanceKm: 10.5,
      },
    ];
    await saveRunningActivities(incoming);
    const afterCommit = await storedRunsWithRowId();
    // Replaying the same payload after a lost client reply leaves rows intact.
    await saveRunningActivities(incoming);
    expect(await storedRunsWithRowId()).toEqual(afterCommit);
  });
  it('matches the row-by-row reference across seeded batches and a 500-run cluster', async () => {
    const rng = createGenerator(1226);
    const spans = [180, 900, 4800];
    const makeRun = (idLimit: number, span: number): RunningActivity => ({
      id: 'id-' + String(rng.int(idLimit)).padStart(3, '0'),
      day: '2026-10-' + String(1 + rng.int(5)).padStart(2, '0'),
      startedAt:
        run.startedAt + (rng.next() < 0.35 ? rng.int(4) * 45 : rng.int(span)),
      distanceKm:
        Math.round((5 + rng.next() * (rng.next() < 0.7 ? 0.3 : 3)) * 1000) /
        1000,
      durationSeconds: 1800 + rng.int(rng.next() < 0.7 ? 150 : 900),
    });

    for (let testCase = 0; testCase < 80; testCase++) {
      const span = spans[rng.int(spans.length)] ?? 900;
      const idLimit = 5 + rng.int(20);
      const seedRows = Array.from({ length: rng.int(10) }, () =>
        makeRun(idLimit, span),
      ).filter(
        (candidate, index, rows) =>
          rows.findIndex((other) => other.id === candidate.id) === index,
      );
      const batches = Array.from({ length: 1 + rng.int(3) }, () =>
        Array.from({ length: 1 + rng.int(16) }, () => makeRun(idLimit, span)),
      );

      await db.delete(activitySummaries);
      if (seedRows.length > 0) {
        await db.insert(activitySummaries).values(seedRows);
      }
      for (const batch of batches) {
        await saveRunningActivitiesReference(batch);
      }
      const expected = await storedRunsWithRowId();

      await db.delete(activitySummaries);
      if (seedRows.length > 0) {
        await db.insert(activitySummaries).values(seedRows);
      }
      for (const batch of batches) {
        await saveRunningActivities(batch);
      }
      expect(await storedRunsWithRowId()).toEqual(expected);
    }

    // Worst supported batch size (500 runs) all clustered inside one +-90s window.
    const clustered = Array.from({ length: 500 }, (_, index) => ({
      id: 'cluster-' + String(index),
      day: run.day,
      startedAt: run.startedAt + (index % 181) - 90,
      distanceKm: Math.round((1 + (index % 250) * 0.5) * 1000) / 1000,
      durationSeconds: 1800 + (index % 200),
    }));
    await db.delete(activitySummaries);
    await saveRunningActivitiesReference(clustered);
    const expectedCluster = await storedRunsWithRowId();

    await db.delete(activitySummaries);
    await saveRunningActivities(clustered);
    expect(await storedRunsWithRowId()).toEqual(expectedCluster);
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
