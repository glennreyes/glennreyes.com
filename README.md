# glennreyes.com

This is the source code for my personal website, built using [Next.js](https://nextjs.org) App Router and [Tailwind CSS](https://tailwindcss.com).

![Banner](https://user-images.githubusercontent.com/5080854/230419923-8374acdf-5746-487d-a404-7139f3d766e8.png)

The site is hosted on [Vercel](https://vercel.com) and uses [Vercel Analytics](https://vercel.com/analytics) for tracking performance. Data is stored using [Turso](https://turso.tech), a distributed SQLite database.

## Tech Stack

- [Next.js](https://nextjs.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Turso](https://turso.tech)
- [Vercel](https://vercel.com)
- [Vercel Analytics](https://vercel.com/analytics)

## Run the Development Server

This project uses Bun 1.4.4 and TypeScript. CI uses the pinned version; Vercel manages the Bun 1.4.x patch version for builds and Next.js functions. CI uses Node 24 for Node-based tooling. Use `bun run build` and `bun run test` to run the package scripts; `bun build` and `bun test` invoke Bun’s own bundler and test runner.

### Installation

1. Clone the repository

```bash
git clone https://github.com/glennreyes/glennreyes.com
cd glennreyes.com
```

2. Install dependencies

```bash
bun install
```

### Development Server

1. Run the development server

```bash
bun dev
```

2. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Personal site

Tech is the homepage. Its glass navigation links to Posts, Projects, Sessions, and About. Sessions groups the existing Talks, Workshops, and Appearances archives. Sports stays in a quieter second group covering Freediving, Running, and HYROX (with Freediving first on `/sport` and keeping `/freediving`); personal chapters keep a visible Tech link on mobile. Earlier Tech, Work, and Sports URLs redirect to their current destinations. Geist stays at one text size.

Personal chapters currently show photo-led launch previews, marked noindex when unpublished. Set `personalChaptersPublished` in `lib/constants.ts` to true to publish the retained galleries, running journal, and HYROX pages. Freediving, Running, and HYROX stay under Sports in the main navigation.

Interactive primitives use the pinned Vercel UI SDK beta (`@ui-sdk/core` and `@ui-sdk/react`) with Tailwind styling. It replaces Radix and next-themes; existing `theme` localStorage choices are preserved. The React Compiler uses its default inference mode.

High-resolution freediving photos and silent 1080p films from Glenn’s Downloads folder live under `public/media/freediving/`. The HYROX image is the public cover of [Glenn's October 2026 gym reel](https://www.instagram.com/glnnreyes/reel/DeG4OCCtiGY/). Captions and portfolio entries live in `lib/site-content.ts`.

### Activity sync

The [running journal](https://glennreyes.com/sport/running#journal) links to Strava when no runs are connected. It never fills gaps with sample workouts.

The journal can show pace and distance charts from [Health Auto Export v2](https://help.healthyapps.dev/en/health-auto-export/export-format/workouts/) REST API exports from Apple Health. Enable Garmin Connect's workout/distance permissions and verify a Garmin run reaches Health first.

1. Apply `drizzle/activity-summaries.sql` to the chosen Turso database. This PR does not apply changes to the production database.
2. Set `ACTIVITY_SYNC_TOKEN` to a random secret of at least 32 characters in the deployment environment.
3. Configure Health Auto Export: REST API, POST to `https://glennreyes.com/api/integrations/health`, JSON, Workouts, export version 2, header `Authorization: Bearer <ACTIVITY_SYNC_TOKEN>`. Export running workouts; disable routes, detailed workout metrics, and metadata. Keep each batch below 1 MB and 500 workouts.
4. Send a small test export and check the Running page before enabling recurring exports on the phone. iOS background timing depends on device availability and permissions.

The endpoint stores only running summaries, converts distance to kilometres, hashes source IDs, and deduplicates overlapping watch recordings. The journal shows date, distance, duration and calculated pace. Every imported run is intended for the public journal. Select appropriate workouts before sending. Other sports are ignored. No routes, heart rate, or health metrics are stored. Precise start times are used privately for sorting and duplicate detection.

### Instagram sync

The optional Sport feed reads three recent posts through Meta's [Instagram API with Instagram Login](https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/). It requires a Creator or Business account, a Meta app with `instagram_business_basic` access, and an authorized long-lived token belonging to Glenn's account.

Set `INSTAGRAM_USER_ID` and server-only `INSTAGRAM_ACCESS_TOKEN` in Vercel. The feed caches for an hour, links to originals, uses video covers, and stays hidden when disconnected or unavailable. Renew the token through Meta before it expires. No account credentials are committed; this PR does not authorize an account or change its type. Local media and the selected gym reel work independently.

## Verification

From a fresh checkout, install the pinned dependencies with `bun install --frozen-lockfile`. These checks run without Turso credentials.

| Command                                  | What it checks                                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`                          | Generates route and MDX types, checks lint and database import boundaries, runs TypeScript and Vitest, and checks for unused code. |
| `bun playwright install chromium webkit` | Installs the browser versions used by Playwright. On Linux CI, add `--with-deps`.                                                  |
| `bun run test:e2e:fixture`               | Builds the site with a local speaking archive and runs the Chromium and WebKit suites, including axe accessibility checks.         |
| `bun run build-storybook`                | Builds the component stories for changes to UI primitives or the media gallery.                                                    |

The [browser test runner](scripts/test-portfolio.ts) creates a temporary SQLite database from the [Drizzle schema](drizzle/schema.ts), seeds a talk and imports the [Dutch AI Conference appearance](scripts/data/dutch-ai-conference-2026.json) through the regular importer. The build and browser server use that same database. The runner removes the database on exit and stores the test build in `build/portfolio-tests`. Each worktree can select a free port with `PLAYWRIGHT_PORT`.

To reproduce one suite, run `bun run test:e2e:fixture e2e/pages-smoke.spec.ts`. Open the HTML report with `bun playwright show-report`.

### Agent evaluations

Run `bun run eval:agents` from the repository root with Git, zsh and Python 3 available. This offline check runs each reconstructed mistake and its documented replacement on two inputs. Use `--baseline` to reproduce just the mistakes. A successful comparison requires the expected failure diagnostic on every original and a passing replacement. The inputs and commands live in [cases.ts](evals/cases.ts). Edit the matching example in the guide or skill alongside the fixture. The runner checks they agree and only executes reviewed fixture code.

The main sample covers 54 top-level tasks in this project from December 9–22, 2026. Child runs and retries count once per affected task in each row. Of 4,984 command records, 403 had failed status. These recurring diagnostics matched 67 distinct records in 27 tasks. Rows overlap. A failed command can be an intentional probe or a conflict with concurrent work. The counts measure how often a symptom appeared.

| Recurring symptom                                     | Tasks | Failed commands | Coverage                                        |
| ----------------------------------------------------- | ----: | --------------: | ----------------------------------------------- |
| Merge conflicts, local changes or failed fast-forward |     7 |              14 | Branch divergence only                          |
| Rejected pushes                                       |     6 |               7 | Stale remote and diverged branch                |
| Unmatched zsh patterns                                |     6 |               7 | Dynamic routes and optional media               |
| Python image library missing                          |     5 |               7 | PNG and WebP via Sharp                          |
| Inconsistent return values                            |     5 |               6 | Conditional effects with two cleanup types      |
| ARIA role with a native equivalent                    |     5 |               6 | Live output with text and numbers               |
| Missing generated MDX package                         |     4 |               6 | Uncovered                                       |
| React hook dispatcher errors                          |     3 |               4 | Uncovered                                       |
| Stale generated route validators                      |     3 |               3 | Uncovered                                       |
| Signing failures                                      |     3 |               3 | Uncovered                                       |
| Assignment to zsh's read-only status                  |     2 |               3 | HTTP checks including redirects and errors      |
| Assigning to the zsh search path                      |     2 |               2 | Same checks with a different variable collision |

An independent check of older project runs found 11 more unmatched patterns across five tasks, eight involving bracketed page paths. Those records use a different event format and are excluded from the table. The table also excludes service errors. For example, 14 Notion calls across six tasks reported no connected workspace. Connection state and account limits are outside the replay.

These are synthetic regression cases selected for known failures. The original examples passed 0/8 base cases and 0/8 variants. The revised examples passed 8/8 in each set. [Replay](evals/replay.ts) checks branch tips and divergence against a local Git remote, exact path selection with competing filenames, command output with stubbed HTTP, actual image dimensions and type-aware Oxlint diagnostics. It does not measure agent adoption, resolve conflicts or test live services.

For a separate action-selection test, inspect `bun run eval:agents --prompts` first. With Claude Code signed in to a subscription, usage credits off and capacity available, run `bun run eval:agents --claude`. This sends up to four batches to Claude Code. The same pairs of actions appear with guidance from `74867a56` and from the working tree. This requires the baseline commit locally. The model picks A or B with tools disabled. The runner grades those choices against the replay, never executes model output and stops on a provider error. Neither mode reads agent history.
