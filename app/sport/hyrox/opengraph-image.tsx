import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'HYROX.',
  detail: 'Barcelona · Doubles Mixed',
  photo: join(
    process.cwd(),
    'public/media/sport/hyrox-barcelona-sled-pull.webp',
  ),
});

export { alt, render as default };
