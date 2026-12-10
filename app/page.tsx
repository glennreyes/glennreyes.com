import { Hero } from '@/components/home/hero';
import { SiteCards } from '@/components/site/site-cards';
import { Page } from '@/components/ui/layout/page';
import { projects } from '@/lib/site-content';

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
      <section aria-labelledby="projects" className="grid gap-4 border-t pt-6">
        <h2 className="scroll-mt-28 font-medium" id="projects">
          Selected projects
        </h2>
        <SiteCards headingLevel="h3" items={projects} />
      </section>
      <section aria-label="Writing, speaking and teaching" className="pt-6">
        <SiteCards headingLevel="h2" items={sections} />
      </section>
    </Page>
  );
}
