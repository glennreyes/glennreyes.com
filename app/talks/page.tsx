import type { Metadata } from 'next';

import { SpeakingFeed } from '@/components/speaking/speaking-feed';
import { Page } from '@/components/ui/layout/page';
import { getAllTalks } from '@/lib/talks';

export const metadata: Metadata = {
  title: 'Talks',
  description:
    'My 2027 talks on generative UI, coding agents and agent evals, plus recordings from past talks.',
};

export default async function TalksPage() {
  const allTalks = await getAllTalks();

  return (
    <Page>
      <Page.Header lead="I’m speaking about generative UI, coding agents and how to test what an agent can read.">
        Talks.
      </Page.Header>
      <SpeakingFeed kind="Talks" sessions={allTalks} />
    </Page>
  );
}
