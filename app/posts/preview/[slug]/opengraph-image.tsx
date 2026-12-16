import { detailImage } from '@/lib/og-image';
import { getAllPosts } from '@/lib/posts';

const { generateImageMetadata, render } = detailImage(
  getAllPosts,
  ({ frontmatter }) => ({
    title: frontmatter.title,
    detail: 'Post preview',
  }),
);

export { generateImageMetadata, render as default };
