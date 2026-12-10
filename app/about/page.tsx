import type { Metadata } from 'next';

import Image from 'next/image';
import { notFound } from 'next/navigation';

import aboutSpeaking from '@/assets/images/about-speaking.jpg';
import { SectionLink } from '@/components/site/section-link';
import { Page } from '@/components/ui/layout/page';
import { email } from '@/lib/constants';
import { getPageBySlug } from '@/lib/pages';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Glenn Reyes is an AI engineer and product builder in Vienna working with TypeScript, React, and MCP.',
};

export default async function AboutPage() {
  const page = await getPageBySlug('about');

  if (page === undefined) {
    notFound();
  }

  return (
    <Page>
      <Page.Header>
        {page.frontmatter.heading ?? 'About Glenn Reyes'}
      </Page.Header>
      <section className="grid items-start gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="grid gap-7">
          <Page.Body>{page.content}</Page.Body>
          <div className="flex flex-wrap gap-x-10 gap-y-3">
            <SectionLink href={'mailto:' + email}>Say hello</SectionLink>
            <SectionLink href="/uses">Things I use</SectionLink>
          </div>
        </div>
        <div className="aspect-portrait relative overflow-hidden rounded-md">
          <Image
            alt="Glenn Reyes speaking on stage"
            className="object-cover object-right"
            fill
            placeholder="blur"
            preload
            sizes="(min-width: 80rem) 30rem, (min-width: 64rem) 40vw, 100vw"
            src={aboutSpeaking}
          />
        </div>
      </section>
    </Page>
  );
}
