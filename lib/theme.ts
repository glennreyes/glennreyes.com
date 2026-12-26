import { createColorScheme, createLocalStorage } from '@ui-sdk/core';

export type Theme = 'dark' | 'light' | 'system';

export type ResolvedTheme = 'dark' | 'light';

const RESTORE_FALLBACK_MS = 250;

let restoreFrame: number | undefined;
let restoreTimer: number | undefined;

function resolveScheme(
  scheme: string | undefined,
  system: ResolvedTheme | 'unknown',
): ResolvedTheme | 'unknown' {
  if (scheme === 'dark' || scheme === 'light') {
    return scheme;
  }
  return system;
}

function clearChangingTheme() {
  if (restoreFrame !== undefined) {
    cancelAnimationFrame(restoreFrame);
    restoreFrame = undefined;
  }
  if (restoreTimer !== undefined) {
    window.clearTimeout(restoreTimer);
    restoreTimer = undefined;
  }
  delete document.documentElement.dataset.changingTheme;
}

function skipColorTransitions() {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.dataset.changingTheme = '';
  if (restoreFrame !== undefined) {
    cancelAnimationFrame(restoreFrame);
    restoreFrame = undefined;
  }
  if (restoreTimer !== undefined) {
    window.clearTimeout(restoreTimer);
    restoreTimer = undefined;
  }
  // Give the new scheme one paint before restoring hover transitions, with a
  // timer fallback when animation frames are paused in a background tab.
  restoreTimer = window.setTimeout(clearChangingTheme, RESTORE_FALLBACK_MS);
  restoreFrame = requestAnimationFrame(() => {
    restoreFrame = requestAnimationFrame(clearChangingTheme);
  });
}

export const colorScheme = createColorScheme({
  global: true,
  storage: createLocalStorage('theme'),
  onValueChange(value) {
    if (typeof document === 'undefined') {
      return;
    }
    // Skip suppression when the pre-hydration script already applied the saved
    // scheme or when switching between system and the matching explicit scheme.
    const currentScheme = document.documentElement.dataset.colorScheme;
    if (currentScheme === value) {
      return;
    }
    const { system } = colorScheme.get();
    if (resolveScheme(currentScheme, system) !== resolveScheme(value, system)) {
      skipColorTransitions();
    }
  },
  onSystemValueChange() {
    if (colorScheme.get().value === 'system') {
      skipColorTransitions();
    }
  },
});

export const parseResolvedTheme = (value?: string): ResolvedTheme =>
  value === 'dark' ? 'dark' : 'light';
