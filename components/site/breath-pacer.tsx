'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

type PacerMode = 'box' | 'hold';

const boxPhases = ['Inhale', 'Hold', 'Exhale', 'Rest'] as const;

function formatClock(totalSeconds: number): string {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function BreathPacer() {
  const [mode, setMode] = useState<PacerMode>('box');
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [running]);

  const phaseIndex = Math.floor(elapsedSeconds / 4) % boxPhases.length;
  const phaseLabel =
    !running && elapsedSeconds === 0
      ? 'Ready'
      : mode === 'hold'
        ? 'One breath'
        : (boxPhases[phaseIndex] ?? 'Ready');
  const expanded =
    running && (mode === 'hold' || phaseIndex === 0 || phaseIndex === 1);

  function selectMode(nextMode: PacerMode) {
    setMode(nextMode);
    setRunning(false);
    setElapsedSeconds(0);
  }

  return (
    <section
      aria-labelledby="breath-heading"
      className="grid scroll-mt-28 gap-6 border-t pt-8"
      id="breath"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium" id="breath-heading">
          One breath
        </h2>
        <p className="text-muted-foreground">
          A quiet preparation cadence or static hold timer.
        </p>
      </div>

      <div className="grid items-center gap-8 rounded-xl border p-6 md:grid-cols-2 md:p-8">
        <div className="relative mx-auto grid size-52 place-items-center">
          <div
            aria-hidden="true"
            className="border-border absolute inset-0 rounded-full border"
          />
          <div
            aria-hidden="true"
            className={cn(
              'border-foreground absolute inset-5 rounded-full border transition-transform duration-1000 ease-in-out motion-reduce:transition-none',
              expanded ? 'scale-100' : 'scale-75',
            )}
          />
          <div aria-live="polite" className="relative grid gap-1 text-center">
            <span className="font-medium">{phaseLabel}</span>
            <span className="text-muted-foreground tabular-nums">
              {formatClock(elapsedSeconds)}
            </span>
          </div>
        </div>

        <div className="grid gap-5">
          <p className="text-muted-foreground">
            {mode === 'box'
              ? 'Four seconds in, four seconds hold, four seconds out, four seconds rest.'
              : 'Take one calm breath and track your static hold.'}
          </p>
          <fieldset
            aria-label="Breath pacer mode"
            className="flex min-w-0 flex-wrap gap-2"
          >
            <button
              aria-pressed={mode === 'box'}
              className={cn(
                'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
                mode === 'box'
                  ? 'bg-foreground text-background border-foreground'
                  : 'hover:bg-accent',
              )}
              onClick={() => {
                selectMode('box');
              }}
              type="button"
            >
              Box cadence (4s)
            </button>
            <button
              aria-pressed={mode === 'hold'}
              className={cn(
                'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
                mode === 'hold'
                  ? 'bg-foreground text-background border-foreground'
                  : 'hover:bg-accent',
              )}
              onClick={() => {
                selectMode('hold');
              }}
              type="button"
            >
              Static hold
            </button>
          </fieldset>
          <div className="flex flex-wrap gap-3">
            <button
              className="bg-foreground text-background inline-flex min-h-11 items-center rounded-xl px-5 transition-opacity hover:opacity-90"
              onClick={() => {
                setRunning((value) => !value);
              }}
              type="button"
            >
              {running ? 'Pause' : elapsedSeconds > 0 ? 'Resume' : 'Start'}
            </button>
            <button
              className="hover:bg-accent inline-flex min-h-11 items-center rounded-xl border px-5 transition-colors"
              onClick={() => {
                setRunning(false);
                setElapsedSeconds(0);
              }}
              type="button"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
