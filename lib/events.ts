import { desc, eq } from 'drizzle-orm';
import { cache } from 'react';

import {
  appearances,
  events as eventsTable,
  locations,
  talks,
  workshops,
} from '@/drizzle/schema';
import { withAppearanceRecording } from '@/lib/appearance-history';
import { cacheForHours } from '@/lib/cache';
import { db } from '@/lib/db';

const EVENT_URL_OVERRIDES: Record<string, string> = {
  '2023-01-reactjs-philippines':
    'https://www.meetup.com/reactjs-philippines/events/305645222',
};

interface EventLocation {
  city: string;
  country: string;
  state: string | null;
}

interface EventSummary {
  name: string;
  slug: string;
  startDate: Date;
  location: EventLocation;
}

interface EventAppearanceSummary {
  talk: { title: string } | null;
  workshop: { title: string } | null;
}

interface EventWithAppearances extends EventSummary {
  appearances: EventAppearanceSummary[];
}

async function fetchEventSummaries(): Promise<EventSummary[]> {
  'use cache';
  cacheForHours('events');

  return db
    .select({
      name: eventsTable.name,
      slug: eventsTable.slug,
      startDate: eventsTable.startDate,
      location: {
        city: locations.city,
        country: locations.country,
        state: locations.state,
      },
    })
    .from(eventsTable)
    .innerJoin(locations, eq(eventsTable.locationId, locations.id))
    .orderBy(desc(eventsTable.startDate));
}

export const getEventSummaries = cache(fetchEventSummaries);

async function fetchAllEvents(): Promise<EventWithAppearances[]> {
  'use cache';
  cacheForHours('events');

  const [eventRows, appearanceRows] = await Promise.all([
    db
      .select({
        id: eventsTable.id,
        name: eventsTable.name,
        slug: eventsTable.slug,
        startDate: eventsTable.startDate,
        location: {
          city: locations.city,
          country: locations.country,
          state: locations.state,
        },
      })
      .from(eventsTable)
      .innerJoin(locations, eq(eventsTable.locationId, locations.id))
      .orderBy(desc(eventsTable.startDate)),
    db
      .select({
        eventId: appearances.eventId,
        talkTitle: talks.title,
        workshopTitle: workshops.title,
      })
      .from(appearances)
      .leftJoin(talks, eq(appearances.talkId, talks.id))
      .leftJoin(workshops, eq(appearances.workshopId, workshops.id)),
  ]);

  const appearancesByEvent = new Map<string, EventAppearanceSummary[]>();

  for (const row of appearanceRows) {
    const entry: EventAppearanceSummary = {
      talk: row.talkTitle === null ? null : { title: row.talkTitle },
      workshop:
        row.workshopTitle === null ? null : { title: row.workshopTitle },
    };
    const existing = appearancesByEvent.get(row.eventId);

    if (existing === undefined) {
      appearancesByEvent.set(row.eventId, [entry]);
    } else {
      existing.push(entry);
    }
  }

  return eventRows.map(({ id, name, slug, startDate, location }) => ({
    name,
    slug,
    startDate,
    appearances: appearancesByEvent.get(id) ?? [],
    location,
  }));
}

export const getAllEvents = cache(fetchAllEvents);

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
    where: eq(eventsTable.slug, slug),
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
