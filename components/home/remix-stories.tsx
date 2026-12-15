import { ArrowUpRight } from 'lucide-react';
import type { StaticImageData } from 'next/image';

import type { SectionId } from '@/lib/remix';

import stage from '@/assets/images/about-speaking.jpg';
import workshop from '@/assets/images/dutch-ai-conference-workshop.webp';
import portrait from '@/assets/images/photo-speaking.jpg';
import { Link } from '@/components/ui/link/link';
import { SiteImage } from '@/components/ui/site-image';
import { availableSections } from '@/lib/remix';
import { hyroxBarcelonaRace, projects } from '@/lib/site-content';
import { cn } from '@/lib/utils';

interface Story {
  category: string;
  title: string;
  description: string;
  image: {
    src: string | StaticImageData;
    alt: string;
    centered?: boolean;
    quality?: number;
  };
  href: string;
  action: string;
}

function project(slug: string) {
  const match = projects.find((item) => item.slug === slug);
  if (match === undefined) {
    throw new Error(`Missing featured project ${slug}`);
  }
  return match;
}

const stories: Record<SectionId, Story> = {
  skills: {
    category: 'Agents · Prompts',
    title: 'My favorite agent skills',
    description:
      'Review a keyboard flow, track down a slow page or turn a fix into a post. Try the prompts on your own project.',
    image: {
      src: '/images/projects/agents.svg',
      alt: '',
      centered: true,
    },
    href: '/agents#skills',
    action: 'Try the prompts',
  },
  consentfile: {
    ...project('consentfile'),
    category: 'Product · ConsentFile',
    title: 'What happens if you switch browsers halfway through signing?',
    description:
      'I built a mobile signing flow with Codex. The hard part was keeping a draft available until the moment someone signed it.',
  },
  aguila: {
    ...project('aguila'),
    category: 'Case study · AGUILA Tattoo',
    title: 'The swipe felt off. The dots felt fine.',
    description:
      'That small detail helped Codex isolate a flicker between photos. The fix came with five Playwright tests.',
    image: {
      src: '/images/building-aguila-tattoo/viewer.webp',
      alt: 'Photo controls in the AGUILA Tattoo gallery',
    },
  },
  talk: {
    category: 'Conference talk · Generative UI',
    title: 'UI That Builds Itself',
    description:
      'What if the very same question gave an engineer a list of blocked tasks and a founder a milestone overview? See how React and MCP make that work.',
    image: { src: stage, alt: 'Glenn speaking on stage' },
    href: '/talks/ui-that-builds-itself',
    action: 'Explore the talk and recording',
  },
  workshop: {
    category: 'Workshop · React',
    title: 'Building Generative UI with MCP in React',
    description:
      'Build a conference agenda inside an AI conversation. Switch from browsing sessions to comparing them side by side.',
    image: { src: workshop, alt: 'A hands-on workshop at Dutch AI Conference' },
    href: '/workshops/building-generative-ui-with-mcp-in-react',
    action: 'Get the workshop and code',
  },
  appearances: {
    category: 'Speaking · Archive',
    title: 'Where I’ve spoken',
    description:
      'From meetups in Vienna to React Alicante and Dutch AI Conference. Browse the sessions, slides and recordings.',
    image: { src: portrait, alt: 'Glenn giving a conference talk' },
    href: '/appearances',
    action: 'Browse appearances',
  },
  mcp: {
    category: 'Interactive · MCP',
    title: 'Try my portfolio’s MCP server',
    description:
      'Call a tool to search my work, then see the JSON it returns alongside the interface it powers.',
    image: project('generative-ui').image,
    href: '/mcp/about',
    action: 'Open the sandbox',
  },
  writing: {
    category: 'Writing · AI interfaces',
    title: 'From Screens to Intent',
    description:
      'Why I think the next interesting frontend problem is deciding which components a model can put together.',
    image: {
      src: '/images/from-screens-to-intent/intent-to-ui.svg',
      alt: 'How intent and context shape an interface',
    },
    href: '/posts/from-screens-to-intent',
    action: 'Read the article',
  },
  about: {
    category: 'About me · Vienna',
    title: 'Building, speaking and teaching',
    description:
      'I build software, teach developers how to work with AI and share what I learn along the way. I also play guitar and spend time underwater.',
    image: {
      src: '/images/2019/cycling.jpg',
      alt: 'A cyclist on a sunlit forest road in Vienna',
      centered: true,
      quality: 90,
    },
    href: '/about',
    action: 'More about me and how to get in touch',
  },
  freediving: {
    category: 'Freediving · Philippines',
    title: 'One breath, below the surface.',
    description:
      'I earned my Molchanovs Wave 3 in September 2026. Here’s what it took in the pool and in open water.',
    image: {
      src: '/media/freediving/blue-canyon.webp',
      alt: 'A freediver silhouetted in blue water between two rock walls',
      centered: true,
      quality: 90,
    },
    href: '/freediving',
    action: 'See my dives and personal bests',
  },
  running: {
    category: 'Running · Training journal',
    title: 'From Bohol to Vienna',
    description:
      'A half marathon in the Philippines, the road to Vienna City Marathon and the everyday runs in between.',
    image: {
      src: '/media/sport/running-bohol.webp',
      alt: 'Glenn running at dawn',
    },
    href: '/sport/running',
    action: 'Read the running journal',
  },
  hyrox: {
    category: 'HYROX · Doubles Mixed',
    title: hyroxBarcelonaRace.event,
    description:
      'Eight runs, eight stations and a 15-second penalty. See where we spent our time and where I’d try to gain it back.',
    image: {
      src: '/media/sport/hyrox-barcelona-sled-pull.webp',
      alt: 'Glenn pulling the sled in Barcelona',
    },
    href: '/sport/hyrox',
    action: 'Compare the splits',
  },
};

function RemixStory({ story }: { story: Story }) {
  return (
    <Link
      className="group/story hover:bg-accent grid content-start overflow-hidden rounded-xl border transition-colors first:col-span-full md:first:grid-cols-2 md:first:items-center"
      href={story.href}
      prefetch={false}
    >
      <div className="bg-muted relative aspect-video overflow-hidden md:group-first/story:aspect-auto md:group-first/story:min-h-64 md:group-first/story:self-stretch lg:group-first/story:min-h-72">
        <SiteImage
          alt={story.image.alt}
          className={cn(
            'object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/story:scale-105',
            story.image.centered !== true && 'object-[center_35%]',
          )}
          fill
          quality={story.image.quality}
          sizes="(min-width: 80rem) 38rem, (min-width: 48rem) 50vw, 94vw"
          src={story.image.src}
        />
      </div>
      <div className="grid gap-3 p-5 md:group-first/story:p-8">
        <p className="text-teal-800 dark:text-teal-300">{story.category}</p>
        <h3 className="font-medium text-balance">{story.title}</h3>
        <p className="text-muted-foreground text-pretty">{story.description}</p>
        <span className="inline-flex min-h-11 items-center gap-2">
          {story.action}
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </span>
      </div>
    </Link>
  );
}

// Pass rendered slots so the client never imports portfolio data or media.
export function getRemixStories() {
  return Object.fromEntries(
    availableSections.map((id) => [
      id,
      <RemixStory key={id} story={stories[id]} />,
    ]),
  );
}
