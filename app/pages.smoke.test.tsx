import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import AboutPage from './about/page';
import AppearancePage from './appearances/[slug]/page';
import AppearancesPage from './appearances/page';

// Playwright visits the real routes. Use fixtures here for cases the seeded
// browser tests cannot distinguish, such as a hard-coded About heading.
vi.mock('content-collections', () => ({
  allPages: [
    { slug: 'about', heading: 'Test Heading', body: 'Test page content' },
  ],
}));
vi.mock('@/lib/mdx/options', () => ({ mdxOptions: {} }));
vi.mock('next/image', () => ({ default: () => null }));

vi.mock('@/lib/time', () => ({
  getTimestamp: async () => Date.parse('2025-11-30T12:00:00Z'),
}));
vi.mock('@/lib/events', async (importOriginal) => {
  const event = {
    name: 'Test Event',
    slug: 'test-event',
    startDate: new Date('2025-12-01T12:00:00Z'),
    endDate: new Date('2025-12-02T12:00:00Z'),
    url: 'https://example.com',
    location: {
      city: 'Test City',
      country: 'Test Country',
      state: null,
      name: 'Test Venue',
      address: '123 Test St',
      zip: '12345',
    },
    appearances: [],
  };
  return {
    ...(await importOriginal<typeof import('@/lib/events')>()),
    getAllEvents: async () => [event],
    getEventBySlug: async () => event,
  };
});

test('About uses the heading and MDX body from the page collection', async () => {
  render(await AboutPage());

  expect(
    screen.getByRole('heading', { level: 1, name: 'Test Heading' }),
  ).toBeVisible();
  expect(screen.getByText('Test page content')).toBeVisible();
});

test('an upcoming event links to its detail page', async () => {
  render(await AppearancesPage());

  expect(screen.getByRole('heading', { name: 'Upcoming' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Test Event' })).toHaveAttribute(
    'href',
    '/appearances/test-event',
  );
});

test('an event without sessions still shows its name and venue', async () => {
  render(
    await AppearancePage({
      params: Promise.resolve({ slug: 'test-event' }),
      searchParams: Promise.resolve({}),
    }),
  );

  expect(
    screen.getByRole('heading', { level: 1, name: 'Test Event 2025' }),
  ).toBeVisible();
  expect(
    screen.getByRole('link', { name: 'Test Venue · Test City, Test Country' }),
  ).toBeVisible();
});
