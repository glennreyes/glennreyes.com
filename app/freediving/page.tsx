import type { Metadata } from 'next';

import { BreathPacer } from '@/components/site/breath-pacer';
import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { DepthGauge } from '@/components/site/depth-gauge';
import { DiveLog } from '@/components/site/dive-log';
import { MediaCard } from '@/components/site/media-card';
import { MediaGallery } from '@/components/site/media-gallery';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';
import { freedivingMedia } from '@/lib/site-content';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'Freediving',
  description: 'Freediving films and photographs by Glenn Reyes.',
};

export default function FreedivingPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="freediving" />;
  }

  const cover = freedivingMedia.find((media) => media.id === 'sardines');

  return (
    <Page>
      <DepthGauge />
      <header className="relative isolate grid min-h-80 content-end gap-3 overflow-hidden rounded-xl bg-slate-950 p-7 text-white md:min-h-96 md:p-10">
        {cover !== undefined ? (
          <>
            <MediaCard
              className="absolute inset-0 -z-20 rounded-none"
              media={cover}
              priority
              showCaption={false}
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/20 to-transparent" />
          </>
        ) : null}
        <h1 className="font-medium">Freediving.</h1>
        <p>One breath. A different perspective.</p>
      </header>
      <section aria-labelledby="gallery" className="grid gap-5">
        <h2 className="scroll-mt-28 font-medium" id="gallery">
          Gallery
        </h2>
        <MediaGallery items={freedivingMedia} />
      </section>
      <DiveLog />
      <BreathPacer />
      <section
        className="grid scroll-mt-28 gap-5 border-t pt-8 md:grid-cols-2"
        id="unitydive"
      >
        <div className="flex items-baseline gap-4">
          <h2 className="font-medium">Unitydive</h2>
          <span className="text-muted-foreground">In the making</span>
        </div>
        <div className="grid gap-3">
          <p>
            A project built where software engineering and freediving meet. More
            soon.
          </p>
          <SectionLink href="/projects">Other projects</SectionLink>
        </div>
      </section>
      <div className="flex flex-wrap gap-6 border-t pt-6">
        <SectionLink href="/sport">Sports overview</SectionLink>
        <SectionLink href="/sport/running">Running</SectionLink>
        <SectionLink href="/sport/hyrox">HYROX</SectionLink>
      </div>
      <ChapterDoorways current="sport" />
    </Page>
  );
}
