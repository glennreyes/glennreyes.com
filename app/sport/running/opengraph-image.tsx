import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Running.',
  detail: 'From Bohol to Vienna',
  photo: join(process.cwd(), 'public/media/sport/running-bohol.webp'),
});

export { alt, render as default };
