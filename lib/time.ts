import { cacheForHours } from '@/lib/cache';

export async function getTimestamp() {
  'use cache';
  cacheForHours();

  return Date.now();
}
