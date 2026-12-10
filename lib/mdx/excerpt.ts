import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';

export function getMarkdownExcerpt(source: string): string {
  for (const node of fromMarkdown(source).children) {
    if (node.type === 'paragraph') {
      const text = toString(node, {
        includeHtml: false,
        includeImageAlt: false,
      })
        .replace(/\s+/gu, ' ')
        .trim();
      if (text !== '') {
        return text;
      }
    }
  }
  return '';
}
