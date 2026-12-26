import { createClient } from '@libsql/client';
import { describe, it, expect, onTestFinished, vi } from 'vitest';
import { z } from 'zod';

import type { MCPDataSources } from '@/lib/mcp';

import { Status } from '@/drizzle/schema';
import { currentTalks, currentWorkshops } from '@/lib/current-sessions';
import { db } from '@/lib/db';
import { handleToolCall, listTools, resolveDataSources } from '@/lib/mcp';

// Mock data that matches the actual types
const mockPosts = [
  {
    frontmatter: {
      title: 'React 19 Preview',
      description: 'All about React 19',
      draft: false,
      publishedAt: '2023-12-01',
    },
    slug: 'react-19',
  },
  {
    frontmatter: {
      title: 'TypeScript Basics',
      description: 'TypeScript goodness',
      draft: false,
      publishedAt: '2023-11-01',
    },
    slug: 'ts-basics',
  },
];
const mockTalks = [
  {
    title: 'Modern React Patterns',
    abstract: 'Patterns session',
    slug: 'react-patterns',
    status: Status.ACTIVE,
  },
];
const mockWorkshops = [
  {
    title: 'Advanced TypeScript Workshop',
    summary: 'Deep dive into TypeScript',
    slug: 'typescript-advanced',
    status: Status.ACTIVE,
  },
];
const mockEvents = [
  {
    name: 'Vienna JS',
    slug: 'vienna-js',
    startDate: new Date('2024-01-15'),
    location: { city: 'Vienna', country: 'Austria', state: null },
    appearances: [],
  },
];
const createMockSources = (): MCPDataSources => {
  return resolveDataSources({
    getAllEvents: vi.fn<() => Promise<typeof mockEvents>>(
      async () => mockEvents,
    ),
    getAllPublishedPosts: vi.fn<() => Promise<typeof mockPosts>>(
      async () => mockPosts,
    ),
    getAllTalks: vi.fn<() => Promise<typeof mockTalks>>(async () => mockTalks),
    getAllWorkshops: vi.fn<() => Promise<typeof mockWorkshops>>(
      async () => mockWorkshops,
    ),
  });
};

describe('MCP core utilities', () => {
  it('lists all registered tools', () => {
    const tools = listTools();
    const names = tools.map((tool) => tool.name);

    expect(names).toContain('get_profile_snapshot');
    expect(names).toContain('get_all_posts');
    expect(names).not.toContain('get_newsletter_stats');
    expect(names).not.toContain('create_newsletter_campaign');
    expect(new Set(names).size).toBe(names.length);
  });

  it('returns the whole-person profile snapshot across chapters', async () => {
    const response = await handleToolCall(
      'get_profile_snapshot',
      {},
      createMockSources(),
    );

    expect(response.isError).toBeUndefined();
    expect(response.content?.[0]?.text).toContain('Sports');
    expect(response.content?.[0]?.text).toContain('Freediving');
    expect(response.content?.[0]?.text).toContain('HYROX');
    expect(response.uiResource?.metadata?.title).toBe(
      'Glenn Reyes Profile Snapshot',
    );
  });

  it('returns all posts with UI resource for rich display', async () => {
    const response = await handleToolCall(
      'get_all_posts',
      {},
      createMockSources(),
    );

    expect(response.uiResource).toBeDefined();
    expect(response.uiResource).toBeDefined();

    if (!response.uiResource) {
      throw new Error('Expected uiResource');
    }

    expect(response.uiResource.type).toBe('inline-html');
    expect(response.uiResource.content).toContain('Blog Posts');
    expect(response.uiResource.metadata?.count).toBe(mockPosts.length);
    expect(response.uiResource.metadata?.title).toBe('Blog Posts');
  });

  it('returns a single post by slug', async () => {
    const response = await handleToolCall(
      'get_post_by_slug',
      { slug: 'react-19' },
      createMockSources(),
    );

    expect(response.content).toBeDefined();
    expect(response.content?.[0]).toBeDefined();
    const responseSchema = z.object({
      content: z.tuple([
        z.object({
          text: z
            .string()
            .transform((text) =>
              z.object({ slug: z.string() }).parse(JSON.parse(text)),
            ),
        }),
      ]),
    });
    const validatedResponse = responseSchema.parse(response);
    const payload = validatedResponse.content[0].text;

    expect(payload.slug).toBe('react-19');
  });

  const noTalks = resolveDataSources({ getAllTalks: async () => [] });
  const noWorkshops = resolveDataSources({ getAllWorkshops: async () => [] });

  it('reads only the requested event, with the same metadata as the list', async () => {
    const client = createClient({ url: 'file::memory:' });
    const rowCounts: number[] = [];
    const execute = vi
      .spyOn(db.$client, 'execute')
      .mockImplementation(async (statement) => {
        const result = await client.execute(statement);
        rowCounts.push(result.rows.length);
        return result;
      });
    onTestFinished(() => {
      execute.mockRestore();
      client.close();
    });
    await client.executeMultiple(`
      CREATE TABLE Event (id, name, slug TEXT UNIQUE, startDate, locationId);
      CREATE TABLE Location (id, city, country, state);
      CREATE TABLE Appearance (eventId, talkId, workshopId);
      CREATE TABLE Talk (id, title);
      CREATE TABLE Workshop (id, title);
      INSERT INTO Event VALUES (1, 'Vienna JS', 'vienna-js', 1705276800, 1),
                               (2, 'Other', 'other', 1705363200, 1);
      INSERT INTO Location VALUES (1, 'Vienna', 'Austria', NULL);
      INSERT INTO Appearance VALUES (1, 1, NULL), (1, NULL, 1);
      INSERT INTO Talk VALUES (1, 'A talk');
      INSERT INTO Workshop VALUES (1, 'A workshop');
    `);

    const list = await handleToolCall('get_all_appearances', {});
    expect(list.uiResource?.metadata?.count).toBe(2);
    const events = z
      .array(z.unknown())
      .parse(JSON.parse(list.content?.[0]?.text ?? ''));
    expect(events[1]).toEqual({
      ...mockEvents[0],
      startDate: '2024-01-15T00:00:00.000Z',
      appearances: [
        { talk: { title: 'A talk' }, workshop: null },
        { talk: null, workshop: { title: 'A workshop' } },
      ],
    });
    for (const sources of [undefined, resolveDataSources(), noTalks]) {
      const result = await handleToolCall(
        'get_appearance_by_slug',
        { slug: 'vienna-js' },
        sources,
      );
      expect(result).toEqual({
        content: [{ type: 'text', text: JSON.stringify(events[1], null, 2) }],
      });
    }

    for (const slug of ['', 'missing']) {
      const result = await handleToolCall('get_appearance_by_slug', { slug });
      expect(result).toEqual({
        isError: true,
        content: [
          {
            type: 'text',
            text: `Error: Appearance with slug "${slug}" not found`,
          },
        ],
      });
    }
    expect(rowCounts).toEqual([2, 1, 1, 1, 0, 0]);
  });

  it('reports a failed appearance query without retrying the full list', async () => {
    const execute = vi
      .spyOn(db.$client, 'execute')
      .mockRejectedValue(new Error('offline'));
    onTestFinished(() => execute.mockRestore());
    const response = await handleToolCall('get_appearance_by_slug', {
      slug: 'vienna-js',
    });
    expect(response.isError).toBe(true);
    expect(response.content?.[0]?.text).toContain('Error: Failed query:');
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('keeps appearance lookups on a supplied event list, including misses and failures', async () => {
    const execute = vi.spyOn(db.$client, 'execute');
    onTestFinished(() => execute.mockRestore());
    const sources = createMockSources();
    const lookup = (slug: unknown) =>
      handleToolCall('get_appearance_by_slug', { slug }, sources);
    expect((await lookup(42)).content?.[0]?.text).toBe(
      'Error: Slug must be a string',
    );
    expect(sources.getAllEvents).not.toHaveBeenCalled();
    expect((await lookup('vienna-js')).content?.[0]?.text).toBe(
      JSON.stringify(mockEvents[0], null, 2),
    );
    expect((await lookup('missing')).isError).toBe(true);
    const copied = {
      ...resolveDataSources(),
      getAllEvents: sources.getAllEvents,
    };
    const result = await handleToolCall(
      'get_appearance_by_slug',
      { slug: 'vienna-js' },
      copied,
    );
    expect(result.content?.[0]?.text).toBe(
      JSON.stringify(mockEvents[0], null, 2),
    );
    vi.mocked(sources.getAllEvents).mockRejectedValueOnce(new Error('offline'));
    expect(await lookup('vienna-js')).toEqual({
      isError: true,
      content: [{ type: 'text', text: 'Error: offline' }],
    });
    expect(execute).not.toHaveBeenCalled();
  });

  it.each([
    ...currentTalks.map(({ abstract, slug, title }) => ({
      tool: 'get_talk_by_slug',
      row: { abstract, slug, title, status: 'ACTIVE' },
      override: noTalks,
      otherOverride: noWorkshops,
    })),
    ...currentWorkshops.map(({ slug, summary, title }) => ({
      tool: 'get_workshop_by_slug',
      row: { slug, summary, title, status: 'ACTIVE' },
      override: noWorkshops,
      otherOverride: noTalks,
    })),
  ])(
    'serves $row.slug without reading the archive and respects overrides',
    async ({ tool, row, override, otherOverride }) => {
      const execute = vi.spyOn(db.$client, 'execute');
      onTestFinished(() => execute.mockRestore());
      const args = { slug: row.slug };

      for (const sources of [undefined, resolveDataSources(), otherOverride]) {
        const response = await handleToolCall(tool, args, sources);
        expect(response.content?.[0]?.text).toBe(JSON.stringify(row, null, 2));
      }

      const custom = await handleToolCall(tool, args, override);
      expect(custom.isError).toBe(true);
      expect(custom.content?.[0]?.text).toContain(
        `slug "${row.slug}" not found`,
      );
      expect(execute).not.toHaveBeenCalled();
    },
  );

  it('flags an error when slug-specific lookups miss', async () => {
    const response = await handleToolCall(
      'get_post_by_slug',
      { slug: 'missing' },
      createMockSources(),
    );

    expect(response.isError).toBe(true);
    expect(response.content?.[0]?.text).toContain('not found');
  });

  it('searches across the requested content types', async () => {
    const response = await handleToolCall(
      'search_content',
      { contentType: 'workshops', query: 'typescript' },
      createMockSources(),
    );

    expect(response.content).toBeDefined();
    expect(response.content?.[0]).toBeDefined();
    const responseSchema = z.object({
      content: z.tuple([
        z.object({
          text: z
            .string()
            .transform((text) =>
              z.array(z.object({ type: z.string() })).parse(JSON.parse(text)),
            ),
        }),
      ]),
    });
    const validatedResponse = responseSchema.parse(response);
    const payload = validatedResponse.content[0].text;

    expect(payload.map((entry) => entry.type)).toEqual(['workshop']);
  });

  it('search results include UI resource with query context', async () => {
    const response = await handleToolCall(
      'search_content',
      { contentType: 'workshops', query: 'typescript' },
      createMockSources(),
    );

    expect(response.uiResource).toBeDefined();
    expect(response.uiResource).toBeDefined();

    if (!response.uiResource) {
      throw new Error('Expected uiResource');
    }

    expect(response.uiResource.type).toBe('inline-html');
    expect(response.uiResource.content).toContain(
      'Search Results for "typescript"',
    );
    expect(response.uiResource.metadata?.title).toBe(
      'Search Results for "typescript"',
    );
  });

  it('surfaces errors for unknown tools', async () => {
    const response = await handleToolCall(
      'unsupported_tool',
      {},
      createMockSources(),
    );

    expect(response.isError).toBe(true);
    expect(response.content?.[0]?.text).toContain('Unknown tool');
  });
});
