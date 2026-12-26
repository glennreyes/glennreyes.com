import { personalChaptersPublished } from '@/lib/constants';

export const sectionIds = [
  'consentfile',
  'skills',
  'aguila',
  'talk',
  'workshop',
  'appearances',
  'mcp',
  'writing',
  'about',
  'freediving',
  'running',
  'hyrox',
] as const;

export type SectionId = (typeof sectionIds)[number];

const sports: readonly SectionId[] = ['freediving', 'running', 'hyrox'];

export const availableSections: SectionId[] = sectionIds.filter(
  (id) => personalChaptersPublished || !sports.includes(id),
);

const availableSectionSet = new Set<string>(availableSections);

export const maxSections = 5;
export const promptLimit = 240;

function isAvailableSectionId(value: unknown): value is SectionId {
  return typeof value === 'string' && availableSectionSet.has(value);
}

export function isRemixLayout(value: unknown): value is SectionId[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > maxSections) {
    return false;
  }
  const seen = new Set<SectionId>();
  for (const item of value) {
    if (!isAvailableSectionId(item) || seen.has(item)) {
      return false;
    }
    seen.add(item);
  }
  return true;
}

export function readRemix(value: string | null): SectionId[] {
  if (value === null || value === '') {
    return [];
  }
  const parts = value.split('.');
  return isRemixLayout(parts) ? parts : [];
}

export const presets: {
  label: string;
  prompt: string;
  sections: SectionId[];
  pattern: RegExp;
}[] = [
  {
    label: 'I’m hiring',
    prompt: 'Show me your best work',
    pattern:
      /\b(hir\w*|jobs?|projects?|products?|work|portfolio|engineer\w*)\b/i,
    sections: ['consentfile', 'aguila', 'workshop', 'about'],
  },
  {
    label: 'Find a speaker',
    prompt: 'Show me your talks',
    pattern: /\b(speak\w*|conferences?|meetups?|keynotes?|stage)\b/i,
    sections: ['talk', 'workshop', 'appearances', 'about'],
  },
  {
    label: 'Teach me AI',
    prompt: 'Teach me to build AI apps',
    pattern: /\b(ai|learn\w*|teach\w*|generative|interfaces?|ui)\b/i,
    sections: ['workshop', 'skills', 'mcp', 'writing', 'aguila'],
  },
  ...(personalChaptersPublished
    ? [
        {
          label: 'Outside tech',
          prompt: 'What do you do for fun?',
          pattern: /\b(sports?|athlet\w*|outside|hobbies|personal)\b/i,
          sections: [...sports],
        },
      ]
    : []),
];

export interface RemixResult {
  sections: SectionId[];
  source: 'ai';
  model?: string;
  tokens?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseRemixResult(value: unknown): RemixResult | null {
  if (!isRecord(value)) {
    return null;
  }
  const { sections, source, model, tokens } = value;
  if (!isRemixLayout(sections) || source !== 'ai') {
    return null;
  }
  if (model !== undefined && typeof model !== 'string') {
    return null;
  }
  if (
    tokens !== undefined &&
    (typeof tokens !== 'number' || !Number.isFinite(tokens))
  ) {
    return null;
  }
  return {
    sections: [...sections],
    source: 'ai',
    ...(model !== undefined ? { model } : {}),
    ...(tokens !== undefined ? { tokens } : {}),
  };
}

// Each match describes a real section. Keep this usable offline and when the
// gateway can't serve a request. Only section IDs ever get sent to the renderer.
const topics: Record<SectionId, RegExp> = {
  consentfile: /\b(consent\w*|forms?|signatures?|pdfs?|qr|backend)\b/i,
  skills:
    /\b(agents?(?! projects?\b)|skills?|prompts?|workflows?|how (do )?you use ai)\b/i,
  aguila:
    /\b(aguila|tattoo\w*|codex|coding|agents? projects?|tests?|playwright)\b/i,
  talk: /\b(speak\w*|recordings?|talks?|keynotes?|presentations?)\b/i,
  workshop:
    /\b(workshops?|teaching|hands.on|react|courses?|classes|training)\b/i,
  appearances: /\b(events?|appearances?|conferences?|meetups?)\b/i,
  mcp: /\b(mcp|sandbox|protocol|tools?)\b/i,
  writing: /\b(read\w*|writ\w*|articles?|blogs?|posts?|essays?)\b/i,
  about:
    /\b(about (me|you|glenn)|background|bio|who|contact|email|vienna|experience)\b/i,
  freediving:
    /\b(free.?div\w*|diving|underwater|ocean|water|swim\w*|sea|fins|hobbies|fun fact)\b/i,
  running: /\b(run\w*|marathons?|mileage|pace)\b/i,
  hyrox: /\b(hyrox|fitness|strength|races?|splits)\b/i,
};

export function matchSections(prompt: string, current: SectionId[]) {
  const matches = availableSections.filter((id) => topics[id].test(prompt));
  const suggested = presets.flatMap(({ pattern, sections }) =>
    pattern.test(prompt) ? sections : [],
  );
  const shorter = /\b(short\w*|brief\w*|quick\w*|seconds?)\b/i.test(prompt);
  const extend = /\b(add|also|include|more|keep|too)\b/i.test(prompt);
  const remove = /\b(without|remove|exclude|drop|skip)\b/i.test(prompt);
  if (remove && current.length > 0) {
    return current.filter((id) => !matches.includes(id));
  }
  if (shorter && matches.length === 0 && suggested.length === 0) {
    const tour: SectionId[] = ['about', 'consentfile'];
    return current.length > 0 ? current.slice(0, 2) : tour;
  }
  const picked =
    extend && matches.length > 0 ? matches : [...matches, ...suggested];
  if (picked.length === 0) {
    return [];
  }
  const ordered = [...new Set(extend ? [...picked, ...current] : picked)];
  return ordered.slice(0, shorter ? 2 : maxSections);
}
