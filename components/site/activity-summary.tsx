import { RunningJournal } from '@/components/site/running-journal';
import { getRunningActivities } from '@/lib/activity-store';
import { getTimestamp } from '@/lib/time';

export async function ActivitySummary() {
  const [activities, nowMs] = await Promise.all([
    getRunningActivities(),
    getTimestamp(),
  ]);

  return <RunningJournal initialActivities={activities} nowMs={nowMs} />;
}
