import type { Metadata } from 'next';

import workshop from '@/assets/images/dutch-ai-conference-workshop.webp';
import speaking from '@/assets/images/photo-speaking.jpg';
import { SiteCards } from '@/components/site/site-cards';
import { Page } from '@/components/ui/layout/page';
import { Link } from '@/components/ui/link/link';

export const metadata: Metadata = { title: 'Speaking' };

const collections = [
  {
    href: '/talks',
    title: 'Talks & recordings',
    description: 'Ideas shared on stage, ready to watch.',
    action: 'Explore talks',
    image: { src: speaking, alt: 'Glenn Reyes presenting at React India' },
  },
  {
    href: '/workshops',
    title: 'Workshops',
    description: 'Hands-on sessions for people building for the web.',
    action: 'View workshops',
    image: {
      src: workshop,
      alt: 'Glenn Reyes at the teaching table with attendees working at their laptops at the Dutch AI Conference',
    },
  },
  {
    href: '/appearances',
    title: 'Appearances',
    description: 'Conferences, meetups, and conversations.',
    action: 'View appearances',
    image: {
      src: '/images/2019/speaking-2.jpg',
      alt: 'Audience and stage at JSFest Autumn',
    },
  },
];

export default function SpeakingPage() {
  return (
    <Page>
      <Page.Header lead="Sharing what I learn, on stage and in the room.">
        Speaking & teaching.
      </Page.Header>
      <div className="grid gap-3">
        <SiteCards headingLevel="h2" items={collections} />
        <Link
          className="text-muted-foreground inline-flex min-h-11 items-center justify-self-start underline underline-offset-4 md:justify-self-center"
          href="https://photos.app.goo.gl/3QY8WUxu3b9oTT1b9"
        >
          Workshop photo from Dawn Conferences
        </Link>
      </div>
    </Page>
  );
}
