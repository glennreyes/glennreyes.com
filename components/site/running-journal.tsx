'use client';

import { useState } from 'react';

import type { DistanceUnit, PublicRun } from '@/lib/running';

import {
  buildWeeklyRhythm,
  createSampleRuns,
  formatDistance,
  formatPace,
} from '@/lib/running';
import { cn } from '@/lib/utils';

const heightSteps = [
  'h-2',
  'h-4',
  'h-6',
  'h-8',
  'h-10',
  'h-12',
  'h-16',
  'h-20',
  'h-24',
  'h-28',
  'h-32',
  'h-36',
] as const;

const kmToMiles = 0.621371;

function getBarHeightClass(value: number, maxValue: number): string {
  if (maxValue <= 0 || value <= 0) {
    return 'h-2';
  }
  const index = Math.min(
    heightSteps.length - 1,
    Math.max(1, Math.round((value / maxValue) * (heightSteps.length - 1))),
  );
  return heightSteps[index] ?? 'h-2';
}

function getPaceSeconds(run: PublicRun, unit: DistanceUnit): number {
  const distance = unit === 'km' ? run.distanceKm : run.distanceKm * kmToMiles;
  if (distance <= 0) {
    return 0;
  }
  return Math.round(run.durationSeconds / distance);
}

function formatPaceSeconds(secondsPerUnit: number, unit: DistanceUnit): string {
  if (secondsPerUnit <= 0) {
    return '—';
  }
  const minutes = Math.floor(secondsPerUnit / 60);
  const seconds = String(secondsPerUnit % 60).padStart(2, '0');
  return `${minutes}:${seconds} /${unit}`;
}

interface PaceChartPoint {
  id: string;
  day: string;
  paceSeconds: number;
  x: number;
  y: number;
}

function buildPaceChart(
  runs: readonly PublicRun[],
  unit: DistanceUnit,
): {
  points: PaceChartPoint[];
  polyline: string;
  areaPath: string;
  fastestSeconds: number;
  averageSeconds: number;
  slowestSeconds: number;
} {
  const ordered = [...runs]
    .filter((run) => run.distanceKm > 0)
    .toSorted((left, right) => left.day.localeCompare(right.day))
    .slice(-14);

  if (ordered.length === 0) {
    return {
      points: [],
      polyline: '',
      areaPath: '',
      fastestSeconds: 0,
      averageSeconds: 0,
      slowestSeconds: 0,
    };
  }

  const paces = ordered.map((run) => getPaceSeconds(run, unit));
  const fastestSeconds = Math.min(...paces);
  const slowestSeconds = Math.max(...paces);
  const averageSeconds = Math.round(
    paces.reduce((sum, value) => sum + value, 0) / paces.length,
  );
  const span = Math.max(slowestSeconds - fastestSeconds, 20);
  const padX = 16;
  const padY = 18;
  const width = 640;
  const height = 160;
  const plotWidth = width - padX * 2;
  const plotHeight = height - padY * 2;

  const points: PaceChartPoint[] = ordered.map((run, index) => {
    const paceSeconds = paces[index] ?? averageSeconds;
    const x =
      ordered.length === 1
        ? width / 2
        : padX + (index / (ordered.length - 1)) * plotWidth;
    // Faster pace (lower seconds) sits higher on the chart.
    const normalized = (paceSeconds - fastestSeconds) / span;
    const y = padY + normalized * plotHeight;
    return {
      id: run.id,
      day: run.day,
      paceSeconds,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
    };
  });

  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const areaPath =
    first !== undefined && last !== undefined
      ? `M ${first.x} ${height - padY} L ${points.map((point) => `${point.x} ${point.y}`).join(' L ')} L ${last.x} ${height - padY} Z`
      : '';

  return {
    points,
    polyline,
    areaPath,
    fastestSeconds,
    averageSeconds,
    slowestSeconds,
  };
}

interface RunningJournalProps {
  initialActivities: PublicRun[];
  nowMs: number;
}

export function RunningJournal({
  initialActivities,
  nowMs,
}: RunningJournalProps) {
  const [unit, setUnit] = useState<DistanceUnit>('km');
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null);

  const hasSyncedRuns = initialActivities.length > 0;
  const activeRuns = hasSyncedRuns
    ? initialActivities
    : createSampleRuns(nowMs);

  const weeks = buildWeeklyRhythm(activeRuns, 12, nowMs);
  const maxKm = Math.max(...weeks.map((week) => week.distanceKm), 1);
  const totalKm = weeks.reduce((sum, week) => sum + week.distanceKm, 0);
  const activeWeek =
    selectedWeekId === null
      ? undefined
      : weeks.find((week) => week.id === selectedWeekId);
  const visibleRuns =
    activeWeek === undefined
      ? activeRuns.slice(0, 9)
      : activeRuns.filter(
          (run) =>
            run.day >= activeWeek.startDay && run.day <= activeWeek.endDay,
        );

  const paceSource = activeWeek === undefined ? activeRuns : visibleRuns;
  const chart = buildPaceChart(paceSource, unit);

  return (
    <section
      aria-labelledby="recent-runs"
      className="grid gap-6 border-t pt-8"
      id="journal"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h2 className="font-medium" id="recent-runs">
            Running journal
          </h2>
          <p className="text-muted-foreground">
            {hasSyncedRuns
              ? '12-week volume and pace trend synced from Apple Health.'
              : '12-week volume and pace rhythm (live sync activates with Apple Health).'}
          </p>
        </div>
        <button
          aria-pressed={unit === 'mi'}
          className="hover:bg-accent focus-visible:bg-accent inline-flex min-h-11 items-center rounded-full border px-4 tabular-nums transition-colors"
          onClick={() => {
            setUnit((current) => (current === 'km' ? 'mi' : 'km'));
          }}
          type="button"
        >
          Unit: {unit}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="grid gap-5 rounded-xl border p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="grid gap-1">
              <span className="text-muted-foreground">Pace trend</span>
              <p className="font-medium tabular-nums">
                {formatPaceSeconds(chart.averageSeconds, unit)}{' '}
                <span className="text-muted-foreground font-normal">avg</span>
              </p>
            </div>
            <p className="text-muted-foreground tabular-nums">
              Best {formatPaceSeconds(chart.fastestSeconds, unit)}
            </p>
          </div>

          {chart.points.length > 0 ? (
            <figure className="grid gap-3">
              <svg
                aria-hidden="true"
                className="h-40 w-full overflow-visible"
                viewBox="0 0 640 160"
              >
                <line
                  className="stroke-border"
                  strokeDasharray="4 4"
                  x1="16"
                  x2="624"
                  y1="18"
                  y2="18"
                />
                <line
                  className="stroke-border"
                  strokeDasharray="4 4"
                  x1="16"
                  x2="624"
                  y1="80"
                  y2="80"
                />
                <line
                  className="stroke-border"
                  strokeDasharray="4 4"
                  x1="16"
                  x2="624"
                  y1="142"
                  y2="142"
                />
                {chart.areaPath !== '' ? (
                  <path className="fill-foreground/8" d={chart.areaPath} />
                ) : null}
                {chart.points.length > 1 ? (
                  <polyline
                    className="stroke-foreground fill-none"
                    points={chart.polyline}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                ) : null}
                {chart.points.map((point) => (
                  <circle
                    className="fill-background stroke-foreground"
                    cx={point.x}
                    cy={point.y}
                    key={point.id}
                    r="4"
                    strokeWidth="2"
                  />
                ))}
              </svg>
              <figcaption className="text-muted-foreground flex justify-between tabular-nums">
                <span>
                  Faster ({formatPaceSeconds(chart.fastestSeconds, unit)})
                </span>
                <span>
                  Easy ({formatPaceSeconds(chart.slowestSeconds, unit)})
                </span>
              </figcaption>
            </figure>
          ) : (
            <p className="text-muted-foreground py-12">
              No runs logged in this week.
            </p>
          )}
        </div>

        <div className="grid gap-5 rounded-xl border p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="grid gap-1">
              <span className="text-muted-foreground">Weekly volume</span>
              <p className="font-medium tabular-nums">
                {formatDistance(totalKm, unit)}{' '}
                <span className="text-muted-foreground font-normal">
                  over 12 weeks
                </span>
              </p>
            </div>
            {activeWeek !== undefined ? (
              <button
                className="hover:bg-accent focus-visible:bg-accent inline-flex min-h-11 items-center rounded-full border px-4 transition-colors"
                onClick={() => {
                  setSelectedWeekId(null);
                }}
                type="button"
              >
                Week of {activeWeek.label} · Clear
              </button>
            ) : (
              <p className="text-muted-foreground">Select a week</p>
            )}
          </div>

          <fieldset
            aria-label="Weekly running distance over 12 weeks"
            className="grid h-44 min-w-0 grid-cols-12 items-end gap-1.5"
          >
            {weeks.map((week, index) => {
              const selected = week.id === selectedWeekId;
              return (
                <button
                  aria-label={`Week of ${week.label}: ${formatDistance(week.distanceKm, unit)}`}
                  aria-pressed={selected}
                  className={cn(
                    'hover:bg-muted focus-visible:bg-muted flex h-full flex-col items-center justify-end gap-2 rounded-md p-1 transition-colors',
                    selected && 'bg-muted',
                  )}
                  key={week.id}
                  onClick={() => {
                    setSelectedWeekId((current) =>
                      current === week.id ? null : week.id,
                    );
                  }}
                  type="button"
                >
                  <span className="flex h-full w-full items-end justify-center">
                    <span
                      className={cn(
                        'w-full max-w-6 rounded-sm transition-colors',
                        getBarHeightClass(week.distanceKm, maxKm),
                        selected
                          ? 'bg-foreground'
                          : week.isCurrent
                            ? 'bg-foreground/75'
                            : week.distanceKm > 0
                              ? 'bg-foreground/25'
                              : 'bg-border',
                      )}
                    />
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                </button>
              );
            })}
          </fieldset>
        </div>
      </div>

      {visibleRuns.length === 0 ? (
        <p className="text-muted-foreground">
          No logged runs in the selected week.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRuns.map((activity) => (
            <li className="grid gap-4 rounded-xl border p-5" key={activity.id}>
              <div className="flex items-baseline justify-between gap-2">
                <time dateTime={activity.day}>
                  {new Date(activity.day + 'T12:00:00Z').toLocaleDateString(
                    'en-GB',
                    { day: 'numeric', month: 'short', timeZone: 'UTC' },
                  )}
                </time>
                <span className="text-muted-foreground tabular-nums">
                  {formatPace(
                    activity.distanceKm,
                    activity.durationSeconds,
                    unit,
                  )}
                </span>
              </div>
              <p className="font-medium tabular-nums">
                {formatDistance(activity.distanceKm, unit)}{' '}
                <span className="text-muted-foreground font-normal">
                  · {Math.round(activity.durationSeconds / 60)} min
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
