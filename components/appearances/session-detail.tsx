import type { ReactNode } from 'react';

import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';

import { cn } from '@/lib/utils';

import { TagCloud } from '../ui/elements/tag-cloud';
import { Container } from '../ui/layout/container';
import { Link } from '../ui/link/link';
import { H1 } from '../ui/typography/h1';
import { H2 } from '../ui/typography/h2';

interface SessionLink {
  href: string;
  label: string;
}

interface SessionHighlights {
  title: string;
  items: { title: string; description: string }[];
}

interface SessionDetailProps {
  children: ReactNode;
  appearances: ReactNode;
  kind: 'Talk' | 'Workshop';
  highlights?: SessionHighlights;
  primary?: SessionLink;
  resources: SessionLink[];
  summary?: string;
  tags: string[];
  title: string;
  visual?: ReactNode;
}

export function SessionDetail({
  appearances,
  children,
  highlights,
  kind,
  primary,
  resources,
  summary,
  tags,
  title,
  visual,
}: SessionDetailProps) {
  const isTalk = kind === 'Talk';
  const hasSidebar = resources.length > 0 || tags.length > 0;

  return (
    <Container className="space-y-12">
      <header className="space-y-4">
        <Link
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-2"
          href={isTalk ? '/talks' : '/workshops'}
        >
          <ArrowLeft aria-hidden className="size-4" />
          {isTalk ? 'All talks' : 'All workshops'}
        </Link>
        <div
          className={cn(
            'border-border grid overflow-hidden rounded-[2rem] border bg-neutral-50 dark:bg-neutral-950',
            visual === undefined ? undefined : 'lg:grid-cols-2',
          )}
        >
          <div className="flex min-w-0 flex-col items-start justify-center gap-4 p-6 sm:p-9 lg:p-11">
            <p className="flex items-center gap-2 font-medium text-teal-800 dark:text-teal-300">
              <span aria-hidden className="size-2 rounded-full bg-current" />
              {kind}
            </p>
            <H1>{title}</H1>
            {summary === undefined ? null : (
              <p className="text-muted-foreground max-w-[44ch] leading-relaxed">
                {summary}
              </p>
            )}
            {primary === undefined && highlights === undefined ? null : (
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                {primary === undefined ? null : (
                  <Link
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal-900 px-4 font-medium text-white hover:bg-teal-800 dark:bg-teal-200 dark:text-teal-950 dark:hover:bg-teal-100"
                    href={primary.href}
                  >
                    {primary.label}
                    <ArrowUpRight aria-hidden className="size-4" />
                  </Link>
                )}
                {highlights === undefined ? null : (
                  <Link
                    className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-2 px-2"
                    href="#highlights"
                  >
                    {highlights.title}
                    <ArrowDownRight aria-hidden className="size-4" />
                  </Link>
                )}
              </div>
            )}
          </div>
          {visual}
        </div>
      </header>

      {highlights === undefined ? null : (
        <section aria-labelledby="highlights" className="space-y-4">
          <H2 id="highlights" className="scroll-mt-24">
            {highlights.title}
          </H2>
          <ul className="grid gap-3 md:grid-cols-3">
            {highlights.items.map(({ title: itemTitle, description }) => (
              <li
                className="border-border space-y-2 rounded-2xl border p-5"
                key={itemTitle}
              >
                <p className="font-medium">{itemTitle}</p>
                <p className="text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12">
        <section
          aria-labelledby="session-overview"
          className="min-w-0 space-y-4"
        >
          <H2 id="session-overview">About the {kind.toLowerCase()}</H2>
          <div className="prose prose-neutral dark:prose-invert">
            {children}
          </div>
        </section>
        {hasSidebar ? (
          <div className="border-border grid min-w-0 gap-6 rounded-[1.5rem] border bg-neutral-50 p-5 sm:p-6 dark:bg-neutral-950">
            {resources.length === 0 ? null : (
              <section aria-labelledby="session-materials">
                <H2 id="session-materials">Resources</H2>
                <ul className="divide-border mt-2 divide-y">
                  {resources.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        className="text-muted-foreground hover:text-foreground flex min-h-11 items-center justify-between gap-3 py-2"
                        href={href}
                      >
                        {label}
                        {href.startsWith('http') ? (
                          <ArrowUpRight
                            aria-hidden
                            className="size-4 shrink-0"
                          />
                        ) : (
                          <ChevronRight
                            aria-hidden
                            className="size-4 shrink-0"
                          />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {tags.length === 0 ? null : (
              <section aria-labelledby="session-topics" className="space-y-3">
                <H2 id="session-topics">Topics</H2>
                <TagCloud tags={tags} />
              </section>
            )}
          </div>
        ) : null}
      </div>
      {appearances}
    </Container>
  );
}
