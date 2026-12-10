import { describe, expect, it } from 'vitest';

import {
  buildWeeklyRhythm,
  createSampleRuns,
  formatDistance,
  formatDurationClock,
  formatPace,
  getMarathonCountdown,
} from './running';

describe('running helpers', () => {
  it('calculates marathon countdown in weeks and days', () => {
    const now = Date.parse('2026-12-10T09:00:00Z');
    const countdown = getMarathonCountdown('2027-04-18', now);

    expect(countdown.days).toBe(129);
    expect(countdown.weeks).toBe(18);
  });

  it('aggregates runs into weekly rhythm buckets', () => {
    const now = Date.parse('2026-12-10T12:00:00Z');
    const runs = [
      { id: '1', day: '2026-12-09', distanceKm: 10.2, durationSeconds: 3000 },
      { id: '2', day: '2026-12-07', distanceKm: 8.3, durationSeconds: 2490 },
      { id: '3', day: '2026-12-02', distanceKm: 14.0, durationSeconds: 4200 },
    ];
    const buckets = buildWeeklyRhythm(runs, 12, now);

    expect(buckets).toHaveLength(12);
    expect(buckets[11]?.isCurrent).toBe(true);
    expect(buckets[11]?.distanceKm).toBe(18.5);
    expect(buckets[11]?.runCount).toBe(2);
    expect(buckets[10]?.distanceKm).toBe(14);
  });

  it('formats distance, pace, and duration cleanly', () => {
    expect(formatDistance(10, 'km')).toBe('10.0 km');
    expect(formatDistance(10, 'mi')).toBe('6.2 mi');
    expect(formatPace(10, 3000, 'km')).toBe('5:00 /km');
    expect(formatDurationClock(4400)).toBe('1:13:20');
    expect(formatDurationClock(258)).toBe('4:18');
  });

  it('generates sample preview runs within the 12-week window', () => {
    const now = Date.parse('2026-12-10T12:00:00Z');
    const runs = createSampleRuns(now);
    const buckets = buildWeeklyRhythm(runs, 12, now);

    expect(runs.length).toBeGreaterThan(10);
    expect(buckets.some((bucket) => bucket.distanceKm > 0)).toBe(true);
  });
});
