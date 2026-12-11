import type { Metadata } from 'next';
import Image from 'next/image';

import { ChapterPreview } from '@/components/site/chapter-preview';
import { HyroxLedger } from '@/components/site/hyrox-ledger';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'HYROX',
  description: 'Running meets strength. HYROX with Glenn Reyes.',
};

export default function HyroxPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="sport" />;
  }

  return (
    <Page>
      <header className="flex flex-wrap justify-between gap-4">
        <h1 className="font-medium">HYROX.</h1>
        <p className="text-muted-foreground">
          Running meets strength. 8 × 1 km and 8 stations.
        </p>
      </header>
      <HyroxLedger />
      <section
        aria-labelledby="sessions"
        className="grid scroll-mt-28 gap-8 border-t pt-8 md:grid-cols-2"
        id="sessions"
      >
        <figure className="grid gap-3">
          <div className="aspect-portrait relative overflow-hidden rounded-xl">
            <Image
              alt="Glenn pushing a weighted sled down the gym track"
              className="object-cover"
              fill
              priority
              sizes="(max-width: 767px) 100vw, 50vw"
              src="/media/sport/hyrox.webp"
            />
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-muted-foreground">
              Sled track session · October 2026
            </p>
            <SectionLink href="https://www.instagram.com/glnnreyes/reel/DeG4OCCtiGY/">
              Watch the session
            </SectionLink>
          </figcaption>
        </figure>
        <figure className="grid gap-3">
          <div className="aspect-portrait relative overflow-hidden rounded-xl">
            <Image
              alt="Glenn gripping the rowing handle at HYROX Barcelona"
              className="object-cover"
              fill
              sizes="(max-width: 767px) 100vw, 50vw"
              src="/media/sport/hyrox-barcelona-row.webp"
            />
          </div>
          <figcaption className="text-muted-foreground">
            Station 05 · Rowing · HYROX Barcelona
          </figcaption>
        </figure>
      </section>
      <div className="flex flex-wrap gap-6 border-t pt-6">
        <SectionLink href="/sport">Sports overview</SectionLink>
        <SectionLink href="/freediving">Freediving</SectionLink>
        <SectionLink href="/sport/running">Running</SectionLink>
      </div>
    </Page>
  );
}
