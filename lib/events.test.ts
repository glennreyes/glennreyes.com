import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }));
vi.mock('@/lib/db', async () => {
  const { createClient } = await import('@libsql/client');
  const { drizzle } = await import('drizzle-orm/libsql');
  const schema = await import('@/drizzle/schema');
  const client = createClient({ url: 'file::memory:' });
  await client.executeMultiple(`
    CREATE TABLE "Location" (
      "id" text PRIMARY KEY NOT NULL,
      "createdAt" integer NOT NULL,
      "updatedAt" integer NOT NULL,
      "name" text NOT NULL,
      "address" text NOT NULL,
      "city" text NOT NULL,
      "state" text,
      "country" text NOT NULL,
      "zip" text NOT NULL,
      "type" text DEFAULT 'EVENT_HALL' NOT NULL
    );
    CREATE TABLE "Event" (
      "id" text PRIMARY KEY NOT NULL,
      "createdAt" integer NOT NULL,
      "updatedAt" integer NOT NULL,
      "startDate" integer NOT NULL,
      "endDate" integer NOT NULL,
      "name" text NOT NULL,
      "slug" text NOT NULL UNIQUE,
      "type" text DEFAULT 'CONFERENCE' NOT NULL,
      "url" text NOT NULL,
      "locationId" text NOT NULL REFERENCES "Location"("id") ON DELETE cascade
    );
    CREATE TABLE "Talk" (
      "id" text PRIMARY KEY NOT NULL,
      "createdAt" integer NOT NULL,
      "updatedAt" integer NOT NULL,
      "title" text NOT NULL,
      "abstract" text NOT NULL,
      "slides" text,
      "slug" text NOT NULL UNIQUE,
      "status" text DEFAULT 'ACTIVE' NOT NULL,
      "tags" text NOT NULL
    );
    CREATE TABLE "Workshop" (
      "id" text PRIMARY KEY NOT NULL,
      "createdAt" integer NOT NULL,
      "updatedAt" integer NOT NULL,
      "title" text NOT NULL,
      "summary" text NOT NULL,
      "description" text NOT NULL,
      "curriculum" text,
      "repository" text,
      "slides" text,
      "slug" text NOT NULL UNIQUE,
      "status" text DEFAULT 'ACTIVE' NOT NULL,
      "tags" text NOT NULL
    );
    CREATE TABLE "Appearance" (
      "id" text PRIMARY KEY NOT NULL,
      "createdAt" integer NOT NULL,
      "updatedAt" integer NOT NULL,
      "date" integer NOT NULL,
      "length" text DEFAULT 'MEDIUM' NOT NULL,
      "recording" text,
      "slug" text NOT NULL UNIQUE,
      "eventId" text NOT NULL REFERENCES "Event"("id") ON DELETE cascade,
      "talkId" text REFERENCES "Talk"("id"),
      "workshopId" text REFERENCES "Workshop"("id")
    );
  `);

  return { db: drizzle(client, { schema }) };
});

import {
  appearances,
  events,
  locations,
  talks,
  workshops,
} from '@/drizzle/schema';
import { db } from '@/lib/db';

import { getAllEvents, getEventSummaries } from './events';

const timestamp = new Date('2026-01-01T00:00:00.000Z');

async function seedFixtureArchive() {
  await db.insert(locations).values([
    {
      id: 'loc-vienna',
      createdAt: timestamp,
      updatedAt: timestamp,
      name: 'Vienna Hall',
      address: 'Ringstrasse 1',
      city: 'Vienna',
      state: null,
      country: 'Austria',
      zip: '1010',
    },
    {
      id: 'loc-austin',
      createdAt: timestamp,
      updatedAt: timestamp,
      name: 'Austin Center',
      address: '500 Congress Ave',
      city: 'Austin',
      state: 'TX',
      country: 'USA',
      zip: '78701',
    },
  ]);

  await db.insert(talks).values({
    id: 'talk-1',
    createdAt: timestamp,
    updatedAt: timestamp,
    title: 'UI That Builds Itself',
    abstract: 'Generative UI in practice.',
    slug: 'ui-that-builds-itself',
    tags: ['react'],
  });

  await db.insert(workshops).values({
    id: 'workshop-1',
    createdAt: timestamp,
    updatedAt: timestamp,
    title: 'Building Generative UI with MCP in React',
    summary: 'Hands-on MCP workshop.',
    description: 'Three hours of hands-on coding.',
    slug: 'generative-ui-mcp-react',
    tags: ['react', 'mcp'],
  });

  await db.insert(events).values([
    {
      id: 'event-empty',
      createdAt: timestamp,
      updatedAt: timestamp,
      startDate: new Date('2024-05-10T00:00:00.000Z'),
      endDate: new Date('2024-05-11T00:00:00.000Z'),
      name: 'Spring Meetup',
      slug: '2024-05-spring-meetup',
      url: 'https://example.com/spring',
      locationId: 'loc-vienna',
    },
    {
      id: 'event-single',
      createdAt: timestamp,
      updatedAt: timestamp,
      startDate: new Date('2025-09-20T00:00:00.000Z'),
      endDate: new Date('2025-09-21T00:00:00.000Z'),
      name: 'Autumn Summit',
      slug: '2025-09-autumn-summit',
      url: 'https://example.com/autumn',
      locationId: 'loc-vienna',
    },
    {
      id: 'event-multi',
      createdAt: timestamp,
      updatedAt: timestamp,
      startDate: new Date('2026-03-11T00:00:00.000Z'),
      endDate: new Date('2026-03-12T00:00:00.000Z'),
      name: 'Austin AI Conf',
      slug: '2026-03-austin-ai-conf',
      url: 'https://example.com/austin',
      locationId: 'loc-austin',
    },
  ]);

  await db.insert(appearances).values([
    {
      id: 'app-single-talk',
      createdAt: timestamp,
      updatedAt: timestamp,
      date: new Date('2025-09-20T00:00:00.000Z'),
      slug: 'autumn-talk',
      eventId: 'event-single',
      talkId: 'talk-1',
      workshopId: null,
    },
    {
      id: 'app-multi-talk',
      createdAt: timestamp,
      updatedAt: timestamp,
      date: new Date('2026-03-11T00:00:00.000Z'),
      slug: 'austin-talk',
      eventId: 'event-multi',
      talkId: 'talk-1',
      workshopId: null,
    },
    {
      id: 'app-multi-workshop',
      createdAt: timestamp,
      updatedAt: timestamp,
      date: new Date('2026-03-12T00:00:00.000Z'),
      slug: 'austin-workshop',
      eventId: 'event-multi',
      talkId: null,
      workshopId: 'workshop-1',
    },
    {
      id: 'app-multi-both',
      createdAt: timestamp,
      updatedAt: timestamp,
      date: new Date('2026-03-12T00:00:00.000Z'),
      slug: 'austin-both',
      eventId: 'event-multi',
      talkId: 'talk-1',
      workshopId: 'workshop-1',
    },
    {
      id: 'app-multi-neither',
      createdAt: timestamp,
      updatedAt: timestamp,
      date: new Date('2026-03-12T00:00:00.000Z'),
      slug: 'austin-panel',
      eventId: 'event-multi',
      talkId: null,
      workshopId: null,
    },
  ]);
}

describe('Event queries', () => {
  beforeEach(async () => {
    await db.delete(appearances);
    await db.delete(events);
    await db.delete(talks);
    await db.delete(workshops);
    await db.delete(locations);
  });

  afterAll(() => {
    db.$client.close();
  });

  it('returns an empty list for both queries when the archive is empty', async () => {
    expect(await getAllEvents()).toEqual([]);
    expect(await getEventSummaries()).toEqual([]);
  });

  it('orders events newest-first and groups 0, 1, and N appearances with exact null handling', async () => {
    await seedFixtureArchive();

    const result = await getAllEvents();

    expect(result).toEqual([
      {
        name: 'Austin AI Conf',
        slug: '2026-03-austin-ai-conf',
        startDate: new Date('2026-03-11T00:00:00.000Z'),
        appearances: [
          { talk: { title: 'UI That Builds Itself' }, workshop: null },
          {
            talk: null,
            workshop: { title: 'Building Generative UI with MCP in React' },
          },
          {
            talk: { title: 'UI That Builds Itself' },
            workshop: { title: 'Building Generative UI with MCP in React' },
          },
          { talk: null, workshop: null },
        ],
        location: { city: 'Austin', country: 'USA', state: 'TX' },
      },
      {
        name: 'Autumn Summit',
        slug: '2025-09-autumn-summit',
        startDate: new Date('2025-09-20T00:00:00.000Z'),
        appearances: [
          { talk: { title: 'UI That Builds Itself' }, workshop: null },
        ],
        location: { city: 'Vienna', country: 'Austria', state: null },
      },
      {
        name: 'Spring Meetup',
        slug: '2024-05-spring-meetup',
        startDate: new Date('2024-05-10T00:00:00.000Z'),
        appearances: [],
        location: { city: 'Vienna', country: 'Austria', state: null },
      },
    ]);
  });

  it('matches the relational event query shape and runs two flat statements', async () => {
    await seedFixtureArchive();

    const relational = await db.query.events.findMany({
      columns: {
        name: true,
        slug: true,
        startDate: true,
      },
      orderBy: (eventTable, { desc }) => [desc(eventTable.startDate)],
      with: {
        appearances: {
          columns: {},
          with: {
            talk: { columns: { title: true } },
            workshop: { columns: { title: true } },
          },
        },
        location: {
          columns: {
            city: true,
            country: true,
            state: true,
          },
        },
      },
    });

    const executeSpy = vi.spyOn(db.$client, 'execute');
    try {
      const flattened = await getAllEvents();

      expect(JSON.stringify(flattened)).toBe(JSON.stringify(relational));
      expect(executeSpy).toHaveBeenCalledTimes(2);
    } finally {
      executeSpy.mockRestore();
    }
  });

  it('fetches event summaries in a single query without reading appearances', async () => {
    await seedFixtureArchive();

    const executeSpy = vi.spyOn(db.$client, 'execute');
    try {
      const summaries = await getEventSummaries();

      expect(executeSpy).toHaveBeenCalledTimes(1);
      const firstCall: unknown = executeSpy.mock.calls[0]?.[0];
      const sql =
        typeof firstCall === 'string'
          ? firstCall
          : typeof firstCall === 'object' &&
              firstCall !== null &&
              'sql' in firstCall &&
              typeof firstCall.sql === 'string'
            ? firstCall.sql
            : '';
      expect(sql).toContain('Event');
      expect(sql).not.toContain('Appearance');
      expect(sql).not.toContain('Talk');
      expect(sql).not.toContain('Workshop');

      expect(summaries).toEqual([
        {
          name: 'Austin AI Conf',
          slug: '2026-03-austin-ai-conf',
          startDate: new Date('2026-03-11T00:00:00.000Z'),
          location: { city: 'Austin', country: 'USA', state: 'TX' },
        },
        {
          name: 'Autumn Summit',
          slug: '2025-09-autumn-summit',
          startDate: new Date('2025-09-20T00:00:00.000Z'),
          location: { city: 'Vienna', country: 'Austria', state: null },
        },
        {
          name: 'Spring Meetup',
          slug: '2024-05-spring-meetup',
          startDate: new Date('2024-05-10T00:00:00.000Z'),
          location: { city: 'Vienna', country: 'Austria', state: null },
        },
      ]);
    } finally {
      executeSpy.mockRestore();
    }
  });

  it('propagates transient database failures cleanly and recovers on retry', async () => {
    await seedFixtureArchive();

    const executeSpy = vi
      .spyOn(db.$client, 'execute')
      .mockRejectedValueOnce(new Error('connection dropped'));

    try {
      await expect(getAllEvents()).rejects.toThrow(
        /Failed query|connection dropped/,
      );
    } finally {
      executeSpy.mockRestore();
    }

    const recovered = await getAllEvents();
    expect(recovered).toHaveLength(3);
  });
});
