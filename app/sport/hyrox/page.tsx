import type { Metadata } from 'next';

import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { HyroxLedger } from '@/components/site/hyrox-ledger';
import { StatCard } from '@/components/site/stat-card';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';
import { hyroxBarcelonaRace } from '@/lib/site-content';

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
      <header className="grid gap-1">
        <h1 className="font-medium">HYROX.</h1>
        <p className="text-muted-foreground">
          Running meets strength: 8 × 1 km and 8 stations.
        </p>
      </header>
      <StatCard
        eyebrow={`${hyroxBarcelonaRace.date} · ${hyroxBarcelonaRace.detail}`}
        fixedPhoto
        headingId="hyrox-barcelona-heading"
        image={{
          alt: 'Glenn pulling the sled rope during HYROX',
          aspectRatio: '2/3',
          src: '/media/sport/hyrox-barcelona-sled-pull.webp',
        }}
        link={{
          href: hyroxBarcelonaRace.stravaUrl,
          label: 'View race on Strava',
        }}
        priority
        stats={hyroxBarcelonaRace.stats}
        title={hyroxBarcelonaRace.event}
      >
        <ul className="text-muted-foreground grid list-disc gap-1 pl-5">
          {hyroxBarcelonaRace.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </StatCard>
      <HyroxLedger />
      <ChapterDoorways current="sport" />
    </Page>
  );
}
