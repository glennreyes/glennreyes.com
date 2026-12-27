import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from './route';

const generate = vi.hoisted(() => vi.fn<() => Promise<unknown>>());
vi.mock('ai', () => ({
  generateText: generate,
  Output: { object: () => ({}) },
}));

const metadata = {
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
function catalog(overrides: Partial<typeof metadata> = {}) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({
      data: {
        id: 'amazon/nova-micro',
        endpoints: [{ ...metadata, ...overrides }],
      },
    }),
  );
}

function submit(
  prompt = 'AI workshop',
  current: string[] = [],
  signal?: AbortSignal,
) {
  return POST(
    new Request('https://glennreyes.com/api/remix', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, current }),
      signal,
    }),
  );
}

describe('remix route', () => {
  beforeEach(() => {
    generate.mockReset();
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('PORTFOLIO_TEST_BUILD', '0');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('rejects invalid input without calling the gateway', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(new Error('Unexpected request'));
    expect((await submit('  ')).status).toBe(400);
    expect((await submit('a'.repeat(241))).status).toBe(400);
    expect((await submit('Shorter', ['invented'])).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });

  it.each([
    { has_zdr: false },
    { has_no_training: false },
    { pricing: { ...metadata.pricing, prompt: '0.001' } },
  ])('falls back when the provider conditions change (%j)', async (changes) => {
    catalog(changes);
    expect((await submit()).status).toBe(204);
    expect(generate).not.toHaveBeenCalled();
  });

  it('returns only valid IDs and real usage metadata', async () => {
    catalog();
    generate.mockResolvedValue({
      output: { sections: ['workshop', 'mcp'], title: 'Ignore this' },
      usage: { totalTokens: 350 },
    });
    const response = await submit('Show the workshop first', ['mcp']);
    expect(await response.json()).toEqual({
      source: 'ai',
      sections: ['workshop', 'mcp'],
      model: 'amazon/nova-micro',
      tokens: 350,
    });
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({
        maxRetries: 0,
        providerOptions: {
          gateway: {
            only: ['bedrock'],
            zeroDataRetention: true,
            disallowPromptTraining: true,
          },
        },
        prompt: JSON.stringify({
          prompt: 'Show the workshop first',
          current: ['mcp'],
        }),
      }),
    );
  });

  it('discards repeated sections and recovers from model errors', async () => {
    catalog();
    generate
      .mockResolvedValueOnce({ output: { sections: ['talk', 'talk'] } })
      .mockRejectedValueOnce(new Error('Unavailable'));
    expect((await submit()).status).toBe(204);
    catalog();
    expect((await submit()).status).toBe(204);
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it('shares only the active request and checks privacy again before generating', async () => {
    let resolveFetch: ((response: Response) => void) | undefined;
    let markFetchStarted: (() => void) | undefined;
    const fetchStarted = new Promise<void>((resolve) => {
      markFetchStarted = resolve;
    });
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      markFetchStarted?.();
      return new Promise<Response>((resolve) => {
        resolveFetch = resolve;
      });
    });
    generate.mockResolvedValue({
      output: { sections: ['workshop', 'mcp'] },
      usage: { totalTokens: 200 },
    });

    const first = submit('AI workshop');
    const second = submit('MCP sandbox');
    await fetchStarted;
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    resolveFetch?.(
      Response.json({
        data: {
          id: 'amazon/nova-micro',
          endpoints: [metadata],
        },
      }),
    );

    const [firstRes, secondRes] = await Promise.all([first, second]);
    expect(firstRes.status).toBe(200);
    expect(secondRes.status).toBe(200);

    fetchSpy.mockResolvedValueOnce(
      Response.json({
        data: {
          id: 'amazon/nova-micro',
          endpoints: [{ ...metadata, has_zdr: false }],
        },
      }),
    );
    const thirdRes = await submit('Generative UI');
    expect(thirdRes.status).toBe(204);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it('falls back on transient gateway failure and recovers immediately on the next request', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('socket closed'))
      .mockResolvedValueOnce(
        Response.json({
          data: {
            id: 'amazon/nova-micro',
            endpoints: [metadata],
          },
        }),
      );
    generate.mockResolvedValue({
      output: { sections: ['workshop'] },
      usage: { totalTokens: 150 },
    });

    expect((await submit()).status).toBe(204);
    expect(generate).not.toHaveBeenCalled();

    const recovered = await submit();
    expect(recovered.status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('aborts an individual caller without breaking a sibling sharing the catalog fetch', async () => {
    let resolveFetch: ((response: Response) => void) | undefined;
    let markFetchStarted: (() => void) | undefined;
    const fetchStarted = new Promise<void>((resolve) => {
      markFetchStarted = resolve;
    });
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      markFetchStarted?.();
      return new Promise<Response>((resolve) => {
        resolveFetch = resolve;
      });
    });
    generate.mockResolvedValue({
      output: { sections: ['workshop'] },
      usage: { totalTokens: 150 },
    });

    const aborted = new AbortController();
    const sibling = new AbortController();
    const first = submit('AI workshop', [], aborted.signal);
    const second = submit('AI workshop', [], sibling.signal);

    await fetchStarted;
    aborted.abort();
    expect((await first).status).toBe(204);

    resolveFetch?.(
      Response.json({
        data: {
          id: 'amazon/nova-micro',
          endpoints: [metadata],
        },
      }),
    );

    expect((await second).status).toBe(200);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
