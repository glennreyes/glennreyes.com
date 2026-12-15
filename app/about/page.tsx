import type { Metadata } from 'next';

import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';

import aboutSpeaking from '@/assets/images/about-speaking.jpg';
import workshopAgenda from '@/assets/images/generative-ui-workshop.webp';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import { ProgressiveImage } from '@/components/ui/progressive-image';
import { SiteImage } from '@/components/ui/site-image';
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
];

function AboutPhotos() {
  return (
    <div>
      <ProgressiveImage
        alt={speakingPhotoAlt}
        className="aspect-20/11 h-auto w-full rounded-xl object-cover object-bottom"
        preload
        sizes="(min-width: 80rem) 74rem, (min-width: 48rem) calc(100vw - 6rem), calc(100vw - 2.5rem)"
        src={aboutSpeaking}
      />
      <ul
        aria-label="Outside of tech"
        className="relative -mt-4 ml-4 flex sm:-mt-10 sm:ml-7 lg:-mt-14"
      >
        {photos.map(({ href, src, alt }) => (
          <li
            key={href}
            className="relative w-12 first:-rotate-6 last:rotate-6 even:z-10 even:-mx-1 even:translate-y-1 focus-within:z-20 hover:z-20 sm:w-16 sm:even:-mx-2"
          >
            <Link
              className="bg-background block rounded-lg p-0.5 shadow-md ring-1 ring-black/5 transition-transform focus-visible:ring-2 focus-visible:ring-teal-600 motion-safe:hover:-translate-y-1 motion-safe:hover:scale-110 motion-safe:focus-visible:-translate-y-1 motion-safe:focus-visible:scale-110 dark:ring-white/20 dark:focus-visible:ring-teal-400"
              href={href}
            >
              <span className="bg-muted aspect-portrait relative block overflow-hidden rounded-md">
                <SiteImage
                  alt={alt}
                  className="object-cover"
                  fill
                  sizes="(min-width: 40rem) 4rem, 3rem"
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
      className="grid gap-y-3 border-t pt-8 lg:col-span-2 lg:grid-cols-subgrid"
    >
      <h2 className="font-medium" id="made-heading">
        A few things I’ve built
      </h2>
      <ul className="grid gap-y-2 md:grid-cols-2 md:max-lg:gap-x-12 lg:col-span-2 lg:grid-cols-subgrid">
        {projects.map(({ title, href, image, detail }) => (
          <li key={href}>
            <Link
              className="group hover:bg-accent focus-visible:bg-accent -mx-3 flex h-full items-start gap-4 rounded-xl p-3 transition-colors sm:items-center"
              href={href}
            >
              <span className="bg-muted relative aspect-3/2 w-1/4 shrink-0 overflow-hidden rounded-lg border sm:w-28">
                <SiteImage
                  alt=""
                  className="object-cover"
                  fill
                  sizes="(min-width: 40rem) 7rem, 24vw"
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
      <div className="space-y-7">
        <Page.Header lead={page.frontmatter.lead}>
          {page.frontmatter.heading ?? 'About Glenn Reyes'}
        </Page.Header>
        <AboutPhotos />
      </div>
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-x-16">
        <div className="text-pretty marker:text-teal-700 dark:marker:text-teal-400">
          <Page.Body>{page.content}</Page.Body>
        </div>
        <ProjectPreviews />
        <nav
          aria-label="Social links"
          className="grid content-start gap-3 lg:col-start-2 lg:row-start-1"
        >
          <h2 className="font-medium">Elsewhere</h2>
          <ul className="divide-y">
            {socialLinks.map(({ label, href }) => (
              <li key={label}>
                <Link
                  className="hover:bg-accent focus-visible:bg-accent -mx-3 flex min-h-11 items-center justify-between gap-3 px-3 py-2 transition-colors"
                  href={href}
                >
                  {label}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="text-muted-foreground size-4"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Page>
  );
}
