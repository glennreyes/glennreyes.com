import { ArrowUpRight } from 'lucide-react';

import { RunningJournal } from '@/components/site/running-journal';
import { SectionLink } from '@/components/site/section-link';
import { getRunningActivities } from '@/lib/activity-store';
import { stravaProfile } from '@/lib/constants';
import { getTimestamp } from '@/lib/time';

function isProfileFeed(url: string) {
  // Strava calls the profile feed "latest-rides" even when the sport is running.
  const prefix = stravaProfile + '/latest-rides/';
  return (
    url.startsWith(prefix) && /^[a-f0-9]{40}$/.test(url.slice(prefix.length))
  );
}

export async function ActivitySummary() {
  const feed = process.env.STRAVA_RUN_FEED_URL?.trim() ?? '';
  if (feed === '') {
    const runs = await getRunningActivities();
    if (runs.length > 0) {
      return <RunningJournal runs={runs} nowMs={await getTimestamp()} />;
    }
  }

  const showFeed = isProfileFeed(feed);
  return (
    <section
      aria-labelledby="recent-runs"
      className="grid scroll-mt-28 content-start gap-6 border-t pt-8 lg:has-[iframe]:w-84"
      id="journal"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-medium" id="recent-runs">
          Running journal
        </h2>
        <SectionLink href={stravaProfile}>
          <span>
            {showFeed ? 'View on Strava' : 'View recent runs on Strava'}
          </span>
          <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
        </SectionLink>
      </div>
      {showFeed ? (
        <iframe
          className="w-full rounded-xl bg-white scheme-light"
          height="454"
          loading="lazy"
          referrerPolicy="no-referrer"
          src={feed}
          title="Glenn’s recent runs on Strava"
          width="300"
        />
      ) : null}
    </section>
  );
}
