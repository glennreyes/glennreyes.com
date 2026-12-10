import { getMarathonCountdown } from '@/lib/running';
import { viennaCityMarathonDate } from '@/lib/site-content';
import { getTimestamp } from '@/lib/time';

interface RaceCountdownProps {
  compact?: boolean;
}

export async function RaceCountdown({ compact = false }: RaceCountdownProps) {
  const nowMs = await getTimestamp();
  const { days, weeks } = getMarathonCountdown(viennaCityMarathonDate, nowMs);

  if (compact) {
    return (
      <span className="tabular-nums">{weeks} weeks out · 18 April 2027</span>
    );
  }

  return (
    <span className="text-muted-foreground tabular-nums">
      18 April 2027 · {weeks} weeks ({days} days) out
    </span>
  );
}
