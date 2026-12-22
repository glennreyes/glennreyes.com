import { ArrowUpRight } from 'lucide-react';

import { RunningJournal } from '@/components/site/running-journal';
import { SectionLink } from '@/components/site/section-link';
import { getRunningActivities } from '@/lib/activity-store';
import { stravaProfile } from '@/lib/constants';
import { getTimestamp } from '@/lib/time';

export async function ActivitySummary() {
  const runs = await getRunningActivities();
  if (runs.length > 0) {
    return <RunningJournal runs={runs} nowMs={await getTimestamp()} />;
  }

  return (
    <section
      aria-labelledby="recent-runs"
      className="grid scroll-mt-28 gap-6 border-t pt-8"
      id="journal"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-medium" id="recent-runs">
          Running journal
        </h2>
        <SectionLink href={stravaProfile}>
          <span>View recent runs on Strava</span>
          <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
        </SectionLink>
      </div>
    </section>
  );
}
