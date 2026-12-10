import type { LucideIcon } from 'lucide-react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { formatISO } from 'date-fns';
import { Calendar, Clock, ExternalLink, Presentation, Tv } from 'lucide-react';

import type { AppearanceLengthType, Talk, Workshop } from '@/drizzle/schema';

import { Badge } from '../ui/elements/badge';
import { DateDisplay } from '../ui/elements/date-display';
import { Divider } from '../ui/elements/divider';
import { YouTube } from '../ui/elements/youtube';
import { Card } from '../ui/layout/card';
import { ActionLink } from '../ui/link/action-link';
import { InlineLink } from '../ui/link/inline-link';
import { H2 } from '../ui/typography/h2';
import { Paragraph } from '../ui/typography/paragraph';

const lengths = {
  Talk: {
    SHORT: 'Lightning',
    MEDIUM: 'Regular',
    LONG: 'Extended',
  },
  Workshop: {
    SHORT: '2-3 Hours',
    MEDIUM: 'Half Day',
    LONG: 'Full Day',
  },
} as const;

type EventAppearancesProps = Omit<ComponentPropsWithoutRef<'div'>, 'className'>;

function EventAppearances(props: EventAppearancesProps) {
  return <section className="grid gap-12 md:gap-16" {...props} />;
}

interface DetailProps {
  children: ReactNode;
  icon: LucideIcon;
  label: string;
}

/** One icon + value row in the appearance's description list. */
function Detail({ children, icon: Icon, label }: DetailProps) {
  return (
    <div className="flex gap-2">
      <dt className="flex-none">
        <span className="sr-only">{label}</span>
        <Icon
          aria-hidden
          className="h-5 w-5 text-neutral-300 dark:text-neutral-700"
          strokeWidth={2}
        />
      </dt>
      <Paragraph asChild className="font-medium">
        <dd>{children}</dd>
      </Paragraph>
    </div>
  );
}

interface ExternalDetailLinkProps {
  children: ReactNode;
  href: string;
}

function ExternalDetailLink({ children, href }: ExternalDetailLinkProps) {
  return (
    <InlineLink className="inline-flex items-center gap-1" href={href}>
      {children}
      <ExternalLink aria-hidden className="h-4 w-4" strokeWidth={2} />
    </InlineLink>
  );
}

interface EventAppearancesCardProps {
  date: Date;
  length: AppearanceLengthType;
  recording?: string;
  talk?: Pick<Talk, 'abstract' | 'slides' | 'slug' | 'tags' | 'title'>;
  workshop?: Pick<Workshop, 'slides' | 'slug' | 'summary' | 'title'>;
}

function getSession({
  talk,
  workshop,
}: Pick<EventAppearancesCardProps, 'talk' | 'workshop'>) {
  if (talk !== undefined) {
    return {
      path: `/talks/${talk.slug}`,
      slides: talk.slides,
      summary: talk.abstract,
      tags: talk.tags,
      title: talk.title,
      type: 'Talk' as const,
    };
  }

  if (workshop !== undefined) {
    return {
      path: `/workshops/${workshop.slug}`,
      slides: workshop.slides,
      summary: workshop.summary,
      tags: null,
      title: workshop.title,
      type: 'Workshop' as const,
    };
  }

  return undefined;
}

function EventAppearancesCard({
  date,
  length,
  recording,
  talk,
  workshop,
}: EventAppearancesCardProps) {
  const session = getSession({ talk, workshop });
  const slides = session?.slides ?? '';
  const tags = session?.tags ?? [];
  const hasRecording = recording !== undefined && recording !== '';
  const isYouTube = hasRecording && recording.startsWith('https://youtu.be/');

  return (
    <Card>
      <article>
        <Card.Body title={session?.type}>
          <div className="grid gap-6">
            <div className="grid gap-8 gap-y-16 md:grid-cols-3">
              {session === undefined ? null : (
                <div className="grid gap-12 md:col-span-2">
                  <div className="grid gap-8">
                    <H2>{session.title}</H2>
                    <Paragraph>{session.summary}</Paragraph>
                  </div>
                  <ActionLink href={session.path}>View Details</ActionLink>
                </div>
              )}
              <div className="grid gap-4 md:col-span-1">
                <dl className="grid content-start gap-4">
                  <Detail icon={Calendar} label="Date & Time">
                    <DateDisplay
                      dateTime={formatISO(date)}
                      format="MMMM dd, yyyy 'at' p"
                      value={date}
                    />
                  </Detail>
                  {session === undefined ? null : (
                    <Detail icon={Clock} label="Length">
                      {lengths[session.type][length]} {session.type}
                    </Detail>
                  )}
                  {slides === '' ? null : (
                    <Detail icon={Presentation} label="Slides">
                      <ExternalDetailLink href={slides}>
                        View Slides
                      </ExternalDetailLink>
                    </Detail>
                  )}
                  {hasRecording ? (
                    <Detail icon={Tv} label="Recording">
                      <ExternalDetailLink href={recording}>
                        Watch Recording
                      </ExternalDetailLink>
                    </Detail>
                  ) : null}
                  {tags.length > 0 ? (
                    <div>
                      <dt className="sr-only">Tags</dt>
                      <dd className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <Badge key={tag}>{tag}</Badge>
                        ))}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
            {isYouTube && session !== undefined ? (
              <>
                <Divider />
                <YouTube title={session.title} url={recording} />
              </>
            ) : null}
          </div>
        </Card.Body>
      </article>
    </Card>
  );
}

type EventAppearancesComponent = typeof EventAppearances & {
  Card: typeof EventAppearancesCard;
};

const EventAppearancesWithCard: EventAppearancesComponent = Object.assign(
  EventAppearances,
  { Card: EventAppearancesCard },
);

export { EventAppearancesWithCard as EventAppearances };
