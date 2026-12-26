import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MCPSandbox } from './mcp-sandbox';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('MCPSandbox', () => {
  it('renders structured preview rows from chapters, frontmatter, and extra fields', () => {
    const initialJson = JSON.stringify([
      {
        chapters: [
          { chapter: 'Tech', focus: 'AI interfaces' },
          { focus: 'Open water' },
        ],
        extra: 123,
      },
      {
        frontmatter: {
          title: 'From Screens to Intent',
          publishedAt: '2026-01-10',
        },
        unused: true,
      },
      {
        name: 'UI That Builds Itself',
        slug: 'ui-that-builds-itself',
      },
    ]);

    render(
      <MCPSandbox
        initialJson={initialJson}
        initialTitle="Glenn Reyes Profile Snapshot"
      />,
    );

    expect(screen.getByText('Tech')).toBeInTheDocument();
    expect(screen.getByText('AI interfaces')).toBeInTheDocument();
    expect(screen.getByText('Chapter')).toBeInTheDocument();
    expect(screen.getByText('From Screens to Intent')).toBeInTheDocument();
    expect(screen.getByText('2026-01-10')).toBeInTheDocument();
    expect(screen.getByText('UI That Builds Itself')).toBeInTheDocument();
    expect(screen.getByText('ui-that-builds-itself')).toBeInTheDocument();
  });

  it.each([
    ['malformed JSON', 'not-json'],
    ['non-array JSON', JSON.stringify({ title: 'Object instead of array' })],
    ['entry with invalid field type', JSON.stringify([{ title: 42 }])],
    [
      'entry with invalid chapters',
      JSON.stringify([{ chapters: [{ chapter: 123 }] }]),
    ],
  ])('falls back to an empty preview for %s', (_, initialJson) => {
    render(<MCPSandbox initialJson={initialJson} initialTitle="Snapshot" />);
    expect(screen.getByText('No matching items.')).toBeInTheDocument();
  });

  it('updates raw JSON and preview when /mcp returns a valid payload', async () => {
    const payloadText = JSON.stringify([
      { title: 'ConsentFile', type: 'post' },
    ]);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          content: [{ type: 'text', text: payloadText }],
          uiResource: {
            content: '<div>preview</div>',
            metadata: { count: 1, title: 'All Posts' },
            type: 'text/html',
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );

    render(<MCPSandbox initialJson="[]" initialTitle="Initial" />);
    fireEvent.click(screen.getByRole('button', { name: 'get_all_posts' }));

    expect(await screen.findByText('All Posts')).toBeInTheDocument();
    expect(screen.getByText('ConsentFile')).toBeInTheDocument();
    expect(screen.getByText('post')).toBeInTheDocument();
  });

  it.each([
    ['null payload', null],
    ['array payload', []],
    ['invalid content item', { content: [{ text: 123, type: 'text' }] }],
    ['non-boolean isError', { isError: 'true' }],
    ['invalid uiResource', { uiResource: { type: 'text/html' } }],
    [
      'non-string metadata title',
      {
        uiResource: {
          content: 'ok',
          type: 'text/html',
          metadata: { title: 99 },
        },
      },
    ],
  ])('shows an error for invalid /mcp response: %s', async (_, body) => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    render(<MCPSandbox initialJson="[]" initialTitle="Initial" />);
    fireEvent.click(screen.getByRole('button', { name: 'get_all_talks' }));

    expect(
      await screen.findByText('Unable to invoke the MCP tool right now.'),
    ).toBeInTheDocument();
  });

  it('shows a network error when fetch rejects', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

    render(<MCPSandbox initialJson="[]" initialTitle="Initial" />);
    fireEvent.click(screen.getByRole('button', { name: 'get_all_workshops' }));

    expect(
      await screen.findByText('Network error while calling /mcp.'),
    ).toBeInTheDocument();
  });
});
