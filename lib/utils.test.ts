import { describe, expect, it } from 'vitest';

import { cn } from './utils';

describe('cn', () => {
  it('flattens conditional inputs before resolving conflicting utilities', () => {
    expect(
      cn('text-red-500 p-4', ['px-2', false], {
        'text-blue-500': true,
        hidden: false,
      }),
    ).toBe('p-4 px-2 text-blue-500');
  });

  it('returns an empty string when no class applies', () => {
    expect(cn()).toBe('');
    expect(cn('', undefined, null, false)).toBe('');
  });
});
