'use client';

import { useState } from 'react';

import { freedivingDisciplines, freedivingSpots } from '@/lib/site-content';
import { cn } from '@/lib/utils';

type LogTab = 'disciplines' | 'spots';

export function DiveLog() {
  const [tab, setTab] = useState<LogTab>('disciplines');
  const entries =
    tab === 'disciplines' ? freedivingDisciplines : freedivingSpots;

  return (
    <section
      aria-labelledby="log-heading"
      className="grid scroll-mt-28 gap-6 border-t pt-8"
      id="log"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h2 className="font-medium" id="log-heading">
            Dive log
          </h2>
          <p className="text-muted-foreground">
            Disciplines practiced and places returned to.
          </p>
        </div>
        <fieldset
          aria-label="Dive log view"
          className="flex min-w-0 flex-wrap gap-2"
        >
          <button
            aria-pressed={tab === 'disciplines'}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
              tab === 'disciplines'
                ? 'bg-foreground text-background border-foreground'
                : 'hover:bg-accent',
            )}
            onClick={() => {
              setTab('disciplines');
            }}
            type="button"
          >
            Disciplines
          </button>
          <button
            aria-pressed={tab === 'spots'}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
              tab === 'spots'
                ? 'bg-foreground text-background border-foreground'
                : 'hover:bg-accent',
            )}
            onClick={() => {
              setTab('spots');
            }}
            type="button"
          >
            Dive spots
          </button>
        </fieldset>
      </div>

      <ul className="grid border-b">
        {entries.map((entry) => (
          <li
            className="grid gap-2 border-t py-4 md:flex md:items-baseline md:justify-between md:gap-6"
            key={entry.code + entry.name}
          >
            <div className="flex items-baseline gap-4 md:w-72 md:shrink-0">
              <span className="text-muted-foreground w-14 shrink-0 font-mono">
                {entry.code}
              </span>
              <span className="font-medium">{entry.name}</span>
            </div>
            <p className="text-muted-foreground min-w-0 flex-1">
              {entry.detail}
            </p>
            <span className="text-muted-foreground shrink-0">{entry.meta}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
