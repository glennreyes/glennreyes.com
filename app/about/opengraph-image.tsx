import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'About me.',
  detail: 'Based in Vienna',
  position: 'right',
  photo: join(process.cwd(), 'assets/images/about-speaking.jpg'),
});

export { alt, render as default };
