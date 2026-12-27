import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock('@/lib/db', async () => {
  const { createClient } = await import('@libsql/client');
  const { drizzle } = await import('drizzle-orm/libsql');
  const schema = await import('@/drizzle/schema');
  const client = createClient({ url: 'file::memory:' });
  await client.executeMultiple(`
    CREATE TABLE Talk (
      id TEXT PRIMARY KEY NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      title TEXT NOT NULL,
      abstract TEXT NOT NULL,
      slides TEXT,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      tags TEXT NOT NULL
    );
  `);
  return { db: drizzle(client, { schema }) };
});

import { talks } from '@/drizzle/schema';
import { currentTalks } from '@/lib/current-sessions';
import { db } from '@/lib/db';

import { getAllTalks, getTalkSummaryBySlug } from './talks';

const date = new Date('2026-03-01T00:00:00Z');

describe('getTalkSummaryBySlug', () => {
  beforeEach(async () => {
    await db.delete(talks);
    await db.insert(talks).values([
      {
        abstract: 'Archived abstract one',
        createdAt: date,
        id: 'talk-1',
        slides: 'https://example.com/slides-1',
        slug: 'archived-talk-one',
        status: 'INACTIVE',
        tags: ['React'],
        title: 'Archived Talk One',
        updatedAt: date,
      },
      {
        abstract: 'Archived abstract two',
        createdAt: new Date('2026-04-01T00:00:00Z'),
        id: 'talk-2',
        slides: null,
        slug: 'archived-talk-two',
        status: 'ACTIVE',
        tags: ['AI'],
        title: 'Archived Talk Two',
        updatedAt: date,
      },
    ]);
  });

  afterAll(() => {
    db.$client.close();
  });

  it('returns current talks without querying the database', async () => {
    const first = currentTalks[0];

    if (first === undefined) {
      throw new Error('Expected at least one current talk');
    }

    const execute = vi.spyOn(db.$client, 'execute');

    try {
      const summary = await getTalkSummaryBySlug(first.slug);

      expect(summary).toEqual({
        abstract: first.abstract,
        slug: first.slug,
        status: 'ACTIVE',
        title: first.title,
      });
      expect(execute).not.toHaveBeenCalled();
    } finally {
      execute.mockRestore();
    }
  });

  it('fetches a single archived talk matching getAllTalks output', async () => {
    const all = await getAllTalks();
    const expected = all.find((talk) => talk.slug === 'archived-talk-two');
    const execute = vi.spyOn(db.$client, 'execute');

    try {
      const summary = await getTalkSummaryBySlug('archived-talk-two');

      expect(summary).toEqual(expected);
      expect(summary).toEqual({
        abstract: 'Archived abstract two',
        slug: 'archived-talk-two',
        status: 'INACTIVE',
        title: 'Archived Talk Two',
      });
      expect(execute).toHaveBeenCalledTimes(1);
    } finally {
      execute.mockRestore();
    }
  });

  it('returns undefined when the slug does not exist', async () => {
    const execute = vi.spyOn(db.$client, 'execute');

    try {
      expect(await getTalkSummaryBySlug('missing-talk')).toBeUndefined();
      expect(execute).toHaveBeenCalledTimes(1);
    } finally {
      execute.mockRestore();
    }
  });
});
