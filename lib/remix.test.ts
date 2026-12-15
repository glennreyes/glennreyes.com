import { describe, expect, it } from 'vitest';

import { matchSections, presets, readRemix, remixLayout } from './remix';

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
    expect(matchSections('Show me the AI Lab', [])[0]).toBe('skills');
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
    expect(remixLayout.safeParse(combined).success).toBe(true);
    expect(combined).toHaveLength(5);
  });
});
