import { z } from 'zod';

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
    id: 'sardines',
    src: '/media/freediving/sardines.webp',
    alt: 'A freediver surrounded by a swirling school of sardines',
    caption: 'In good company.',
    collection: 'Freediving',
    tags: ['moalboal'],
  },
  {
    id: 'surface',
    src: '/media/freediving/surface.webp',
    alt: 'Glenn at the waterline below a rocky coastline',
    caption: 'Between two worlds.',
    collection: 'Freediving',
    tags: ['napaling'],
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
    runSeconds: 2755,
    roxzoneSeconds: 481,
    bestRunSeconds: 331,
    rankOverall: 339,
    rankAgeGroup: 53,
    penaltyNote: 'Includes 15s Burpee Broad Jump penalty',
    recapUrl: 'https://www.instagram.com/glnnreyes/p/DfsuyEcjXUJ/',
  },
  target: {
    label: 'Next race · Location undisclosed',
    paceNote: '6:00 /km run ceiling · sub-1:25 finish',
    runSeconds: 2880,
    roxzoneSeconds: 375,
  },
};

export const hyroxStations: readonly HyroxStation[] = [
  {
    id: 'skierg',
    order: '01',
    name: 'SkiErg',
    distance: '1000 m',
    baselineSeconds: 295,
    targetSeconds: 265,
    place: 404,
    note: 'Clean opening rhythm without the first-race setup mistake from Barcelona.',
  },
  {
    id: 'sled-push',
    order: '02',
    name: 'Sled Push',
    distance: '50 m',
    baselineSeconds: 143,
    targetSeconds: 135,
    place: 235,
    note: 'Moved smoothly in Barcelona—keep the low drive and tight turns.',
  },
  {
    id: 'sled-pull',
    order: '03',
    name: 'Sled Pull',
    distance: '50 m',
    baselineSeconds: 282,
    targetSeconds: 235,
    place: 312,
    note: 'Biggest time gain on the floor with cleaner rope management and steady walk-backs.',
  },
  {
    id: 'burpees',
    order: '04',
    name: 'Burpee Broad Jumps',
    distance: '80 m',
    baselineSeconds: 228,
    targetSeconds: 210,
    place: 268,
    note: 'First real wave of fatigue in Barcelona plus a 15s penalty—keep clean foot placement and steady step-ups.',
  },
  {
    id: 'rowing',
    order: '05',
    name: 'Rowing',
    distance: '1000 m',
    baselineSeconds: 318,
    targetSeconds: 285,
    place: 416,
    note: 'Controlled stroke rate to settle breathing before the final three stations.',
  },
  {
    id: 'farmers-carry',
    order: '06',
    name: 'Farmers Carry',
    distance: '200 m',
    baselineSeconds: 137,
    targetSeconds: 130,
    place: 427,
    note: 'Felt solid in Barcelona—keep fast posture and crisp handoffs.',
  },
  {
    id: 'sandbag-lunges',
    order: '07',
    name: 'Sandbag Lunges',
    distance: '100 m',
    baselineSeconds: 268,
    targetSeconds: 235,
    place: 359,
    note: 'Stay ahead of leg cramps with even knee-touch pacing and unbroken sets.',
  },
  {
    id: 'wall-balls',
    order: '08',
    name: 'Wall Balls',
    distance: '100 reps',
    baselineSeconds: 373,
    targetSeconds: 320,
    place: 397,
    note: 'Planned sets with short breaths to empty the tank cleanly at the finish.',
  },
];

export const bim2026Race = {
  event: 'Bohol International Marathon 2026',
  shortTitle: 'BIM 2026',
  date: '30 August 2026',
  location: 'Panglao, Bohol',
  distance: '21.1 km',
  category: 'Half Marathon',
  bib: '2286A',
  startTime: '03:00',
  quote: 'You don’t have to be fast. You just have to keep going.',
  story:
    'After breaking my shin and tearing my ACL in 2023, running 21.1 km wasn’t something I pictured doing anytime soon. BIM 2026 was about showing up at 3:00 AM, enjoying the run, and making it to the finish—with lechon doing the heavy lifting for carb loading.',
  instagramUrl: 'https://www.instagram.com/glnnreyes/p/Dc1dH2hjebG/',
};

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
    href: '/tech/ai',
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
