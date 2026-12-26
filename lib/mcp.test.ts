import { describe, it, expect, onTestFinished, vi } from 'vitest';
import { z } from 'zod';

import type { MCPDataSources } from '@/lib/mcp';

import { Status } from '@/drizzle/schema';
import { currentTalks, currentWorkshops } from '@/lib/current-sessions';
import { db } from '@/lib/db';
import { handleToolCall, listTools, resolveDataSources } from '@/lib/mcp';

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
    title: 'React Fundamentals',
    summary: 'Learn React',
    slug: 'react-fundamentals',
    status: Status.ACTIVE,
  },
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

function createMockSources(): MCPDataSources {
  return resolveDataSources({
    getAllEvents: async () => mockEvents,
    getAllPublishedPosts: vi.fn<MCPDataSources['getAllPublishedPosts']>(
      async () => mockPosts,
    ),
    getAllTalks: vi.fn<MCPDataSources['getAllTalks']>(async () => mockTalks),
    getAllWorkshops: async () => mockWorkshops,
  });
}

function readPayload(content: unknown): unknown {
  const [{ text }] = z
    .tuple([z.object({ type: z.literal('text'), text: z.string() })])
    .parse(content);
  return JSON.parse(text);
}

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

    expect(readPayload(response.content)).toEqual(mockPosts);
    expect(response.uiResource).toMatchObject({
      type: 'inline-html',
      content: expect.stringContaining('Blog Posts'),
      metadata: { count: mockPosts.length, title: 'Blog Posts' },
    });
  });

  it('returns a single post by slug', async () => {
    const response = await handleToolCall(
      'get_post_by_slug',
      { slug: 'ts-basics' },
      createMockSources(),
    );

    expect(readPayload(response.content)).toEqual(mockPosts[1]);
  });

  const noTalks = resolveDataSources({ getAllTalks: async () => [] });
  const noWorkshops = resolveDataSources({ getAllWorkshops: async () => [] });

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

  it('filters search results by type and query and labels the UI resource', async () => {
    const sources = createMockSources();
    const response = await handleToolCall(
      'search_content',
      { contentType: 'workshops', query: 'typescript' },
      sources,
    );

    expect(sources.getAllPublishedPosts).not.toHaveBeenCalled();
    expect(sources.getAllTalks).not.toHaveBeenCalled();
    expect(readPayload(response.content)).toMatchObject([
      { type: 'workshop', slug: 'typescript-advanced' },
    ]);
    const title = 'Search Results for "typescript"';
    expect(response.uiResource).toMatchObject({
      type: 'inline-html',
      content: expect.stringContaining(title),
      metadata: { count: 1, title },
    });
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
