import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';

import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { HyroxLedger } from '@/components/site/hyrox-ledger';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';
import { hyroxSummary } from '@/lib/site-content';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'HYROX',
  description:
    'HYROX Barcelona Doubles Mixed splits and next race targets with Glenn Reyes.',
};

export default function HyroxPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="sport" />;
  }

  return (
    <Page>
      <header className="grid gap-8 md:grid-cols-12 md:items-center md:gap-10">
        <div className="aspect-portrait bg-muted relative overflow-hidden rounded-xl md:col-span-4">
          <Image
            alt="Glenn pulling the sled rope during HYROX"
            className="object-cover object-top"
            fill
            priority
            sizes="(max-width: 767px) 100vw, 24rem"
            src="/media/sport/hyrox-sled-pull.jpg"
          />
        </div>
        <div className="grid justify-items-start gap-4 md:col-span-8">
          <h1 className="font-medium">HYROX.</h1>
          <p className="text-muted-foreground max-w-xl">
            Running meets strength: 8 × 1 km and 8 stations. First race was
            Barcelona Doubles Mixed at 1:27:56, sub-90 achieved. The next one is
            already locked in, aiming faster.
          </p>
          <SectionLink href={hyroxSummary.baseline.recapUrl}>
            <span>Barcelona race recap</span>
            <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
          </SectionLink>
        </div>
      </header>
      <HyroxLedger />
      <ChapterDoorways current="sport" />
    </Page>
  );
}
