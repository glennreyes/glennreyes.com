import { ArrowUpRight, ChevronRight } from 'lucide-react';

import type { Location } from '@/drizzle/schema';

import { composePlaceByLocation } from '@/lib/place';

import { Link } from '../ui/link/link';
import { H2 } from '../ui/typography/h2';
import { H3 } from '../ui/typography/h3';

interface SessionAppearance {
  date: Date;
  event: {
    location: Pick<Location, 'city' | 'country' | 'state'>;
    name: string;
    slug: string;
  };
  recording: string | null;
  slug: string;
}

interface SessionAppearancesProps {
  appearances: SessionAppearance[];
  now: number;
}

interface AppearanceListProps {
  appearances: SessionAppearance[];
  title: string;
}

const sessionDate = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

function AppearanceList({ appearances, title }: AppearanceListProps) {
  if (appearances.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <H3 className="text-muted-foreground">{title}</H3>
      <ul className="divide-border border-border divide-y rounded-[1.5rem] border">
        {appearances.map(({ date, event, recording, slug }) => (
          <li
            className="flex flex-wrap items-center justify-between gap-x-6 px-5 py-3"
            key={slug}
          >
            <Link
              className="grid min-h-11 min-w-0 flex-1 basis-full gap-1 py-2 hover:underline sm:basis-auto"
              href={`/appearances/${event.slug}`}
            >
              <span className="inline-flex items-center gap-1 font-medium">
                {event.name}
                <ChevronRight aria-hidden className="size-4 shrink-0" />
              </span>
              <span className="text-muted-foreground">
                <time dateTime={date.toISOString().slice(0, 10)}>
                  {sessionDate.format(date)}
                </time>
                {' · '}
                {composePlaceByLocation(event.location)}
              </span>
            </Link>
            {recording === null || recording.trim() === '' ? null : (
              <Link
                aria-label={`Watch recording from ${event.name}`}
                className="inline-flex min-h-11 items-center gap-2 text-teal-800 hover:underline dark:text-teal-300"
                href={recording.trim()}
              >
                Watch recording
                <ArrowUpRight aria-hidden className="size-4" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SessionAppearances({
  appearances,
  now,
}: SessionAppearancesProps) {
  if (appearances.length === 0) {
    return null;
  }

  // Session dates are stored as venue wall times, encoded in UTC.
  const today = new Date(now).toISOString().slice(0, 10);
  const upcoming = appearances
    .filter(({ date }) => date.toISOString().slice(0, 10) >= today)
    .toReversed();
  const past = appearances.filter(
    ({ date }) => date.toISOString().slice(0, 10) < today,
  );

  return (
    <section aria-labelledby="session-appearances" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <H2 id="session-appearances">Appearances</H2>
        <Link
          className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1"
          href="/appearances"
        >
          All appearances
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      </div>
      <AppearanceList appearances={upcoming} title="Upcoming" />
      <AppearanceList appearances={past} title="Past" />
    </section>
  );
}
