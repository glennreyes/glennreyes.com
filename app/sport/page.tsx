import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { InstagramFeed } from '@/components/site/instagram-feed';
import { SportPhoto } from '@/components/site/sport-photo';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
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
      <section aria-labelledby="freediving-heading">
        <Link
          href="/freediving"
          aria-labelledby="explore-freediving"
          className="group hover:bg-accent/70 focus-visible:bg-accent/70 grid overflow-hidden rounded-xl border transition-colors md:grid-cols-12"
        >
          <div className="aspect-portrait bg-muted relative overflow-hidden border-b md:col-span-4 md:border-r md:border-b-0">
            <SportPhoto
              alt="A freediver silhouetted in blue water between two rock walls"
              className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
              preload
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
            <span
              id="explore-freediving"
              className="inline-flex min-h-11 items-center"
            >
              Explore Freediving
            </span>
          </div>
        </Link>
      </section>
      <div className="grid gap-6 md:grid-cols-2">
        <Link
          href="/sport/running"
          aria-labelledby="running-heading"
          className="group hover:bg-accent/70 focus-visible:bg-accent/70 flex flex-col overflow-hidden rounded-xl border transition-colors"
        >
          <div className="bg-muted relative aspect-3/4 overflow-hidden border-b">
            <SportPhoto
              alt="Glenn running at dawn during a half marathon"
              className="object-cover object-center motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
              sizes="(max-width: 767px) 100vw, 38rem"
              src="/media/sport/running-bohol.webp"
            />
          </div>
          <div className="grid gap-3 p-6">
            <h2 id="running-heading" className="flex min-h-11 items-center">
              Running
            </h2>
            <p className="text-muted-foreground">
              Road mileage, race stories, and building toward Vienna City
              Marathon 2027.
            </p>
          </div>
        </Link>
        <Link
          href="/sport/hyrox"
          aria-labelledby="hyrox-heading"
          className="group hover:bg-accent/70 focus-visible:bg-accent/70 flex flex-col overflow-hidden rounded-xl border transition-colors"
        >
          <div className="bg-muted relative aspect-3/4 overflow-hidden border-b">
            <SportPhoto
              alt="Glenn pulling the sled rope during HYROX"
              className="object-cover object-bottom motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
              sizes="(max-width: 767px) 100vw, 38rem"
              src="/media/sport/hyrox-barcelona-sled-pull.webp"
            />
          </div>
          <div className="grid gap-3 p-6">
            <h2 id="hyrox-heading" className="flex min-h-11 items-center">
              HYROX
            </h2>
            <p className="text-muted-foreground">
              Running meets strength. Barcelona Doubles Mixed splits and what’s
              next.
            </p>
          </div>
        </Link>
      </div>
      <Suspense fallback={null}>
        <InstagramFeed />
      </Suspense>
      <ChapterDoorways current="sport" />
    </Page>
  );
}
