---
name: site-content
description: Write, edit, preview, or publish posts, portfolio entries, personal chapters, and speaking content on glennreyes.com. Use for site copy in Glenn’s voice, publishing or visibility changes, and syncing a confirmed talk, workshop, or appearance from Notion.
---

# Maintain site content

## Writing defaults

- Write in plain, casual English. Use first person for Glenn’s bio and posts, and use contractions where they sound natural. Open with the concrete thing Glenn built, learned, or did.
- Match the surface. Keep labels and card summaries short. Give posts room for a specific example and the details readers need to follow it. Prefer direct verbs and checkable claims over broad praise or jargon.
- For edits, preserve Glenn’s phrasing, facts, and useful links. Read the nearby copy and a comparable published page to match the site’s tone. For substantial drafts, use the personal writing-style skill when available and choose examples that fit the audience and format.

## Posts and static pages

- Follow the existing MDX frontmatter in [content/](../../../content) and validate against [content-collections.ts](../../../content-collections.ts). Preserve the author’s wording and links unless the request calls for an edit.
- Use `draft: true` for an unpublished post in the repository. Review it at `/posts/preview/<slug>` and confirm exclusion from `/posts` and `/posts/<slug>`. The preview route sets `noindex, nofollow`. Anyone with the URL can open an unprotected preview, so keep confidential material out of this public repository.
- For an authorized publication, verify the publication date and match the listing link, detail URL, and sharing metadata. Preserve an existing public slug or handle its redirect in [next.config.ts](../../../next.config.ts).

## Portfolio and personal chapters

- Edit [lib/site-content.ts](../../../lib/site-content.ts) for entries and media. Check the [publication flag](../../../lib/constants.ts) before changing chapter visibility. Verify the destination of every changed card and the media it loads.
- Check image dimensions with the project's installed Sharp dependency. From the repository root, substitute the image path in `bun -e 'import sharp from "sharp"; const {width, height} = await sharp(process.argv[1]).metadata(); console.log(width, height)' "cover.png"`.

## Sessions

- Start with [talks](../../../lib/talks.ts), [workshops](../../../lib/workshops.ts), [events](../../../lib/events.ts), and [appearance history](../../../lib/appearance-history.ts). Check the Sessions listing and the relevant detail route.
- Verify the actual event, date, and session before linking slides or a recording. Treat proposed sessions as unpublished until their public status is confirmed.

### Sync a confirmed appearance from Notion

1. Use the Notion record Glenn points to, or find the named session in Speaking & Workshops. Confirm the event edition, the session date and local time, and whether the appearance is cleared for public listing. Use the organizer’s agenda or confirmation and resolve discrepancies before proposing a change. Acceptance alone can precede a declined booking.
2. Compare the record with the public Sessions archive and the existing talk, workshop, event, and appearance entries. Reuse matching slugs, check the session time separately from the event dates, and match slides and recordings to the correct edition. Include only public fields in the payload. Keep proposal notes, correspondence, and private Notion links in the private source.
3. Show the proposed additions or field changes for review. Read the [conference importer](../../../scripts/upsert-conference-appearance.ts) and [example payload](../../../scripts/data/dutch-ai-conference-2026.json). The current schema requires a matching talk, a workshop, and both appearances. For a single session or another unsupported payload, present the proposed changes and explain the import limit.
4. For a supported payload, run `bun run conference:upsert <payload.json> --dry-run` against a temporary SQLite database seeded with matching records. Use the [fixture runner](../../../scripts/test-portfolio.ts) as the setup reference. Review every field the importer would write, including any existing recording it would clear when omitted. Report what the dry run verified and which matches were checked separately against the public archive.
5. Apply only the reviewed changes when Glenn authorizes the live write. Verify the Sessions listing and detail URLs afterwards. This is an on-demand workflow from Notion to the site.

Run `bun run check` to validate MDX and types. Use `bun run test:e2e:fixture e2e/pages-smoke.spec.ts` for route coverage and `e2e/personal-site.spec.ts` for portfolio or chapter changes. Verify the relevant listing and direct URL in the preview.
