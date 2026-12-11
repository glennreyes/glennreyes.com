'use client';

import { useState } from 'react';

import { formatDurationClock } from '@/lib/running';
import { hyroxStations, hyroxSummary } from '@/lib/site-content';
import { cn } from '@/lib/utils';

type LedgerMode = 'baseline' | 'target';

const widthSteps = [
  'w-2/12',
  'w-3/12',
  'w-4/12',
  'w-5/12',
  'w-6/12',
  'w-7/12',
  'w-8/12',
  'w-9/12',
  'w-10/12',
  'w-11/12',
  'w-full',
] as const;

function getWidthClass(seconds: number, maxSeconds: number): string {
  if (maxSeconds <= 0) {
    return 'w-2/12';
  }
  const index = Math.min(
    widthSteps.length - 1,
    Math.max(0, Math.round((seconds / maxSeconds) * (widthSteps.length - 1))),
  );
  return widthSteps[index] ?? 'w-2/12';
}

export function HyroxLedger() {
  const [mode, setMode] = useState<LedgerMode>('baseline');
  const [expandedId, setExpandedId] = useState<string | null>('sled-pull');

  const maxSeconds = Math.max(
    ...hyroxStations.map((station) => station.baselineSeconds),
  );
  const stationTotalSeconds = hyroxStations.reduce(
    (sum, station) =>
      sum +
      (mode === 'baseline' ? station.baselineSeconds : station.targetSeconds),
    0,
  );
  const runTotalSeconds =
    mode === 'baseline'
      ? hyroxSummary.baseline.runSeconds
      : hyroxSummary.target.runSeconds;
  const roxzoneSeconds =
    mode === 'baseline'
      ? hyroxSummary.baseline.roxzoneSeconds
      : hyroxSummary.target.roxzoneSeconds;
  const finishSeconds =
    mode === 'baseline'
      ? hyroxSummary.baseline.finishSeconds
      : stationTotalSeconds + runTotalSeconds + roxzoneSeconds;

  return (
    <section aria-labelledby="station-ledger" className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h2 className="font-medium" id="station-ledger">
            8-station benchmark ledger
          </h2>
          <p className="text-muted-foreground">
            {mode === 'baseline'
              ? `${hyroxSummary.baseline.event} · ${hyroxSummary.baseline.division} (#${hyroxSummary.baseline.rankAgeGroup} AG, #${hyroxSummary.baseline.rankOverall} M/W).`
              : 'Next race is on the calendar (location under wraps). Aiming for 6:00/km runs and a sub-1:25 finish.'}
          </p>
        </div>
        <fieldset
          aria-label="Split view"
          className="flex min-w-0 flex-wrap gap-2"
        >
          <button
            aria-pressed={mode === 'baseline'}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
              mode === 'baseline'
                ? 'bg-foreground text-background border-foreground'
                : 'hover:bg-accent',
            )}
            onClick={() => {
              setMode('baseline');
            }}
            type="button"
          >
            Barcelona Doubles Mixed
          </button>
          <button
            aria-pressed={mode === 'target'}
            className={cn(
              'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
              mode === 'target'
                ? 'bg-foreground text-background border-foreground'
                : 'hover:bg-accent',
            )}
            onClick={() => {
              setMode('target');
            }}
            type="button"
          >
            Next target
          </button>
        </fieldset>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">
            {mode === 'baseline' ? 'Official finish' : 'Target finish'}
          </span>
          <span className="font-medium tabular-nums">
            {formatDurationClock(finishSeconds)}
          </span>
        </li>
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">
            {mode === 'baseline' ? '8 × 1 km runs' : '8 × 1 km @ 6:00/km'}
          </span>
          <span className="font-medium tabular-nums">
            {formatDurationClock(runTotalSeconds)}
          </span>
        </li>
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">8 workout stations</span>
          <span className="font-medium tabular-nums">
            {formatDurationClock(stationTotalSeconds)}
          </span>
        </li>
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">Roxzone</span>
          <span className="font-medium tabular-nums">
            {formatDurationClock(roxzoneSeconds)}
          </span>
        </li>
      </ul>

      <ul className="grid border-b">
        {hyroxStations.map((station) => {
          const seconds =
            mode === 'baseline'
              ? station.baselineSeconds
              : station.targetSeconds;
          const deltaSeconds = station.targetSeconds - station.baselineSeconds;
          const expanded = expandedId === station.id;

          return (
            <li className="border-t" key={station.id}>
              <button
                aria-expanded={expanded}
                className={cn(
                  'hover:bg-muted focus-visible:bg-muted flex min-h-14 w-full items-center gap-4 px-3 py-3 text-left transition-colors',
                  expanded && 'bg-muted',
                )}
                onClick={() => {
                  setExpandedId((current) =>
                    current === station.id ? null : station.id,
                  );
                }}
                type="button"
              >
                <span className="text-muted-foreground w-8 shrink-0 tabular-nums">
                  {station.order}
                </span>
                <span className="min-w-0 flex-1">
                  {station.name}{' '}
                  <span className="text-muted-foreground">
                    · {station.distance}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="bg-border relative hidden h-2.5 w-44 shrink-0 overflow-hidden rounded-full md:block"
                >
                  {mode === 'target' ? (
                    <>
                      <span
                        className={cn(
                          'bg-foreground/25 absolute inset-y-0 left-0 rounded-full transition-all',
                          getWidthClass(station.baselineSeconds, maxSeconds),
                        )}
                      />
                      <span
                        className={cn(
                          'bg-foreground absolute inset-y-0 left-0 rounded-full transition-all',
                          getWidthClass(station.targetSeconds, maxSeconds),
                        )}
                      />
                    </>
                  ) : (
                    <span
                      className={cn(
                        'bg-foreground block h-full rounded-full transition-all',
                        getWidthClass(seconds, maxSeconds),
                      )}
                    />
                  )}
                </span>
                <span
                  className={cn(
                    'w-16 shrink-0 text-right tabular-nums',
                    mode === 'target'
                      ? 'text-foreground'
                      : 'text-muted-foreground hidden md:block',
                  )}
                >
                  {mode === 'target' ? `${deltaSeconds}s` : 'split'}
                </span>
                <span className="w-16 shrink-0 text-right font-medium tabular-nums">
                  {formatDurationClock(seconds)}
                </span>
              </button>
              {expanded ? (
                <div className="bg-muted/60 grid gap-2 px-4 py-4 md:pl-14">
                  <p>{station.note}</p>
                  <p className="text-muted-foreground tabular-nums">
                    Barcelona {formatDurationClock(station.baselineSeconds)} →
                    Target {formatDurationClock(station.targetSeconds)} (
                    {deltaSeconds}s)
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {mode === 'baseline' ? (
        <p className="text-muted-foreground tabular-nums">
          {hyroxSummary.baseline.penaltyNote} · Best run lap{' '}
          {formatDurationClock(hyroxSummary.baseline.bestRunSeconds)}.
        </p>
      ) : null}
    </section>
  );
}
