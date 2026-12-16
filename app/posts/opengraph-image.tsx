import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Writing on code and life.',
  detail: 'Posts',
});

export { alt, render as default };
