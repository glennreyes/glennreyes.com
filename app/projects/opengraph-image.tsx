import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  position: 'right',
  photo: join(
    process.cwd(),
    'public/images/coding-agent-consent-system/handoff-and-mobile.webp',
  ),
  title: 'Projects.',
  detail: 'Things I’ve built',
});

export { alt, render as default };
