import { detailImage } from '@/lib/og-image';
import { getAllWorkshops } from '@/lib/workshops';

const { generateImageMetadata, render } = detailImage(
  getAllWorkshops,
  ({ title }) => ({
    title,
    detail: 'Workshop',
  }),
);

export { generateImageMetadata, render as default };
