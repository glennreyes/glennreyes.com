import { afterEach, describe, expect, it, vi } from 'vitest';

import { description, email, github, name, x } from './constants';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('constants', () => {
  it('exports basic information', () => {
    expect(name).toBe('Glenn Reyes');
    expect(description).toContain('I make software.');
    expect(email).toBe('glenn@glennreyes.com');
  });

  it('exports social media handles', () => {
    expect(x).toBe('glnnreyes');
    expect(github).toBe('glennreyes');
  });

  it.each([
    ['production', 'https://glennreyes.com'],
    ['development', 'http://localhost:3000'],
  ])('uses the correct origin in %s', async (environment, expected) => {
    vi.stubEnv('NODE_ENV', environment);
    vi.resetModules();

    const { origin } = await import('./constants');
    expect(origin).toBe(expected);
  });
});
