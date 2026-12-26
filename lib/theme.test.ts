import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

function createMatchMediaController(initialDark: boolean) {
  let dark = initialDark;
  const listeners = new Set<() => void>();

  const query = {
    get matches() {
      return dark;
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener(_type: string, listener: () => void) {
      listeners.add(listener);
    },
    removeEventListener(_type: string, listener: () => void) {
      listeners.delete(listener);
    },
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return true;
    },
  };

  return {
    matchMedia: vi.fn<() => typeof query>(() => query),
    reset(next: boolean) {
      dark = next;
    },
    setDark(next: boolean) {
      dark = next;
      for (const listener of Array.from(listeners)) {
        listener();
      }
    },
  };
}

describe('theme change transition suppression', () => {
  const media = createMatchMediaController(false);
  const frames = new Map<number, FrameRequestCallback>();
  let nextFrameId = 1;

  function flushFrame() {
    const entries = [...frames.entries()];
    frames.clear();
    for (const [, callback] of entries) {
      callback(performance.now());
    }
  }

  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    frames.clear();
    nextFrameId = 1;
    media.reset(false);
    localStorage.clear();
    delete document.documentElement.dataset.colorScheme;
    delete document.documentElement.dataset.changingTheme;

    vi.stubGlobal('matchMedia', media.matchMedia);
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      const id = nextFrameId;
      nextFrameId += 1;
      frames.set(id, callback);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id);
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    localStorage.clear();
    delete document.documentElement.dataset.colorScheme;
    delete document.documentElement.dataset.changingTheme;
  });

  test('parseResolvedTheme defaults unknown values to light', async () => {
    const { parseResolvedTheme } = await import('./theme');
    expect(parseResolvedTheme('dark')).toBe('dark');
    expect(parseResolvedTheme('light')).toBe('light');
    expect(parseResolvedTheme('unknown')).toBe('light');
    expect(parseResolvedTheme(undefined)).toBe('light');
  });

  test('skips suppression when the resolved theme does not change', async () => {
    const { colorScheme } = await import('./theme');
    document.documentElement.dataset.colorScheme = 'system';

    colorScheme.set('light');
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();

    document.documentElement.dataset.colorScheme = 'light';
    colorScheme.set('system');
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();
  });

  test('suppresses for two frames on real flips and cancels on rapid switches', async () => {
    const { colorScheme } = await import('./theme');
    document.documentElement.dataset.colorScheme = 'light';

    colorScheme.set('dark');
    document.documentElement.dataset.colorScheme = 'dark';
    expect(document.documentElement.dataset.changingTheme).toBe('');

    flushFrame();
    expect(document.documentElement.dataset.changingTheme).toBe('');

    // A second switch mid-flight resets the two-frame window.
    colorScheme.set('light');
    document.documentElement.dataset.colorScheme = 'light';
    flushFrame();
    expect(document.documentElement.dataset.changingTheme).toBe('');

    flushFrame();
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('clears via timer fallback when animation frames are paused', async () => {
    const { colorScheme } = await import('./theme');
    document.documentElement.dataset.colorScheme = 'light';

    colorScheme.set('dark');
    document.documentElement.dataset.colorScheme = 'dark';
    expect(document.documentElement.dataset.changingTheme).toBe('');
    expect(frames.size).toBe(1);

    vi.advanceTimersByTime(250);
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();
    expect(frames.size).toBe(0);
  });

  test('suppresses system changes only while following system', async () => {
    const { colorScheme } = await import('./theme');
    const unsubscribe = colorScheme.subscribe(() => {});
    document.documentElement.dataset.colorScheme = 'system';

    media.setDark(true);
    expect(document.documentElement.dataset.changingTheme).toBe('');
    flushFrame();
    flushFrame();
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();

    colorScheme.set('dark');
    document.documentElement.dataset.colorScheme = 'dark';
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();

    media.setDark(false);
    expect(document.documentElement.dataset.changingTheme).toBeUndefined();

    unsubscribe();
  });
});
