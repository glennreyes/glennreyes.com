import type { ReactElement } from 'react';

import { compileMDX } from 'next-mdx-remote/rsc';

import { components } from './components';
import { mdxOptions } from './options';

/**
 * Compiles an MDX source with the site's components and plugins.
 * Cached: the output depends only on the source, and syntax highlighting reads
 * the clock, which a prerender only allows inside a cache scope.
 */
export async function compileMdx(source: string): Promise<ReactElement> {
  'use cache';

  const { content } = await compileMDX({
    components,
    options: mdxOptions,
    source,
  });

  return content;
}
