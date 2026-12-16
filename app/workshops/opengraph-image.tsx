import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Workshops.',
  detail: 'Learning by building',
  photo: join(process.cwd(), 'assets/images/dutch-ai-conference-workshop.webp'),
});

export { alt, render as default };
