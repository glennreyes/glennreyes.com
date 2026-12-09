import { ArrowUpRight } from 'lucide-react';

import { Hero } from '@/components/home/hero';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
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

interface HomeCardsProps {
  headingLevel: 'h2' | 'h3';
  items: ReadonlyArray<{
    href: string;
    title: string;
    description: string;
    action: string;
  }>;
}

function HomeCards({ headingLevel: Heading, items }: HomeCardsProps) {
  return (
    <ul className="grid gap-3 md:grid-cols-3">
      {items.map(({ href, title, description, action }) => (
        <li key={href}>
          <Link
            className="hover:bg-accent/70 focus-visible:bg-accent/70 grid h-full min-h-52 grid-rows-[auto_1fr_auto] gap-4 rounded-xl border p-6 transition-colors"
            href={href}
          >
            <Heading className="font-medium">{title}</Heading>
            <p className="text-muted-foreground">{description}</p>
            <span className="inline-flex min-h-11 items-center gap-2">
              {action}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function RootPage() {
  return (
    <Page>
      <Hero />
      <section aria-labelledby="projects" className="grid gap-4 border-t pt-6">
        <h2 className="scroll-mt-28 font-medium" id="projects">
          Selected projects
        </h2>
        <HomeCards headingLevel="h3" items={projects} />
      </section>
      <section
        aria-label="Writing, speaking and teaching"
        className="border-t pt-6"
      >
        <HomeCards headingLevel="h2" items={sections} />
      </section>
    </Page>
  );
}
