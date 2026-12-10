import { ContentPage } from '@/components/pages/content-page';
import { getPageBySlug, getPageMetadata } from '@/lib/pages';

export const generateMetadata = () => getPageMetadata('privacy');

export default async function PrivacyPage() {
  const page = await getPageBySlug('privacy');

  return page ? <ContentPage page={page} /> : null;
}
