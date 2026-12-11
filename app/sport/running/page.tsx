import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';

import { ActivitySummary } from '@/components/site/activity-summary';
import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { RaceCountdown } from '@/components/site/race-countdown';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished, stravaProfile } from '@/lib/constants';
import { bim2026Race, vcm2027Plan } from '@/lib/site-content';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'Running',
  description:
    'BIM 2026, the road to Vienna City Marathon 2027, and running log with Glenn Reyes.',
};

export default function RunningPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="sport" />;
  }

  return (
    <Page>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid gap-1">
          <h1 className="font-medium">Running.</h1>
          <p className="text-muted-foreground">
            One mile at a time, from comeback half marathon to Vienna 2027.
          </p>
        </div>
        <SectionLink href={stravaProfile}>
          <span>Follow on Strava</span>
          <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
        </SectionLink>
      </header>

      <section
        aria-labelledby="bim-2026-heading"
        className="grid gap-6 rounded-xl border p-5 md:grid-cols-12 md:items-stretch md:gap-8 md:p-6"
      >
        <div className="aspect-portrait bg-muted relative overflow-hidden rounded-lg md:col-span-4 md:aspect-auto md:h-full md:min-h-80">
          <Image
            alt="Glenn running at dawn during the Bohol International Marathon 2026 half marathon"
            className="object-cover object-top"
            fill
            priority
            sizes="(max-width: 767px) 100vw, 24rem"
            src="/media/sport/running.webp"
          />
        </div>
        <div className="grid content-center gap-5 md:col-span-8">
          <div className="grid gap-1">
            <span className="text-muted-foreground">
              {bim2026Race.date} · {bim2026Race.location}
            </span>
            <h2 className="font-medium" id="bim-2026-heading">
              {bim2026Race.event}
            </h2>
          </div>

          <dl className="grid grid-cols-3 gap-3 border-y py-4 tabular-nums">
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Distance</dt>
              <dd className="font-medium">{bim2026Race.distance}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Category</dt>
              <dd className="font-medium">{bim2026Race.category}</dd>
            </div>
            <div className="grid gap-1">
              <dt className="text-muted-foreground">Start · Bib</dt>
              <dd className="font-medium">
                {bim2026Race.startTime} · {bim2026Race.bib}
              </dd>
            </div>
          </dl>

          <p className="font-medium">“{bim2026Race.quote}”</p>

          <p className="text-muted-foreground">{bim2026Race.story}</p>

          <SectionLink href={stravaProfile}>
            <span>Full log on Strava</span>
            <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
          </SectionLink>
        </div>
      </section>

      <section
        aria-labelledby="vcm-2027-heading"
        className="grid scroll-mt-28 gap-6 border-t pt-8"
        id="vcm-2027"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="grid gap-1">
            <h2 className="font-medium" id="vcm-2027-heading">
              Vienna City Marathon 2027
            </h2>
            <p className="text-muted-foreground">
              42.2 km · Next on the calendar. High-level training build, month
              by month.
            </p>
          </div>
          <p className="tabular-nums">
            <Suspense
              fallback={
                <span className="text-muted-foreground">18 April 2027</span>
              }
            >
              <RaceCountdown compact />
            </Suspense>
          </p>
        </div>

        <ol className="grid gap-2">
          {vcm2027Plan.map(({ month, phase, focus }, index) => (
            <li className="grid gap-2" key={month}>
              <div className="grid gap-2 rounded-xl border p-5 md:grid-cols-12 md:items-baseline md:gap-4">
                <span className="text-muted-foreground tabular-nums md:col-span-3">
                  {String(index + 1).padStart(2, '0')} · {month}
                </span>
                <h3 className="font-medium md:col-span-3">{phase}</h3>
                <p className="text-muted-foreground md:col-span-6">{focus}</p>
              </div>
              {index < vcm2027Plan.length - 1 ? (
                <div
                  aria-hidden="true"
                  className="text-muted-foreground flex justify-center py-0.5"
                >
                  <ArrowDown className="size-4" />
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <Suspense
        fallback={<p className="text-muted-foreground">Loading runs…</p>}
      >
        <ActivitySummary />
      </Suspense>

      <ChapterDoorways current="sport" />
    </Page>
  );
}
