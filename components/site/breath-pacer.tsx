'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

type TechniqueId = 'box' | 'tidal' | 'relax' | 'co2' | 'static';

interface BreathPhase {
  label: string;
  durationSeconds: number;
  ringScale: 'expanded' | 'contracted';
}

interface TechniqueOption {
  id: TechniqueId;
  label: string;
  summary: string;
}

const techniques: readonly TechniqueOption[] = [
  {
    id: 'box',
    label: 'Box',
    summary:
      'Equal inhale, full hold, exhale, and empty pause to steady focus before a dive.',
  },
  {
    id: 'tidal',
    label: 'Tidal 1:2',
    summary:
      'Slow diaphragmatic inhale with a passive double-length exhale to lower heart rate.',
  },
  {
    id: 'relax',
    label: '4-7-8',
    summary:
      'Extended hold and slow exhale for parasympathetic down-regulation.',
  },
  {
    id: 'co2',
    label: 'CO2 table',
    summary:
      'Six dry apnea rounds with a fixed hold and 15 seconds less recovery each round.',
  },
  {
    id: 'static',
    label: 'Static hold',
    summary:
      'Take one calm peak breath, start the clock, and log diaphragm contractions.',
  },
];

const cadenceOptions = [4, 5, 6] as const;
const co2HoldOptions = [45, 60, 90, 120] as const;
const co2RestSchedule = [120, 105, 90, 75, 60, 45] as const;

const ringRadius = 94;
const ringCircumference = 2 * Math.PI * ringRadius;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function getCadencePhases(
  technique: Exclude<TechniqueId, 'co2' | 'static'>,
  paceSeconds: number,
): BreathPhase[] {
  if (technique === 'box') {
    return [
      { label: 'Inhale', durationSeconds: paceSeconds, ringScale: 'expanded' },
      { label: 'Hold', durationSeconds: paceSeconds, ringScale: 'expanded' },
      {
        label: 'Exhale',
        durationSeconds: paceSeconds,
        ringScale: 'contracted',
      },
      {
        label: 'Empty',
        durationSeconds: paceSeconds,
        ringScale: 'contracted',
      },
    ];
  }
  if (technique === 'tidal') {
    return [
      { label: 'Inhale', durationSeconds: paceSeconds, ringScale: 'expanded' },
      {
        label: 'Exhale',
        durationSeconds: paceSeconds * 2,
        ringScale: 'contracted',
      },
    ];
  }
  return [
    { label: 'Inhale', durationSeconds: 4, ringScale: 'expanded' },
    { label: 'Hold', durationSeconds: 7, ringScale: 'expanded' },
    { label: 'Exhale', durationSeconds: 8, ringScale: 'contracted' },
  ];
}

interface Co2State {
  completed: boolean;
  roundIndex: number;
  phase: 'Rest' | 'Hold';
  phaseRemaining: number;
  phaseDuration: number;
  totalDuration: number;
}

function getCo2State(elapsedSeconds: number, holdSeconds: number): Co2State {
  const totalDuration = co2RestSchedule.reduce(
    (sum, rest) => sum + rest + holdSeconds,
    0,
  );
  if (elapsedSeconds >= totalDuration) {
    return {
      completed: true,
      roundIndex: co2RestSchedule.length - 1,
      phase: 'Hold',
      phaseRemaining: 0,
      phaseDuration: holdSeconds,
      totalDuration,
    };
  }
  let cursor = elapsedSeconds;
  for (const [index, restSeconds] of co2RestSchedule.entries()) {
    if (cursor < restSeconds) {
      return {
        completed: false,
        roundIndex: index,
        phase: 'Rest',
        phaseRemaining: restSeconds - cursor,
        phaseDuration: restSeconds,
        totalDuration,
      };
    }
    cursor -= restSeconds;
    if (cursor < holdSeconds) {
      return {
        completed: false,
        roundIndex: index,
        phase: 'Hold',
        phaseRemaining: holdSeconds - cursor,
        phaseDuration: holdSeconds,
        totalDuration,
      };
    }
    cursor -= holdSeconds;
  }
  return {
    completed: true,
    roundIndex: co2RestSchedule.length - 1,
    phase: 'Hold',
    phaseRemaining: 0,
    phaseDuration: holdSeconds,
    totalDuration,
  };
}

export function BreathPacer() {
  const [technique, setTechnique] = useState<TechniqueId>('box');
  const [paceSeconds, setPaceSeconds] = useState<number>(4);
  const [co2HoldSeconds, setCo2HoldSeconds] = useState<number>(60);
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [contractions, setContractions] = useState<number[]>([]);
  const [bestHoldSeconds, setBestHoldSeconds] = useState<number>(0);

  const activeTechnique =
    techniques.find((item) => item.id === technique) ?? techniques[0];

  const co2TotalDuration = co2RestSchedule.reduce(
    (sum, rest) => sum + rest + co2HoldSeconds,
    0,
  );

  useEffect(() => {
    if (!running) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setElapsedSeconds((seconds) => {
        const next = seconds + 1;
        if (technique === 'co2' && next >= co2TotalDuration) {
          setRunning(false);
          return co2TotalDuration;
        }
        return next;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [running, technique, co2TotalDuration]);

  function resetSession() {
    if (technique === 'static' && elapsedSeconds > bestHoldSeconds) {
      setBestHoldSeconds(elapsedSeconds);
    }
    setRunning(false);
    setElapsedSeconds(0);
    setContractions([]);
  }

  function selectTechnique(nextTechnique: TechniqueId) {
    if (technique === 'static' && elapsedSeconds > bestHoldSeconds) {
      setBestHoldSeconds(elapsedSeconds);
    }
    setTechnique(nextTechnique);
    setRunning(false);
    setElapsedSeconds(0);
    setContractions([]);
  }

  function toggleRunning() {
    if (technique === 'co2' && elapsedSeconds >= co2TotalDuration) {
      setElapsedSeconds(0);
      setRunning(true);
      return;
    }
    if (running && technique === 'static' && elapsedSeconds > bestHoldSeconds) {
      setBestHoldSeconds(elapsedSeconds);
    }
    setRunning((value) => !value);
  }

  function logContraction() {
    if (!running || elapsedSeconds === 0) {
      return;
    }
    setContractions((current) =>
      current.includes(elapsedSeconds) ? current : [...current, elapsedSeconds],
    );
  }

  let phaseLabel = 'Ready';
  let displayClock = formatClock(elapsedSeconds);
  let metaLabel = '';
  let progressRatio = 0;
  let expanded = false;
  let activeStepIndex = -1;
  let phaseSteps: BreathPhase[] = [];

  if (technique === 'static') {
    phaseLabel = running
      ? 'Hold'
      : elapsedSeconds > 0
        ? 'Paused'
        : 'One breath';
    displayClock = formatClock(elapsedSeconds);
    metaLabel =
      contractions.length > 0
        ? `1st contraction ${formatClock(contractions[0] ?? 0)}`
        : bestHoldSeconds > 0
          ? `Session best ${formatClock(bestHoldSeconds)}`
          : 'Single breath hold';
    progressRatio = (elapsedSeconds % 60) / 60;
    expanded = running;
  } else if (technique === 'co2') {
    const co2 = getCo2State(elapsedSeconds, co2HoldSeconds);
    if (co2.completed) {
      phaseLabel = 'Complete';
      displayClock = formatClock(co2.totalDuration);
      metaLabel = '6 of 6 rounds finished';
      progressRatio = 1;
      expanded = false;
    } else if (!running && elapsedSeconds === 0) {
      phaseLabel = 'Ready';
      displayClock = formatClock(co2RestSchedule[0]);
      metaLabel = `Round 1 / ${co2RestSchedule.length} · Breathe`;
      progressRatio = 0;
      expanded = false;
    } else {
      phaseLabel = co2.phase === 'Rest' ? 'Breathe' : 'Hold';
      displayClock = formatClock(co2.phaseRemaining);
      metaLabel = `Round ${co2.roundIndex + 1} / ${co2RestSchedule.length}`;
      progressRatio =
        (co2.phaseDuration - co2.phaseRemaining) / co2.phaseDuration;
      expanded = co2.phase === 'Hold';
    }
  } else {
    phaseSteps = getCadencePhases(technique, paceSeconds);
    const cycleDuration = phaseSteps.reduce(
      (sum, step) => sum + step.durationSeconds,
      0,
    );
    const cyclePosition = elapsedSeconds % cycleDuration;
    const completedCycles = Math.floor(elapsedSeconds / cycleDuration);

    let cursor = cyclePosition;
    let currentPhase = phaseSteps[0];
    let currentPhaseIndex = 0;
    for (const [index, step] of phaseSteps.entries()) {
      if (cursor < step.durationSeconds) {
        currentPhase = step;
        currentPhaseIndex = index;
        break;
      }
      cursor -= step.durationSeconds;
    }

    if (!running && elapsedSeconds === 0) {
      phaseLabel = 'Ready';
      displayClock = formatClock(cycleDuration);
      metaLabel = `${cycleDuration}s cycle`;
      progressRatio = 0;
      expanded = false;
      activeStepIndex = -1;
    } else if (currentPhase !== undefined) {
      const remaining = currentPhase.durationSeconds - cursor;
      phaseLabel = currentPhase.label;
      displayClock = `${remaining}s`;
      metaLabel = `Cycle ${completedCycles + 1} · ${formatClock(elapsedSeconds)}`;
      progressRatio = cursor / currentPhase.durationSeconds;
      expanded = currentPhase.ringScale === 'expanded';
      activeStepIndex = currentPhaseIndex;
    }
  }

  const dashOffset = ringCircumference * (1 - progressRatio);
  const co2Preview =
    technique === 'co2' ? getCo2State(elapsedSeconds, co2HoldSeconds) : null;

  return (
    <section
      aria-labelledby="breath-heading"
      className="grid scroll-mt-28 gap-6 border-t pt-8"
      id="breath"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium" id="breath-heading">
          Breath Work
        </h2>
        <p className="text-muted-foreground">
          Guided cadences, CO2 tables, and static hold practice.
        </p>
      </div>

      <fieldset
        aria-label="Breath work technique"
        className="flex min-w-0 flex-wrap gap-2"
      >
        {techniques.map((item) => {
          const active = item.id === technique;
          return (
            <button
              aria-pressed={active}
              className={cn(
                'inline-flex min-h-11 items-center rounded-full border px-4 transition-colors',
                active
                  ? 'bg-foreground text-background border-foreground'
                  : 'hover:bg-accent',
              )}
              key={item.id}
              onClick={() => {
                selectTechnique(item.id);
              }}
              type="button"
            >
              {item.label}
            </button>
          );
        })}
      </fieldset>

      <div className="grid items-center gap-8 rounded-xl border p-6 md:grid-cols-12 md:p-8">
        <div className="grid justify-items-center gap-4 md:col-span-5">
          <div className="relative grid size-56 place-items-center">
            <svg
              aria-hidden="true"
              className="absolute inset-0 size-full -rotate-90"
              viewBox="0 0 208 208"
            >
              <circle
                className="stroke-border"
                cx="104"
                cy="104"
                fill="none"
                r={ringRadius}
                strokeWidth="2"
              />
              <circle
                className="stroke-foreground transition-all duration-700 ease-linear motion-reduce:transition-none"
                cx="104"
                cy="104"
                fill="none"
                r={ringRadius}
                strokeDasharray={ringCircumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                strokeWidth="3"
              />
            </svg>
            <div
              aria-hidden="true"
              className={cn(
                'bg-foreground/10 border-foreground/25 absolute inset-6 rounded-full border transition-transform duration-1000 ease-in-out motion-reduce:transition-none',
                expanded ? 'scale-100' : 'scale-75',
              )}
            />
            <div aria-live="polite" className="relative grid gap-1 text-center">
              <span className="font-medium">{phaseLabel}</span>
              <span className="tabular-nums">{displayClock}</span>
              <span className="text-muted-foreground tabular-nums">
                {metaLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:col-span-7">
          <p className="text-muted-foreground">
            {activeTechnique?.summary ?? ''}
          </p>

          {technique === 'box' || technique === 'tidal' ? (
            <fieldset
              aria-label="Inhale pace"
              className="flex min-w-0 flex-wrap items-center gap-2"
            >
              <span className="text-muted-foreground mr-2">Pace</span>
              {cadenceOptions.map((seconds) => {
                const selected = paceSeconds === seconds;
                const label =
                  technique === 'box'
                    ? `${seconds}-${seconds}-${seconds}-${seconds}s`
                    : `${seconds}s in · ${seconds * 2}s out`;
                return (
                  <button
                    aria-pressed={selected}
                    className={cn(
                      'inline-flex min-h-11 items-center rounded-full border px-4 tabular-nums transition-colors',
                      selected
                        ? 'bg-foreground text-background border-foreground'
                        : 'hover:bg-accent',
                    )}
                    key={seconds}
                    onClick={() => {
                      setPaceSeconds(seconds);
                      setRunning(false);
                      setElapsedSeconds(0);
                    }}
                    type="button"
                  >
                    {label}
                  </button>
                );
              })}
            </fieldset>
          ) : null}

          {technique === 'co2' ? (
            <fieldset
              aria-label="CO2 hold duration"
              className="flex min-w-0 flex-wrap items-center gap-2"
            >
              <span className="text-muted-foreground mr-2">Hold target</span>
              {co2HoldOptions.map((seconds) => {
                const selected = co2HoldSeconds === seconds;
                return (
                  <button
                    aria-pressed={selected}
                    className={cn(
                      'inline-flex min-h-11 items-center rounded-full border px-4 tabular-nums transition-colors',
                      selected
                        ? 'bg-foreground text-background border-foreground'
                        : 'hover:bg-accent',
                    )}
                    key={seconds}
                    onClick={() => {
                      setCo2HoldSeconds(seconds);
                      setRunning(false);
                      setElapsedSeconds(0);
                    }}
                    type="button"
                  >
                    {formatClock(seconds)}
                  </button>
                );
              })}
            </fieldset>
          ) : null}

          {phaseSteps.length > 0 ? (
            <ul
              aria-label="Cadence phases"
              className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
            >
              {phaseSteps.map((step, index) => {
                const active = index === activeStepIndex;
                return (
                  <li
                    className={cn(
                      'flex items-center justify-between rounded-lg border px-3 py-2 tabular-nums transition-colors',
                      active
                        ? 'border-foreground bg-muted font-medium'
                        : 'text-muted-foreground',
                    )}
                    key={`${step.label}-${index}`}
                  >
                    <span>{step.label}</span>
                    <span>{step.durationSeconds}s</span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {technique === 'co2' && co2Preview !== null ? (
            <ul
              aria-label="CO2 table rounds"
              className="grid gap-2 sm:grid-cols-3"
            >
              {co2RestSchedule.map((restSeconds, index) => {
                const isCurrent =
                  !co2Preview.completed &&
                  (running || elapsedSeconds > 0) &&
                  index === co2Preview.roundIndex;
                const isDone =
                  co2Preview.completed ||
                  (elapsedSeconds > 0 && index < co2Preview.roundIndex);
                return (
                  <li
                    className={cn(
                      'grid gap-0.5 rounded-lg border px-3 py-2 tabular-nums transition-colors',
                      isCurrent
                        ? 'border-foreground bg-muted'
                        : isDone
                          ? 'bg-muted/50 text-muted-foreground'
                          : 'text-muted-foreground',
                    )}
                    key={restSeconds}
                  >
                    <span
                      className={cn(isCurrent && 'text-foreground font-medium')}
                    >
                      Round {index + 1}
                    </span>
                    <span>
                      {formatClock(restSeconds)} / {formatClock(co2HoldSeconds)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : null}

          {technique === 'static' && contractions.length > 0 ? (
            <div className="flex flex-wrap gap-2 tabular-nums">
              {contractions.map((time, index) => (
                <span
                  className="bg-muted rounded-full border px-3 py-1"
                  key={time}
                >
                  C{index + 1} · {formatClock(time)}
                </span>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              className="bg-foreground text-background inline-flex min-h-11 items-center rounded-xl px-5 transition-opacity hover:opacity-90"
              onClick={toggleRunning}
              type="button"
            >
              {running
                ? 'Pause'
                : elapsedSeconds > 0 &&
                    !(technique === 'co2' && elapsedSeconds >= co2TotalDuration)
                  ? 'Resume'
                  : 'Start'}
            </button>
            {technique === 'static' ? (
              <button
                className="hover:bg-accent inline-flex min-h-11 items-center rounded-xl border px-5 transition-colors disabled:opacity-50"
                disabled={!running}
                onClick={logContraction}
                type="button"
              >
                Mark contraction
              </button>
            ) : null}
            <button
              className="hover:bg-accent inline-flex min-h-11 items-center rounded-xl border px-5 transition-colors"
              onClick={resetSession}
              type="button"
            >
              Reset
            </button>
          </div>

          <p className="text-muted-foreground">
            Dry practice only. Never practice breath-hold exercises alone in or
            near water.
          </p>
        </div>
      </div>
    </section>
  );
}
