import type { ReactElement } from 'react';

import { allPosts } from 'content-collections';

import { compileMdx } from './mdx/compile';

export interface PostFrontmatter {
  description: string;
  draft: boolean;
  lead?: string;
  publishedAt: string;
  title: string;
}

/** Post metadata without the compiled body. Cheap to list. */
export interface PostSummary {
  frontmatter: PostFrontmatter;
  slug: string;
}

export interface Post extends PostSummary {
  content: ReactElement;
}

interface GetPostBySlugOptions {
  /** Also return drafts and posts scheduled for the future (preview route). */
  includeUnpublished?: boolean;
}

/** Every post, newest first, including drafts and scheduled posts. */
export function getAllPosts(): PostSummary[] {
  return allPosts
    .map(({ description, draft, lead, publishedAt, slug, title }) => ({
      frontmatter: { description, draft, lead, publishedAt, title },
      slug,
    }))
    .sort(
      (a, b) =>
        new Date(b.frontmatter.publishedAt).getTime() -
        new Date(a.frontmatter.publishedAt).getTime(),
    );
}

/**
 * Posts that are live on the site, newest first. Cached, because reading the
 * clock during a prerender is only allowed inside a cache scope.
 */
export async function getAllPublishedPosts(): Promise<PostSummary[]> {
  'use cache';

  const now = Date.now();

  return getAllPosts().filter(
    ({ frontmatter }) =>
      !frontmatter.draft && new Date(frontmatter.publishedAt).getTime() <= now,
  );
}

/** One post with its MDX body compiled. Only this post is compiled. */
export async function getPostBySlug(
  slug: string,
  { includeUnpublished = false }: GetPostBySlugOptions = {},
): Promise<Post | undefined> {
  const posts = includeUnpublished
    ? getAllPosts()
    : await getAllPublishedPosts();
  const summary = posts.find((post) => post.slug === slug);
  const entry = allPosts.find((post) => post.slug === slug);

  if (summary === undefined || entry === undefined) {
    return undefined;
  }

  return { ...summary, content: await compileMdx(entry.body) };
}
