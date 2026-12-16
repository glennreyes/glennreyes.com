import { name } from '@/lib/constants';
import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  home: true,
  title: name,
  detail: 'AI engineer & product builder',
});

export { alt, render as default };
