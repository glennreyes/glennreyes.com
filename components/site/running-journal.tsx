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
  const [previewSample, setPreviewSample] = useState(false);

  const hasSyncedRuns = initialActivities.length > 0;
  const activeRuns = hasSyncedRuns
    ? initialActivities
    : previewSample
      ? createSampleRuns(nowMs)
      : [];

  if (activeRuns.length === 0) {
    return (
      <section
        aria-labelledby="recent-runs"
        className="grid gap-4 rounded-xl border p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid gap-1">
            <h2 className="font-medium" id="recent-runs">
              Recently, on foot.
            </h2>
            <p className="text-muted-foreground">
              Connect Health Auto Export to stream recent Garmin runs into this
              journal.
            </p>
          </div>
          <button
            aria-pressed={previewSample}
            className="hover:bg-accent focus-visible:bg-accent inline-flex min-h-11 items-center rounded-full border px-4 transition-colors"
            onClick={() => {
              setPreviewSample(true);
            }}
            type="button"
          >
            Preview sample rhythm
          </button>
        </div>
      </section>
    );
  }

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

  return (
    <section aria-labelledby="recent-runs" className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h2 className="font-medium" id="recent-runs">
            Recently, on foot.
          </h2>
          <p className="text-muted-foreground">
            {hasSyncedRuns
              ? '12-week running rhythm synced from Apple Health.'
              : 'Sample training rhythm preview.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          {!hasSyncedRuns ? (
            <button
              className="hover:bg-accent focus-visible:bg-accent inline-flex min-h-11 items-center rounded-full border px-4 transition-colors"
              onClick={() => {
                setPreviewSample(false);
                setSelectedWeekId(null);
              }}
              type="button"
            >
              Hide preview
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 rounded-xl border p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <p className="tabular-nums">
            {formatDistance(totalKm, unit)}{' '}
            <span className="text-muted-foreground">over 12 weeks</span>
          </p>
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
            <p className="text-muted-foreground">Select a week to filter</p>
          )}
        </div>

        <fieldset
          aria-label="Weekly running distance over 12 weeks"
          className="grid h-44 min-w-0 grid-cols-12 items-end gap-2"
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

      {visibleRuns.length === 0 ? (
        <p className="text-muted-foreground">
          No logged runs in the selected week.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRuns.map((activity) => (
            <li className="grid gap-5 rounded-xl border p-6" key={activity.id}>
              <time dateTime={activity.day}>
                {new Date(activity.day + 'T12:00:00Z').toLocaleDateString(
                  'en-GB',
                  { day: 'numeric', month: 'long', timeZone: 'UTC' },
                )}
              </time>
              <div className="grid gap-1 tabular-nums">
                <p>
                  {formatDistance(activity.distanceKm, unit)}{' '}
                  <span className="text-muted-foreground">
                    / {Math.round(activity.durationSeconds / 60)} min
                  </span>
                </p>
                <p className="text-muted-foreground">
                  {formatPace(
                    activity.distanceKm,
                    activity.durationSeconds,
                    unit,
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
