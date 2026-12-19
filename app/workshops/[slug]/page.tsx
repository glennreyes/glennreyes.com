import type { Metadata } from 'next';

import type { SessionEditorial } from '@/lib/speaking-content';

import workshopAgenda from '@/assets/images/generative-ui-workshop.webp';
import { SessionAppearances } from '@/components/appearances/session-appearances';
import { SessionDetail } from '@/components/appearances/session-detail';
import { MDXContent } from '@/components/ui/mdx/mdx-content';
import { ProgressiveImage } from '@/components/ui/progressive-image';
import { getMarkdownExcerpt } from '@/lib/mdx/excerpt';
import { generativeUIWorkshop } from '@/lib/speaking-content';
import { getTimestamp } from '@/lib/time';
import { workshopArchiveContent } from '@/lib/workshop-archive-content';
import { getAllWorkshops, getWorkshopBySlug } from '@/lib/workshops';

export async function generateMetadata({
  params,
}: PageProps<'/workshops/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const workshop = await getWorkshopBySlug(slug);

  return {
    title: workshop.title,
    description:
      workshop.editorial?.summary ?? getMarkdownExcerpt(workshop.summary),
  };
}

export async function generateStaticParams() {
  const workshops = await getAllWorkshops();

  return workshops.map(({ slug }) => ({ slug }));
}

export default async function WorkshopPage({
  params,
}: PageProps<'/workshops/[slug]'>) {
  const { slug } = await params;
  const [workshop, now] = await Promise.all([
    getWorkshopBySlug(slug),
    getTimestamp(),
  ]);
  const isGenerativeUI = slug === generativeUIWorkshop.slug;
  const current = workshop.status === 'ACTIVE';
  const editorial: SessionEditorial | undefined =
    workshop.editorial ??
    (isGenerativeUI ? generativeUIWorkshop : workshopArchiveContent[slug]);
  const repository = workshop.repository?.trim() ?? '';
  const repositoryHref = repository === '' ? editorial?.repository : repository;
  const slides = workshop.slides?.trim() ?? '';
  const slideResource =
    slides === '' ? undefined : { href: slides, label: 'Slides' };
  const curriculum = workshop.curriculum?.trim() ?? '';

  return (
    <SessionDetail
      appearances={
        <SessionAppearances appearances={workshop.appearances} now={now} />
      }
      current={current}
      editorial={editorial}
      highlightsTitle={
        current || isGenerativeUI ? 'What you’ll build' : 'What you’ll learn'
      }
      kind="Workshop"
      primary={
        repositoryHref === undefined
          ? slideResource
          : { href: repositoryHref, label: 'Workshop code' }
      }
      resources={slideResource === undefined ? [] : [slideResource]}
      summary={workshop.summary}
      slug={slug}
      tags={workshop.tags}
      title={workshop.title}
      visual={
        isGenerativeUI ? (
          <figure className="flex flex-col justify-center gap-3 bg-teal-50/80 p-5 sm:p-8 dark:bg-teal-950/45">
            <ProgressiveImage
              alt="Conference Agenda Assistant comparing three React Alicante sessions by time, room and speaker."
              className="h-auto w-full rounded-2xl border border-teal-900/20 dark:border-teal-100/20"
              loading="eager"
              sizes="(min-width: 1280px) 530px, (min-width: 1024px) 45vw, 90vw"
              src={workshopAgenda}
            />
            <figcaption className="text-center text-teal-800 dark:text-teal-300">
              Conference Agenda Assistant · React Alicante
            </figcaption>
          </figure>
        ) : undefined
      }
    >
      <MDXContent source={workshop.description} />
      {curriculum === '' ? null : <MDXContent source={curriculum} />}
    </SessionDetail>
  );
}
