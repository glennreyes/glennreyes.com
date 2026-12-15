import type { Metadata } from 'next';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import aboutSpeaking from '@/assets/images/about-speaking.jpg';
import workshopAgenda from '@/assets/images/generative-ui-workshop.webp';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import {
  github,
  instagramProfile,
  linkedinProfile,
  name,
  origin,
  x,
} from '@/lib/constants';
import { getPageBySlug } from '@/lib/pages';

const description =
  'Glenn Reyes is an AI engineer and product builder based in Vienna. He builds interfaces for AI agents and teaches workshops on generative UI and MCP Apps.';
const speakingPhotoAlt = 'Glenn Reyes speaking on stage';

export const metadata: Metadata = {
  title: 'About',
  description,
  openGraph: {
    title: { absolute: `About ${name}` },
    description,
    images: [
      {
        url: aboutSpeaking.src,
        width: aboutSpeaking.width,
        height: aboutSpeaking.height,
        alt: speakingPhotoAlt,
      },
    ],
    siteName: name,
    type: 'profile',
    url: `${origin}/about`,
  },
};

const socialLinks = [
  { label: 'GitHub', href: `https://github.com/${github}` },
  { label: 'X', href: `https://x.com/${x}` },
  { label: 'LinkedIn', href: linkedinProfile },
  { label: 'Instagram', href: instagramProfile },
];

const photos = [
  {
    href: '/freediving',
    src: '/media/freediving/blue-canyon.webp',
    alt: 'Freediving between two rock walls',
  },
  {
    href: '/sport/running',
    src: '/media/sport/running-bohol.webp',
    alt: 'Glenn running a half marathon in Bohol',
  },
  {
    href: '/sport/hyrox',
    src: '/media/sport/hyrox-barcelona-sled-pull.webp',
    alt: 'Glenn pulling a sled at HYROX Barcelona',
  },
];

const projects = [
  {
    title: 'Agenda assistant',
    href: '/workshops/building-generative-ui-with-mcp-in-react',
    image: workshopAgenda,
    detail: 'A React MCP App for comparing talks in chat.',
  },
  {
    title: 'ConsentFile',
    href: '/posts/coding-agent-consent-system',
    image: '/images/coding-agent-consent-system/handoff-and-mobile.webp',
    detail: 'A signing flow I built with Codex for a tattoo studio.',
  },
  {
    title: 'Guitar tuner',
    href: '/posts/tuner',
    image: '/images/tuner/tuner.png',
    detail: 'My excuse to learn the Web Audio API.',
  },
];

function AboutPhotos() {
  return (
    <div className="mx-auto w-full max-w-lg lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
      <Image
        alt={speakingPhotoAlt}
        className="h-auto w-full rounded-xl"
        placeholder="blur"
        preload
        sizes="(min-width: 80rem) 32rem, (min-width: 64rem) 40vw, (min-width: 36rem) 32rem, 92vw"
        src={aboutSpeaking}
      />
      <ul
        aria-label="Outside of tech"
        className="relative -mt-[10%] flex justify-center pb-3"
      >
        {photos.map(({ href, src, alt }) => (
          <li
            key={href}
            className="relative w-[28%] first:-rotate-6 last:rotate-6 even:z-10 even:-mx-2 even:translate-y-2 focus-within:z-20 hover:z-20"
          >
            <Link
              className="bg-background block rounded-xl p-1 shadow-md ring-1 ring-black/5 transition-transform motion-safe:hover:-translate-y-2 motion-safe:hover:scale-105 motion-safe:focus-visible:-translate-y-2 motion-safe:focus-visible:scale-105"
              href={href}
            >
              <span className="bg-muted aspect-portrait relative block overflow-hidden rounded-lg">
                <Image
                  alt={alt}
                  className="object-cover"
                  fill
                  sizes="(min-width: 36rem) 9rem, 26vw"
                  src={src}
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectPreviews() {
  return (
    <section
      aria-labelledby="made-heading"
      className="grid gap-3 border-t pt-8"
    >
      <h2 className="font-medium" id="made-heading">
        A few things I’ve built
      </h2>
      <ul className="grid gap-y-2 lg:grid-cols-3 lg:gap-x-8">
        {projects.map(({ title, href, image, detail }) => (
          <li key={href}>
            <Link
              className="group hover:bg-accent focus-visible:bg-accent -mx-3 flex h-full items-start gap-4 rounded-xl p-3 transition-colors sm:items-center lg:items-start"
              href={href}
            >
              <span className="bg-muted relative aspect-3/2 w-1/4 shrink-0 overflow-hidden rounded-lg border sm:w-32 lg:w-24 xl:w-28">
                <Image
                  alt=""
                  className="object-cover"
                  fill
                  sizes="(min-width: 40rem) 8rem, 24vw"
                  src={image}
                />
              </span>
              <div className="grid gap-1 text-pretty">
                <h3 className="flex items-center gap-1.5 font-medium">
                  {title}
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1"
                  />
                </h3>
                <p className="text-muted-foreground">{detail}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function AboutPage() {
  const page = await getPageBySlug('about');

  if (page === undefined) {
    notFound();
  }

  return (
    <Page>
      <div className="grid gap-7 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_1fr_auto] lg:gap-x-16 lg:gap-y-6">
        <Page.Header lead={page.frontmatter.lead}>
          {page.frontmatter.heading ?? 'About Glenn Reyes'}
        </Page.Header>
        <AboutPhotos />
        <div className="text-pretty marker:text-teal-700 lg:row-span-2 dark:marker:text-teal-400">
          <Page.Body>{page.content}</Page.Body>
        </div>
        <nav
          aria-label="Social links"
          className="lg:col-start-2 lg:row-start-3"
        >
          <ul className="grid grid-cols-2 gap-x-7 sm:flex sm:flex-wrap lg:justify-center">
            {socialLinks.map(({ label, href }) => (
              <li key={label}>
                <SectionLink href={href}>
                  {label}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="text-muted-foreground ml-1.5 size-4"
                  />
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <ProjectPreviews />
    </Page>
  );
}
