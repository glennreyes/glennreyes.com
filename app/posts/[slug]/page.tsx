import type { Metadata } from 'next';

import { formatISO } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import { PostFooter } from '@/components/posts/post-footer';
import { DateDisplay } from '@/components/ui/elements/date-display';
import { IconButton } from '@/components/ui/elements/icon-button';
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
    <Article
      back={
        <IconButton
          aria-label="Back To Posts"
          as="link"
          href="/posts"
          icon={ArrowLeft}
        />
      }
    >
      <Article.Header
        lead={post.frontmatter.lead}
        meta={
          <DateDisplay
            className="text-gray-600 dark:text-gray-400"
            value={post.frontmatter.publishedAt}
          />
        }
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
