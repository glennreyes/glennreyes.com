import { cacheLife, cacheTag } from 'next/cache';

/**
 * Applies a Next.js cache lifetime and tags when running inside a Next.js
 * `use cache` scope, while staying safe for standalone runtimes such as the
 * stdio MCP server.
 */
export function cacheForHours(...tags: string[]) {
  try {
    cacheLife('hours');

    if (tags.length > 0) {
      cacheTag(...tags);
    }
  } catch {
    // Outside a Next.js cache context (e.g. standalone stdio MCP server).
  }
}
