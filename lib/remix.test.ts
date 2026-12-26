import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  isRemixLayout,
  matchSections,
  parseRemixResult,
  presets,
  readRemix,
} from './remix';

describe('homepage remixes', () => {
  it('round-trips the order of every preset through a share link', () => {
    for (const { sections } of presets) {
      expect(readRemix(sections.join('.'))).toEqual(sections);
    }
  });

  it.each([
    null,
    '',
    'about.about',
    '__proto__',
    'constructor',
    'toString',
    'about.unknown',
    'talk..hyrox',
    'writing.mcp.talk.about.running.hyrox',
  ])('rejects invalid layout %s', (value) => {
    expect(readRemix(value)).toEqual([]);
  });

  it('matches multiple interests, keeps additions and shortens locally', () => {
    const first = matchSections('Show me MCP and freediving', []);
    expect(first).toEqual(['mcp', 'freediving']);
    const next = matchSections('Also add the coding agents project', first);
    expect(next).toEqual(['aguila', 'mcp', 'freediving']);
    expect(matchSections('Make it shorter', next)).toEqual(['aguila', 'mcp']);
    expect(matchSections('nothing relevant here', next)).toEqual([]);
  });

  it('leads with skills for prompts and questions about how Glenn uses AI', () => {
    expect(matchSections('How do you use AI?', [])[0]).toBe('skills');
    expect(matchSections('Agents', [])).toEqual(['skills']);
    expect(matchSections('Show me your agent skills', [])[0]).toBe('skills');
    expect(matchSections('Favorite prompts', [])).toEqual(['skills']);
    expect(matchSections('Remove the prompts', ['talk', 'skills'])).toEqual([
      'talk',
    ]);
  });

  it('keeps the catalog bounded when combining interests', () => {
    const combined = matchSections(
      'AI coding, conferences, projects, hiking, sports, running, and workshops',
      [],
    );
    expect(isRemixLayout(combined)).toBe(true);
    expect(combined).toHaveLength(5);
  });

  it('validates AI remix payloads and rejects malformed responses', () => {
    expect(
      parseRemixResult({
        sections: ['mcp', 'about'],
        source: 'ai',
        model: 'amazon/nova-micro',
        tokens: 42,
      }),
    ).toEqual({
      sections: ['mcp', 'about'],
      source: 'ai',
      model: 'amazon/nova-micro',
      tokens: 42,
    });

    expect(
      parseRemixResult({
        sections: ['talk'],
        source: 'ai',
      }),
    ).toEqual({
      sections: ['talk'],
      source: 'ai',
    });

    const invalidPayloads: unknown[] = [
      null,
      undefined,
      'ai',
      ['talk'],
      { sections: [], source: 'ai' },
      { sections: ['about', 'about'], source: 'ai' },
      { sections: ['unknown'], source: 'ai' },
      {
        sections: ['consentfile', 'skills', 'aguila', 'talk', 'mcp', 'about'],
        source: 'ai',
      },
      { sections: ['about'], source: 'local' },
      { sections: ['about'], source: 'ai', model: 123 },
      { sections: ['about'], source: 'ai', model: null },
      { sections: ['about'], source: 'ai', tokens: '42' },
      { sections: ['about'], source: 'ai', tokens: Number.NaN },
      { sections: ['about'], source: 'ai', tokens: Number.POSITIVE_INFINITY },
    ];

    for (const payload of invalidPayloads) {
      expect(parseRemixResult(payload)).toBeNull();
    }
  });
});

describe('unpublished personal chapters', () => {
  afterEach(() => {
    vi.doUnmock('@/lib/constants');
    vi.resetModules();
  });

  it('rejects sports sections in query params and AI payloads when unpublished', async () => {
    vi.resetModules();
    vi.doMock('@/lib/constants', () => ({
      personalChaptersPublished: false,
    }));

    const unpublishedRemix = await import('./remix');

    expect(unpublishedRemix.readRemix('about.freediving')).toEqual([]);
    expect(unpublishedRemix.readRemix('running')).toEqual([]);
    expect(unpublishedRemix.readRemix('hyrox')).toEqual([]);
    expect(unpublishedRemix.readRemix('about.mcp')).toEqual(['about', 'mcp']);
    expect(
      unpublishedRemix.parseRemixResult({
        sections: ['freediving'],
        source: 'ai',
      }),
    ).toBeNull();
  });
});
