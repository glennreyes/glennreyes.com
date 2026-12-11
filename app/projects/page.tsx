import type { Metadata } from 'next';

import { SiteCards } from '@/components/site/site-cards';
import { Page } from '@/components/ui/layout/page';
import { projects } from '@/lib/site-content';

export const metadata: Metadata = { title: 'Projects' };

export default function ProjectsPage() {
  return (
    <Page>
      <Page.Header lead="A few things I’ve made.">Projects.</Page.Header>
      <SiteCards headingLevel="h2" items={projects} />
    </Page>
  );
}
