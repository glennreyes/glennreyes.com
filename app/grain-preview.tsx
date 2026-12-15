'use client';

import {
  ChevronDown,
  Copy,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { use, useEffect, useState } from 'react';
import { browser } from 'react-dom';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/lib/hooks/use-theme';
import type { ResolvedTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

const live = { dark: 5, light: 7 };
const modes = [
  { mode: 'dark', icon: Moon },
  { mode: 'light', icon: Sun },
] as const;

function readLevel(params: URLSearchParams, mode: ResolvedTheme) {
  const raw = params.get(mode);
  return raw !== null && /^\d{1,3}$/.test(raw) && Number(raw) <= 100
    ? Number(raw)
    : live[mode];
}

export function GrainPreview() {
  use(browser('The preview settings come from the browser URL.'));
  const [params] = useState(() => new URLSearchParams(window.location.search));
  const theme = params.get('grain');
  if (theme !== 'light' && theme !== 'dark') {
    return null;
  }
  return <GrainControls initialTheme={theme} params={params} />;
}

interface GrainControlsProps {
  initialTheme: ResolvedTheme;
  params: URLSearchParams;
}

function GrainControls({ initialTheme, params }: GrainControlsProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [levels, setLevels] = useState(() => ({
    dark: readLevel(params, 'dark'),
    light: readLevel(params, 'light'),
  }));
  const [expanded, setExpanded] = useState(true);
  const [feedback, setFeedback] = useState('');
  const level = levels[resolvedTheme];
  const summary = `Dark ${levels.dark}%, light ${levels.light}%`;

  useEffect(() => {
    setTheme(initialTheme);
  }, [initialTheme, setTheme]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.set('grain', resolvedTheme);
      url.searchParams.set('dark', String(levels.dark));
      url.searchParams.set('light', String(levels.light));
      window.history.replaceState(null, '', url);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [levels, resolvedTheme]);

  useEffect(() => {
    if (feedback !== 'Copied') {
      return undefined;
    }
    const timer = window.setTimeout(() => setFeedback(''), 2600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function adjust(value: number) {
    setFeedback('');
    setLevels({ ...levels, [resolvedTheme]: value });
  }

  async function copyLevels() {
    try {
      await navigator.clipboard.writeText(summary);
      setFeedback('Copied');
    } catch {
      setFeedback('Select to copy');
    }
  }

  return (
    <aside
      aria-label="Grain preview"
      className={cn(
        'grain-controls bg-background fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 border shadow-lg print:hidden',
        expanded
          ? 'w-[min(28rem,calc(100%-1rem))] rounded-3xl p-2'
          : 'rounded-full p-1',
      )}
    >
      <style>{`body { --grain-dark: ${levels.dark}%; --grain-light: ${levels.light}%; }`}</style>
      <div className="flex items-center justify-between">
        <Button
          aria-expanded={expanded}
          aria-label="Grain controls"
          className="gap-1 rounded-full px-2"
          onClick={() => setExpanded(!expanded)}
          type="button"
          variant="ghost"
        >
          <span className={expanded ? 'hidden min-[380px]:inline' : ''}>
            Grain{!expanded && ` ${level}%`}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={expanded ? '' : 'rotate-180'}
          />
        </Button>
        {expanded && (
          <>
            <fieldset
              aria-label="Preview theme"
              className="bg-muted flex rounded-full"
            >
              {modes.map(({ mode, icon: Icon }) => (
                <Button
                  key={mode}
                  aria-label={`${mode} grain ${levels[mode]}%`}
                  aria-pressed={mode === resolvedTheme}
                  className="w-16 gap-0.5 rounded-full px-0 tabular-nums min-[340px]:w-18 min-[340px]:gap-1 min-[400px]:w-20"
                  onClick={() => setTheme(mode)}
                  type="button"
                  variant={mode === resolvedTheme ? 'default' : 'ghost'}
                >
                  <Icon aria-hidden="true" />
                  {levels[mode]}%
                </Button>
              ))}
            </fieldset>
            <div className="flex">
              <Button
                aria-label={`Reset ${resolvedTheme} grain to ${live[resolvedTheme]}%`}
                className="rounded-full"
                onClick={() => adjust(live[resolvedTheme])}
                size="icon"
                title={`Reset to ${live[resolvedTheme]}%`}
                type="button"
                variant="ghost"
              >
                <RotateCcw aria-hidden="true" />
              </Button>
              <Button
                aria-label="Copy grain values"
                className="rounded-full px-2"
                onClick={copyLevels}
                title="Copy grain values"
                type="button"
                variant="ghost"
              >
                <Copy aria-hidden="true" />
                <span className="hidden min-[460px]:inline">Copy</span>
              </Button>
            </div>
          </>
        )}
      </div>
      {expanded && (
        <div className="flex items-center gap-1">
          <Button
            aria-label="Decrease grain"
            className="touch-manipulation rounded-full"
            disabled={level === 0}
            onClick={() => adjust(level - 1)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <Minus aria-hidden="true" />
          </Button>
          <input
            aria-label={`${resolvedTheme} grain opacity`}
            aria-valuetext={`${level}%`}
            className="accent-foreground focus-visible:outline-foreground h-11 min-w-0 flex-1 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2"
            max={100}
            min={0}
            onChange={(event) => adjust(event.currentTarget.valueAsNumber)}
            step={1}
            type="range"
            value={level}
          />
          <Button
            aria-label="Increase grain"
            className="touch-manipulation rounded-full"
            disabled={level === 100}
            onClick={() => adjust(level + 1)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      )}
      <output className="absolute inset-x-0 bottom-full mb-2 flex justify-center">
        {feedback !== '' && (
          <span className="bg-background rounded-xl border px-3 py-2 text-center shadow-sm">
            {feedback} · <span className="select-all">{summary}</span>
          </span>
        )}
      </output>
    </aside>
  );
}
