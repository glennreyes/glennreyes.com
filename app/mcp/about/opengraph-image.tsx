import { pageImage } from '@/lib/og-image';

export { contentType, size } from '@/lib/og-image';

const { alt, render } = pageImage({
  title: 'MCP Server',
  detail: 'Tools & sandbox',
});

export { alt, render as default };
