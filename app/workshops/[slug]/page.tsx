import type { Metadata } from 'next';

import { SessionAppearances } from '@/components/appearances/session-appearances';
import { TagCloud } from '@/components/ui/elements/tag-cloud';
import { Page } from '@/components/ui/layout/page';
import { MDXContent } from '@/components/ui/mdx/mdx-content';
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
  const workshop = await getWorkshopBySlug(slug);
  const now = await getTimestamp();

  return (
    <Page>
      <Page.Header lead={<TagCloud tags={workshop.tags} />} meta="Workshop">
        {workshop.title}
      </Page.Header>
      <Page.Body>
        <MDXContent source={workshop.description} />
        {workshop.curriculum === null ? null : (
          <MDXContent source={workshop.curriculum} />
        )}
        <SessionAppearances appearances={workshop.appearances} now={now} />
      </Page.Body>
    </Page>
  );
}
