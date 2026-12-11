import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';

import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { InstagramFeed } from '@/components/site/instagram-feed';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'Sports',
  description:
    'Freediving, running, HYROX, and life away from the screen with Glenn Reyes.',
};

export default function SportPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="sport" />;
  }

  return (
    <Page>
      <header className="flex flex-wrap justify-between gap-4">
        <h1 className="font-medium">Sports.</h1>
        <p className="text-muted-foreground">
          Freediving, running, HYROX, and the everyday sessions.
        </p>
      </header>
      <section
        aria-labelledby="freediving-heading"
        className="grid gap-8 md:grid-cols-12 md:items-center md:gap-10"
      >
        <div className="aspect-portrait bg-muted relative overflow-hidden rounded-xl md:col-span-4">
          <Image
            alt="A freediver silhouetted in blue water between two rock walls"
            className="object-cover"
            fill
            priority
            sizes="(max-width: 767px) 100vw, 24rem"
            src="/media/freediving/blue-canyon.webp"
          />
        </div>
        <div className="grid justify-items-start gap-4 md:col-span-8">
          <h2 className="font-medium" id="freediving-heading">
            Freediving
          </h2>
          <p className="text-muted-foreground max-w-xl">
            Quiet, depth, and one breath at a time. Freediving is the closest
            thing to total stillness I’ve found—part sport, part meditation, and
            something I always come back to.
          </p>
          <SectionLink href="/freediving">
            <span>Explore Freediving</span>
            <ArrowRight aria-hidden="true" className="ml-2 size-4" />
          </SectionLink>
        </div>
      </section>
      <div className="grid gap-8 md:grid-cols-2">
        <section className="grid content-start gap-4">
          <div className="bg-muted relative aspect-4/3 overflow-hidden rounded-xl">
            <Image
              alt="Glenn running at dawn during a half marathon"
              className="object-cover object-top"
              fill
              sizes="(max-width: 767px) 100vw, 38rem"
              src="/media/sport/running.webp"
            />
          </div>
          <h2>
            <SectionLink href="/sport/running">
              <span>Running</span>
              <ArrowRight aria-hidden="true" className="ml-2 size-4" />
            </SectionLink>
          </h2>
          <p className="text-muted-foreground">
            Road mileage, race stories, and building toward Vienna City Marathon
            2027.
          </p>
        </section>
        <section className="grid content-start gap-4">
          <div className="bg-muted relative aspect-4/3 overflow-hidden rounded-xl">
            <Image
              alt="Glenn pulling the sled rope during HYROX"
              className="object-cover object-top"
              fill
              sizes="(max-width: 767px) 100vw, 38rem"
              src="/media/sport/hyrox-sled-pull.jpg"
            />
          </div>
          <h2>
            <SectionLink href="/sport/hyrox">
              <span>HYROX</span>
              <ArrowRight aria-hidden="true" className="ml-2 size-4" />
            </SectionLink>
          </h2>
          <p className="text-muted-foreground">
            Running meets strength. Barcelona Doubles Mixed splits and what’s
            next.
          </p>
        </section>
      </div>
      <Suspense fallback={null}>
        <InstagramFeed />
      </Suspense>
      <ChapterDoorways current="sport" />
    </Page>
  );
}
