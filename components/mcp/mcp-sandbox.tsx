'use client';

import { useState } from 'react';
import { z } from 'zod';

import { cn } from '@/lib/utils';

type SandboxTool =
  | 'get_profile_snapshot'
  | 'get_all_posts'
  | 'get_all_talks'
  | 'get_all_workshops'
  | 'search_content';

const sandboxTools: ReadonlyArray<{ id: SandboxTool; label: string }> = [
  { id: 'get_profile_snapshot', label: 'get_profile_snapshot' },
  { id: 'get_all_posts', label: 'get_all_posts' },
  { id: 'get_all_talks', label: 'get_all_talks' },
  { id: 'get_all_workshops', label: 'get_all_workshops' },
  { id: 'search_content', label: 'search_content' },
];

const mcpResponseSchema = z.object({
  content: z
    .array(
      z.object({
        text: z.string(),
        type: z.string(),
      }),
    )
    .optional(),
  isError: z.boolean().optional(),
  uiResource: z
    .object({
      content: z.string(),
      metadata: z
        .object({
          count: z.number().optional(),
          title: z.string().optional(),
        })
        .optional(),
      type: z.string(),
    })
    .optional(),
});

interface PreviewRow {
  id: string;
  primary: string;
  secondary: string;
}

const previewEntrySchema = z
  .object({
    chapters: z
      .array(
        z.object({
          chapter: z.string().optional(),
          focus: z.string().optional(),
        }),
      )
      .optional(),
    frontmatter: z
      .object({
        publishedAt: z.string().optional(),
        title: z.string().optional(),
      })
      .optional(),
    name: z.string().optional(),
    slug: z.string().optional(),
    title: z.string().optional(),
    type: z.string().optional(),
  })
  .passthrough();

function extractPreviewRows(rawJson: string): PreviewRow[] {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    const listResult = z.array(previewEntrySchema).safeParse(parsed);
    if (!listResult.success) {
      return [];
    }
    const rows: PreviewRow[] = [];
    for (const [index, entry] of listResult.data.slice(0, 8).entries()) {
      if (entry.chapters !== undefined) {
        for (const [chapterIndex, chapter] of entry.chapters.entries()) {
          rows.push({
            id: `chapter-${chapterIndex}`,
            primary: chapter.chapter ?? 'Chapter',
            secondary: chapter.focus ?? '',
          });
        }
        continue;
      }
      const title =
        entry.title ??
        entry.frontmatter?.title ??
        entry.name ??
        `Item ${index + 1}`;
      const meta =
        entry.type ?? entry.frontmatter?.publishedAt ?? entry.slug ?? '';
      rows.push({ id: `row-${index}`, primary: title, secondary: meta });
    }
    return rows;
  } catch {
    return [];
  }
}

interface MCPSandboxProps {
  initialJson: string;
  initialTitle: string;
}

export function MCPSandbox({ initialJson, initialTitle }: MCPSandboxProps) {
  const [selectedTool, setSelectedTool] = useState<SandboxTool>(
    'get_profile_snapshot',
  );
  const [searchQuery, setSearchQuery] = useState('MCP');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [responseJson, setResponseJson] = useState<string>(initialJson);
  const [previewTitle, setPreviewTitle] = useState<string>(initialTitle);
  const [previewRows, setPreviewRows] = useState<PreviewRow[]>(() =>
    extractPreviewRows(initialJson),
  );
  const [copied, setCopied] = useState(false);

  async function invokeTool(tool: SandboxTool, queryText: string) {
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch('/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          method: 'tools/call',
          params: {
            name: tool,
            arguments: tool === 'search_content' ? { query: queryText } : {},
          },
        }),
      });
      const raw: unknown = await response.json();
      const parsed = mcpResponseSchema.safeParse(raw);

      if (!response.ok || !parsed.success) {
        setError('Unable to invoke the MCP tool right now.');
        setLoading(false);
        return;
      }

      const textPayload = parsed.data.content?.[0]?.text ?? '{}';
      setResponseJson(textPayload);
      setPreviewTitle(parsed.data.uiResource?.metadata?.title ?? tool);
      setPreviewRows(extractPreviewRows(textPayload));
    } catch {
      setError('Network error while calling /mcp.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="sandbox"
      aria-labelledby="mcp-sandbox-heading"
      className="not-prose grid scroll-mt-24 gap-6 rounded-xl border p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="grid gap-1">
          <h2 className="font-medium" id="mcp-sandbox-heading">
            Live MCP sandbox
          </h2>
          <p className="text-muted-foreground">
            Invoke the real POST /mcp endpoint in your browser.
          </p>
        </div>
        <span className="text-muted-foreground font-mono">POST /mcp</span>
      </div>

      <fieldset
        aria-label="Available MCP tools"
        className="flex min-w-0 flex-wrap gap-2"
      >
        {sandboxTools.map(({ id, label }) => {
          const active = selectedTool === id;
          return (
            <button
              aria-pressed={active}
              className={cn(
                'pressable inline-flex min-h-11 items-center rounded-full border px-4 font-mono',
                active
                  ? 'bg-foreground text-background border-foreground'
                  : 'hover:bg-accent',
              )}
              key={id}
              onClick={() => {
                setSelectedTool(id);
                void invokeTool(id, searchQuery);
              }}
              type="button"
            >
              {label}
            </button>
          );
        })}
      </fieldset>

      {selectedTool === 'search_content' ? (
        <form
          className="flex flex-wrap items-center gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void invokeTool('search_content', searchQuery);
          }}
        >
          <label className="text-muted-foreground font-mono" htmlFor="mcp-q">
            query
          </label>
          <input
            className="focus-visible:bg-muted min-h-11 rounded-xl border bg-transparent px-4 outline-hidden"
            id="mcp-q"
            onChange={(event) => {
              setSearchQuery(event.target.value);
            }}
            type="search"
            value={searchQuery}
          />
          <button
            className="bg-foreground text-background pressable inline-flex min-h-11 items-center rounded-xl px-5"
            type="submit"
          >
            Run search
          </button>
        </form>
      ) : null}

      {error !== null ? <p>{error}</p> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="grid grid-rows-[auto_1fr] overflow-hidden rounded-xl border">
          <div className="bg-muted flex items-center justify-between gap-3 border-b px-4 py-2">
            <span className="text-muted-foreground font-mono">
              Raw JSON payload
            </span>
            <button
              className="hover:bg-accent pressable inline-flex min-h-11 items-center rounded-full px-3"
              onClick={() => {
                if (
                  typeof navigator !== 'undefined' &&
                  navigator.clipboard !== undefined
                ) {
                  void navigator.clipboard
                    .writeText(responseJson)
                    .catch(() => {});
                  setCopied(true);
                }
              }}
              type="button"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="max-h-80 overflow-auto p-4 font-mono whitespace-pre-wrap">
            {loading ? 'Calling /mcp…' : responseJson}
          </pre>
        </div>

        <div className="grid grid-rows-[auto_1fr] overflow-hidden rounded-xl border">
          <div className="bg-muted flex items-center justify-between gap-3 border-b px-4 py-2">
            <span className="text-muted-foreground font-mono">
              Structured UI preview
            </span>
            <span className="text-muted-foreground">uiResource</span>
          </div>
          <div className="grid max-h-80 content-start gap-3 overflow-auto p-4">
            <p className="font-medium">{previewTitle}</p>
            {loading ? (
              <p className="text-muted-foreground">Loading…</p>
            ) : previewRows.length === 0 ? (
              <p className="text-muted-foreground">No matching items.</p>
            ) : (
              <ul className="grid border-b">
                {previewRows.map((row) => (
                  <li
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t py-3"
                    key={row.id}
                  >
                    <span>{row.primary}</span>
                    <span className="text-muted-foreground">
                      {row.secondary}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
