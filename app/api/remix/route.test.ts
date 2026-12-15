import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from './route';

const generate = vi.hoisted(() => vi.fn<() => Promise<unknown>>());
vi.mock('ai', () => ({
  generateText: generate,
  Output: { object: () => ({}) },
}));

const metadata = {
  provider_name: 'meta',
  has_zdr: true,
  has_no_training: true,
  pricing: {
    prompt: '0',
    completion: '0',
    internal_reasoning: '0',
    input_cache_read: '0',
  },
};
function catalog(overrides: Partial<typeof metadata> = {}) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    Response.json({
      data: {
        id: 'meta/muse-ember-1.1',
        endpoints: [{ ...metadata, ...overrides }],
      },
    }),
  );
}

function submit(prompt = 'AI workshop', current: string[] = []) {
  return POST(
    new Request('https://glennreyes.com/api/remix', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, current }),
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
      model: 'meta/muse-ember-1.1',
      tokens: 350,
    });
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({
        maxRetries: 0,
        providerOptions: {
          gateway: {
            only: ['meta'],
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
});
