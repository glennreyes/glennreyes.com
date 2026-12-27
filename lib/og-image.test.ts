import { describe, expect, it, vi } from 'vitest';

vi.mock('next/og', () => ({
  ImageResponse: class MockImageResponse extends Response {
    constructor() {
      super('mock-png', {
        headers: { 'content-type': 'image/png' },
        status: 200,
      });
    }
  },
}));

import { contentType, detailImage, detailImageBySlug, size } from './og-image';

describe('detailImageBySlug', () => {
  it('queries the single-slug loader and builds metadata for a match', async () => {
    const findBySlug = vi.fn<
      (slug: string) => Promise<{ slug: string; title: string } | undefined>
    >(async (slug: string) =>
      slug === 'react-conf' ? { slug, title: 'React Conf' } : undefined,
    );
    const { generateImageMetadata, render } = detailImageBySlug(
      findBySlug,
      ({ title }) => ({ detail: 'Talk', title }),
    );

    const metadata = await generateImageMetadata({
      params: { slug: 'react-conf' },
    });

    expect(findBySlug).toHaveBeenCalledExactlyOnceWith('react-conf');
    expect(metadata).toEqual([
      {
        alt: 'React Conf — Talk · Glenn Reyes',
        contentType,
        id: 'card',
        size,
      },
    ]);

    const response = await render({
      params: Promise.resolve({ slug: 'react-conf' }),
    });
    expect(response.status).toBe(200);
    expect(findBySlug).toHaveBeenCalledTimes(2);
  });

  it('skips loading when slug is omitted during Next route enumeration', async () => {
    const findBySlug = vi.fn<() => Promise<{ title: string }>>(async () => ({
      title: 'Unused',
    }));
    const { generateImageMetadata } = detailImageBySlug(
      findBySlug,
      ({ title }) => ({ detail: 'Talk', title }),
    );

    expect(await generateImageMetadata({ params: {} })).toEqual([]);
    expect(findBySlug).not.toHaveBeenCalled();
  });

  it('returns empty metadata and 404 when the slug is missing', async () => {
    const findBySlug = vi.fn<() => Promise<undefined>>(async () => undefined);
    const { generateImageMetadata, render } = detailImageBySlug(
      findBySlug,
      () => ({ detail: 'Workshop', title: 'Unused' }),
    );

    expect(
      await generateImageMetadata({ params: { slug: 'missing' } }),
    ).toEqual([]);
    const response = await render({
      params: Promise.resolve({ slug: 'missing' }),
    });
    expect(response.status).toBe(404);
    expect(findBySlug).toHaveBeenCalledTimes(2);
  });
});

describe('detailImage', () => {
  it('matches an entry from an in-memory list', async () => {
    const list = vi.fn<() => { slug: string; title: string }[]>(() => [
      { slug: 'hello', title: 'Hello World.' },
    ]);
    const { generateImageMetadata } = detailImage(list, ({ title }) => ({
      detail: 'Writing',
      title,
    }));

    expect(await generateImageMetadata({ params: { slug: 'hello' } })).toEqual([
      {
        alt: 'Hello World — Writing · Glenn Reyes',
        contentType,
        id: 'card',
        size,
      },
    ]);
    expect(
      await generateImageMetadata({ params: { slug: 'missing' } }),
    ).toEqual([]);
  });
});
