---
name: nextjs-performance
description: Diagnose slow initial loads, client navigations, heavy JavaScript, or stale cached content on glennreyes.com. Use for performance work involving Next.js App Router, Cache Components, Suspense, or bundle size.
---

# Diagnose Next.js performance

1. Identify the route, whether the issue occurs on direct load or client navigation, and the affected UI. Capture a repeatable baseline with the same route, data, and build mode you will use for verification.
2. Read the relevant version-matched docs in `node_modules/next/dist/docs/`. [next.config.ts](../../../next.config.ts) already enables Cache Components, partial prefetching, and the React Compiler.

## Follow the bottleneck

- **Static shell or navigation**. Follow the route into its layouts and queries in `lib/`. Identify which data can be shared and which depends on the request. For shared reads, check existing `'use cache'` usage and the lifetime and tags passed to [cacheForHours](../../../lib/cache.ts). Trace cache freshness back to its writer or revalidation path. Keep request-specific work behind the closest meaningful Suspense boundary. Check which useful content appears first on the affected entry point.
- **Slow server work**. Check sequential awaits, duplicate reads, and query boundaries before changing cache lifetimes. If the running Next.js development server already has Request Insights enabled, use the installed CLI's `bun next experimental-request-insights --help` to find the available inspection commands.
- **Client bundle size**. Use `bun next analyze --output --snapshot <name>` and the installed analyzer's help to compare distinct before and after snapshots. Follow the imports from the affected client boundary and check shared routes before moving a dependency. Build attribution measures emitted JavaScript. Use runtime evidence for claims about network transfer or time to interaction.

## Verify the change

Compare the same route and entry point under equivalent conditions. Use the [fixture runner](../../../scripts/test-portfolio.ts) for a production build and the relevant browser tests with a local speaking archive. Recheck content freshness, loading states, and navigation after a caching change. Report the measured difference, the behavior checked, and any gaps in the evidence.

Adapted from the Next.js team's [Cache Components optimizer](https://github.com/vercel/next.js/tree/d82c2aa666ba55698fd24dd9e00c71351e79fb9d/skills/next-cache-components-optimizer) and [bundle optimizer](https://github.com/vercel/next.js/tree/d82c2aa666ba55698fd24dd9e00c71351e79fb9d/skills/next-bundle-optimizer).
