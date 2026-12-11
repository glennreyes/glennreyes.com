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

export interface FreedivingEntry {
  code: string;
  name: string;
  detail: string;
  meta: string;
}

export const freedivingDisciplines: readonly FreedivingEntry[] = [
  {
    code: 'CNF',
    name: 'Constant Weight No Fins',
    detail: 'Purest feel underwater; focus on streamline and glide.',
    meta: 'Favourite',
  },
  {
    code: 'CWTB',
    name: 'Constant Weight Bi-Fins',
    detail: 'Steady finning cadence along vertical wall drop-offs.',
    meta: 'Open water',
  },
  {
    code: 'FIM',
    name: 'Free Immersion',
    detail: 'Relaxed line pulls for warm-ups and equalization.',
    meta: 'Line training',
  },
  {
    code: 'STA',
    name: 'Static Apnea',
    detail: 'Breath stillness, relaxation, and CO2 tolerance drills.',
    meta: 'Pool · Vienna',
  },
];

export const freedivingSpots: readonly FreedivingEntry[] = [
  {
    code: 'PH',
    name: 'Napaling Reef, Panglao',
    detail: 'Clear blue wall drop-off with dense sardine schools.',
    meta: 'August 2026',
  },
  {
    code: 'PH',
    name: 'Moalboal, Cebu',
    detail: 'Sardine baitball right off the coast at sunrise and sunset.',
    meta: 'June 2025',
  },
  {
    code: 'AT',
    name: 'Vienna pools & lakes',
    detail: 'Off-season apnea tables, technique, and buddy sessions.',
    meta: 'Year-round',
  },
];

export interface HyroxStation {
  id: string;
  order: string;
  name: string;
  distance: string;
  baselineSeconds: number;
  targetSeconds: number;
  note: string;
}

export const hyroxRunTotals = {
  baselineSeconds: 8 * 270,
  targetSeconds: 8 * 255,
};

export const hyroxStations: readonly HyroxStation[] = [
  {
    id: 'skierg',
    order: '01',
    name: 'SkiErg',
    distance: '1000 m',
    baselineSeconds: 258,
    targetSeconds: 245,
    note: 'Steady rhythm to avoid spiking heart rate on the opening station.',
  },
  {
    id: 'sled-push',
    order: '02',
    name: 'Sled Push',
    distance: '50 m',
    baselineSeconds: 174,
    targetSeconds: 150,
    note: 'Four unbroken 12.5 m blocks with low drive and short transitions.',
  },
  {
    id: 'sled-pull',
    order: '03',
    name: 'Sled Pull',
    distance: '50 m',
    baselineSeconds: 226,
    targetSeconds: 205,
    note: 'Walk-back hip drive to save grip strength for Farmers Carry.',
  },
  {
    id: 'burpees',
    order: '04',
    name: 'Burpee Broad Jumps',
    distance: '80 m',
    baselineSeconds: 292,
    targetSeconds: 265,
    note: 'Consistent step-up cadence keeps breathing under control into Rowing.',
  },
  {
    id: 'rowing',
    order: '05',
    name: 'Rowing',
    distance: '1000 m',
    baselineSeconds: 252,
    targetSeconds: 240,
    note: 'Controlled stroke rate to reset calves before the final three stations.',
  },
  {
    id: 'farmers-carry',
    order: '06',
    name: 'Farmers Carry',
    distance: '200 m',
    baselineSeconds: 118,
    targetSeconds: 108,
    note: 'Fast unbroken shuffle with a quick chalk stop on entry.',
  },
  {
    id: 'sandbag-lunges',
    order: '07',
    name: 'Sandbag Lunges',
    distance: '100 m',
    baselineSeconds: 285,
    targetSeconds: 255,
    note: 'Even knee-touch pace without pausing at the turnarounds.',
  },
  {
    id: 'wall-balls',
    order: '08',
    name: 'Wall Balls',
    distance: '100 reps',
    baselineSeconds: 315,
    targetSeconds: 270,
    note: 'Planned sets with short breaths to close out the race floor.',
  },
];

export const viennaCityMarathonDate = '2027-04-18';

export type ChapterId = 'tech' | 'freediving' | 'sport';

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
      'Software engineering, AI interfaces, writing, speaking, and workshops.',
    alt: 'Glenn speaking at a software conference',
  },
  {
    id: 'freediving',
    href: '/freediving',
    title: 'Freediving',
    description: 'One breath. Underwater films, dive notes, and Unitydive.',
    image: '/media/freediving/blue-canyon.webp',
    alt: 'A freediver silhouetted in blue water between two rock walls',
  },
  {
    id: 'sport',
    href: '/sport',
    title: 'Running & fitness',
    description: 'Marathon season 2027, HYROX benchmarks, and recent runs.',
    image: '/media/sport/hyrox-barcelona-row.webp',
    alt: 'Glenn gripping the rowing handle at HYROX Barcelona',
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
    title: 'AI & conversational interfaces',
    detail: 'Building with React, MCP, and intent-first UI systems in Vienna.',
    href: '/tech/ai',
  },
  {
    chapter: 'Running & fitness',
    title: 'Marathon season 2027 & HYROX',
    detail:
      'Building aerobic base for VCM 2027 alongside hybrid strength work.',
    href: '/sport',
  },
  {
    chapter: 'Freediving',
    title: 'No-fins & Unitydive',
    detail: 'Pool apnea drills between trips and shaping Unitydive.',
    href: '/freediving',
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
      src: '/images/building-aguila-tattoo/coding-agent-workflow.webp',
      alt: 'Gallery swipe feedback sent to Codex, the tattoo viewer in motion, and a passing Playwright check',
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
