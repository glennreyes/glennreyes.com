import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Legal Notice',
  detail: 'Glenn Reyes e.U.',
});

export { alt, render as default };
