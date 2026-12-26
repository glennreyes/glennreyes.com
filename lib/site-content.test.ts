import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { formatDurationClock, formatPace } from '@/lib/running';
import {
  freedivingMedia,
  hyroxBarcelonaRace,
  hyroxStations,
  hyroxSummary,
} from '@/lib/site-content';

const mediaTagSchema = z.enum(['napaling', 'moalboal', 'film']);

const mediaSchema = z.object({
  id: z.string().min(1),
  src: z.string().startsWith('/media/'),
  alt: z.string().min(1),
  caption: z.string().min(1),
  collection: z.string().min(1),
  video: z.string().startsWith('/media/').optional(),
  tags: z.array(mediaTagSchema).optional(),
});

describe('site content invariants', () => {
  it('keeps freediving media valid with unique ids', () => {
    const parsed = z.array(mediaSchema).min(1).safeParse(freedivingMedia);
    expect(parsed.success).toBe(true);
    const ids = freedivingMedia.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps static HYROX Barcelona race stats in sync with summary and stations', () => {
    const { baseline } = hyroxSummary;
    const stationTotalSeconds = hyroxStations.reduce(
      (total, station) => total + station.baselineSeconds,
      0,
    );

    expect(hyroxBarcelonaRace.stats).toEqual([
      { label: 'Finish', value: formatDurationClock(baseline.finishSeconds) },
      { label: 'Runs', value: formatDurationClock(baseline.runTotalSeconds) },
      { label: 'Stations', value: formatDurationClock(stationTotalSeconds) },
      {
        label: 'Roxzone',
        value: formatDurationClock(baseline.roxzoneSeconds),
      },
      {
        label: 'Avg run',
        value: formatPace(
          baseline.runSplitSeconds.length,
          baseline.runTotalSeconds,
          'km',
        ),
      },
      { label: 'Age group', value: '35–39' },
    ]);
  });
});
