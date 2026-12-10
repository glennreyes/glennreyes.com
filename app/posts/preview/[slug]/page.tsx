import type { Metadata } from 'next';

import { formatISO } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';

import { PostFooter } from '@/components/posts/post-footer';
import { DateDisplay } from '@/components/ui/elements/date-display';
import { IconButton } from '@/components/ui/elements/icon-button';
import { Article } from '@/components/ui/layout/article';
import { name, origin } from '@/lib/constants';
import { getAllPosts, getPostBySlug } from '@/lib/posts';

export async function generateMetadata(
  props: PageProps<'/posts/preview/[slug]'>,
): Promise<Metadata> {
  await connection();

  const { slug } = await props.params;
  const post = getAllPosts().find((candidate) => candidate.slug === slug);

  if (!post) {
    return {};
  }

  const { description, draft, publishedAt, title } = post.frontmatter;

  return {
    description,
    openGraph: {
      authors: name,
      description,
      locale: 'en-US',
      publishedTime: draft ? undefined : formatISO(publishedAt),
      siteName: title,
      title,
      type: 'article',
      url: `${origin}/posts/preview/${slug}`,
    },
    robots: { follow: false, index: false },
    title: `${title} (Preview)`,
  };
}

export default async function PreviewPostPage(
  props: PageProps<'/posts/preview/[slug]'>,
) {
  await connection();

  const { slug } = await props.params;
  const post = await getPostBySlug(slug, { includeUnpublished: true });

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
          post.frontmatter.draft ? undefined : (
            <DateDisplay
              className="text-gray-600 dark:text-gray-400"
              value={post.frontmatter.publishedAt}
            />
          )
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
