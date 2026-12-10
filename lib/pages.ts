import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { allPages } from 'content-collections';
import { cache } from 'react';

import { compileMdx } from './mdx/compile';

export interface PageFrontmatter {
  heading?: string;
  lead?: string;
  title?: string;
}

export interface MdxPage {
  content: ReactElement;
  frontmatter: PageFrontmatter;
  slug: string;
}

/** A page from content/pages with its MDX compiled. */
export const getPageBySlug = cache(
  async (slug: string): Promise<MdxPage | undefined> => {
    const page = allPages.find((candidate) => candidate.slug === slug);

    if (page === undefined) {
      return undefined;
    }

    const { heading, lead, title } = page;

    return {
      content: await compileMdx(page.body),
      frontmatter: { heading, lead, title },
      slug,
    };
  },
);

/** Page metadata from frontmatter alone, without compiling the MDX. */
export function getPageMetadata(slug: string): Metadata {
  const page = allPages.find((candidate) => candidate.slug === slug);

  return { title: page?.title };
}
