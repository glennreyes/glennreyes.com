import { detailImageBySlug } from '@/lib/og-image';
import { getTalkSummaryBySlug } from '@/lib/talks';

const { generateImageMetadata, render } = detailImageBySlug(
  getTalkSummaryBySlug,
  ({ title }) => ({
    title,
    detail: 'Talk',
  }),
);

export { generateImageMetadata, render as default };
