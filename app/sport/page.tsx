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
        className="grid overflow-hidden rounded-xl border md:grid-cols-12"
      >
        <div className="aspect-portrait bg-muted relative border-b md:col-span-4 md:border-r md:border-b-0">
          <Image
            alt="A freediver silhouetted in blue water between two rock walls"
            className="object-cover"
            fill
            priority
            sizes="(max-width: 767px) 100vw, 26rem"
            src="/media/freediving/blue-canyon.webp"
          />
        </div>
        <div className="grid content-center justify-items-start gap-4 p-6 md:col-span-8 md:p-10">
          <h2 className="font-medium" id="freediving-heading">
            Freediving
          </h2>
          <p className="text-muted-foreground max-w-xl">
            Quiet, depth, and one breath at a time. Freediving is the closest
            thing to total stillness I’ve found. Part sport, part meditation,
            and something I always come back to.
          </p>
          <SectionLink href="/freediving">Explore Freediving</SectionLink>
        </div>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="flex flex-col overflow-hidden rounded-xl border">
          <div className="bg-muted relative aspect-3/4 border-b">
            <Image
              alt="Glenn running at dawn during a half marathon"
              className="object-cover object-center"
              fill
              sizes="(max-width: 767px) 100vw, 38rem"
              src="/media/sport/running-bohol.webp"
            />
          </div>
          <div className="grid gap-3 p-6">
            <h2>
              <SectionLink href="/sport/running">Running</SectionLink>
            </h2>
            <p className="text-muted-foreground">
              Road mileage, race stories, and building toward Vienna City
              Marathon 2027.
            </p>
          </div>
        </section>
        <section className="flex flex-col overflow-hidden rounded-xl border">
          <div className="bg-muted relative aspect-3/4 border-b">
            <Image
              alt="Glenn pulling the sled rope during HYROX"
              className="object-cover object-bottom"
              fill
              sizes="(max-width: 767px) 100vw, 38rem"
              src="/media/sport/hyrox-barcelona-sled-pull.webp"
            />
          </div>
          <div className="grid gap-3 p-6">
            <h2>
              <SectionLink href="/sport/hyrox">HYROX</SectionLink>
            </h2>
            <p className="text-muted-foreground">
              Running meets strength. Barcelona Doubles Mixed splits and what’s
              next.
            </p>
          </div>
        </section>
      </div>
      <Suspense fallback={null}>
        <InstagramFeed />
      </Suspense>
      <ChapterDoorways current="sport" />
    </Page>
  );
}
