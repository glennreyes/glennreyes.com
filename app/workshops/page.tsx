import type { Metadata } from 'next';

import { Page } from '@/components/ui/layout/page';
import { SpeakingFeed } from '@/components/speaking/speaking-feed';
import { getAllWorkshops } from '@/lib/workshops';

export const metadata: Metadata = {
  title: 'Workshops',
  description:
    'Hands-on workshops for 2027 on MCP Apps, coding agents and agent evals.',
};

export default async function WorkshopsPage() {
  const allWorkshops = await getAllWorkshops();

  return (
    <Page>
      <Page.Header lead="Build an MCP App, give a coding agent a better handoff or write your first agent eval.">
        Workshops.
      </Page.Header>
      <SpeakingFeed kind="Workshops" sessions={allWorkshops} />
    </Page>
  );
}
