import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';

import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { InstagramFeed } from '@/components/site/instagram-feed';
import { RaceCountdown } from '@/components/site/race-countdown';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished, stravaProfile } from '@/lib/constants';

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
        className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12"
      >
        <div className="aspect-portrait relative overflow-hidden rounded-xl">
          <Image
            alt="A freediver silhouetted in blue water between two rock walls"
            className="object-cover"
            fill
            priority
            sizes="(max-width: 767px) 100vw, 50vw"
            src="/media/freediving/blue-canyon.webp"
          />
        </div>
        <div className="grid justify-items-start gap-4">
          <h2 className="font-medium" id="freediving-heading">
            Freediving
          </h2>
          <p className="text-muted-foreground">
            One breath. Underwater films, dive notes from Napaling and Moalboal,
            and Unitydive.
          </p>
          <SectionLink href="/freediving">Explore Freediving</SectionLink>
        </div>
      </section>
      <ul className="grid gap-3 md:grid-cols-3">
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">Vienna City Marathon</span>
          <Suspense
            fallback={<span className="tabular-nums">18 April 2027</span>}
          >
            <RaceCountdown compact />
          </Suspense>
        </li>
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">HYROX format</span>
          <span className="tabular-nums">8 × 1 km · 8 workout stations</span>
        </li>
        <li className="grid gap-1 rounded-xl border p-5">
          <span className="text-muted-foreground">Full activity log</span>
          <SectionLink href={stravaProfile}>Follow on Strava</SectionLink>
        </li>
      </ul>
      <div className="grid gap-8 md:grid-cols-2">
        <section className="grid content-start gap-4">
          <div className="aspect-portrait relative overflow-hidden rounded-xl">
            <Image
              alt="Glenn running at dusk during a race"
              className="object-cover"
              fill
              sizes="(max-width: 767px) 100vw, 50vw"
              src="/media/sport/running.webp"
            />
          </div>
          <h2>
            <SectionLink href="/sport/running">Running</SectionLink>
          </h2>
          <p className="text-muted-foreground">
            VCM &amp; BIM. Marathon season, 2027.
          </p>
        </section>
        <section className="grid content-start gap-4 md:pt-16">
          <div className="aspect-portrait relative overflow-hidden rounded-xl">
            <Image
              alt="Glenn pushing a weighted sled on the gym track"
              className="object-cover"
              fill
              sizes="(max-width: 767px) 100vw, 50vw"
              src="/media/sport/hyrox.webp"
            />
          </div>
          <h2>
            <SectionLink href="/sport/hyrox">HYROX</SectionLink>
          </h2>
          <p className="text-muted-foreground">
            Running meets strength. 8-station benchmark ledger.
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
