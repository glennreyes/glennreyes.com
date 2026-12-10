import { ContentPage } from '@/components/pages/content-page';
import { getPageBySlug, getPageMetadata } from '@/lib/pages';

export const generateMetadata = () => getPageMetadata('uses');

export default async function UsesPage() {
  const page = await getPageBySlug('uses');

  return page ? <ContentPage page={page} /> : null;
}
