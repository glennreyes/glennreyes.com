import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { createClient } from '@libsql/client';
import type { InStatement } from '@libsql/client';
import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('next/cache', () => ({ cacheLife: () => {}, cacheTag: () => {} }));

interface CapturedStatement {
  args: unknown[];
  sql: string;
}

const capturedStatements: CapturedStatement[] = [];

vi.mock('@/lib/db', async () => {
  const { createClient: createLibsqlClient } = await import('@libsql/client');
  const { drizzle } = await import('drizzle-orm/libsql');
  const schema = await import('@/drizzle/schema');
  const client = createLibsqlClient({ url: 'file::memory:' });
  const rawExecute = client.execute.bind(client);

  client.execute = (statement: InStatement) => {
    if (typeof statement === 'string') {
      capturedStatements.push({ sql: statement, args: [] });
    } else {
      capturedStatements.push({
        sql: statement.sql,
        args: Array.isArray(statement.args) ? [...statement.args] : [],
      });
    }
    return rawExecute(statement);
  };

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
import { getAllEvents, getEventBySlug } from '@/lib/events';
import { getTalkBySlug } from '@/lib/talks';
import { getWorkshopBySlug } from '@/lib/workshops';

function exportSqliteSchema(): string {
  return execFileSync(
    'bun',
    [
      'drizzle-kit',
      'export',
      '--dialect=sqlite',
      '--schema=./drizzle/schema.ts',
    ],
    { encoding: 'utf8' },
  );
}

function expectString(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error(`Expected string value, received ${typeof value}`);
  }
  return value;
}

async function explainLastQuery(): Promise<string[]> {
  const statement = capturedStatements.at(-1);
  if (statement === undefined) {
    throw new Error('Expected a captured SQL statement');
  }
  const args = statement.args.map((value) => {
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'bigint' ||
      value === null
    ) {
      return value;
    }
    throw new Error(`Unexpected SQL parameter type: ${typeof value}`);
  });
  const plan = await db.$client.execute({
    sql: `EXPLAIN QUERY PLAN ${statement.sql}`,
    args,
  });
  return plan.rows.map((row) => expectString(row.detail));
}

describe('Appearance foreign-key indexes', () => {
  let exportedSchema = '';

  beforeAll(async () => {
    exportedSchema = exportSqliteSchema();
    await db.$client.executeMultiple(exportedSchema);

    const timestamp = new Date('2026-03-01T00:00:00Z');
    await db.insert(locations).values({
      id: 'loc-1',
      createdAt: timestamp,
      updatedAt: timestamp,
      name: 'Conference Hall',
      address: '1 Main Street',
      city: 'Amsterdam',
      state: null,
      country: 'Netherlands',
      zip: '1000',
    });
    await db.insert(events).values({
      id: 'event-1',
      createdAt: timestamp,
      updatedAt: timestamp,
      startDate: timestamp,
      endDate: timestamp,
      name: 'Sample Conference',
      slug: 'sample-conference',
      url: 'https://example.com',
      locationId: 'loc-1',
    });
    await db.insert(talks).values({
      id: 'talk-1',
      createdAt: timestamp,
      updatedAt: timestamp,
      title: 'Sample Talk',
      abstract: 'A sample talk abstract.',
      slug: 'sample-talk',
      status: 'INACTIVE',
      tags: ['react'],
    });
    await db.insert(workshops).values({
      id: 'workshop-1',
      createdAt: timestamp,
      updatedAt: timestamp,
      title: 'Sample Workshop',
      summary: 'A sample workshop summary.',
      description: 'A sample workshop description.',
      slug: 'sample-workshop',
      status: 'INACTIVE',
      tags: ['typescript'],
    });
    await db.insert(appearances).values([
      {
        id: 'appearance-talk',
        createdAt: timestamp,
        updatedAt: timestamp,
        date: timestamp,
        slug: 'sample-conference-talk',
        eventId: 'event-1',
        talkId: 'talk-1',
      },
      {
        id: 'appearance-workshop',
        createdAt: timestamp,
        updatedAt: timestamp,
        date: timestamp,
        slug: 'sample-conference-workshop',
        eventId: 'event-1',
        workshopId: 'workshop-1',
      },
    ]);
  });

  afterAll(() => {
    db.$client.close();
  });

  it('declares foreign-key indexes on Appearance in drizzle/schema.ts', () => {
    const { indexes } = getTableConfig(appearances);
    const indexByName = new Map(
      indexes.map((tableIndex) => [
        tableIndex.config.name,
        tableIndex.config.columns.map((column) =>
          'name' in column ? column.name : '',
        ),
      ]),
    );

    expect(indexByName.get('Appearance_eventId')).toEqual(['eventId']);
    expect(indexByName.get('Appearance_talkId')).toEqual(['talkId']);
    expect(indexByName.get('Appearance_workshopId')).toEqual(['workshopId']);
  });

  it('applies drizzle/appearance-indexes.sql idempotently on an existing Appearance table', async () => {
    const migration = await readFile(
      path.resolve(process.cwd(), 'drizzle/appearance-indexes.sql'),
      'utf8',
    );
    const client = createClient({ url: 'file::memory:' });
    try {
      const schemaWithoutAppearanceIndexes = exportedSchema
        .split('\n')
        .filter((line) => !line.includes('CREATE INDEX `Appearance_'))
        .join('\n');
      await client.executeMultiple(schemaWithoutAppearanceIndexes);

      await client.executeMultiple(migration);
      await client.executeMultiple(migration);

      const indexRows = await client.execute(
        "SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'Appearance' AND name LIKE 'Appearance_%Id' ORDER BY name",
      );
      expect(indexRows.rows.map((row) => expectString(row.name))).toEqual([
        'Appearance_eventId',
        'Appearance_talkId',
        'Appearance_workshopId',
      ]);
    } finally {
      client.close();
    }
  });

  it('uses Appearance foreign-key indexes without scanning Appearance in event, talk, and workshop queries', async () => {
    const cases: Array<{
      expectedIndex: string;
      run: () => Promise<unknown>;
    }> = [
      { expectedIndex: 'Appearance_eventId', run: () => getAllEvents() },
      {
        expectedIndex: 'Appearance_eventId',
        run: () => getEventBySlug('sample-conference'),
      },
      {
        expectedIndex: 'Appearance_talkId',
        run: () => getTalkBySlug('sample-talk'),
      },
      {
        expectedIndex: 'Appearance_workshopId',
        run: () => getWorkshopBySlug('sample-workshop'),
      },
    ];

    for (const testCase of cases) {
      capturedStatements.length = 0;
      await testCase.run();
      const plan = await explainLastQuery();

      expect(
        plan.some((detail) =>
          detail.includes(`USING INDEX ${testCase.expectedIndex}`),
        ),
      ).toBe(true);
      expect(
        plan.some((detail) => /^SCAN \w+_appearances\b/.test(detail)),
      ).toBe(false);
    }
  });
});
