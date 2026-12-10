import type { Metadata } from 'next';

import { GenerativeUITalkVisual } from '@/components/appearances/generative-ui-talk-visual';
import { SessionAppearances } from '@/components/appearances/session-appearances';
import { SessionDetail } from '@/components/appearances/session-detail';
import { MDXContent } from '@/components/ui/mdx/mdx-content';
import { generativeUITalk } from '@/lib/speaking-content';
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
  const [talk, now] = await Promise.all([getTalkBySlug(slug), getTimestamp()]);
  const featured =
    slug === generativeUITalk.slug ? generativeUITalk : undefined;
  const appearances = talk.appearances.map((appearance) => {
    const stored = appearance.recording?.trim();
    const fallback =
      featured?.recording.appearance === appearance.slug
        ? featured.recording.href
        : null;
    return {
      ...appearance,
      recording: stored === undefined || stored === '' ? fallback : stored,
    };
  });
  const recording =
    appearances.find(
      (appearance) => appearance.slug === featured?.recording.appearance,
    )?.recording ??
    appearances.find((appearance) => appearance.recording !== null)
      ?.recording ??
    undefined;
  const slides = talk.slides?.trim() ?? '';
  const resources = [...(featured?.resources ?? [])];
  if (slides !== '') {
    resources.unshift({ href: slides, label: 'Slides' });
  }

  return (
    <SessionDetail
      appearances={<SessionAppearances appearances={appearances} now={now} />}
      highlights={
        featured === undefined
          ? undefined
          : { title: 'What you’ll see', items: featured.highlights }
      }
      kind="Talk"
      primary={
        recording === undefined
          ? undefined
          : { href: recording, label: 'Watch recording' }
      }
      resources={resources}
      summary={featured?.summary}
      tags={talk.tags}
      title={talk.title}
      visual={featured === undefined ? undefined : <GenerativeUITalkVisual />}
    >
      <MDXContent source={talk.abstract} />
    </SessionDetail>
  );
}
