import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Freediving.',
  detail: 'One breath at a time',
  photo: join(process.cwd(), 'public/media/freediving/blue-canyon.webp'),
});

export { alt, render as default };
