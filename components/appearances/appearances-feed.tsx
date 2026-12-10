import type { ReactNode } from 'react';

import { Calendar } from 'lucide-react';

import type { FeedEvent } from '@/lib/events';

import { groupFeedEventsByDate } from '@/lib/events';
import { composePlaceByLocation } from '@/lib/place';

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../ui/empty';
import { Feed, FeedItem } from '../ui/layout/feed';

interface AppearancesFeedProps {
  children?: ReactNode;
  events: FeedEvent[];
  now: number;
}

interface EventFeedProps {
  events: FeedEvent[];
  title: string;
}

function EventFeed({ events, title }: EventFeedProps) {
  if (events.length === 0) {
    return null;
  }

  return (
    <Feed title={title}>
      {events.map((event) => (
        <FeedItem
          date={new Date(event.startDate)}
          description={composePlaceByLocation(event.location)}
          key={event.slug}
          link={`/appearances/${event.slug}`}
          title={event.name}
        />
      ))}
    </Feed>
  );
}

/** Splits events into upcoming (soonest first) and past (latest first). */
export function AppearancesFeed({
  children,
  events,
  now,
}: AppearancesFeedProps) {
  if (events.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Calendar />
          </EmptyMedia>
          <EmptyTitle>No appearances yet</EmptyTitle>
          <EmptyDescription>
            Check back later for upcoming speaking and teaching engagements.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const { upcoming, past } = groupFeedEventsByDate(events, now);

  return (
    <div className="not-prose grid gap-12">
      <EventFeed events={upcoming} title="Upcoming" />
      <EventFeed events={past} title="Past" />
      {children}
    </div>
  );
}
