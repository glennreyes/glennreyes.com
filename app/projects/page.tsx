import type { Metadata } from 'next';

import { SectionLink } from '@/components/site/section-link';
import { SiteCards } from '@/components/site/site-cards';
import { Page } from '@/components/ui/layout/page';
import { projects } from '@/lib/site-content';

export const metadata: Metadata = { title: 'Projects' };

export default function ProjectsPage() {
  return (
    <Page>
      <Page.Header lead="A few things I’ve made.">Projects.</Page.Header>
      <SiteCards headingLevel="h2" items={projects} />
      <section
        aria-labelledby="unitydive-bridge"
        className="grid gap-4 border-t pt-6 md:grid-cols-2"
      >
        <div className="flex items-baseline gap-4">
          <h2 className="font-medium" id="unitydive-bridge">
            Unitydive
          </h2>
          <span className="text-muted-foreground">In the making</span>
        </div>
        <div className="grid gap-3">
          <p className="text-muted-foreground">
            Where software engineering and freediving meet.
          </p>
          <SectionLink href="/freediving#unitydive">
            Explore Freediving chapter
          </SectionLink>
        </div>
      </section>
    </Page>
  );
}
