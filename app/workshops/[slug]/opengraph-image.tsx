import { detailImageBySlug } from '@/lib/og-image';
import { getWorkshopSummaryBySlug } from '@/lib/workshops';

const { generateImageMetadata, render } = detailImageBySlug(
  getWorkshopSummaryBySlug,
  ({ title }) => ({
    title,
    detail: 'Workshop',
  }),
);

export { generateImageMetadata, render as default };
