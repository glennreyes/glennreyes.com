import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock('@/lib/db', async () => {
  const { createClient } = await import('@libsql/client');
  const { drizzle } = await import('drizzle-orm/libsql');
  const schema = await import('@/drizzle/schema');
  const client = createClient({ url: 'file::memory:' });
  await client.executeMultiple(`
    CREATE TABLE Workshop (
      id TEXT PRIMARY KEY NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      curriculum TEXT,
      repository TEXT,
      slides TEXT,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      tags TEXT NOT NULL
    );
  `);
  return { db: drizzle(client, { schema }) };
});

import { workshops } from '@/drizzle/schema';
import { currentWorkshops } from '@/lib/current-sessions';
import { db } from '@/lib/db';

import { getAllWorkshops, getWorkshopSummaryBySlug } from './workshops';

const date = new Date('2026-03-01T00:00:00Z');

describe('getWorkshopSummaryBySlug', () => {
  beforeEach(async () => {
    await db.delete(workshops);
    await db.insert(workshops).values([
      {
        createdAt: date,
        curriculum: 'Module 1',
        description: 'Full description one',
        id: 'workshop-1',
        repository: 'https://github.com/example/one',
        slides: null,
        slug: 'archived-workshop-one',
        status: 'ACTIVE',
        summary: 'Archived summary one',
        tags: ['TypeScript'],
        title: 'Archived Workshop One',
        updatedAt: date,
      },
      {
        createdAt: new Date('2026-04-01T00:00:00Z'),
        curriculum: null,
        description: 'Full description two',
        id: 'workshop-2',
        repository: null,
        slides: null,
        slug: 'archived-workshop-two',
        status: 'INACTIVE',
        summary: 'Archived summary two',
        tags: ['React'],
        title: 'Archived Workshop Two',
        updatedAt: date,
      },
    ]);
  });

  afterAll(() => {
    db.$client.close();
  });

  it('returns current workshops without querying the database', async () => {
    const first = currentWorkshops[0];

    if (first === undefined) {
      throw new Error('Expected at least one current workshop');
    }

    const execute = vi.spyOn(db.$client, 'execute');

    try {
      const summary = await getWorkshopSummaryBySlug(first.slug);

      expect(summary).toEqual({
        slug: first.slug,
        status: 'ACTIVE',
        summary: first.summary,
        title: first.title,
      });
      expect(execute).not.toHaveBeenCalled();
    } finally {
      execute.mockRestore();
    }
  });

  it('fetches a single archived workshop matching getAllWorkshops output', async () => {
    const all = await getAllWorkshops();
    const expected = all.find(
      (workshop) => workshop.slug === 'archived-workshop-one',
    );
    const execute = vi.spyOn(db.$client, 'execute');

    try {
      const summary = await getWorkshopSummaryBySlug('archived-workshop-one');

      expect(summary).toEqual(expected);
      expect(summary).toEqual({
        slug: 'archived-workshop-one',
        status: 'INACTIVE',
        summary: 'Archived summary one',
        title: 'Archived Workshop One',
      });
      expect(execute).toHaveBeenCalledTimes(1);
    } finally {
      execute.mockRestore();
    }
  });

  it('returns undefined when the slug does not exist', async () => {
    const execute = vi.spyOn(db.$client, 'execute');

    try {
      expect(
        await getWorkshopSummaryBySlug('missing-workshop'),
      ).toBeUndefined();
      expect(execute).toHaveBeenCalledTimes(1);
    } finally {
      execute.mockRestore();
    }
  });
});
