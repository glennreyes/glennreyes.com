import { IntentPalette } from '@/components/navigation/intent-palette';
import { getAllPublishedPosts } from '@/lib/posts';
import { projects } from '@/lib/site-content';

const projectItems = projects.map(({ slug, title, description, href }) => ({
  slug,
  title,
  description,
  href,
}));

export async function IntentPaletteLoader() {
  const posts = await getAllPublishedPosts();
  const items = posts.map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    description: post.frontmatter.description,
  }));

  return <IntentPalette posts={items} projects={projectItems} />;
}
