import type { Metadata } from 'next';

import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';

import type { FeedEvent } from '@/lib/events';

import { Badge } from '@/components/ui/elements/badge';
import { DateDisplay } from '@/components/ui/elements/date-display';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import { TitleTransition } from '@/components/ui/typography/h1';
import { currentTalks, currentWorkshops } from '@/lib/current-sessions';
import { getAllEvents, groupFeedEventsByDate, toFeedEvent } from '@/lib/events';
import { composePlaceByLocation } from '@/lib/place';
import { getTimestamp } from '@/lib/time';

export const metadata: Metadata = {
  title: 'Speaking',
  description:
    'My 2027 talks and workshops on generative UI, coding agents and agent evals, plus past appearances and recordings.',
};

const appearanceLimit = 5;

interface PreviewItem {
  href: string;
  title: string;
  description?: string;
  date?: string;
  place?: string;
  tags: string[];
}

function PreviewEntry({
  href,
  title,
  description,
  date,
  place,
  tags,
}: PreviewItem) {
  const titleId = `${href.slice(1).replaceAll('/', '-')}-title`;

  return (
    <Link
      aria-labelledby={titleId}
      className="hover:bg-accent focus-visible:bg-accent grid min-h-11 gap-2.5 rounded-2xl p-4 wrap-anywhere transition-colors lg:p-5"
      href={href}
      prefetch={false}
    >
      {date !== undefined ? (
        <span className="text-muted-foreground flex items-center gap-2">
          <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
          <DateDisplay value={date} />
        </span>
      ) : null}
      <TitleTransition href={href} preview>
        <span
          className="w-fit font-medium text-balance"
          data-shared={href}
          id={titleId}
        >
          {title}
        </span>
      </TitleTransition>
      {description !== undefined && description !== '' ? (
        <p className="text-muted-foreground text-pretty">{description}</p>
      ) : null}
      {place !== undefined ? (
        <span className="text-muted-foreground flex items-center gap-2">
          <MapPin aria-hidden="true" className="size-4 shrink-0" />
          <span>{place}</span>
        </span>
      ) : null}
      {tags.length > 0 ? (
        <div className="mt-1 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge
              className="max-w-full py-0.5 normal-case"
              color="neutral"
              key={tag}
            >
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}
    </Link>
  );
}

interface CollectionPreviewProps {
  archiveLabel?: string;
  href: string;
  title: string;
  description: string;
  groups: { title?: string; items: PreviewItem[] }[];
}

function CollectionPreview({
  archiveLabel,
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
      className="bg-accent/25 @container grid min-w-0 content-start gap-2 rounded-3xl border p-2 sm:max-lg:last:col-span-full"
    >
      <Link
        className="hover:bg-accent focus-visible:bg-accent grid content-start gap-2 rounded-2xl p-4 transition-colors lg:p-5"
        href={href}
      >
        <h2 className="flex items-center justify-between gap-2" id={headingId}>
          {title}
          <ArrowRight
            aria-hidden="true"
            className="text-muted-foreground size-4 shrink-0"
          />
        </h2>
        <p className="text-muted-foreground text-balance sm:@max-lg:min-h-[2lh]">
          {description}
        </p>
      </Link>
      {visibleGroups.length > 0 ? (
        <div className="border-border grid gap-2 border-t pt-2">
          {visibleGroups.map((group) => (
            <div className="grid gap-2" key={group.title ?? href}>
              {group.title !== undefined ? (
                <h3 className="px-4 pt-4 font-medium text-teal-700 lg:px-5 dark:text-teal-300">
                  {group.title}
                </h3>
              ) : null}
              <ol className="grid gap-2 sm:@lg:grid-cols-2">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <PreviewEntry {...item} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      ) : null}
      {archiveLabel === undefined ? null : (
        <Link
          className="hover:bg-accent focus-visible:bg-accent flex min-h-11 items-center justify-between gap-2 rounded-2xl px-4 py-3 text-teal-800 lg:px-5 dark:text-teal-300"
          href={`${href}#past`}
        >
          {archiveLabel}
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </Link>
      )}
    </section>
  );
}

function previewSessions(href: '/talks' | '/workshops'): PreviewItem[] {
  const sessions = href === '/talks' ? currentTalks : currentWorkshops;
  return sessions.map(({ slug, title, editorial, tags }) => ({
    href: `${href}/${slug}`,
    title,
    description: editorial.summary,
    tags,
  }));
}

function previewAppearances(
  events: (FeedEvent & { tags: string[] })[],
): PreviewItem[] {
  return events.map((event) => ({
    href: `/appearances/${event.slug}`,
    title: event.name,
    date: event.startDate,
    place: composePlaceByLocation(event.location),
    tags: event.tags,
  }));
}

export default async function SpeakingPage() {
  const [events, now] = await Promise.all([getAllEvents(), getTimestamp()]);
  const eventsWithTags = events.map((event) => {
    const tags = [];
    if (event.appearances.some((appearance) => appearance.talk !== null)) {
      tags.push('Talk');
    }
    if (event.appearances.some((appearance) => appearance.workshop !== null)) {
      tags.push('Workshop');
    }
    return {
      ...toFeedEvent(event),
      tags: tags.length === 2 ? ['Talk & workshop'] : tags,
    };
  });
  const { upcoming, past } = groupFeedEventsByDate(eventsWithTags, now);
  const upcomingPreview = upcoming.slice(0, appearanceLimit);
  const pastPreview = past.slice(0, appearanceLimit - upcomingPreview.length);

  return (
    <Page>
      <Page.Header lead="Sharing what I learn, on stage and in the room.">
        Speaking & teaching.
      </Page.Header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
        <CollectionPreview
          archiveLabel="Past talks & recordings"
          description="30-minute conference talks."
          groups={[{ title: '2027', items: previewSessions('/talks') }]}
          href="/talks"
          title="Talks"
        />
        <CollectionPreview
          archiveLabel="Past workshops"
          description="Three hours of hands-on coding."
          groups={[{ title: '2027', items: previewSessions('/workshops') }]}
          href="/workshops"
          title="Workshops"
        />
        <CollectionPreview
          description="Conferences, meetups, and conversations."
          groups={[
            { title: 'Upcoming', items: previewAppearances(upcomingPreview) },
            {
              title: 'Past',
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
