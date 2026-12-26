import { afterEach, describe, expect, it, vi } from 'vitest';

import { waitForPreview } from './preview';

const { execFileSync, delay } = vi.hoisted(() => ({
  execFileSync: vi.fn<() => string>(),
  delay: vi.fn<() => Promise<void>>(),
}));

vi.mock('node:child_process', () => ({ execFileSync }));
vi.mock('node:timers/promises', () => ({ setTimeout: delay }));

function deployment(state: string, environmentUrl: string | null = null) {
  return JSON.stringify([{ latestStatus: { state, environmentUrl } }]);
}

afterEach(() => {
  vi.resetAllMocks();
  vi.useRealTimers();
});

describe('waitForPreview', () => {
  it('waits through registration and pending statuses for this commit', async () => {
    const url = 'https://glennreyes-example.vercel.app';
    execFileSync
      .mockReturnValueOnce('[]')
      .mockReturnValueOnce('[{"latestStatus":null}]')
      .mockReturnValueOnce(deployment('IN_PROGRESS'))
      .mockReturnValueOnce(deployment('SUCCESS', url));

    await expect(waitForPreview('abc')).resolves.toBe(url);
    expect(delay).toHaveBeenCalledTimes(3);
    expect(execFileSync).toHaveBeenCalledWith(
      'gh',
      expect.arrayContaining([
        'sha=abc',
        expect.stringContaining('environments: ["Preview"]'),
      ]),
      expect.any(Object),
    );
  });

  it.each(['FAILURE', 'ERROR', 'INACTIVE'])('stops on %s', async (state) => {
    execFileSync.mockReturnValueOnce(deployment(state));
    await expect(waitForPreview('abc')).rejects.toThrow(state);
    expect(delay).not.toHaveBeenCalled();
  });

  it('does not report success without a preview URL', async () => {
    execFileSync.mockReturnValueOnce(deployment('SUCCESS'));
    await expect(waitForPreview('abc')).rejects.toThrow(
      'Missing HTTPS preview URL',
    );
  });

  it('bounds the wait for a missing deployment', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    execFileSync.mockReturnValue('[]');
    delay.mockImplementationOnce(async () => {
      vi.setSystemTime(Date.now() + 180_000);
    });
    await expect(waitForPreview('abc')).rejects.toThrow('Timed out');
    expect(execFileSync).toHaveBeenCalledTimes(1);
  });
});
