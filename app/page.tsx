import type { Metadata, ResolvingMetadata } from 'next';

import { Hero } from '@/components/home/hero';
import { Remix } from '@/components/home/remix';
import { getRemixStories } from '@/components/home/remix-stories';
import { SectionLink } from '@/components/site/section-link';
import { SiteCards } from '@/components/site/site-cards';
import { SportPhoto } from '@/components/site/sport-photo';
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
          <section
            aria-labelledby="sports"
            className="grid gap-4 border-t pt-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="scroll-mt-28 font-medium" id="sports">
                Sports
              </h2>
              <p className="text-muted-foreground">
                Freediving, running, and HYROX away from the screen.
              </p>
            </div>
            <div className="grid gap-6 rounded-xl border p-4 md:grid-cols-12 md:items-center md:p-6">
              <div className="bg-muted relative aspect-4/3 overflow-hidden rounded-lg md:col-span-5">
                <SportPhoto
                  alt="A freediver silhouetted in blue water between two rock walls"
                  className="object-cover"
                  sizes="(min-width: 80rem) 32rem, (min-width: 48rem) 42vw, 100vw"
                  src="/media/freediving/blue-canyon.webp"
                />
              </div>
              <div className="grid justify-items-start gap-4 md:col-span-7">
                <h3 className="font-medium">One breath, below the surface.</h3>
                <p className="text-muted-foreground">
                  Freediving is where I find stillness away from the keyboard,
                  along with road miles toward Vienna City Marathon 2027 and
                  HYROX races.
                </p>
                <div className="flex flex-wrap gap-6">
                  <SectionLink href="/freediving">
                    Explore Freediving
                  </SectionLink>
                  <SectionLink href="/sport">All Sports</SectionLink>
                </div>
              </div>
            </div>
          </section>
        </div>
      </Remix>
    </Page>
  );
}
