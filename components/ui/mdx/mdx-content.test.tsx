import type { ReactNode } from 'react';

import { Blob as NodeBlob } from 'node:buffer';

import { fireEvent, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { components } from '@/lib/mdx/components';
import { mdxOptions } from '@/lib/mdx/options';

// jsdom's Blob lacks `.stream()`, which Shiki uses to decompress its WASM binary.
vi.stubGlobal('Blob', NodeBlob);

const compileMdxSpy = vi.fn<(source: string) => void>();
const mdxRemoteSpy = vi.fn<(props: unknown) => void>();

vi.mock('@/lib/mdx/compile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/mdx/compile')>();

  return {
    ...actual,
    compileMdx: (source: string) => {
      compileMdxSpy(source);
      return actual.compileMdx(source);
    },
  };
});

vi.mock('next-mdx-remote/rsc', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next-mdx-remote/rsc')>();

  return {
    ...actual,
    MDXRemote: (props: Parameters<typeof actual.MDXRemote>[0]) => {
      mdxRemoteSpy(props);
      return actual.MDXRemote(props);
    },
  };
});

const { MDXRemote } = await import('next-mdx-remote/rsc');
const { MDXContent } = await import('./mdx-content');

interface CalloutProps {
  children?: ReactNode;
}

function Callout({ children }: CalloutProps) {
  return <aside data-callout="">{children}</aside>;
}

describe('MDXContent', () => {
  beforeEach(() => {
    compileMdxSpy.mockClear();
    mdxRemoteSpy.mockClear();
  });

  it('delegates plain string sources without component overrides to compileMdx with identical output', async () => {
    const source =
      'A talk about `use cache` and [React](https://react.dev/).\n\nSecond paragraph.';

    const element = await MDXContent({ source });
    const { container } = render(element);

    expect(compileMdxSpy).toHaveBeenCalledTimes(1);
    expect(compileMdxSpy).toHaveBeenCalledWith(source);
    expect(mdxRemoteSpy).not.toHaveBeenCalled();

    const directElement = await MDXRemote({
      components,
      options: mdxOptions,
      source,
    });
    const { container: directContainer } = render(directElement);

    expect(container.innerHTML).toBe(directContainer.innerHTML);
  });

  it('delegates to compileMdx when components is explicitly undefined', async () => {
    const source = 'Explicit undefined overrides.';
    const element = await MDXContent({ components: undefined, source });
    const { container } = render(element);

    expect(compileMdxSpy).toHaveBeenCalledTimes(1);
    expect(mdxRemoteSpy).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Explicit undefined overrides.');
  });

  it('preserves empty string and fenced code block output including syntax highlighting and copy button raw prop', async () => {
    const emptyElement = await MDXContent({ source: '' });
    const { container: emptyContainer } = render(emptyElement);
    expect(emptyContainer.innerHTML).toBe('');
    expect(compileMdxSpy).toHaveBeenCalledWith('');

    const codeSource = [
      '## Example',
      '',
      '```ts',
      'export const answer = 42;',
      '```',
    ].join('\n');

    const writeText = vi
      .fn<(text: string) => Promise<void>>()
      .mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const element = await MDXContent({ source: codeSource });
    const { container } = render(element);

    const directElement = await MDXRemote({
      components,
      options: mdxOptions,
      source: codeSource,
    });
    const { container: directContainer } = render(directElement);

    expect(container.innerHTML).toBe(directContainer.innerHTML);
    expect(
      container.querySelector('figure[data-rehype-pretty-code-figure]'),
    ).not.toBeNull();
    expect(container.textContent).toContain('export const answer = 42;');

    const copyButton = container.querySelector(
      'button[aria-label="Copy to Clipboard"]',
    );
    expect(copyButton).not.toBeNull();

    if (copyButton !== null) {
      fireEvent.click(copyButton);
    }

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('export const answer = 42;\n');
    });
  });

  it('handles unusual and malformed markdown identically to MDXRemote', async () => {
    const unusual =
      'Unclosed *emphasis and ~~strike~~\n\n| Col A | Col B |\n| --- | --- |\n| 1 | `inline` |';

    const element = await MDXContent({ source: unusual });
    const { container } = render(element);

    const directElement = await MDXRemote({
      components,
      options: mdxOptions,
      source: unusual,
    });
    const { container: directContainer } = render(directElement);

    expect(container.innerHTML).toBe(directContainer.innerHTML);
    expect(container.querySelector('table')).not.toBeNull();

    await expect(MDXContent({ source: '<Broken' })).rejects.toThrow(
      /error compiling MDX/,
    );
  });

  it('falls back to MDXRemote when custom component overrides are provided', async () => {
    const source = '<Callout>Custom **override** with `code`</Callout>';

    const element = await MDXContent({
      components: { Callout },
      source,
    });

    expect(compileMdxSpy).not.toHaveBeenCalled();
    expect(element.type).toBe(MDXRemote);

    const resolvedElement = await MDXRemote(element.props);
    const { container } = render(resolvedElement);

    const directElement = await MDXRemote({
      components: { ...components, Callout },
      options: mdxOptions,
      source,
    });
    const { container: directContainer } = render(directElement);

    expect(container.innerHTML).toBe(directContainer.innerHTML);
    expect(container.querySelector('aside[data-callout]')).not.toBeNull();
    expect(container.querySelector('strong')?.textContent).toBe('override');
    expect(container.querySelector('code')?.textContent).toBe('code');
  });

  it('falls back to MDXRemote for non-string VFileCompatible sources', async () => {
    const source = new Uint8Array(Buffer.from('Hello from buffer.'));

    const element = await MDXContent({ source });

    expect(compileMdxSpy).not.toHaveBeenCalled();
    expect(element.type).toBe(MDXRemote);

    const resolvedElement = await MDXRemote(element.props);
    const { container } = render(resolvedElement);

    expect(container.textContent).toContain('Hello from buffer.');
  });
});
