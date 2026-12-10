import { ContentPage } from '@/components/pages/content-page';
import { getPageBySlug, getPageMetadata } from '@/lib/pages';

export const generateMetadata = () => getPageMetadata('legal');

export default async function LegalPage() {
  const page = await getPageBySlug('legal');

  return page ? <ContentPage page={page} /> : null;
}
