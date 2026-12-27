import type { Metadata } from 'next';

import { formatISO } from 'date-fns';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';

import { PostFooter } from '@/components/posts/post-footer';
import { DateDisplay } from '@/components/ui/elements/date-display';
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
      siteName: name,
      title,
      type: 'article',
      url: `${origin}/posts/preview/${slug}`,
    },
    robots: { follow: false, index: false },
    title: `${title} (Preview)`,
  };
}

async function PreviewPostContent({
  params,
}: Pick<PageProps<'/posts/preview/[slug]'>, 'params'>) {
  await connection();

  const { slug } = await params;
  const post = await getPostBySlug(slug, { includeUnpublished: true });

  if (!post) {
    notFound();
  }

  return (
    <Article>
      <Article.Header
        back={{ href: '/posts', label: 'Posts' }}
        lead={post.frontmatter.lead}
        meta={
          post.frontmatter.draft ? undefined : (
            <DateDisplay value={post.frontmatter.publishedAt} />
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

export default function PreviewPostPage(
  props: PageProps<'/posts/preview/[slug]'>,
) {
  return (
    <Suspense
      fallback={
        <div className="container py-12">
          <p>Just a moment.</p>
        </div>
      }
    >
      <PreviewPostContent params={props.params} />
    </Suspense>
  );
}
