import type { Metadata } from 'next';

import type { SessionEditorial } from '@/lib/speaking-content';

import { GenerativeUITalkVisual } from '@/components/appearances/generative-ui-talk-visual';
import { SessionAppearances } from '@/components/appearances/session-appearances';
import { SessionDetail } from '@/components/appearances/session-detail';
import { MDXContent } from '@/components/ui/mdx/mdx-content';
import { getMarkdownExcerpt } from '@/lib/mdx/excerpt';
import { generativeUITalk } from '@/lib/speaking-content';
import { talkArchiveContent } from '@/lib/talk-archive-content';
import { getAllTalks, getTalkBySlug } from '@/lib/talks';
import { getTimestamp } from '@/lib/time';

export async function generateMetadata({
  params,
}: PageProps<'/talks/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const talk = await getTalkBySlug(slug);

  return {
    title: talk.title,
    description: talk.editorial?.summary ?? getMarkdownExcerpt(talk.abstract),
  };
}

export async function generateStaticParams() {
  const talks = await getAllTalks();

  return talks.map(({ slug }) => ({ slug }));
}

export default async function TalkPage({ params }: PageProps<'/talks/[slug]'>) {
  const { slug } = await params;
  const [talk, now] = await Promise.all([getTalkBySlug(slug), getTimestamp()]);
  const isGenerativeUI = slug === generativeUITalk.slug;
  const editorial: SessionEditorial | undefined =
    talk.editorial ??
    (isGenerativeUI ? generativeUITalk : talkArchiveContent[slug]);
  const recording =
    talk.appearances.find((appearance) => appearance.recording !== null)
      ?.recording ?? null;
  const slides = talk.slides?.trim() ?? '';
  const slideResource =
    slides === '' ? undefined : { href: slides, label: 'Slides' };

  return (
    <SessionDetail
      appearances={
        <SessionAppearances appearances={talk.appearances} now={now} />
      }
      current={talk.status === 'ACTIVE'}
      editorial={editorial}
      highlightsTitle="What you’ll see"
      kind="Talk"
      primary={
        recording === null
          ? slideResource
          : { href: recording, label: 'Watch recording' }
      }
      resources={slideResource === undefined ? [] : [slideResource]}
      slug={slug}
      tags={talk.tags}
      title={talk.title}
      visual={isGenerativeUI ? <GenerativeUITalkVisual /> : undefined}
    >
      <MDXContent source={talk.abstract} />
    </SessionDetail>
  );
}
