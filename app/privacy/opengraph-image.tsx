import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'Privacy Policy',
  detail: 'glennreyes.com',
});

export { alt, render as default };
