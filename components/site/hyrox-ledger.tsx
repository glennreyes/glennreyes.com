'use client';

import { useState } from 'react';

import { formatDurationClock } from '@/lib/running';
import { hyroxStations, hyroxSummary } from '@/lib/site-content';
import { cn } from '@/lib/utils';

type LedgerMode = 'baseline' | 'target';

type SegmentKind = 'run' | 'station' | 'roxzone';

interface LedgerSegment {
  id: string;
  kind: SegmentKind;
  order: string;
  name: string;
  detail: string;
  baselineSeconds: number;
  targetSeconds: number;
  note?: string;
}

const widthSteps = [
  'w-1/12',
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
    return 'w-1/12';
  }
  const index = Math.min(
    widthSteps.length - 1,
    Math.max(0, Math.round((seconds / maxSeconds) * (widthSteps.length - 1))),
  );
  return widthSteps[index] ?? 'w-1/12';
}

function formatDelta(seconds: number): string {
  if (seconds > 0) {
    return `+${seconds}s`;
  }
  return `${seconds}s`;
}

function buildSegments(): LedgerSegment[] {
  const { runSplitSeconds } = hyroxSummary.baseline;
  const { runSplitSeconds: targetRuns } = hyroxSummary.target;
  const segments = hyroxStations.flatMap((station, index): LedgerSegment[] => {
    const runSeconds = runSplitSeconds[index] ?? 0;
    return [
      {
        id: `run-${index + 1}`,
        kind: 'run',
        order: `R${index + 1}`,
        name: `Run ${index + 1}`,
        detail: '1 km',
        baselineSeconds: runSeconds,
        targetSeconds: targetRuns[index] ?? runSeconds,
      },
      {
        id: station.id,
        kind: 'station',
        order: station.order,
        name: station.name,
        detail: station.distance,
        baselineSeconds: station.baselineSeconds,
        targetSeconds: station.targetSeconds,
        note: station.note,
      },
    ];
  });
  segments.push({
    id: 'roxzone',
    kind: 'roxzone',
    order: 'RZ',
    name: 'Roxzone',
    detail: 'all transitions',
    baselineSeconds: hyroxSummary.baseline.roxzoneSeconds,
    targetSeconds: hyroxSummary.target.roxzoneSeconds,
  });
  return segments;
}

const segments = buildSegments();

function sumSeconds(kind: SegmentKind, mode: LedgerMode): number {
  return segments
    .filter((segment) => segment.kind === kind)
    .reduce(
      (sum, segment) =>
        sum +
        (mode === 'baseline' ? segment.baselineSeconds : segment.targetSeconds),
      0,
    );
}

export function HyroxLedger() {
  const [mode, setMode] = useState<LedgerMode>('baseline');
  const [expandedId, setExpandedId] = useState<string | null>('sled-pull');

  const maxSeconds = Math.max(
    ...segments
      .filter((segment) => segment.kind !== 'roxzone')
      .map((segment) =>
        Math.max(segment.baselineSeconds, segment.targetSeconds),
      ),
  );
  const runTotalSeconds =
    mode === 'baseline'
      ? hyroxSummary.baseline.runTotalSeconds
      : sumSeconds('run', mode);
  const stationTotalSeconds = sumSeconds('station', mode);
  const roxzoneSeconds = sumSeconds('roxzone', mode);
  const finishSeconds =
    mode === 'baseline'
      ? hyroxSummary.baseline.finishSeconds
      : runTotalSeconds + stationTotalSeconds + roxzoneSeconds;

  return (
    <section aria-labelledby="station-ledger" className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h2 className="font-medium" id="station-ledger">
            Race splits
          </h2>
          <p className="text-muted-foreground">
            {mode === 'baseline'
              ? `${hyroxSummary.baseline.event} · ${hyroxSummary.baseline.division} (#${hyroxSummary.baseline.rankAgeGroup} AG, #${hyroxSummary.baseline.rankOverall} M/W).`
              : 'Next race is on the calendar (location under wraps). I’m aiming for under 1:20 with steadier runs, faster stations, and less time in the Roxzone.'}
          </p>
        </div>
        <fieldset
          aria-label="Split view"
          className="flex min-w-0 flex-wrap gap-2"
        >
          <button
            aria-pressed={mode === 'baseline'}
            className={cn(
              'pressable inline-flex min-h-11 items-center rounded-full border px-4',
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
              'pressable inline-flex min-h-11 items-center rounded-full border px-4',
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
            {mode === 'baseline' ? '8 × 1 km runs' : '8 × 1 km, 6:15–6:30/km'}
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
        {segments.map((segment) => {
          const seconds =
            mode === 'baseline'
              ? segment.baselineSeconds
              : segment.targetSeconds;
          const deltaSeconds = segment.targetSeconds - segment.baselineSeconds;
          const expandable = segment.note !== undefined;
          const expanded = expandable && expandedId === segment.id;
          const barSeconds = Math.min(seconds, maxSeconds);
          const rowContent = (
            <>
              <span className="text-muted-foreground w-8 shrink-0 tabular-nums">
                {segment.order}
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1',
                  segment.kind === 'station' ? '' : 'text-muted-foreground',
                )}
              >
                {segment.name}{' '}
                <span className="text-muted-foreground">
                  · {segment.detail}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'bg-border relative hidden h-2.5 w-44 shrink-0 overflow-hidden rounded-full md:block',
                  segment.kind === 'roxzone' && 'invisible',
                )}
              >
                {mode === 'target' ? (
                  <>
                    <span
                      className={cn(
                        'bg-foreground/25 absolute inset-y-0 left-0 rounded-full transition-all',
                        getWidthClass(
                          Math.min(segment.baselineSeconds, maxSeconds),
                          maxSeconds,
                        ),
                      )}
                    />
                    <span
                      className={cn(
                        'absolute inset-y-0 left-0 rounded-full transition-all',
                        segment.kind === 'run'
                          ? 'bg-foreground/60'
                          : 'bg-foreground',
                        getWidthClass(barSeconds, maxSeconds),
                      )}
                    />
                  </>
                ) : (
                  <span
                    className={cn(
                      'block h-full rounded-full transition-all',
                      segment.kind === 'run'
                        ? 'bg-foreground/60'
                        : 'bg-foreground',
                      getWidthClass(barSeconds, maxSeconds),
                    )}
                  />
                )}
              </span>
              {mode === 'target' ? (
                <span className="w-16 shrink-0 text-right tabular-nums">
                  {formatDelta(deltaSeconds)}
                </span>
              ) : null}
              <span className="w-16 shrink-0 text-right font-medium tabular-nums">
                {formatDurationClock(seconds)}
              </span>
            </>
          );

          return (
            <li
              className={cn(
                'border-t',
                segment.kind === 'roxzone' && 'border-t-foreground/40',
              )}
              key={segment.id}
            >
              {expandable ? (
                <button
                  aria-expanded={expanded}
                  className={cn(
                    'hover:bg-muted focus-visible:bg-muted flex min-h-14 w-full items-center gap-4 px-3 py-3 text-left transition-colors',
                    expanded && 'bg-muted',
                  )}
                  onClick={() => {
                    setExpandedId((current) =>
                      current === segment.id ? null : segment.id,
                    );
                  }}
                  type="button"
                >
                  {rowContent}
                </button>
              ) : (
                <div className="flex min-h-12 w-full items-center gap-4 px-3 py-2">
                  {rowContent}
                </div>
              )}
              {expanded ? (
                <div className="bg-muted/60 grid gap-2 px-4 py-4 md:pl-14">
                  <p>{segment.note}</p>
                  <p className="text-muted-foreground tabular-nums">
                    Barcelona {formatDurationClock(segment.baselineSeconds)} →
                    Target {formatDurationClock(segment.targetSeconds)} (
                    {formatDelta(deltaSeconds)})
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
          {formatDurationClock(hyroxSummary.baseline.bestRunSeconds)} · Roxzone
          is the combined time for all transitions. Individual splits are
          rounded to whole seconds, so the totals can differ slightly.
        </p>
      ) : null}
    </section>
  );
}
