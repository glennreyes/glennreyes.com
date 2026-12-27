import { eq as equals } from 'drizzle-orm';
import { cache } from 'react';

import {
  events as eventsTable,
  locations as locationsTable,
} from '@/drizzle/schema';
import { withAppearanceRecording } from '@/lib/appearance-history';
import { cacheForHours } from '@/lib/cache';
import { db } from '@/lib/db';

const EVENT_URL_OVERRIDES: Record<string, string> = {
  '2023-01-reactjs-philippines':
    'https://www.meetup.com/reactjs-philippines/events/305645222',
};

async function fetchAllEvents() {
  'use cache';
  cacheForHours('events');

  return db.query.events.findMany({
    columns: {
      name: true,
      slug: true,
      startDate: true,
    },
    orderBy: (events, { desc }) => [desc(events.startDate)],
    with: {
      appearances: {
        columns: {},
        with: {
          talk: {
            columns: {
              title: true,
            },
          },
          workshop: {
            columns: {
              title: true,
            },
          },
        },
      },
      location: {
        columns: {
          city: true,
          country: true,
          state: true,
        },
      },
    },
  });
}

export const getAllEvents = cache(fetchAllEvents);

async function fetchEventOgSummaryBySlug(slug: string) {
  'use cache';
  cacheForHours('events', `event-${slug}`);

  const [event] = await db
    .select({
      location: {
        city: locationsTable.city,
        country: locationsTable.country,
        state: locationsTable.state,
      },
      name: eventsTable.name,
      slug: eventsTable.slug,
      startDate: eventsTable.startDate,
    })
    .from(eventsTable)
    .innerJoin(
      locationsTable,
      equals(eventsTable.locationId, locationsTable.id),
    )
    .where(equals(eventsTable.slug, slug))
    .limit(1);

  return event;
}

export const getEventOgSummaryBySlug = cache(fetchEventOgSummaryBySlug);

export interface FeedEventSource {
  location: {
    city: string | null;
    country: string | null;
    state: string | null;
  };
  name: string;
  slug: string;
  startDate: Date | string;
}

export interface FeedEvent {
  location: {
    city: string;
    country: string;
    state: string | null;
  };
  name: string;
  slug: string;
  startDate: string;
}

export function toFeedEvent(event: FeedEventSource): FeedEvent {
  const startDate =
    event.startDate instanceof Date
      ? event.startDate
      : new Date(event.startDate);

  return {
    location: {
      city: event.location.city ?? '',
      country: event.location.country ?? '',
      state: event.location.state,
    },
    name: event.name,
    slug: event.slug,
    startDate: startDate.toISOString(),
  };
}

export function groupFeedEventsByDate<T extends FeedEvent>(
  events: readonly T[],
  now: number,
) {
  const byStartDate = events.toSorted(
    (first, second) =>
      Date.parse(first.startDate) - Date.parse(second.startDate),
  );

  return {
    upcoming: byStartDate.filter((event) => Date.parse(event.startDate) > now),
    past: byStartDate
      .filter((event) => Date.parse(event.startDate) <= now)
      .toReversed(),
  };
}

async function fetchEventBySlug(slug: string) {
  'use cache';
  cacheForHours('events', `event-${slug}`);

  const event = await db.query.events.findFirst({
    columns: {
      startDate: true,
      endDate: true,
      name: true,
      slug: true,
      url: true,
    },
    where: (events, { eq }) => eq(events.slug, slug),
    with: {
      appearances: {
        columns: {
          date: true,
          length: true,
          recording: true,
          slug: true,
        },
        with: {
          talk: {
            columns: {
              abstract: true,
              slides: true,
              slug: true,
              tags: true,
              title: true,
            },
          },
          workshop: {
            columns: {
              slides: true,
              slug: true,
              summary: true,
              title: true,
            },
          },
        },
      },
      location: {
        columns: {
          address: true,
          city: true,
          country: true,
          name: true,
          state: true,
          zip: true,
        },
      },
    },
  });

  if (!event) {
    throw new Error(`Event with slug "${slug}" not found`);
  }

  return {
    ...event,
    appearances: event.appearances.map(withAppearanceRecording),
    url: EVENT_URL_OVERRIDES[event.slug] ?? event.url,
  };
}

export const getEventBySlug = cache(fetchEventBySlug);
