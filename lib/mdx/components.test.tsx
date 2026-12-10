import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { components } from './components';
import { mdxOptions } from './options';

describe('MDX headings and links', () => {
  it('configures heading autolinks with dataHeadingAnchor instead of link underline styles', () => {
    const autolinkEntry = mdxOptions.mdxOptions.rehypePlugins.find(
      (plugin) =>
        Array.isArray(plugin) &&
        plugin.length > 1 &&
        typeof plugin[1] === 'object' &&
        plugin[1] !== null &&
        'behavior' in plugin[1],
    );

    expect(autolinkEntry).toBeDefined();

    const options = Array.isArray(autolinkEntry) ? autolinkEntry[1] : undefined;
    expect(options).toEqual({
      behavior: 'wrap',
      properties: { dataHeadingAnchor: '' },
    });
  });

  it('renders heading anchors without link underlines and keeps prose links underlined', () => {
    const Anchor = components.a;
    const Heading2 = components.h2;
    const Heading3 = components.h3;
    const Heading4 = components.h4;

    if (
      typeof Anchor !== 'function' ||
      typeof Heading2 !== 'function' ||
      typeof Heading3 !== 'function' ||
      typeof Heading4 !== 'function'
    ) {
      throw new Error('Expected MDX heading and anchor components');
    }

    render(
      <div className="prose">
        <Heading2 id="section-heading">
          <Anchor data-heading-anchor="" href="#section-heading">
            Section heading
          </Anchor>
        </Heading2>
        <p>
          Read <Anchor href="https://example.com">the docs</Anchor> or jump to{' '}
          <Anchor href="#subsection-heading">details</Anchor>.
        </p>
        <Heading3 id="subsection-heading">
          <Anchor data-heading-anchor="" href="#subsection-heading">
            Subsection heading
          </Anchor>
        </Heading3>
        <Heading4 id="minor-heading">
          <Anchor data-heading-anchor="" href="#minor-heading">
            Minor heading
          </Anchor>
        </Heading4>
      </div>,
    );

    const h2 = screen.getByRole('heading', {
      level: 2,
      name: 'Section heading',
    });
    const h3 = screen.getByRole('heading', {
      level: 3,
      name: 'Subsection heading',
    });
    const h4 = screen.getByRole('heading', {
      level: 4,
      name: 'Minor heading',
    });

    expect(h2).toHaveClass(
      'not-prose',
      'font-semibold',
      'text-foreground',
      'mt-10',
      'mb-3',
    );
    expect(h3).toHaveClass(
      'not-prose',
      'font-medium',
      'text-foreground',
      'mt-8',
      'mb-2',
    );
    expect(h4).toHaveClass(
      'not-prose',
      'font-medium',
      'text-muted-foreground',
      'mt-6',
      'mb-2',
    );

    const headingAnchor = screen.getByRole('link', { name: 'Section heading' });
    expect(headingAnchor).toHaveAttribute('href', '#section-heading');
    expect(headingAnchor).toHaveAttribute('data-heading-anchor', '');
    expect(headingAnchor).toHaveClass('no-underline');
    expect(headingAnchor).not.toHaveClass('underline');

    const externalLink = screen.getByRole('link', { name: 'the docs' });
    expect(externalLink).not.toHaveAttribute('data-heading-anchor');
    expect(externalLink).toHaveClass('underline');

    const jumpLink = screen.getByRole('link', { name: 'details' });
    expect(jumpLink).toHaveAttribute('href', '#subsection-heading');
    expect(jumpLink).not.toHaveAttribute('data-heading-anchor');
    expect(jumpLink).toHaveClass('underline');
  });
});
