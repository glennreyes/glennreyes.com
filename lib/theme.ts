import { createColorScheme, createLocalStorage } from '@ui-sdk/core';

export type Theme = 'dark' | 'light' | 'system';

export const colorScheme = createColorScheme({
  global: true,
  storage: createLocalStorage('theme'),
});

export type ResolvedTheme = 'dark' | 'light';

export const parseResolvedTheme = (value?: string): ResolvedTheme =>
  value === 'dark' ? 'dark' : 'light';
