import type { Metadata } from 'next';

import { BreathPacer } from '@/components/site/breath-pacer';
import { CertificationCard } from '@/components/site/certification-card';
import { ChapterDoorways } from '@/components/site/chapter-doorways';
import { ChapterPreview } from '@/components/site/chapter-preview';
import { StatCard } from '@/components/site/stat-card';
import { Page } from '@/components/ui/layout/page';
import { personalChaptersPublished } from '@/lib/constants';
import { freedivingPersonalBests, wave3Requirements } from '@/lib/site-content';

export const metadata: Metadata = {
  robots: personalChaptersPublished
    ? undefined
    : { index: false, follow: true },
  title: 'Freediving',
  description:
    'Freediving personal bests, Molchanovs Wave 3, and breath work with Glenn Reyes.',
};

export default function FreedivingPage() {
  if (!personalChaptersPublished) {
    return <ChapterPreview chapter="freediving" />;
  }

  return (
    <Page>
      <header className="grid gap-1">
        <h1 className="font-medium">Freediving.</h1>
        <p className="text-muted-foreground max-w-xl">
          Quiet, depth, and one breath at a time. Freediving is the closest
          thing to total stillness I’ve found. Part sport, part meditation, and
          something I always come back to.
        </p>
      </header>

      <StatCard
        eyebrow="Pool and open water"
        headingId="freediving-pbs-heading"
        image={{
          alt: 'A freediver silhouetted in blue water between two rock walls',
          objectPosition: 'center',
          src: '/media/freediving/blue-canyon.webp',
        }}
        priority
        stats={freedivingPersonalBests}
        title="Personal bests"
      >
        <p className="text-muted-foreground">
          Freediving isn’t about the numbers for me, but they’re a nice way to
          see how far the calm has come.
        </p>
      </StatCard>

      <section
        aria-labelledby="wave-3-heading"
        className="grid gap-8 border-t pt-8 md:grid-cols-12 md:items-center md:gap-10"
      >
        <div className="flex justify-center md:col-span-5 md:justify-start">
          <CertificationCard />
        </div>
        <div className="grid gap-5 md:col-span-7">
          <div className="grid gap-1">
            <h2 className="font-medium" id="wave-3-heading">
              Molchanovs Wave 3
            </h2>
            <p className="text-muted-foreground">
              Master Freediving, the third of four Molchanovs levels.
            </p>
          </div>
          <p className="text-muted-foreground">
            To certify, I had to hit every pool and depth minimum below, buddy
            another freediver from 20 m, and pass a rescue from 20 m with a 20 m
            surface tow.
          </p>
          <table className="w-full border-collapse tabular-nums">
            <caption className="sr-only">
              Wave 3 requirements compared with my personal bests
            </caption>
            <thead>
              <tr className="text-muted-foreground border-b text-left">
                <th className="py-2 pr-3 font-normal" scope="col">
                  Discipline
                </th>
                <th className="py-2 pr-3 font-normal" scope="col">
                  Required
                </th>
                <th className="py-2 font-normal" scope="col">
                  My best
                </th>
              </tr>
            </thead>
            <tbody>
              {wave3Requirements.map((requirement) => (
                <tr className="border-b" key={requirement.discipline}>
                  <th className="py-2 pr-3 text-left font-normal" scope="row">
                    {requirement.discipline}
                  </th>
                  <td className="text-muted-foreground py-2 pr-3">
                    {requirement.required}
                  </td>
                  <td className="py-2 font-medium">
                    {requirement.personalBest}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-muted-foreground">
            As a Wave 3 freediver, I can dive comfortably to 34 to 40 m in
            bi-fins and free immersion, buddy other freedivers from 20 m, and
            assist instructors on Wave 1 and 2 courses. Next up would be the
            instructor track or Wave 4 competitive freediving.
          </p>
        </div>
      </section>

      <BreathPacer />
      <ChapterDoorways current="sport" />
    </Page>
  );
}
