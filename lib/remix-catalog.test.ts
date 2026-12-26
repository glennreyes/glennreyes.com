import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  canGenerateRemix,
  mismatchCatalogTtlMs,
  remixModel,
  resetRemixCatalogCache,
  verifiedCatalogTtlMs,
} from './remix-catalog';

const pinnedEndpoint = {
  provider_name: 'bedrock',
  has_zdr: true,
  has_no_training: true,
  pricing: {
    prompt: '0.000000035',
    completion: '0.00000014',
    internal_reasoning: '0',
    input_cache_read: '0.0000000087',
  },
};

function catalogResponse(overrides: Partial<typeof pinnedEndpoint> = {}) {
  return Response.json({
    data: {
      id: remixModel,
      endpoints: [{ ...pinnedEndpoint, ...overrides }],
    },
  });
}

describe('remix catalog verification', () => {
  beforeEach(() => {
    resetRemixCatalogCache();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    resetRemixCatalogCache();
  });

  it('caches a verified catalog response until the TTL expires', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() => Promise.resolve(catalogResponse()));

    const signal = new AbortController().signal;
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(verifiedCatalogTtlMs - 1);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('deduplicates concurrent cold verifications into one upstream fetch', async () => {
    let resolveFetch: ((response: Response) => void) | undefined;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const requests = Array.from({ length: 20 }, () =>
      canGenerateRemix(new AbortController().signal),
    );
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveFetch?.(catalogResponse());
    const results = await Promise.all(requests);
    expect(results).toEqual(Array.from({ length: 20 }, () => true));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('isolates caller aborts without cancelling the shared verification for siblings', async () => {
    let resolveFetch: ((response: Response) => void) | undefined;
    let upstreamSignal: AbortSignal | null | undefined;
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((_input, init) => {
        upstreamSignal = init?.signal;
        return new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        });
      });

    const first = new AbortController();
    const second = new AbortController();
    const firstPromise = canGenerateRemix(first.signal);
    const secondPromise = canGenerateRemix(second.signal);

    first.abort();
    expect(await firstPromise).toBe(false);
    expect(upstreamSignal?.aborted).toBe(false);

    resolveFetch?.(catalogResponse());
    expect(await secondPromise).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('returns false immediately for an already-aborted signal without fetching', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(catalogResponse());
    const controller = new AbortController();
    controller.abort();

    expect(await canGenerateRemix(controller.signal)).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fails closed on transient network errors, timeouts, and 5xx without poisoning the cache', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('network down'))
      .mockRejectedValueOnce(new DOMException('timed out', 'TimeoutError'))
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
      .mockResolvedValueOnce(new Response('not-json', { status: 200 }))
      .mockResolvedValueOnce(catalogResponse());

    const signal = new AbortController().signal;
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(5);
  });

  it('caches explicit pricing or privacy mismatches briefly and re-verifies after TTL', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(catalogResponse({ has_zdr: false }))
      .mockResolvedValueOnce(catalogResponse());

    const signal = new AbortController().signal;
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(mismatchCatalogTtlMs - 1);
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('fails closed when a previously verified cache entry expires during an outage', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(catalogResponse())
      .mockRejectedValueOnce(new Error('gateway unreachable'))
      .mockResolvedValueOnce(catalogResponse());

    const signal = new AbortController().signal;
    expect(await canGenerateRemix(signal)).toBe(true);

    vi.advanceTimersByTime(verifiedCatalogTtlMs);
    expect(await canGenerateRemix(signal)).toBe(false);
    expect(await canGenerateRemix(signal)).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });
});
