import { detailImage } from '@/lib/og-image';
import { getAllPublishedPosts } from '@/lib/posts';

const date = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

const { generateImageMetadata, render } = detailImage(
  getAllPublishedPosts,
  ({ frontmatter }) => ({
    title: frontmatter.title,
    detail: `Writing · ${date.format(new Date(frontmatter.publishedAt))}`,
  }),
);

export { generateImageMetadata, render as default };
