import { detailImage } from '@/lib/og-image';
import { getAllTalks } from '@/lib/talks';

const { generateImageMetadata, render } = detailImage(
  getAllTalks,
  ({ title }) => ({
    title,
    detail: 'Talk',
  }),
);

export { generateImageMetadata, render as default };
