import type { ReactNode } from 'react';

import {
  ArrowDownRight,
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';

import type {
  SessionDiagram,
  SessionEditorial,
  SessionResource,
} from '@/lib/speaking-content';

import { sessionDuration } from '@/lib/current-sessions';
import { cn } from '@/lib/utils';

import { TagCloud } from '../ui/elements/tag-cloud';
import { Page } from '../ui/layout/page';
import { Link } from '../ui/link/link';
import { H1 } from '../ui/typography/h1';
import { H2 } from '../ui/typography/h2';

interface SessionDetailProps {
  appearances: ReactNode;
  children: ReactNode;
  current: boolean;
  editorial?: SessionEditorial;
  highlightsTitle: string;
  kind: 'Talk' | 'Workshop';
  primary?: SessionResource;
  resources: SessionResource[];
  slug: string;
  summary?: string;
  tags: string[];
  title: string;
  visual?: ReactNode;
}

function SessionDiagramVisual({ caption, steps }: SessionDiagram) {
  return (
    <figure className="flex flex-col items-center justify-center gap-4 bg-teal-50/80 p-5 text-teal-950 sm:p-8 dark:bg-teal-950/45 dark:text-teal-50">
      <ol className="grid w-full max-w-md gap-2">
        {steps.map(({ title, description }, index) => (
          <li className="grid justify-items-center gap-2" key={title}>
            {index === 0 ? null : (
              <ArrowDown
                aria-hidden
                className="size-4 text-teal-800 dark:text-teal-300"
              />
            )}
            <div className="flex w-full flex-col gap-x-4 rounded-2xl border border-teal-800/20 bg-white px-4 py-2.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between dark:border-teal-100/20 dark:bg-black">
              <p className="font-medium">{title}</p>
              <p className="text-muted-foreground">{description}</p>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="text-center text-teal-800 dark:text-teal-300">
        {caption}
      </figcaption>
    </figure>
  );
}

export function SessionDetail({
  appearances,
  children,
  current,
  editorial,
  highlightsTitle,
  kind,
  primary,
  resources,
  slug,
  summary,
  tags,
  title,
  visual,
}: SessionDetailProps) {
  const isTalk = kind === 'Talk';
  const description = editorial?.summary ?? summary;
  const highlights = editorial?.highlights ?? [];
  const diagram = editorial?.visual;
  const companion = editorial?.companion;
  const prerequisites = editorial?.prerequisites;
  const primaryLink = primary ?? editorial?.resources?.[0];
  const illustration =
    visual ??
    (diagram === undefined ? undefined : <SessionDiagramVisual {...diagram} />);
  const resourceLinks = new Map(
    [...resources, ...(editorial?.resources ?? [])].map(({ href, label }) => [
      href,
      label,
    ]),
  );
  const hasSidebar =
    companion !== undefined || resourceLinks.size > 0 || tags.length > 0;

  return (
    <Page>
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
            illustration === undefined ? undefined : 'lg:grid-cols-2',
          )}
        >
          <div className="flex min-w-0 flex-col items-start justify-center gap-4 p-6 sm:p-9 lg:p-11">
            <p className="flex items-center gap-2 font-medium text-teal-800 dark:text-teal-300">
              <span aria-hidden className="size-2 rounded-full bg-current" />
              {current
                ? `${kind} · ${sessionDuration[kind]} · 2027`
                : `Past ${kind.toLowerCase()}`}
            </p>
            <H1 titleHref={`/${isTalk ? 'talks' : 'workshops'}/${slug}`}>
              {title}
            </H1>
            {description === undefined ? null : (
              <p className="text-muted-foreground max-w-[44ch] leading-relaxed">
                {description}
              </p>
            )}
            {primaryLink === undefined && highlights.length === 0 ? null : (
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                {primaryLink === undefined ? null : (
                  <Link
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-teal-900 px-4 font-medium text-white hover:bg-teal-800 dark:bg-teal-200 dark:text-teal-950 dark:hover:bg-teal-100"
                    href={primaryLink.href}
                  >
                    {primaryLink.label}
                    {primaryLink.href.startsWith('http') ? (
                      <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                    ) : (
                      <ChevronRight aria-hidden className="size-4 shrink-0" />
                    )}
                  </Link>
                )}
                {highlights.length === 0 ? null : (
                  <Link
                    className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-2 px-2"
                    href="#highlights"
                  >
                    {highlightsTitle}
                    <ArrowDownRight aria-hidden className="size-4" />
                  </Link>
                )}
              </div>
            )}
          </div>
          {illustration}
        </div>
      </header>

      {highlights.length === 0 ? null : (
        <section aria-labelledby="highlights" className="space-y-4">
          <H2 id="highlights" className="scroll-mt-24">
            {highlightsTitle}
          </H2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map(
              ({ title: itemTitle, description: itemDescription }) => (
                <li
                  className="border-border space-y-2 rounded-2xl border p-5 sm:max-lg:odd:last:col-span-full"
                  key={itemTitle}
                >
                  <p className="font-medium">{itemTitle}</p>
                  <p className="text-muted-foreground leading-relaxed">
                    {itemDescription}
                  </p>
                </li>
              ),
            )}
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
          {prerequisites === undefined ? null : (
            <>
              <H2 className="pt-4">Prerequisites</H2>
              <p className="text-muted-foreground max-w-prose leading-relaxed">
                {prerequisites}
              </p>
            </>
          )}
        </section>
        {hasSidebar ? (
          <div className="border-border grid min-w-0 gap-6 rounded-[1.5rem] border bg-neutral-50 p-5 sm:p-6 dark:bg-neutral-950">
            {companion === undefined ? null : (
              <section aria-labelledby="session-companion">
                <H2 id="session-companion">
                  {isTalk ? 'Companion workshop' : 'Companion talk'}
                </H2>
                <Link
                  className="flex min-h-11 items-center justify-between gap-3 py-2 text-teal-800 hover:underline dark:text-teal-300"
                  href={companion.href}
                >
                  {companion.label}
                  <ChevronRight aria-hidden className="size-4 shrink-0" />
                </Link>
              </section>
            )}
            {resourceLinks.size === 0 ? null : (
              <section aria-labelledby="session-materials">
                <H2 id="session-materials">Resources</H2>
                <ul className="divide-border mt-2 divide-y">
                  {Array.from(resourceLinks, ([href, label]) => (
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
    </Page>
  );
}
