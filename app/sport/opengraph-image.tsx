import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Sports.',
  detail: 'Freediving, running & HYROX',
  photo: join(process.cwd(), 'public/media/sport/river.webp'),
});

export { alt, render as default };
