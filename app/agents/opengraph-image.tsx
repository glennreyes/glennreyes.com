import { join } from 'node:path';

import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Agents.',
  detail: 'Skills, prompts & experiments',
  photo: join(process.cwd(), 'public/images/projects/agents.svg'),
});

export { alt, render as default };
