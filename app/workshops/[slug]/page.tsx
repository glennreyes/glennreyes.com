import type { Metadata } from 'next';

import Image from 'next/image';

import workshopAgenda from '@/assets/images/generative-ui-workshop.webp';
import { SessionAppearances } from '@/components/appearances/session-appearances';
import { SessionDetail } from '@/components/appearances/session-detail';
import { MDXContent } from '@/components/ui/mdx/mdx-content';
import { generativeUIWorkshop } from '@/lib/speaking-content';
import { getTimestamp } from '@/lib/time';
import { getAllWorkshops, getWorkshopBySlug } from '@/lib/workshops';

export async function generateMetadata({
  params,
}: PageProps<'/workshops/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const workshop = await getWorkshopBySlug(slug);

  return { title: workshop.title };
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
  const featured =
    slug === generativeUIWorkshop.slug ? generativeUIWorkshop : undefined;
  const repository = workshop.repository?.trim() ?? '';
  const repositoryHref = repository === '' ? featured?.repository : repository;
  const slides = workshop.slides?.trim() ?? '';
  const resources = [...(featured?.resources ?? [])];
  if (slides !== '' && !resources.some(({ href }) => href === slides)) {
    resources.unshift({ href: slides, label: 'Slides' });
  }
  const curriculum = workshop.curriculum?.trim() ?? '';

  return (
    <SessionDetail
      appearances={
        <SessionAppearances appearances={workshop.appearances} now={now} />
      }
      highlights={
        featured === undefined
          ? undefined
          : { title: 'What you’ll build', items: featured.highlights }
      }
      kind="Workshop"
      primary={
        repositoryHref === undefined
          ? undefined
          : { href: repositoryHref, label: 'Workshop code' }
      }
      resources={resources}
      summary={featured?.summary ?? workshop.summary}
      tags={workshop.tags}
      title={workshop.title}
      visual={
        featured === undefined ? undefined : (
          <figure className="flex flex-col justify-center gap-3 bg-teal-50/80 p-5 sm:p-8 dark:bg-teal-950/45">
            <Image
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
        )
      }
    >
      <MDXContent source={workshop.description} />
      {curriculum === '' ? null : <MDXContent source={curriculum} />}
    </SessionDetail>
  );
}
