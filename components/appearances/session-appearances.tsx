import type { FeedEventSource } from '@/lib/events';

import { toFeedEvent } from '@/lib/events';

import { Divider } from '../ui/elements/divider';
import { ActionLink } from '../ui/link/action-link';
import { H2 } from '../ui/typography/h2';
import { AppearancesFeed } from './appearances-feed';

interface SessionAppearancesProps {
  appearances: { event: FeedEventSource }[];
  now: number;
}

/** The "Appearances" section at the end of a talk or workshop page. */
export function SessionAppearances({
  appearances,
  now,
}: SessionAppearancesProps) {
  if (appearances.length === 0) {
    return null;
  }

  return (
    <>
      <Divider />
      <H2>Appearances</H2>
      <AppearancesFeed
        events={appearances.map(({ event }) => toFeedEvent(event))}
        now={now}
      >
        <ActionLink href="/appearances">All Appearances</ActionLink>
      </AppearancesFeed>
    </>
  );
}
