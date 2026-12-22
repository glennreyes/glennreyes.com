import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { getRunningActivities } from '@/lib/activity-store';
import { stravaProfile } from '@/lib/constants';
import { ActivitySummary } from './activity-summary';

vi.mock('@/lib/activity-store', () => ({
  getRunningActivities: vi.fn<typeof getRunningActivities>(),
}));
vi.mock('@/lib/time', () => ({
  getTimestamp: async () => Date.parse('2026-12-10T12:00:00Z'),
}));

const feed = stravaProfile + '/latest-rides/' + 'a'.repeat(40);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

test('the Strava feed replaces the journal without reading health data', async () => {
  vi.stubEnv('STRAVA_RUN_FEED_URL', feed);
  render(await ActivitySummary());
  const frame = screen.getByTitle('Glenn’s recent runs on Strava');
  expect(frame).toHaveAttribute('src', feed);
  expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
  expect(screen.getByRole('link')).toHaveAttribute('href', stravaProfile);
  expect(getRunningActivities).not.toHaveBeenCalled();
});

test.each([
  feed.replace('www.strava.com', 'other.example'),
  feed.replace('14875783', '123'),
  feed.replace('latest-rides', 'activity-summary'),
  feed + '?token=private',
  '<iframe src="' + feed + '"></iframe>',
])('an invalid feed only links to the profile (%s)', async (url) => {
  vi.stubEnv('STRAVA_RUN_FEED_URL', url);
  const { container } = render(await ActivitySummary());
  expect(container.querySelector('iframe')).toBeNull();
  expect(screen.getByRole('link')).toHaveAttribute('href', stravaProfile);
  expect(getRunningActivities).not.toHaveBeenCalled();
});

test('no imported runs means no dates, pace or mileage', async () => {
  vi.stubEnv('STRAVA_RUN_FEED_URL', undefined);
  vi.mocked(getRunningActivities).mockResolvedValue([]);
  const { container } = render(await ActivitySummary());
  expect(container.querySelector('iframe, time, figure, fieldset')).toBeNull();
  expect(screen.getByRole('link')).toHaveAttribute('href', stravaProfile);
  expect(screen.queryByText(/Apple Health/)).not.toBeInTheDocument();
});

test('the Apple Health journal uses only imported runs', async () => {
  vi.stubEnv('STRAVA_RUN_FEED_URL', undefined);
  vi.mocked(getRunningActivities).mockResolvedValue([
    { id: 'one', day: '2026-12-09', distanceKm: 5, durationSeconds: 1500 },
    { id: 'two', day: '2026-12-02', distanceKm: 7, durationSeconds: 2520 },
  ]);
  const { container } = render(await ActivitySummary());
  expect(screen.getByText(/Apple Health/)).toBeVisible();
  expect(container.querySelector('polyline')).toBeInTheDocument();
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('12.0 km')).toBeVisible();
  fireEvent.click(
    screen.getByRole('button', { name: 'Week of 7 Dec: 5.0 km' }),
  );
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  expect(screen.getByText('9 Dec')).toBeVisible();
});
