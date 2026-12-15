'use client';

import type { FormEvent, ReactNode } from 'react';

import {
  ArrowUp,
  Check,
  CodeXml,
  Dices,
  Link2,
  LoaderCircle,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import type { SectionId } from '@/lib/remix';

import {
  availableSections,
  matchSections,
  presets,
  promptLimit,
  readRemix,
  remixResult,
} from '@/lib/remix';
import { cn } from '@/lib/utils';

interface Selection {
  sections: SectionId[];
  source: 'preset' | 'shared' | 'ai' | 'local' | 'shuffle';
  tokens?: number;
  model?: string;
  duration?: number;
}

interface RemixProps {
  children: ReactNode;
  stories: Record<string, ReactNode>;
}

const shufflePrompt = 'Pick three stories for me';

const sourceNames = {
  preset: 'Instant preset',
  shared: 'Shared layout',
  ai: 'AI selection',
  local: 'Local topic matching',
  shuffle: 'Random selection',
};

const toolStyle =
  'hover:text-foreground inline-flex min-h-11 items-center gap-2 rounded-lg px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600';
const chipStyle =
  'bg-background hover:border-foreground/50 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-1.5 py-1 sm:px-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600';

function RemixTools({ selection }: { selection: Selection }) {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState<string | null>(null);

  async function copyLink() {
    const url = new URL('/', window.location.origin);
    url.searchParams.set('remix', selection.sections.join('.'));
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch {
      setManualLink(url.href);
    }
  }

  return (
    <div className="text-muted-foreground flex flex-wrap items-start gap-x-3">
      <details className="group/details contents">
        <summary
          className={cn(
            toolStyle,
            'group-open/details:text-foreground cursor-pointer list-none [&::-webkit-details-marker]:hidden',
          )}
        >
          <CodeXml aria-hidden="true" className="size-4" />
          Under the hood
        </summary>
        <div className="bg-muted order-last mt-2 grid w-full min-w-0 gap-4 rounded-xl p-5 md:grid-cols-2">
          <div className="grid content-start gap-2">
            <h3 className="text-foreground font-medium">
              {sourceNames[selection.source]}
            </h3>
            <p>
              {selection.source === 'ai'
                ? 'The model chose the order. The text, images and links come from my site.'
                : 'This layout uses existing sections of my site. The first one gets the spotlight.'}
            </p>
            {selection.model !== undefined && (
              <p className="font-mono break-all">{selection.model}</p>
            )}
            {selection.duration !== undefined && (
              <p className="tabular-nums">
                {selection.duration} ms
                {selection.tokens !== undefined &&
                  ` · ${selection.tokens} tokens`}
              </p>
            )}
          </div>
          <pre className="text-foreground bg-background overflow-auto rounded-lg p-4 font-mono whitespace-pre-wrap">
            {JSON.stringify({ sections: selection.sections }, null, 2)}
          </pre>
        </div>
      </details>
      <button className={toolStyle} onClick={copyLink} type="button">
        {copied ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Link2 aria-hidden="true" className="size-4" />
        )}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
      </button>
      {manualLink !== null && (
        <input
          aria-label="Remix link"
          className="w-full min-w-0 rounded-lg border p-3"
          onFocus={(event) => event.currentTarget.select()}
          readOnly
          value={manualLink}
        />
      )}
    </div>
  );
}

function surprise() {
  const pool = [...availableSections];
  const sections: SectionId[] = [];
  while (sections.length < 3 && pool.length > 0) {
    const [next] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    if (next !== undefined) {
      sections.push(next);
    }
  }
  return sections;
}

export function Remix({ children, stories }: RemixProps) {
  // Undefined until the browser has restored the URL, null for the original page.
  const [selection, setSelection] = useState<Selection | null>();
  const [prompt, setPrompt] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLElement>(null);
  const text = prompt.trim();
  const suggestion = presets.find((preset) => preset.prompt === text);
  const custom =
    text !== '' && suggestion === undefined && text !== shufflePrompt;

  useEffect(() => {
    function restore() {
      request.current?.abort();
      const sections = readRemix(
        new URLSearchParams(window.location.search).get('remix'),
      );
      setSelection(sections.length > 0 ? { sections, source: 'shared' } : null);
      setPending(false);
      setMessage('');
      const preset = presets.find(
        (item) => item.sections.join('.') === sections.join('.'),
      );
      setPrompt(preset?.prompt ?? '');
    }
    restore();
    window.addEventListener('popstate', restore);
    return () => {
      request.current?.abort();
      window.removeEventListener('popstate', restore);
    };
  }, []);

  function apply(next: Selection | null, nextPrompt = '') {
    request.current?.abort();
    const url = new URL(window.location.href);
    url.hash = '';
    if (next === null) {
      url.searchParams.delete('remix');
      input.current?.focus({ preventScroll: true });
    } else {
      url.searchParams.set('remix', next.sections.join('.'));
      if (
        panel.current !== null &&
        panel.current.getBoundingClientRect().top > 130
      ) {
        panel.current.scrollIntoView({
          block: 'start',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'instant'
            : 'smooth',
        });
      }
    }
    if (url.href !== window.location.href) {
      window.history.pushState(null, '', url);
    }
    setSelection(next);
    setPending(false);
    setPrompt(nextPrompt);
    setMessage('');
  }

  function choosePreset(preset: (typeof presets)[number]) {
    apply({ sections: preset.sections, source: 'preset' }, preset.prompt);
  }

  function shuffle() {
    apply({ sections: surprise(), source: 'shuffle' }, shufflePrompt);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (text === '' || pending) {
      input.current?.focus();
      return;
    }
    if (suggestion !== undefined) {
      choosePreset(suggestion);
      return;
    }
    if (text === shufflePrompt) {
      shuffle();
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setMessage('');
    const current = selection?.sections ?? [];
    const start = performance.now();
    try {
      const response = await fetch('/api/remix', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt: text, current }),
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(12_000),
        ]),
      });
      if (response.status === 200) {
        const result = remixResult.safeParse(await response.json());
        if (result.success && !controller.signal.aborted) {
          apply({
            ...result.data,
            duration: Math.round(performance.now() - start),
          });
          return;
        }
      }
    } catch {
      // The local matcher also works offline.
    }
    if (controller.signal.aborted) {
      return;
    }
    const sections = matchSections(text, current);
    if (sections.length === 0) {
      setMessage(
        'I couldn’t match that to a section. Try a topic like MCP, speaking or freediving.',
      );
      setPending(false);
      return;
    }
    apply({ sections, source: 'local' });
  }

  const active = selection?.sections.join('.');
  return (
    <div className="space-y-8">
      <section
        ref={panel}
        aria-labelledby="remix-heading"
        className="remix-panel bg-muted/50 relative isolate grid scroll-mt-24 gap-5 rounded-2xl border border-teal-800/20 p-4 sm:p-6 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-8 lg:p-7 dark:border-teal-200/16"
      >
        <div className="grid gap-2">
          <h2
            className="flex items-center gap-2.5 pr-9 font-medium sm:pr-0"
            id="remix-heading"
          >
            <Shuffle
              aria-hidden="true"
              className="size-5 text-teal-700 dark:text-teal-300"
            />
            Remix my website
          </h2>
          <p className="text-muted-foreground max-w-sm text-pretty">
            Tell me what you’re here for and I’ll rearrange this page.
          </p>
        </div>
        <fieldset
          disabled={selection === undefined}
          className="grid min-w-0 gap-3"
        >
          <form method="post" onSubmit={submit} className="grid gap-2">
            <div className="bg-background flex min-w-0 items-center rounded-2xl border p-1.5 pl-4 shadow-xs focus-within:ring-2 focus-within:ring-teal-600">
              <input
                aria-label="What would you like to see?"
                aria-describedby={custom ? 'remix-help' : undefined}
                autoComplete="off"
                className="placeholder:text-muted-foreground min-h-11 min-w-0 flex-1 bg-transparent pr-2 outline-none"
                maxLength={promptLimit}
                name="interest"
                onChange={(event) => {
                  setPrompt(event.target.value);
                  setMessage('');
                }}
                placeholder={
                  selection === null || selection === undefined
                    ? 'Show me how you use AI…'
                    : 'Add a topic or refine this mix…'
                }
                readOnly={pending}
                ref={input}
                required
                value={prompt}
              />
              <button
                aria-label="Remix this page"
                type="submit"
                disabled={pending}
                className="bg-foreground text-background inline-flex size-11 shrink-0 items-center justify-center rounded-xl transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
              >
                {pending ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-5 motion-safe:animate-spin"
                  />
                ) : (
                  <ArrowUp aria-hidden="true" className="size-5" />
                )}
              </button>
            </div>
            <p
              className="text-muted-foreground text-pretty"
              hidden={!custom}
              id="remix-help"
            >
              Custom requests use AI via Vercel and Amazon. Leave out personal
              details.
            </p>
          </form>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active === preset.sections.join('.')}
                className={cn(
                  chipStyle,
                  'aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background',
                )}
                onClick={() => choosePreset(preset)}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              aria-label="Surprise me"
              title="Surprise me"
              className={cn(
                chipStyle,
                'max-sm:absolute max-sm:top-2 max-sm:right-2 max-sm:size-11 max-sm:border-none max-sm:bg-transparent',
              )}
              onClick={shuffle}
            >
              <Dices aria-hidden="true" className="size-4" />
              <span className="max-sm:sr-only lg:max-xl:sr-only">
                Surprise me
              </span>
            </button>
          </div>
          <output
            className={cn(
              'text-muted-foreground',
              !pending && message === '' && 'sr-only',
            )}
          >
            {pending
              ? 'Remixing…'
              : message ||
                (selection !== null && selection !== undefined
                  ? `Showing ${selection.sections.length} selected sections`
                  : 'Showing the original page')}
          </output>
        </fieldset>
      </section>
      {selection === null || selection === undefined ? (
        children
      ) : (
        <section aria-label="Remixed portfolio" className="grid min-w-0 gap-4">
          <div className="flex flex-wrap items-start justify-between gap-x-2">
            <div className="flex min-h-11 flex-wrap items-center gap-x-3">
              <h2 className="font-medium">
                {selection.source === 'local'
                  ? 'Matched by topic'
                  : 'Your remix'}
              </h2>
              <button
                className={cn(toolStyle, 'text-muted-foreground')}
                type="button"
                onClick={() => apply(null)}
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                Reset
              </button>
            </div>
            <RemixTools key={active} selection={selection} />
          </div>
          <div
            key={active}
            className={cn(
              'motion-safe:animate-remix grid gap-4',
              selection.sections.length === 2 ||
                selection.sections.includes('skills')
                ? 'grid-cols-1 md:[&>a]:grid-cols-2 md:[&>a]:items-center'
                : [
                    'md:grid-cols-2',
                    selection.sections.length === 4 && 'lg:grid-cols-3',
                  ],
            )}
          >
            {selection.sections.map((id) => stories[id])}
          </div>
        </section>
      )}
    </div>
  );
}
