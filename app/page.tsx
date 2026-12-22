import type { Metadata, ResolvingMetadata } from 'next';

import { Hero } from '@/components/home/hero';
import { Remix } from '@/components/home/remix';
import { getRemixStories } from '@/components/home/remix-stories';
import { SiteCards } from '@/components/site/site-cards';
import { Page } from '@/components/ui/layout/page';
import { origin } from '@/lib/constants';
import { projects } from '@/lib/site-content';

export async function generateMetadata(
  _props: PageProps<'/'>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  // On Vercel the relative URL for the homepage can resolve to /index.
  const { openGraph } = await parent;
  return { openGraph: { ...openGraph, url: origin } };
}

const sections = [
  {
    href: '/posts',
    title: 'Writing',
    description:
      'Notes on AI, software, and the things I figure out while building.',
    action: 'Read posts',
  },
  {
    href: '/speaking',
    title: 'Speaking',
    description: 'Ideas, live demos, and conversations shared on stage.',
    action: 'Explore talks',
  },
  {
    href: '/workshops',
    title: 'Teaching',
    description: 'Hands-on workshops for people who learn by making.',
    action: 'View workshops',
  },
];

export default function RootPage() {
  return (
    <Page>
      <Hero />
      <Remix stories={getRemixStories()}>
        <div className="space-y-12">
          <section
            aria-labelledby="projects"
            className="grid gap-4 border-t pt-6"
          >
            <h2 className="scroll-mt-28 font-medium" id="projects">
              Selected projects
            </h2>
            <SiteCards headingLevel="h3" items={projects} />
          </section>
          <section aria-label="Writing, speaking and teaching" className="pt-6">
            <SiteCards headingLevel="h2" items={sections} />
          </section>
        </div>
      </Remix>
    </Page>
  );
}
