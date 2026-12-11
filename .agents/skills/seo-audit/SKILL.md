---
name: seo-audit
description: Audit glennreyes.com search visibility and sharing metadata. Use when reviewing indexing, robots directives, sitemaps, canonicals, redirects, page titles, Open Graph images, or discoverability of public posts and session pages.
---

# Audit search and sharing metadata

1. Determine the intended visibility of each sampled URL and the deployment under review. Cover the affected public listing and detail routes, plus older URLs when a slug or route moved.
2. Check the response status, redirect destination, robots and sitemap behavior where relevant, and the rendered canonical and robots directives. Compare with [next.config.ts](../../../next.config.ts), [the root layout](../../../app/layout.tsx), and the route's metadata. Read the bundled Next.js metadata guide before changing metadata.
3. For public URLs, check that the title, description, main heading, internal links, and Open Graph image identify the correct page. Follow image and redirect URLs to verify they resolve. If assessing structured data, inspect the rendered document for JSON-LD as well as the response.
4. For post previews and other intentionally unlisted content, verify the expected `noindex` and exclusion from public listings. Use the [publishing skill](../site-content/SKILL.md) when changing visibility. Test draft and published states against their intended routes.
5. Prioritize broken discovery, redirects, or visibility ahead of copy improvements. Report the URL, observed evidence, impact, and smallest fix. Use Search Console data when available to corroborate indexing or traffic claims. A rendered directive establishes what the site serves, and Search Console establishes what Google reports.

Adapted for a personal site from [Marketing Skills’ SEO audit](https://github.com/coreyhaines31/marketingskills/tree/64d38bd2457a813a7c8db1f2f7d0a0cd87bdecb1/skills/seo-audit).
