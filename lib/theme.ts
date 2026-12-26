import { createColorScheme, createLocalStorage } from '@ui-sdk/core';

export type Theme = 'dark' | 'light' | 'system';

let restoreFrame: number | undefined;

function skipColorTransitions() {
  const root = document.documentElement;
  root.dataset.changingTheme = '';
  if (restoreFrame !== undefined) {
    cancelAnimationFrame(restoreFrame);
  }
  // Give the new scheme one paint before restoring hover transitions.
  restoreFrame = requestAnimationFrame(() => {
    restoreFrame = requestAnimationFrame(() => {
      delete root.dataset.changingTheme;
      restoreFrame = undefined;
    });
  });
}

export const colorScheme = createColorScheme({
  global: true,
  storage: createLocalStorage('theme'),
  onValueChange(value) {
    // The pre-hydration script already applied a saved preference.
    if (document.documentElement.dataset.colorScheme !== value) {
      skipColorTransitions();
    }
  },
  onSystemValueChange() {
    if (colorScheme.get().value === 'system') {
      skipColorTransitions();
    }
  },
});

export type ResolvedTheme = 'dark' | 'light';

export const parseResolvedTheme = (value?: string): ResolvedTheme =>
  value === 'dark' ? 'dark' : 'light';
