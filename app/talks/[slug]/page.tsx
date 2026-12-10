import type { Metadata } from 'next';

import { SessionAppearances } from '@/components/appearances/session-appearances';
import { TagCloud } from '@/components/ui/elements/tag-cloud';
import { Page } from '@/components/ui/layout/page';
import { MDXContent } from '@/components/ui/mdx/mdx-content';
import { getAllTalks, getTalkBySlug } from '@/lib/talks';
import { getTimestamp } from '@/lib/time';

export async function generateMetadata({
  params,
}: PageProps<'/talks/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const talk = await getTalkBySlug(slug);

  return { title: talk.title };
}

export async function generateStaticParams() {
  const talks = await getAllTalks();

  return talks.map(({ slug }) => ({ slug }));
}

export default async function TalkPage({ params }: PageProps<'/talks/[slug]'>) {
  const { slug } = await params;
  const talk = await getTalkBySlug(slug);
  const now = await getTimestamp();

  return (
    <Page>
      <Page.Header lead={<TagCloud tags={talk.tags} />} meta="Talk">
        {talk.title}
      </Page.Header>
      <Page.Body>
        <MDXContent source={talk.abstract} />
        <SessionAppearances appearances={talk.appearances} now={now} />
      </Page.Body>
    </Page>
  );
}
