import { z } from 'zod';

import { formatDurationClock, formatPace } from '@/lib/running';

const mediaTagSchema = z.enum(['napaling', 'moalboal', 'film']);

export type MediaTag = z.infer<typeof mediaTagSchema>;

export const mediaSchema = z.object({
  id: z.string(),
  src: z.string().startsWith('/media/'),
  alt: z.string().min(1),
  caption: z.string().min(1),
  collection: z.string(),
  video: z.string().startsWith('/media/').optional(),
  tags: z.array(mediaTagSchema).optional(),
});

export type SiteMedia = z.infer<typeof mediaSchema>;

export const freedivingMedia = z.array(mediaSchema).parse([
  {
    id: 'cave',
    src: '/media/freediving/cave.webp',
    alt: 'A freediver floating between rock walls beneath a school of fish',
    caption: 'Below the surface.',
    collection: 'Freediving',
    tags: ['napaling'],
  },
  {
    id: 'nofins',
    src: '/media/freediving/nofins.webp',
    alt: 'A freediver swimming without fins in open blue water at Napaling',
    caption: 'No fins. One breath.',
    collection: 'Napaling · August 2026',
    video: '/media/freediving/nofins.mp4',
    tags: ['napaling', 'film'],
  },
  {
    id: 'shoal',
    src: '/media/freediving/shoal.webp',
    alt: 'A close view of a dense school of fish underwater',
    caption: 'A closer look.',
    collection: 'From the water',
    video: '/media/freediving/shoal.mp4',
    tags: ['moalboal', 'film'],
  },
  {
    id: 'coast',
    src: '/media/freediving/coast.webp',
    alt: 'An aerial view of the Moalboal coast at sunset',
    caption: 'Back at the surface.',
    collection: 'Moalboal · June 2025',
    tags: ['moalboal'],
  },
]);

export interface HyroxStation {
  id: string;
  order: string;
  name: string;
  distance: string;
  baselineSeconds: number;
  targetSeconds: number;
  place?: number;
  note: string;
}

export const hyroxSummary = {
  baseline: {
    event: 'HYROX Barcelona · 11 Nov 2026',
    division: 'Doubles Mixed · AG 35–39',
    finishSeconds: 5276,
    // HYROX reports the total separately from the eight rounded run splits.
    // https://results.hyrox.com/season-9/?content=detail&fpid=list&pid=list&idp=LR3MS4JI5BF215&lang=EN_CAP&event=HD_LR3MS4JI19B6&pidp=ranking_nav&search_event=HD_LR3MS4JI19B6
    runTotalSeconds: 2755,
    runSplitSeconds: [332, 335, 352, 341, 339, 331, 344, 384],
    roxzoneSeconds: 481,
    bestRunSeconds: 331,
    rankOverall: 339,
    rankAgeGroup: 53,
    penaltyNote: 'Includes 15s Burpee Broad Jump penalty',
  },
  target: {
    runSplitSeconds: [375, 375, 380, 380, 380, 380, 380, 390],
    roxzoneSeconds: 270,
  },
};

export const hyroxStations: readonly HyroxStation[] = [
  {
    id: 'skierg',
    order: '01',
    name: 'SkiErg',
    distance: '1000 m',
    baselineSeconds: 295,
    targetSeconds: 240,
    place: 404,
    note: 'Clean opening rhythm without the first-race setup mistake from Barcelona.',
  },
  {
    id: 'sled-push',
    order: '02',
    name: 'Sled Push',
    distance: '50 m',
    baselineSeconds: 143,
    targetSeconds: 110,
    place: 235,
    note: 'Moved smoothly in Barcelona. Keep the low drive and tight turns.',
  },
  {
    id: 'sled-pull',
    order: '03',
    name: 'Sled Pull',
    distance: '50 m',
    baselineSeconds: 282,
    targetSeconds: 180,
    place: 312,
    note: 'Biggest time gain on the floor with cleaner rope management and steady walk-backs.',
  },
  {
    id: 'burpees',
    order: '04',
    name: 'Burpee Broad Jumps',
    distance: '80 m',
    baselineSeconds: 228,
    targetSeconds: 170,
    place: 268,
    note: 'First real wave of fatigue in Barcelona plus a 15s penalty. Keep clean foot placement and steady step-ups.',
  },
  {
    id: 'rowing',
    order: '05',
    name: 'Rowing',
    distance: '1000 m',
    baselineSeconds: 318,
    targetSeconds: 255,
    place: 416,
    note: 'Controlled stroke rate to settle breathing before the final three stations.',
  },
  {
    id: 'farmers-carry',
    order: '06',
    name: 'Farmers Carry',
    distance: '200 m',
    baselineSeconds: 137,
    targetSeconds: 105,
    place: 427,
    note: 'Felt solid in Barcelona. Keep fast posture and crisp handoffs.',
  },
  {
    id: 'sandbag-lunges',
    order: '07',
    name: 'Sandbag Lunges',
    distance: '100 m',
    baselineSeconds: 268,
    targetSeconds: 185,
    place: 359,
    note: 'Stay ahead of leg cramps with even knee-touch pacing and unbroken sets.',
  },
  {
    id: 'wall-balls',
    order: '08',
    name: 'Wall Balls',
    distance: '100 reps',
    baselineSeconds: 373,
    targetSeconds: 240,
    place: 397,
    note: 'Planned sets with short breaths to empty the tank cleanly at the finish.',
  },
];

export interface SportStat {
  label: string;
  value: string;
}

export interface RaceCardContent {
  event: string;
  date: string;
  detail: string;
  stravaUrl: string;
  stats: readonly SportStat[];
}

export const bim2026Race: RaceCardContent & { quote: string; story: string } = {
  event: 'Bohol International Marathon 2026',
  date: '30 August 2026',
  detail: 'Half marathon · Panglao, Bohol',
  stravaUrl: 'https://www.strava.com/activities/19954777207',
  stats: [
    { label: 'Distance', value: '21.28 km' },
    { label: 'Time', value: '2:36:37' },
    { label: 'Avg pace', value: '7:21 /km' },
    { label: 'Conditions', value: '28 °C · 81% humidity' },
  ],
  quote: 'You don’t have to be fast. You just have to keep going.',
  story:
    'After breaking my shin and tearing my ACL in 2023, running 21.1 km wasn’t something I pictured doing anytime soon. BIM 2026 was about showing up at 3:00 AM, enjoying the run, and making it to the finish, with lechon doing the heavy lifting for carb loading.',
};

const barcelona = hyroxSummary.baseline;
const stationTotalSeconds = hyroxStations.reduce(
  (total, station) => total + station.baselineSeconds,
  0,
);

export const hyroxBarcelonaRace: RaceCardContent & {
  highlights: readonly string[];
} = {
  event: 'HYROX Barcelona',
  date: '11 November 2026',
  detail: 'Doubles Mixed',
  stravaUrl: 'https://www.strava.com/activities/20949931920',
  stats: [
    { label: 'Finish', value: formatDurationClock(barcelona.finishSeconds) },
    { label: 'Runs', value: formatDurationClock(barcelona.runTotalSeconds) },
    { label: 'Stations', value: formatDurationClock(stationTotalSeconds) },
    { label: 'Roxzone', value: formatDurationClock(barcelona.roxzoneSeconds) },
    {
      label: 'Avg run',
      value: formatPace(
        barcelona.runSplitSeconds.length,
        barcelona.runTotalSeconds,
        'km',
      ),
    },
    { label: 'Age group', value: '35–39' },
  ],
  highlights: [
    'My first HYROX, raced as mixed doubles',
    'Sub-90 on the first try, even with a 15s burpee broad jump penalty',
    'Sled pull and wall balls are where I’ll find time next race',
  ],
};

export const freedivingPersonalBests: readonly SportStat[] = [
  { label: 'Depth', value: '35.7 m' },
  { label: 'Static (STA)', value: '4:37' },
  { label: 'Dynamic bi-fins (DYNB)', value: '85 m' },
  { label: 'Dynamic no fins (DNF)', value: '75 m' },
  { label: 'Constant no fins (CNF)', value: '25.7 m' },
];

export const wave3Certificate = {
  level: 'Wave 3',
  scope: 'Depth & Pool',
  name: 'Glenn Reyes',
  id: '40867',
  certifiedOn: '08/09/2026',
  verifyUrl:
    'https://move.molchanovs.com/certificate_preview/1789100435510x802390606718444900',
};

export interface CertificationRequirement {
  discipline: string;
  required: string;
  personalBest: string;
}

export const wave3Requirements: readonly CertificationRequirement[] = [
  { discipline: 'Static (STA)', required: '3:30', personalBest: '4:37' },
  {
    discipline: 'Dynamic bi-fins (DYNB)',
    required: '75 m',
    personalBest: '85 m',
  },
  {
    discipline: 'Dynamic no fins (DNF)',
    required: '50 m',
    personalBest: '75 m',
  },
  {
    discipline: 'Depth (CWTB & FIM)',
    required: '34 to 40 m',
    personalBest: '35.7 m',
  },
  {
    discipline: 'Constant no fins (CNF)',
    required: '25 to 30 m',
    personalBest: '25.7 m',
  },
];

export interface TrainingPhase {
  month: string;
  phase: string;
  focus: string;
}

export const vcm2027Plan: readonly TrainingPhase[] = [
  {
    month: 'Dec 2026',
    phase: 'Aerobic base',
    focus: 'Easy mileage, weekly consistency, and tendon durability.',
  },
  {
    month: 'Jan 2027',
    phase: 'Volume build',
    focus: 'Progressive weekend long runs and steady Zone 2 rhythm.',
  },
  {
    month: 'Feb 2027',
    phase: 'Threshold & strength',
    focus: 'Tempo blocks, marathon-pace segments, and hybrid leg strength.',
  },
  {
    month: 'Mar 2027',
    phase: 'Peak block',
    focus: 'Longest runs, race-day fueling practice, and pacing lock-in.',
  },
  {
    month: 'Apr 2027',
    phase: 'Taper & race day',
    focus: 'Fresh legs for 42.2 km in Vienna on 18 April.',
  },
];

export const viennaCityMarathonDate = '2027-04-18';

export type ChapterId = 'tech' | 'sport';

export interface ChapterDoorway {
  id: ChapterId;
  href: string;
  title: string;
  description: string;
  image?: string;
  alt: string;
}

export const chapterDoorways: readonly ChapterDoorway[] = [
  {
    id: 'tech',
    href: '/',
    title: 'Tech',
    description:
      'Software engineering, AI agent workflows, writing, speaking, and workshops.',
    alt: 'Glenn speaking at a software conference',
  },
  {
    id: 'sport',
    href: '/sport',
    title: 'Sports',
    description: 'Freediving, running, and HYROX away from the screen.',
    image: '/media/freediving/blue-canyon.webp',
    alt: 'A freediver silhouetted in blue water between two rock walls',
  },
];

export interface NowItem {
  chapter: string;
  title: string;
  detail: string;
  href: string;
}

export const nowSnapshot: readonly NowItem[] = [
  {
    chapter: 'Tech',
    title: 'AI agent workflows',
    detail: 'Building with React, MCP, and AI agent workflows in Vienna.',
    href: '/agents',
  },
  {
    chapter: 'Sports · Freediving',
    title: 'Stillness & breath work',
    detail: 'Breath work and apnea practice whenever I’m away from the water.',
    href: '/freediving',
  },
  {
    chapter: 'Sports · Running & HYROX',
    title: 'Vienna City Marathon 2027 & HYROX',
    detail:
      'Building aerobic base for VCM 2027 alongside hybrid strength work.',
    href: '/sport',
  },
];

export const projects = [
  {
    slug: 'consentfile',
    title: 'ConsentFile',
    description: 'QR invitations, mobile consent, and signed PDFs.',
    href: '/posts/coding-agent-consent-system',
    action: 'Read the write-up',
    image: {
      src: '/images/coding-agent-consent-system/handoff-and-mobile.webp',
      alt: 'Staff QR handoff view beside a mobile client consent and signature screen',
    },
  },
  {
    slug: 'aguila',
    title: 'How I Steer Coding Agents',
    description:
      'What Codex got right and where I stepped in building AGUILA Tattoo.',
    href: '/posts/building-aguila-tattoo',
    action: 'Read the case study',
    image: {
      src: '/images/building-aguila-tattoo/codex-feedback.webp',
      alt: 'Feedback to Codex: The dots feel fine. The swipe feels rough.',
    },
  },
  {
    slug: 'generative-ui',
    title: 'Generative UI with MCP',
    description: 'React, MCP, and interfaces inside conversations.',
    href: 'https://github.com/glennreyes/generative-ui-mcp-workshop',
    action: 'View on GitHub',
    image: {
      src: '/images/projects/generative-ui-mcp.webp',
      alt: 'Conference agenda assistant showing three AI workshops at React Alicante',
    },
  },
];

export interface AgentSkill {
  slug: 'web-design-guidelines' | 'nextjs-performance' | 'site-content';
  title: string;
  story: string;
  href: string;
  action: string;
  prompt: {
    label: string;
    example: string;
    before: string;
    after: string;
  };
}

export const agentSkills: readonly AgentSkill[] = [
  {
    slug: 'web-design-guidelines',
    title: 'Review a keyboard flow',
    story:
      'When I added Remix, the first Tab after “Skip to content” landed in the prompt. My test still expected a project link.',
    href: 'https://github.com/glennreyes/glennreyes.com/blob/fe654e45082e9aeefc39406929d59d16d8848a07/e2e/accessibility.spec.ts#L124-L149',
    action: 'See the test',
    prompt: {
      label: 'Try it on',
      example: 'my checkout form',
      before: 'Walk through ',
      after:
        ' using only the keyboard. Try Tab, Shift+Tab, Enter and Escape. For each issue, list the keys you pressed, where focus landed and where it should go. Write a failing browser test for the first bug you can reproduce.',
    },
  },
  {
    slug: 'nextjs-performance',
    title: 'Find out why a Next.js page feels slow',
    story:
      'Opening one post on this site used to compile every post. I changed it to compile just the one you’re reading and cache the result.',
    href: 'https://github.com/glennreyes/glennreyes.com/blob/62c33f5181912c07d49d6b59a045acf1e21cca46/lib/posts.ts#L59-L75',
    action: 'See the code',
    prompt: {
      label: 'Route',
      example: '/dashboard',
      before: 'Investigate why ',
      after:
        ' feels slow in this Next.js app. Compare opening it directly with following an internal link in the same production build. Identify the biggest measured delay, suggest one small change and show me how to repeat the measurement. Flag anything you couldn’t verify.',
    },
  },
  {
    slug: 'site-content',
    title: 'Turn a code change into a short post',
    story:
      'I opened my AGUILA Tattoo post with the detail that helped Codex track down a flicker. Tapping the dots felt fine. Swiping to the next tattoo felt rough.',
    href: '/posts/building-aguila-tattoo',
    action: 'Read the post',
    prompt: {
      label: 'Change',
      example: 'the last bug fix in this repo',
      before: 'Draft a short first-person post about ',
      after:
        '. Start with what someone noticed. Use the diff and tests to explain one decision, what changed and how it was verified. Keep my wording where possible. Ask me for missing details instead of inventing a quote or result. Leave it as a draft.',
    },
  },
];
