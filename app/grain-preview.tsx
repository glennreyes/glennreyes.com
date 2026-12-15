'use client';

import { ChevronDown, Moon, Sun } from 'lucide-react';
import { use, useState } from 'react';
import { browser } from 'react-dom';

import { Button } from '@/components/ui/button';
import { useTheme } from '@/lib/hooks/use-theme';

const grains = [
  { id: 'off', label: 'Off' },
  { id: 'fine', label: 'Fine' },
  { id: 'film', label: 'Film' },
  { id: 'edges', label: 'Edges' },
];

export function GrainPreview() {
  use(browser('The grain preview starts from the current browser URL.'));
  const [active, setActive] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('grain');
    return grains.find(({ id }) => id === requested);
  });
  const [expanded, setExpanded] = useState(true);
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === 'dark';

  if (active === undefined) {
    return null;
  }

  return (
    <>
      {active.id !== 'off' && (
        <div
          aria-hidden="true"
          className="grain-preview pointer-events-none fixed inset-0 -z-10 print:hidden"
          data-grain={active.id}
        />
      )}
      <aside
        aria-label="Background preview"
        className="grain-controls bg-background fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 items-center rounded-full border p-1 shadow-lg print:hidden"
      >
        <Button
          aria-expanded={expanded}
          aria-label="Grain controls"
          className="gap-1 rounded-full px-3 max-sm:aria-expanded:px-0"
          onClick={() => setExpanded(!expanded)}
          type="button"
          variant="ghost"
        >
          <span className={expanded ? 'hidden sm:inline' : ''}>Grain</span>
          <ChevronDown
            aria-hidden="true"
            className={expanded ? '' : 'rotate-180'}
          />
        </Button>
        {expanded && (
          <>
            <fieldset aria-label="Background grain" className="flex">
              {grains.map((grain) => (
                <Button
                  key={grain.id}
                  aria-pressed={grain === active}
                  className="rounded-full px-1 min-[360px]:px-2 sm:px-3"
                  onClick={() => {
                    const url = new URL(window.location.href);
                    url.searchParams.set('grain', grain.id);
                    window.history.replaceState(null, '', url);
                    setActive(grain);
                  }}
                  type="button"
                  variant={grain === active ? 'default' : 'ghost'}
                >
                  {grain.label}
                </Button>
              ))}
            </fieldset>
            <span aria-hidden="true" className="bg-border h-5 w-px sm:mx-1" />
            <Button
              aria-label={dark ? 'Preview on white' : 'Preview on black'}
              className="rounded-full"
              onClick={() => setTheme(dark ? 'light' : 'dark')}
              size="icon"
              type="button"
              variant="ghost"
            >
              {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </Button>
          </>
        )}
      </aside>
    </>
  );
}
