import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('content-collections', () => ({
  allPosts: [
    {
      body: 'Test content 1',
      description: 'Test description 1',
      draft: false,
      publishedAt: '2023-01-01',
      slug: 'test-post-1',
      title: 'Test Post 1',
    },
    {
      body: 'Test content 2',
      description: 'Test description 2',
      draft: false,
      publishedAt: '2023-01-02',
      slug: 'test-post-2',
      title: 'Test Post 2',
    },
    {
      body: 'Unpublished draft content',
      description: 'Draft description',
      draft: true,
      publishedAt: '2023-01-03',
      slug: 'draft-post',
      title: 'Draft Post',
    },
    {
      body: 'Future content',
      description: 'Future description',
      draft: false,
      publishedAt: '2030-01-01',
      slug: 'future-post',
      title: 'Future Post',
    },
  ],
}));

vi.mock('next-mdx-remote/rsc', () => ({
  compileMDX: ({ source }: { source: string }) =>
    Promise.resolve({
      content: React.createElement('div', null, source),
      frontmatter: {},
    }),
}));

const { getAllPosts, getAllPublishedPosts, getPostBySlug } =
  await import('./posts');

describe('posts', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2024-01-01'), toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('getAllPosts', () => {
    it('returns every post newest first, including drafts and scheduled posts', () => {
      expect(getAllPosts().map((post) => post.slug)).toEqual([
        'future-post',
        'draft-post',
        'test-post-2',
        'test-post-1',
      ]);
    });
  });

  describe('getAllPublishedPosts', () => {
    it('leaves out drafts and future posts', async () => {
      const posts = await getAllPublishedPosts();

      expect(posts.map((post) => post.frontmatter.title)).toEqual([
        'Test Post 2',
        'Test Post 1',
      ]);
    });

    it('includes posts published today', async () => {
      vi.setSystemTime(new Date('2023-01-02'));

      const posts = await getAllPublishedPosts();

      expect(posts.map((post) => post.slug)).toContain('test-post-2');
    });
  });

  describe('getPostBySlug', () => {
    it('compiles the MDX body of a published post', async () => {
      const post = await getPostBySlug('test-post-1');

      expect(post?.frontmatter.title).toBe('Test Post 1');
      expect(post?.content).toEqual(
        React.createElement('div', null, 'Test content 1'),
      );
    });

    it('keeps drafts off the public route while allowing preview access', async () => {
      expect(await getPostBySlug('draft-post')).toBeUndefined();

      const preview = await getPostBySlug('draft-post', {
        includeUnpublished: true,
      });

      expect(preview?.frontmatter.draft).toBe(true);
    });

    it('returns future posts only with includeUnpublished', async () => {
      expect(await getPostBySlug('future-post')).toBeUndefined();

      const preview = await getPostBySlug('future-post', {
        includeUnpublished: true,
      });

      expect(preview?.frontmatter.title).toBe('Future Post');
    });
  });
});
