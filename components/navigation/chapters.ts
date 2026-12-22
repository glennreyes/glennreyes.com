import { personalChaptersPublished } from '@/lib/constants';
import type { ChapterId } from '@/lib/site-content';

interface Destination {
  href: string;
  label: string;
  description: string;
  keywords: string;
}

export const chapterLinks: Record<ChapterId, Destination> = {
  tech: {
    href: '/',
    label: 'Tech',
    description:
      'My projects, writing, talks, and workshops on AI and software engineering.',
    keywords: 'home code portfolio',
  },
  sport: {
    href: '/sport',
    label: 'Sports',
    description: 'Freediving, running, and HYROX.',
    keywords: 'home overview fitness training',
  },
};

export const chapterNavigation: Record<ChapterId, Destination[]> = {
  tech: [
    {
      href: '/posts',
      label: 'Posts',
      description: 'Notes on AI, software, and what I learn while building.',
      keywords: 'writing blog articles',
    },
    {
      href: '/projects',
      label: 'Projects',
      description: 'A few things I’ve built and how they work.',
      keywords: 'portfolio case studies',
    },
    {
      href: '/agents',
      label: 'Agents',
      description:
        'My favorite agent skills, editable prompts, and AI experiments.',
      keywords: 'workflows remix mcp generative ui interfaces intent',
    },
    {
      href: '/speaking',
      label: 'Sessions',
      description:
        'Conference talks, hands-on workshops, and past appearances.',
      keywords: 'speaking events teaching',
    },
    {
      href: '/about',
      label: 'About',
      description:
        'My background, what I’m working on now, and how to get in touch.',
      keywords: 'bio vienna contact',
    },
  ],
  sport: personalChaptersPublished
    ? [
        { ...chapterLinks.sport, label: 'Overview' },
        {
          href: '/freediving',
          label: 'Freediving',
          description:
            'Personal bests, my Wave 3 certification, and guided breath work.',
          keywords: 'dive water apnea co2 table static hold',
        },
        {
          href: '/sport/running',
          label: 'Running',
          description:
            'My running journal and training for the Vienna City Marathon 2027.',
          keywords: 'vcm bim bohol garmin health pace strava',
        },
        {
          href: '/sport/hyrox',
          label: 'HYROX',
          description:
            'My Barcelona Doubles Mixed splits and targets for the next race.',
          keywords: 'strength sled 8 stations ledger',
        },
      ]
    : [chapterLinks.sport],
};

export function getChapter(pathname: string): ChapterId {
  if (
    pathname === '/freediving' ||
    pathname === '/sport' ||
    pathname.startsWith('/sport/')
  ) {
    return 'sport';
  }
  return 'tech';
}
