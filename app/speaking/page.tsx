import type { Metadata } from 'next';

import speaking from '@/assets/images/photo-speaking.jpg';
import workshop from '@/assets/images/react-alicante-workshop-2025.webp';
import { SiteCards } from '@/components/site/site-cards';
import { Page } from '@/components/ui/layout/page';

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
      alt: 'Participants working at laptops during a React Alicante workshop',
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
      <SiteCards headingLevel="h2" items={collections} />
    </Page>
  );
}
