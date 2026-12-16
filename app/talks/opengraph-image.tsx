import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Talks.',
  detail: 'On stage & on video',
  position: 'top',
  photo: join(process.cwd(), 'public/images/2019/speaking.jpg'),
});

export { alt, render as default };
