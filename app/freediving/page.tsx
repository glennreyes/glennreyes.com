import type { Metadata } from 'next';
import Image from 'next/image';

import { BreathPacer } from '@/components/site/breath-pacer';
import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'Freediving',
  description: 'Freediving and breath work with Glenn Reyes.',
};

export default function FreedivingPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="freediving" />;
  }

  return (
    <Page>
      <header className="grid gap-8 md:grid-cols-12 md:items-center md:gap-10">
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
        <div className="grid gap-4 md:col-span-8">
          <h1 className="font-medium">Freediving.</h1>
          <p className="text-muted-foreground max-w-xl">
            Quiet, depth, and one breath at a time. Freediving is the closest
            thing to total stillness I’ve found. Part sport, part meditation,
            and something I always come back to.
          </p>
        </div>
      </header>
      <BreathPacer />
      <ChapterDoorways current="sport" />
    </Page>
  );
}
