export interface PublicRun {
  id: string;
  day: string;
  distanceKm: number;
  durationSeconds: number;
}

export interface WeekBucket {
  id: string;
  label: string;
  startDay: string;
  endDay: string;
  distanceKm: number;
  runCount: number;
  isCurrent: boolean;
}

export type DistanceUnit = 'km' | 'mi';

const kmToMiles = 0.621371;
const dayMs = 86_400_000;

export function getMarathonCountdown(targetDay: string, nowMs: number) {
  const targetMs = Date.parse(targetDay + 'T09:00:00Z');
  const diffDays = Math.max(0, Math.ceil((targetMs - nowMs) / dayMs));
  return {
    days: diffDays,
    weeks: Math.floor(diffDays / 7),
  };
}

function toUtcDay(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function getMondayUtcMs(ms: number): number {
  const date = new Date(ms);
  const utcMidnight = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const weekday = (date.getUTCDay() + 6) % 7;
  return utcMidnight - weekday * dayMs;
}

function formatWeekLabel(ms: number): string {
  return new Date(ms).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function buildWeeklyRhythm(
  runs: readonly PublicRun[],
  weekCount: number,
  nowMs: number,
): WeekBucket[] {
  const currentMonday = getMondayUtcMs(nowMs);
  const buckets: WeekBucket[] = [];

  for (let offset = weekCount - 1; offset >= 0; offset -= 1) {
    const startMs = currentMonday - offset * 7 * dayMs;
    const endMs = startMs + 6 * dayMs;
    const startDay = toUtcDay(startMs);
    const endDay = toUtcDay(endMs);
    let distanceKm = 0;
    let runCount = 0;

    for (const run of runs) {
      if (run.day >= startDay && run.day <= endDay) {
        distanceKm += run.distanceKm;
        runCount += 1;
      }
    }

    buckets.push({
      id: startDay,
      label: formatWeekLabel(startMs),
      startDay,
      endDay,
      distanceKm: Math.round(distanceKm * 10) / 10,
      runCount,
      isCurrent: offset === 0,
    });
  }

  return buckets;
}

export function formatDistance(km: number, unit: DistanceUnit): string {
  const value = unit === 'km' ? km : km * kmToMiles;
  return (
    value.toLocaleString('en-GB', {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
    }) +
    ' ' +
    unit
  );
}

export function formatPace(
  km: number,
  durationSeconds: number,
  unit: DistanceUnit,
): string {
  const distance = unit === 'km' ? km : km * kmToMiles;
  if (distance <= 0) {
    return '—';
  }
  const secondsPerUnit = Math.round(durationSeconds / distance);
  const minutes = Math.floor(secondsPerUnit / 60);
  const seconds = String(secondsPerUnit % 60).padStart(2, '0');
  return `${minutes}:${seconds} /${unit}`;
}

export function formatDurationClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function createSampleRuns(nowMs: number): PublicRun[] {
  const currentMonday = getMondayUtcMs(nowMs);
  const schedule: readonly [number, number, number][] = [
    [0, 12.4, 3660],
    [2, 10.0, 2820],
    [5, 8.6, 2610],
    [8, 18.2, 5640],
    [10, 11.5, 3360],
    [12, 9.2, 2790],
    [15, 16.0, 4920],
    [18, 10.4, 3060],
    [22, 14.5, 4380],
    [25, 9.0, 2730],
    [29, 15.2, 4620],
    [33, 11.0, 3300],
    [37, 13.8, 4140],
    [43, 12.0, 3600],
    [50, 10.5, 3150],
    [58, 14.0, 4260],
    [65, 9.6, 2940],
    [73, 11.4, 3480],
  ];

  return schedule.map(([daysAgo, distanceKm, durationSeconds], index) => ({
    id: `sample-${index}`,
    day: toUtcDay(currentMonday + 2 * dayMs - daysAgo * dayMs),
    distanceKm,
    durationSeconds,
  }));
}
