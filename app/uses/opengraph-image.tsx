import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Uses.',
  detail: 'My tools & gear',
});

export { alt, render as default };
