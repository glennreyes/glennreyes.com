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
          I’m not really chasing numbers, but it’s fun to look back and see how
          far I’ve come.
        </p>
      </StatCard>

      <section
        aria-labelledby="wave-3-heading"
        className="grid gap-10 border-t pt-8"
      >
        <div className="grid gap-1">
          <h2 className="font-medium" id="wave-3-heading">
            Molchanovs Wave 3
          </h2>
          <p className="text-muted-foreground">
            Master Freediving, the third of four Molchanovs levels.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="flex min-w-0 justify-center px-3 lg:col-span-7 lg:justify-start lg:px-0">
            <CertificationCard />
          </div>
          <div className="grid min-w-0 gap-4 lg:col-span-5">
            <p>
              I got my Wave 3, depth and pool, in September 2026 with my
              instructor Niel. It’s the Master Freediving level, and the one I’m
              proudest of so far.
            </p>
            <p className="text-muted-foreground">To pass, I had to:</p>
            <ul className="grid list-disc gap-1 pl-5">
              <li>Hit every pool and depth minimum in the table below</li>
              <li>Buddy another freediver from 20 m</li>
              <li>Rescue a diver from 20 m and tow them 20 m at the surface</li>
            </ul>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 overflow-x-auto lg:col-span-7">
            <table className="w-full border-collapse tabular-nums">
              <caption className="text-muted-foreground pb-2 text-left">
                Wave 3 minimums next to my bests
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
                    <td className="text-muted-foreground py-2 pr-3 whitespace-nowrap">
                      {requirement.required}
                    </td>
                    <td className="py-2 font-medium whitespace-nowrap">
                      {requirement.personalBest}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid min-w-0 content-start gap-3 lg:col-span-5">
            <h3 className="font-medium">What I can do now</h3>
            <ul className="grid list-disc gap-1 pl-5">
              <li>
                Dive comfortably to 34 to 40 m in bi-fins and free immersion
              </li>
              <li>Buddy other freedivers from 20 m</li>
              <li>Assist instructors on Wave 1 and 2 courses</li>
              <li>Go for the instructor course or Wave 4 competitive next</li>
            </ul>
          </div>
        </div>
      </section>

      <BreathPacer />
      <ChapterDoorways current="sport" />
    </Page>
  );
}
