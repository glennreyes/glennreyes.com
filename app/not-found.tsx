import { ContentPage } from '@/components/pages/content-page';
import { getPageBySlug, getPageMetadata } from '@/lib/pages';

export const generateMetadata = () => getPageMetadata('not-found');

export default async function NotFound() {
  const page = await getPageBySlug('not-found');

  return page ? <ContentPage page={page} /> : null;
}
