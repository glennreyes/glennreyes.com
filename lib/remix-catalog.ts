import { z } from 'zod';

export const remixModel = 'amazon/nova-micro';

const catalogUrl = `https://ai-gateway.vercel.sh/v1/models/${remixModel}/endpoints`;
const catalogTimeoutMs = 2500;
export const verifiedCatalogTtlMs = 5 * 60 * 1000;
export const mismatchCatalogTtlMs = 30 * 1000;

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

type CatalogOutcome = 'verified' | 'mismatch' | 'transient-error';

interface CachedCatalog {
  allowed: boolean;
  expiresAt: number;
}

let cached: CachedCatalog | null = null;
let inFlight: Promise<boolean> | null = null;
let cacheGeneration = 0;

export function resetRemixCatalogCache() {
  cacheGeneration += 1;
  cached = null;
  inFlight = null;
}

async function fetchCatalogOutcome(): Promise<CatalogOutcome> {
  try {
    const response = await fetch(catalogUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(catalogTimeoutMs),
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      return 'transient-error';
    }
    const payload: unknown = await response.json();
    return catalog.safeParse(payload).success ? 'verified' : 'mismatch';
  } catch {
    return 'transient-error';
  }
}

function startVerification(): Promise<boolean> {
  const generation = cacheGeneration;
  const pending = (async () => {
    try {
      const outcome = await fetchCatalogOutcome();
      if (generation !== cacheGeneration) {
        return outcome === 'verified';
      }
      if (outcome === 'verified') {
        cached = {
          allowed: true,
          expiresAt: Date.now() + verifiedCatalogTtlMs,
        };
        return true;
      }
      if (outcome === 'mismatch') {
        cached = {
          allowed: false,
          expiresAt: Date.now() + mismatchCatalogTtlMs,
        };
        return false;
      }
      cached = null;
      return false;
    } finally {
      if (generation === cacheGeneration) {
        inFlight = null;
      }
    }
  })();
  inFlight = pending;
  return pending;
}

function awaitWithAbort(
  promise: Promise<boolean>,
  signal: AbortSignal,
): Promise<boolean> {
  if (signal.aborted) {
    return Promise.resolve(false);
  }
  return new Promise<boolean>((resolve) => {
    const onAbort = () => {
      resolve(false);
    };
    signal.addEventListener('abort', onAbort, { once: true });
    void promise.then(
      (allowed) => {
        signal.removeEventListener('abort', onAbort);
        resolve(allowed);
      },
      () => {
        signal.removeEventListener('abort', onAbort);
        resolve(false);
      },
    );
  });
}

export async function canGenerateRemix(signal: AbortSignal): Promise<boolean> {
  if (signal.aborted) {
    return false;
  }
  if (cached !== null && Date.now() < cached.expiresAt) {
    return cached.allowed;
  }
  const verification = inFlight ?? startVerification();
  return awaitWithAbort(verification, signal);
}
