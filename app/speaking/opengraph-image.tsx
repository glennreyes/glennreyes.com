import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Speaking & teaching.',
  detail: 'Talks, workshops & appearances',
  position: 'right',
  photo: join(process.cwd(), 'public/images/2019/speaking-2.jpg'),
});

export { alt, render as default };
