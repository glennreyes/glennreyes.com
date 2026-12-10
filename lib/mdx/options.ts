import type { Element } from 'hast';

import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';

const classes = {
  autoLink: `before:absolute before:translate-x-[-0.85em] before:text-neutral-400 before:opacity-0 before:transition before:content-['#'] md:before:hover:translate-x-[-1em] md:before:hover:opacity-100 md:before:focus-visible:translate-x-[-1em] md:before:focus-visible:opacity-100 md:before:focus-visible:transition-none`,
  line: `border-x-4 border-transparent px-3 sm:px-5`,
  lineHighlighted: `bg-neutral-100/10 border-l-neutral-100/25`,
};

// Runs before `rehypePrettyCode`: store the raw source of each `pre > code`
// block on the `pre` node, because highlighting splits it into spans.
function storeRawCode(tree: Element) {
  visit(tree, 'element', (node: Element) => {
    if (node.tagName !== 'pre') {
      return;
    }

    const [code] = node.children;

    if (code?.type !== 'element' || code.tagName !== 'code') {
      return;
    }

    const [text] = code.children;

    if (text?.type === 'text') {
      Object.assign(node, { raw: text.value });
    }
  });
}

// Runs after `rehypePrettyCode`: expose the stored source as the `raw` prop
// of the code figure, which `MDXFigure` passes to the copy button.
function exposeRawCode(tree: Element) {
  visit(tree, 'element', (node: Element) => {
    if (
      node.tagName === 'figure' &&
      'data-rehype-pretty-code-figure' in node.properties &&
      'raw' in node &&
      typeof node.raw === 'string'
    ) {
      node.properties.raw = node.raw;
    }
  });
}

export const mdxOptions = {
  mdxOptions: {
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'wrap',
          properties: { className: [classes.autoLink] },
        } satisfies Parameters<typeof rehypeAutolinkHeadings>[0],
      ],
      () => storeRawCode,
      [
        rehypePrettyCode,
        {
          onVisitHighlightedLine: (node) => {
            node.properties.className?.push(classes.lineHighlighted);
          },
          onVisitLine: (node) => {
            node.properties.className = [classes.line];

            // Keep empty lines from collapsing in grid layout and copyable.
            if (node.children.length === 0) {
              node.children = [{ type: 'text', value: ' ' }];
            }
          },
          theme: 'nord',
        } satisfies Parameters<typeof rehypePrettyCode>[0],
      ],
      () => exposeRawCode,
    ],
    remarkPlugins: [remarkGfm],
  },
} satisfies Parameters<typeof compileMDX>[0]['options'];
