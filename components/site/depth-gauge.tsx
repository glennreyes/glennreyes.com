'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const depthSteps = [
  { meters: 0, ata: '1.0', heightClass: 'h-0' },
  { meters: 5, ata: '1.5', heightClass: 'h-1/6' },
  { meters: 10, ata: '2.0', heightClass: 'h-2/6' },
  { meters: 15, ata: '2.5', heightClass: 'h-3/6' },
  { meters: 20, ata: '3.0', heightClass: 'h-4/6' },
  { meters: 25, ata: '3.5', heightClass: 'h-5/6' },
  { meters: 30, ata: '4.0', heightClass: 'h-full' },
] as const;

export function DepthGauge() {
  const [stepIndex, setStepIndex] = useState(0);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    function updateDepth() {
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      const index = Math.round(ratio * (depthSteps.length - 1));
      setStepIndex(index);
    }

    updateDepth();
    window.addEventListener('scroll', updateDepth, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateDepth);
    };
  }, [enabled]);

  const current = depthSteps[stepIndex] ?? depthSteps[0];

  return (
    <aside
      aria-label="Scroll depth indicator"
      className="fixed top-1/2 right-5 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
    >
      {enabled ? (
        <div
          aria-hidden="true"
          className="pointer-events-none flex items-center gap-3"
        >
          <div className="grid text-right tabular-nums">
            <span>{current.meters} m</span>
            <span className="text-muted-foreground">{current.ata} ATA</span>
          </div>
          <div className="bg-border relative h-48 w-0.5 overflow-hidden rounded-full">
            <div
              className={cn(
                'bg-foreground w-full rounded-full transition-all duration-300 motion-reduce:transition-none',
                current.heightClass,
              )}
            />
          </div>
        </div>
      ) : null}
      <button
        aria-pressed={enabled}
        className="bg-background/90 text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center rounded-full border px-3 transition-colors"
        onClick={() => {
          setEnabled((value) => !value);
        }}
        type="button"
      >
        {enabled ? 'Hide gauge' : 'Depth gauge'}
      </button>
    </aside>
  );
}
