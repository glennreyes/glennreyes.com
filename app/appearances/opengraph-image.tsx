import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Appearances.',
  detail: 'Conferences & meetups',
  photo: join(process.cwd(), 'assets/images/photo-speaking.jpg'),
});

export { alt, render as default };
