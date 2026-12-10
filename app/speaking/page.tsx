import type { Metadata } from 'next';

import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';

import type { FeedEvent } from '@/lib/events';
import type { Talk, Workshop } from '@/drizzle/schema';

import { Badge } from '@/components/ui/elements/badge';
import { DateDisplay } from '@/components/ui/elements/date-display';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import { getAllEvents, groupFeedEventsByDate, toFeedEvent } from '@/lib/events';
import { getMarkdownExcerpt } from '@/lib/mdx/excerpt';
import { composePlaceByLocation } from '@/lib/place';
import { getTalkPreviews } from '@/lib/talks';
import { getTimestamp } from '@/lib/time';
import { getWorkshopPreviews } from '@/lib/workshops';

export const metadata: Metadata = { title: 'Speaking' };

const sessionLimit = 3;
const appearanceLimit = 5;

interface PreviewItem {
  href: string;
  title: string;
  description?: string;
  date?: string;
  place?: string;
  tags: string[];
}

interface TalkTeaser {
  title: string;
  description: string;
}

const talkTeasers: readonly TalkTeaser[] = [
  {
    title: 'Give Your Coding Agent a Failing Check',
    description: 'The agent says it fixed the bug. Then the check runs.',
  },
  {
    title: 'An AI Agent Is a While Loop in a Nice Jacket',
    description:
      'What should an agent do when its next move is the one that already failed?',
  },
  {
    title: 'Why Giving Your AI 50 Tools Makes It Worse',
    description:
      'What changes when the same model tries the same task with fewer tools?',
  },
  {
    title: 'When Chat Needs a React Component',
    description:
      'Sometimes the best reply in a chat is something you can actually click.',
  },
  {
    title: 'It Looked Fine in the Screenshot',
    description:
      'The screenshot looked great. Then someone tried using it with just a keyboard.',
  },
  {
    title: 'Please Stop Giving Your Button 26 Props',
    description:
      'Every prop solved a problem, so why is the button getting harder to use?',
  },
];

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
      <span className="font-medium" id={titleId}>
        {title}
      </span>
      {description !== undefined && description !== '' ? (
        <p className="text-muted-foreground line-clamp-3">{description}</p>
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
  href: string;
  title: string;
  description: string;
  groups: { title?: string; items: readonly (PreviewItem | TalkTeaser)[] }[];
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
      className="bg-accent/25 grid min-w-0 gap-2 rounded-3xl border p-2"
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
        <p className="text-muted-foreground md:min-h-[2lh]">{description}</p>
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
              <ol aria-label={group.title} className="grid gap-2">
                {group.items.map((item) => (
                  <li key={'href' in item ? item.href : item.title}>
                    {'href' in item ? (
                      <PreviewEntry {...item} />
                    ) : (
                      <div className="grid gap-1 px-4 py-3 wrap-anywhere lg:px-5">
                        <h4 className="font-medium">{item.title}</h4>
                        <p className="text-muted-foreground">
                          {item.description}
                        </p>
                      </div>
                    )}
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
  sessions: (
    | Pick<Talk, 'abstract' | 'slug' | 'tags' | 'title'>
    | Pick<Workshop, 'summary' | 'slug' | 'tags' | 'title'>
  )[],
  href: string,
): PreviewItem[] {
  return sessions.map((session) => ({
    href: `${href}/${session.slug}`,
    title: session.title,
    description: getMarkdownExcerpt(
      'abstract' in session ? session.abstract : session.summary,
    ),
    tags: [
      ...new Set(
        session.tags
          .map((tag) => tag.trim().toLowerCase())
          .filter((tag) => tag !== ''),
      ),
    ].slice(0, 3),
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
  const [talks, workshops, events, now] = await Promise.all([
    getTalkPreviews(sessionLimit),
    getWorkshopPreviews(sessionLimit),
    getAllEvents(),
    getTimestamp(),
  ]);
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
      <div className="grid items-start gap-6 md:grid-cols-3">
        <CollectionPreview
          description="What I’m working on and what you can watch."
          groups={[
            { title: 'In the works', items: talkTeasers },
            {
              title: 'From the archive',
              items: previewSessions(talks, '/talks'),
            },
          ]}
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
