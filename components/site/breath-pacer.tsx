'use client';

import {
  Check,
  Footprints,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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
  benefits: readonly string[];
}

const techniques: readonly TechniqueOption[] = [
  {
    id: 'box',
    label: 'Box',
    summary:
      'Breathe in, hold, breathe out, hold. Same count for each side of the box.',
    benefits: [
      'Gets my head straight before a dive or a race',
      'Brings the breath back under control when stress kicks in',
      'Works anywhere, even with my eyes open at my desk',
    ],
  },
  {
    id: 'tidal',
    label: 'Tidal 1:2',
    summary:
      'A slow belly breath in, then let it out twice as long without forcing it.',
    benefits: [
      'Long exhales slow my heart rate down',
      'It’s basically my breathe-up before every dive',
      'Helps me recover between intervals and HYROX stations',
    ],
  },
  {
    id: 'relax',
    label: '4-7-8',
    summary: 'In for 4, hold for 7, out for 8. A slow one for winding down.',
    benefits: [
      'Helps me switch off before sleep',
      'Takes the edge off anxious moments in a few rounds',
      'A gentle way to get used to short breath holds',
    ],
  },
  {
    id: 'co2',
    label: 'CO2 table',
    summary:
      'Six dry breath holds of the same length, with 15 seconds less rest each round.',
    benefits: [
      'Trains you to stay calm when the urge to breathe kicks in',
      'Makes contractions feel familiar instead of scary',
      'Carries over to staying relaxed in hard efforts on land',
    ],
  },
  {
    id: 'static',
    label: 'Static hold',
    summary:
      'Take one calm, full breath, start the clock and hold. Tap when contractions start.',
    benefits: [
      'Shows where your breath hold is today',
      'Tracks when contractions start, a good sign of how relaxed you are',
      'Teaches you to stay loose when it gets uncomfortable',
    ],
  },
];

const breathWorkUses = [
  {
    title: 'Freediving',
    detail:
      'A slow breathe-up drops my heart rate, saves oxygen, and keeps me relaxed on the way down.',
    Icon: Waves,
  },
  {
    title: 'Running and HYROX',
    detail:
      'I recover faster between efforts and stay calm when the legs start burning.',
    Icon: Footprints,
  },
  {
    title: 'Everyday life',
    detail:
      'A few long exhales take the edge off a stressful day and help me fall asleep.',
    Icon: Moon,
  },
];

interface SegmentedOption<Value extends string | number> {
  value: Value;
  label: string;
}

interface SegmentedControlProps<Value extends string | number> {
  name: string;
  legend: string;
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

function SegmentedControl<Value extends string | number>({
  name,
  legend,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  return (
    <fieldset className="grid min-w-0 gap-2">
      <legend className="text-muted-foreground mb-2">{legend}</legend>
      <div className="bg-muted flex w-full max-w-full gap-1 overflow-x-auto rounded-full border p-1 sm:w-fit">
        {options.map((option) => (
          <label className="relative shrink-0 grow" key={option.value}>
            <input
              checked={option.value === value}
              className="peer absolute inset-0 z-10 cursor-pointer appearance-none rounded-full opacity-0 outline-hidden"
              name={name}
              onChange={() => {
                onChange(option.value);
              }}
              type="radio"
              value={option.value}
            />
            <span className="text-muted-foreground peer-hover:text-foreground peer-checked:bg-background peer-checked:text-foreground pointer-events-none flex min-h-11 items-center justify-center rounded-full px-4 whitespace-nowrap tabular-nums decoration-2 underline-offset-4 transition-colors peer-checked:shadow-sm peer-focus-visible:underline">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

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

interface ToneOptions {
  frequency: number;
  durationSeconds: number;
  gain: number;
  type: OscillatorType;
  delaySeconds?: number;
}

function playTone(
  context: AudioContext,
  { frequency, durationSeconds, gain, type, delaySeconds = 0 }: ToneOptions,
) {
  const start = context.currentTime + delaySeconds;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(gain, start + 0.004);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + durationSeconds);
  oscillator.connect(envelope).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + durationSeconds + 0.02);
}

function playSwitch(context: AudioContext, turningOn: boolean) {
  const [first, second] = turningOn ? [1400, 2100] : [2100, 1400];
  playTone(context, {
    frequency: first,
    durationSeconds: 0.035,
    gain: 0.05,
    type: 'triangle',
  });
  playTone(context, {
    frequency: second,
    durationSeconds: 0.045,
    gain: 0.05,
    type: 'triangle',
    delaySeconds: 0.04,
  });
}

function playTick(context: AudioContext, accent: boolean) {
  playTone(context, {
    frequency: accent ? 1580 : 1050,
    durationSeconds: accent ? 0.09 : 0.05,
    gain: accent ? 0.06 : 0.03,
    type: 'sine',
  });
}

export function BreathPacer() {
  const [technique, setTechnique] = useState<TechniqueId>('box');
  const [paceSeconds, setPaceSeconds] = useState<number>(4);
  const [co2HoldSeconds, setCo2HoldSeconds] = useState<number>(60);
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [contractions, setContractions] = useState<number[]>([]);
  const [bestHoldSeconds, setBestHoldSeconds] = useState<number>(0);
  const [soundOn, setSoundOn] = useState(true);
  const [isMetronomeVisible, setIsMetronomeVisible] = useState(true);
  const audioContextRef = useRef<AudioContext | null>(null);
  const lastTickRef = useRef(0);
  const metronomeRef = useRef<HTMLDivElement | null>(null);

  useEffect(
    () => () => {
      void audioContextRef.current?.close();
    },
    [],
  );

  useEffect(() => {
    const element = metronomeRef.current;
    if (element === null || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry !== undefined) {
        setIsMetronomeVisible(entry.isIntersecting);
      }
    });

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  function getAudioContext(): AudioContext | null {
    if (typeof window.AudioContext === 'undefined') {
      return null;
    }
    if (audioContextRef.current === null) {
      audioContextRef.current = new window.AudioContext();
    }
    if (audioContextRef.current.state === 'suspended') {
      void audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }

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
    if (soundOn) {
      const context = getAudioContext();
      if (context !== null) {
        playSwitch(context, !running);
      }
    }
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
  let phaseStarted = false;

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
    phaseStarted = elapsedSeconds % 60 === 0;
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
      phaseStarted = co2.phaseRemaining === co2.phaseDuration;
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
      phaseStarted = cursor === 0;
    }
  }

  useEffect(() => {
    if (elapsedSeconds === lastTickRef.current) {
      return;
    }
    lastTickRef.current = elapsedSeconds;
    const context = audioContextRef.current;
    if (!running || !soundOn || elapsedSeconds === 0 || context === null) {
      return;
    }
    playTick(context, phaseStarted);
  }, [elapsedSeconds, phaseStarted, running, soundOn]);

  const dashOffset = ringCircumference * (1 - progressRatio);
  const co2Preview =
    technique === 'co2' ? getCo2State(elapsedSeconds, co2HoldSeconds) : null;

  const startLabel = running
    ? 'Pause'
    : elapsedSeconds > 0 &&
        !(technique === 'co2' && elapsedSeconds >= co2TotalDuration)
      ? 'Resume'
      : 'Start';

  return (
    <section
      aria-labelledby="breath-heading"
      className="grid scroll-mt-28 gap-6 border-t pt-8"
      id="breath"
    >
      <div className="grid max-w-2xl gap-1">
        <h2 className="font-medium" id="breath-heading">
          Breath Work
        </h2>
        <p className="text-muted-foreground">
          Breathing runs on autopilot, but it’s also the one thing you can take
          over any time. Freediving showed me how much that matters, and now I
          use it way beyond the water.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {breathWorkUses.map(({ title, detail, Icon }) => (
          <li
            className="grid content-start gap-2 rounded-xl border p-5 sm:max-lg:odd:last:col-span-full"
            key={title}
          >
            <Icon aria-hidden="true" className="text-muted-foreground size-5" />
            <span className="font-medium">{title}</span>
            <span className="text-muted-foreground">{detail}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-8 rounded-xl border p-5 lg:p-8">
        <p className="text-muted-foreground max-w-2xl">
          No water or gear needed. Pick a technique, give it a few minutes, and
          see how you feel. This tool helps you get started.
        </p>
        <SegmentedControl
          legend="Technique"
          name="breath-technique"
          onChange={selectTechnique}
          options={techniques.map((item) => ({
            value: item.id,
            label: item.label,
          }))}
          value={technique}
        />

        <div className="grid items-start gap-8 md:grid-cols-12 md:max-lg:gap-4">
          <div className="grid justify-items-center gap-6 md:col-span-5">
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
                  className="stroke-foreground"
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
              <div
                aria-live="polite"
                className="relative grid gap-1 text-center"
              >
                <span className="font-medium">{phaseLabel}</span>
                <span className="tabular-nums">{displayClock}</span>
                <span className="text-muted-foreground tabular-nums">
                  {metaLabel}
                </span>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="relative mx-3 h-4 w-48"
              ref={metronomeRef}
            >
              <span className="bg-border absolute inset-x-0 top-1/2 h-px" />
              <span className="bg-muted-foreground absolute top-1/2 left-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full" />
              <span className="bg-muted-foreground absolute top-1/2 left-1/2 h-2 w-px -translate-y-1/2" />
              <span className="bg-muted-foreground absolute top-1/2 right-0 size-1.5 translate-x-1/2 -translate-y-1/2 rounded-full" />
              <span
                className={cn(
                  'metronome-dot',
                  running && isMetronomeVisible && 'metronome-dot--running',
                  !isMetronomeVisible && 'metronome-dot--offscreen',
                )}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                className="bg-foreground text-background inline-flex min-h-12 items-center gap-2 rounded-full px-6 font-medium shadow-sm transition duration-100 hover:opacity-90 motion-safe:active:scale-98 motion-reduce:transition-none"
                onClick={toggleRunning}
                type="button"
              >
                {running ? (
                  <Pause aria-hidden="true" className="size-4 fill-current" />
                ) : (
                  <Play aria-hidden="true" className="size-4 fill-current" />
                )}
                {startLabel}
              </button>
              <button
                aria-label="Reset"
                className="hover:bg-accent focus-visible:bg-foreground focus-visible:text-background grid size-12 place-items-center rounded-full border transition duration-100 hover:-rotate-45 motion-safe:active:scale-98 motion-reduce:transition-none motion-reduce:hover:rotate-0"
                onClick={resetSession}
                title="Reset"
                type="button"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
              </button>
              <button
                aria-label="Sound"
                aria-pressed={soundOn}
                className="hover:bg-accent focus-visible:bg-foreground focus-visible:text-background grid size-12 place-items-center rounded-full border transition duration-100 motion-safe:active:scale-98 motion-reduce:transition-none"
                onClick={() => {
                  if (!soundOn) {
                    getAudioContext();
                  }
                  setSoundOn(!soundOn);
                }}
                title={soundOn ? 'Mute sounds' : 'Turn sounds on'}
                type="button"
              >
                {soundOn ? (
                  <Volume2 aria-hidden="true" className="size-4" />
                ) : (
                  <VolumeX aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>

            {technique === 'static' ? (
              <button
                className="hover:bg-accent pressable inline-flex min-h-11 items-center gap-2 rounded-full border px-5 disabled:opacity-50"
                disabled={!running}
                onClick={logContraction}
                type="button"
              >
                <Plus aria-hidden="true" className="size-4" />
                Mark contraction
              </button>
            ) : null}
          </div>

          <div className="grid gap-6 md:col-span-7">
            <p>{activeTechnique?.summary ?? ''}</p>

            {technique === 'box' || technique === 'tidal' ? (
              <SegmentedControl
                legend="Pace"
                name="breath-pace"
                onChange={(seconds) => {
                  setPaceSeconds(seconds);
                  setRunning(false);
                  setElapsedSeconds(0);
                }}
                options={cadenceOptions.map((seconds) => ({
                  value: seconds,
                  label:
                    technique === 'box'
                      ? `${seconds}-${seconds}-${seconds}-${seconds}s`
                      : `${seconds}s in · ${seconds * 2}s out`,
                }))}
                value={paceSeconds}
              />
            ) : null}

            {technique === 'co2' ? (
              <SegmentedControl
                legend="Hold target"
                name="breath-co2-hold"
                onChange={(seconds) => {
                  setCo2HoldSeconds(seconds);
                  setRunning(false);
                  setElapsedSeconds(0);
                }}
                options={co2HoldOptions.map((seconds) => ({
                  value: seconds,
                  label: formatClock(seconds),
                }))}
                value={co2HoldSeconds}
              />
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
                className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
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
                        className={cn(
                          isCurrent && 'text-foreground font-medium',
                        )}
                      >
                        Round {index + 1}
                      </span>
                      <span>
                        {formatClock(restSeconds)} /{' '}
                        {formatClock(co2HoldSeconds)}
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

            <div className="grid gap-3 rounded-xl border border-emerald-600/25 bg-emerald-500/10 p-5 text-emerald-950 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-50">
              <h3 className="font-medium">What it does</h3>
              <ul className="grid gap-2">
                {(activeTechnique?.benefits ?? []).map((benefit) => (
                  <li className="flex gap-3" key={benefit}>
                    <Check
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-300"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-muted-foreground">
              Dry practice only. Never practice breath-hold exercises alone in
              or near water.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
