import type { Metadata } from 'next';
import type { FeedEvent } from '@/lib/events';
import type { StatusType } from '@/drizzle/schema';

import { ArrowRight } from 'lucide-react';

import { DateDisplay } from '@/components/ui/elements/date-display';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import { getAllEvents, groupFeedEventsByDate, toFeedEvent } from '@/lib/events';
import { composePlaceByLocation } from '@/lib/place';
import { getAllTalks } from '@/lib/talks';
import { getTimestamp } from '@/lib/time';
import { getAllWorkshops } from '@/lib/workshops';

export const metadata: Metadata = { title: 'Speaking' };

const sessionLimit = 3;
const appearanceLimit = 5;

interface PreviewItem {
  href: string;
  title: string;
  date?: string;
  place?: string;
}

interface CollectionPreviewProps {
  href: string;
  title: string;
  description: string;
  groups: { title?: string; items: PreviewItem[] }[];
}

function CollectionPreview({
  href,
  title,
  description,
  groups,
}: CollectionPreviewProps) {
  const headingId = `${href.slice(1)}-preview`;
  const visibleGroups = groups.filter((group) => group.items.length > 0);

  return (
    <section
      aria-labelledby={headingId}
      className="grid min-w-0 content-start gap-3 md:row-span-2 md:grid-rows-subgrid"
    >
      <Link
        className="hover:bg-accent focus-visible:bg-accent grid content-start gap-2 rounded-xl p-3 transition-colors"
        href={href}
      >
        <h2 className="flex items-center justify-between gap-2" id={headingId}>
          {title}
          <ArrowRight
            aria-hidden="true"
            className="text-muted-foreground size-4 shrink-0"
          />
        </h2>
        <p className="text-muted-foreground">{description}</p>
      </Link>
      {visibleGroups.length > 0 ? (
        <div className="divide-border divide-y self-start rounded-2xl border">
          {visibleGroups.map((group) => (
            <div className="space-y-1 p-2" key={group.title ?? href}>
              {group.title !== undefined ? (
                <h3 className="px-3 pt-1 font-medium text-teal-700 dark:text-teal-300">
                  {group.title}
                </h3>
              ) : null}
              <ol>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      className="hover:bg-accent focus-visible:bg-accent grid min-h-11 content-center gap-0.5 px-3 py-2 break-words transition-colors"
                      href={item.href}
                      prefetch={false}
                    >
                      {item.date !== undefined ? (
                        <DateDisplay
                          className="text-muted-foreground"
                          value={item.date}
                        />
                      ) : null}
                      <span>{item.title}</span>
                      {item.place !== undefined ? (
                        <span className="text-muted-foreground">
                          {item.place}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function previewSessions(
  sessions: { status: StatusType; slug: string; title: string }[],
  href: string,
): PreviewItem[] {
  return [
    ...sessions.filter((session) => session.status === 'ACTIVE'),
    ...sessions.filter((session) => session.status === 'INACTIVE'),
  ]
    .slice(0, sessionLimit)
    .map((session) => ({
      href: `${href}/${session.slug}`,
      title: session.title,
    }));
}

function previewAppearances(events: FeedEvent[]): PreviewItem[] {
  return events.map((event) => ({
    href: `/appearances/${event.slug}`,
    title: event.name,
    date: event.startDate,
    place: composePlaceByLocation(event.location),
  }));
}

export default async function SpeakingPage() {
  const [talks, workshops, events, now] = await Promise.all([
    getAllTalks(),
    getAllWorkshops(),
    getAllEvents(),
    getTimestamp(),
  ]);
  const { upcoming, past } = groupFeedEventsByDate(
    events.map(toFeedEvent),
    now,
  );
  const upcomingPreview = upcoming.slice(0, appearanceLimit);
  const pastPreview = past.slice(0, appearanceLimit - upcomingPreview.length);

  return (
    <Page>
      <Page.Header lead="Sharing what I learn, on stage and in the room.">
        Speaking & teaching.
      </Page.Header>
      <div className="grid gap-x-6 gap-y-8 md:grid-cols-3 md:gap-y-3">
        <CollectionPreview
          description="Ideas shared on stage, ready to watch."
          groups={[{ items: previewSessions(talks, '/talks') }]}
          href="/talks"
          title="Talks & recordings"
        />
        <CollectionPreview
          description="Hands-on sessions for people building for the web."
          groups={[{ items: previewSessions(workshops, '/workshops') }]}
          href="/workshops"
          title="Workshops"
        />
        <CollectionPreview
          description="Conferences, meetups, and conversations."
          groups={[
            { title: 'Upcoming', items: previewAppearances(upcomingPreview) },
            {
              title: upcomingPreview.length > 0 ? 'Past' : undefined,
              items: previewAppearances(pastPreview),
            },
          ]}
          href="/appearances"
          title="Appearances"
        />
      </div>
    </Page>
  );
}
