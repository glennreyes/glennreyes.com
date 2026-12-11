---
name: site-content
description: Prepare or update posts, portfolio entries, personal chapters, talks, workshops, and appearances on glennreyes.com. Use when drafting, previewing, publishing, changing visibility, or correcting existing site content.
---

# Maintain site content

## Posts and static pages

- Follow the existing MDX frontmatter in [content/](../../../content) and validate against [content-collections.ts](../../../content-collections.ts). Preserve the author’s wording and links unless the request calls for an edit.
- Use `draft: true` for an unpublished post in the repository. Review it at `/posts/preview/<slug>` and confirm exclusion from `/posts` and `/posts/<slug>`. The preview route sets `noindex, nofollow`. Anyone with the URL can open an unprotected preview, so keep confidential material out of this public repository.
- For an authorized publication, verify the publication date and match the listing link, detail URL, and sharing metadata. Preserve an existing public slug or handle its redirect in [next.config.ts](../../../next.config.ts).

## Portfolio and personal chapters

- Edit [lib/site-content.ts](../../../lib/site-content.ts) for entries and media. Check the [publication flag](../../../lib/constants.ts) before changing chapter visibility. Verify the destination of every changed card and the media it loads.

## Sessions

- Start with [talks](../../../lib/talks.ts), [workshops](../../../lib/workshops.ts), [events](../../../lib/events.ts), and [appearance history](../../../lib/appearance-history.ts). Check the Sessions listing and the relevant detail route.
- Verify the actual event, date, and session before linking slides or a recording. Treat proposed sessions as unpublished until their public status is confirmed.
- For a conference import, follow [the existing importer](../../../scripts/upsert-conference-appearance.ts) and its payload schema. Use the temporary SQLite fixture to verify the result before any authorized live write.

Run `bun run check` to validate MDX and types. Use `bun run test:e2e:fixture e2e/pages-smoke.spec.ts` for route coverage and `e2e/personal-site.spec.ts` for portfolio or chapter changes. Verify the relevant listing and direct URL in the preview.
