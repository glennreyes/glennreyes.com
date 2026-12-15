import type { Metadata } from 'next';

import { ArrowUpRight, Mail } from 'lucide-react';
import { notFound } from 'next/navigation';

import aboutSpeaking from '@/assets/images/about-speaking.jpg';
import { Divider } from '@/components/ui/elements/divider';
import { Card } from '@/components/ui/layout/card';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';
import { ProgressiveImage } from '@/components/ui/progressive-image';
import { H2 } from '@/components/ui/typography/h2';
import {
  email,
  github,
  instagramProfile,
  linkedinProfile,
  x,
} from '@/lib/constants';
import { getPageBySlug } from '@/lib/pages';
import { nowSnapshot } from '@/lib/site-content';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Glenn Reyes is a software engineer, speaker, and workshop instructor based in Vienna.',
};

const socialLinks = [
  { label: 'GitHub', href: `https://github.com/${github}` },
  { label: 'X', href: `https://x.com/${x}` },
  { label: 'LinkedIn', href: linkedinProfile },
  { label: 'Instagram', href: instagramProfile },
];

export default async function AboutPage() {
  const page = await getPageBySlug('about');

  if (page === undefined) {
    notFound();
  }

  return (
    <Page>
      <Page.Header lead={page.frontmatter.lead}>
        {page.frontmatter.heading ?? 'About Glenn Reyes'}
      </Page.Header>
      <ProgressiveImage
        alt="Glenn Reyes speaking on stage"
        className="h-64 w-full rounded-xl object-cover object-[center_30%] sm:h-96"
        preload
        sizes="(min-width: 80rem) 74rem, 92vw"
        src={aboutSpeaking}
      />
      <div className="grid items-start gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Page.Body>{page.content}</Page.Body>
        </div>
        <Card asChild>
          <aside
            aria-label="Contact and social links"
            className="grid gap-6 lg:col-span-4"
          >
            <Card.Body>
              <H2>Online</H2>
              <ul className="-mx-3 grid">
                {socialLinks.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      className="hover:bg-accent flex min-h-11 items-center justify-between gap-3 px-3 transition-colors"
                      href={href}
                    >
                      {label}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="text-muted-foreground size-5 shrink-0"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card.Body>
            <Divider />
            <Card.Body>
              <H2>Email</H2>
              <Link
                className="hover:bg-accent -mx-3 flex min-h-11 items-center gap-3 px-3 transition-colors"
                href={`mailto:${email}`}
              >
                <Mail
                  aria-hidden="true"
                  className="text-muted-foreground size-5 shrink-0"
                />
                <span className="wrap-anywhere">{email}</span>
              </Link>
            </Card.Body>
          </aside>
        </Card>
      </div>
      <section
        aria-labelledby="now-heading"
        className="grid gap-4 border-t pt-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-medium" id="now-heading">
            Right now
          </h2>
          <p className="text-muted-foreground">Across Tech and Sports</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {nowSnapshot.map(({ chapter, detail, href, title }) => (
            <li className="sm:max-lg:odd:last:col-span-full" key={chapter}>
              <Link
                className="hover:bg-accent/70 focus-visible:bg-accent/70 grid h-full gap-2 rounded-xl border p-6 transition-colors"
                href={href}
              >
                <span className="text-muted-foreground">{chapter}</span>
                <h3 className="font-medium">{title}</h3>
                <p className="text-muted-foreground">{detail}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
