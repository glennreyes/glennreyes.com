import { z } from 'zod';

export const remixModel = 'amazon/nova-micro';

const catalogUrl = `https://ai-gateway.vercel.sh/v1/models/${remixModel}/endpoints`;
const catalogTimeoutMs = 2500;

// Nova Micro draws on the team's included Gateway credits. Pin the rates in
// USD per token and the privacy terms, with local matching on any change.
const endpoint = z.object({
  provider_name: z.literal('bedrock'),
  has_no_training: z.literal(true),
  has_zdr: z.literal(true),
  pricing: z.object({
    prompt: z.literal('0.000000035'),
    completion: z.literal('0.00000014'),
    internal_reasoning: z.literal('0'),
    input_cache_read: z.literal('0.0000000087'),
  }),
});

const catalog = z.object({
  data: z.object({
    id: z.literal(remixModel),
    endpoints: z.array(endpoint).min(1),
  }),
});

// Share only the pending check. The next request must see any change to
// the provider's privacy terms or rates, even after a successful response.
let inFlight: Promise<boolean> | undefined;

async function verifyCatalog(): Promise<boolean> {
  try {
    const response = await fetch(catalogUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(catalogTimeoutMs),
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return false;
    }
    const payload: unknown = await response.json();
    return catalog.safeParse(payload).success;
  } catch {
    return false;
  }
}

export async function canGenerateRemix(signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) {
    return false;
  }

  inFlight ??= verifyCatalog().finally(() => {
    inFlight = undefined;
  });

  // One visitor leaving must not cancel the check for other visitors.
  const { promise, resolve } = Promise.withResolvers<boolean>();
  const onAbort = () => resolve(false);
  signal.addEventListener('abort', onAbort, { once: true });
  try {
    return await Promise.race([inFlight, promise]);
  } finally {
    signal.removeEventListener('abort', onAbort);
  }
}
