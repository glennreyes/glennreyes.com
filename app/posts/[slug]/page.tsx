import type { Metadata } from 'next';

import { formatISO } from 'date-fns';
import { notFound } from 'next/navigation';

import { PostFooter } from '@/components/posts/post-footer';
import { DateDisplay } from '@/components/ui/elements/date-display';
import { Article } from '@/components/ui/layout/article';
import { name, origin } from '@/lib/constants';
import { getAllPublishedPosts, getPostBySlug } from '@/lib/posts';

export async function generateMetadata(
  props: PageProps<'/posts/[slug]'>,
): Promise<Metadata> {
  const { slug } = await props.params;
  const posts = await getAllPublishedPosts();
  const post = posts.find((candidate) => candidate.slug === slug);

  if (!post) {
    return {};
  }

  const { description, publishedAt, title } = post.frontmatter;

  return {
    description,
    openGraph: {
      authors: name,
      description,
      locale: 'en-US',
      publishedTime: formatISO(publishedAt),
      siteName: title,
      title,
      type: 'article',
      url: `${origin}/posts/${slug}`,
    },
    title,
  };
}

export async function generateStaticParams() {
  const posts = await getAllPublishedPosts();

  return posts.map(({ slug }) => ({ slug }));
}

export default async function PostPage(props: PageProps<'/posts/[slug]'>) {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <Article>
      <Article.Header
        back={{ href: '/posts', label: 'Posts' }}
        lead={post.frontmatter.lead}
        titleHref={`/posts/${slug}`}
        meta={<DateDisplay value={post.frontmatter.publishedAt} />}
      >
        {post.frontmatter.title}
      </Article.Header>
      <Article.Body>{post.content}</Article.Body>
      <Article.Footer>
        <PostFooter />
      </Article.Footer>
    </Article>
  );
}
