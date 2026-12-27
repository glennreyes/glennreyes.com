import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock('@/lib/db', async () => {
  const { createClient } = await import('@libsql/client');
  const { drizzle } = await import('drizzle-orm/libsql');
  const schema = await import('@/drizzle/schema');
  const client = createClient({ url: 'file::memory:' });
  // Intentionally omit the Appearance table to prove OG lookups never touch it.
  await client.executeMultiple(`
    CREATE TABLE Location (
      id TEXT PRIMARY KEY NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT,
      country TEXT NOT NULL,
      zip TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'EVENT_HALL'
    );
    CREATE TABLE Event (
      id TEXT PRIMARY KEY NOT NULL,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL,
      startDate INTEGER NOT NULL,
      endDate INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL DEFAULT 'CONFERENCE',
      url TEXT NOT NULL,
      locationId TEXT NOT NULL REFERENCES Location(id) ON DELETE CASCADE
    );
  `);
  return { db: drizzle(client, { schema }) };
});

import { events, locations } from '@/drizzle/schema';
import { db } from '@/lib/db';

import { getEventOgSummaryBySlug } from './events';

const timestamp = new Date('2026-03-19T00:00:00Z');

describe('getEventOgSummaryBySlug', () => {
  beforeEach(async () => {
    await db.delete(events);
    await db.delete(locations);
    await db.insert(locations).values([
      {
        address: 'Main Street 1',
        city: 'Amsterdam',
        country: 'Netherlands',
        createdAt: timestamp,
        id: 'loc-1',
        name: 'Conference Hall',
        state: 'North Holland',
        type: 'EVENT_HALL',
        updatedAt: timestamp,
        zip: '1011',
      },
      {
        address: 'Ring 2',
        city: 'Vienna',
        country: 'Austria',
        createdAt: timestamp,
        id: 'loc-2',
        name: 'Theater',
        state: null,
        type: 'THEATER',
        updatedAt: timestamp,
        zip: '1010',
      },
    ]);
    await db.insert(events).values([
      {
        createdAt: timestamp,
        endDate: timestamp,
        id: 'evt-1',
        locationId: 'loc-1',
        name: 'Dutch AI Conference 2026',
        slug: '2026-03-dutch-ai-conference',
        startDate: timestamp,
        type: 'CONFERENCE',
        updatedAt: timestamp,
        url: 'https://example.com/dutch-ai',
      },
      {
        createdAt: timestamp,
        endDate: timestamp,
        id: 'evt-2',
        locationId: 'loc-2',
        name: 'Vienna JS',
        slug: '2026-04-vienna-js',
        startDate: new Date('2026-04-10T00:00:00Z'),
        type: 'MEETUP',
        updatedAt: timestamp,
        url: 'https://example.com/vienna-js',
      },
    ]);
  });

  afterAll(() => {
    db.$client.close();
  });

  it('loads one event and its location without reading appearances', async () => {
    const execute = vi.spyOn(db.$client, 'execute');

    try {
      const event = await getEventOgSummaryBySlug(
        '2026-03-dutch-ai-conference',
      );

      expect(event).toEqual({
        location: {
          city: 'Amsterdam',
          country: 'Netherlands',
          state: 'North Holland',
        },
        name: 'Dutch AI Conference 2026',
        slug: '2026-03-dutch-ai-conference',
        startDate: timestamp,
      });
      expect(execute).toHaveBeenCalledTimes(1);
    } finally {
      execute.mockRestore();
    }
  });

  it('returns undefined when the event slug is missing', async () => {
    const execute = vi.spyOn(db.$client, 'execute');

    try {
      expect(await getEventOgSummaryBySlug('missing-event')).toBeUndefined();
      expect(execute).toHaveBeenCalledTimes(1);
    } finally {
      execute.mockRestore();
    }
  });
});
