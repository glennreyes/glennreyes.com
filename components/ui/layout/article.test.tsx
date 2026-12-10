import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Article } from './article';

describe('Article', () => {
  it('renders an inline back link alongside header metadata', () => {
    render(
      <Article>
        <Article.Header
          back={{ href: '/posts', label: 'Posts' }}
          lead="Short summary"
          meta="January 1, 2025"
        >
          Example Post
        </Article.Header>
        <Article.Body>
          <p>Body text</p>
        </Article.Body>
      </Article>,
    );

    const backLink = screen.getByRole('link', { name: 'Back to Posts' });
    expect(backLink).toHaveAttribute('href', '/posts');
    expect(screen.getByText('January 1, 2025')).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Example Post' }),
    ).toBeVisible();
  });

  it('renders header metadata without a back link when omitted', () => {
    render(
      <Article>
        <Article.Header meta="January 1, 2025">Example Post</Article.Header>
      </Article>,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('January 1, 2025')).toBeVisible();
  });
});
