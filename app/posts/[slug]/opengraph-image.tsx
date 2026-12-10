import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

import { origin } from '@/lib/constants';
import { getAllPublishedPosts } from '@/lib/posts';

export const size = { height: 1080, width: 1920 };

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

async function loadPostImageData(slug: string) {
  try {
    const posts = await getAllPublishedPosts();
    const post = posts.find((candidate) => candidate.slug === slug);

    if (post === undefined) {
      return undefined;
    }

    // Literal paths so output file tracing bundles the fonts.
    const [geist400, geist500] = await Promise.all([
      readFile(
        join(
          process.cwd(),
          'node_modules/@fontsource/geist/files/geist-latin-400-normal.woff',
        ),
      ),
      readFile(
        join(
          process.cwd(),
          'node_modules/@fontsource/geist/files/geist-latin-500-normal.woff',
        ),
      ),
    ]);

    return { geist400, geist500, ...post.frontmatter };
  } catch (error) {
    console.error('Error generating OpenGraph image:', error);

    return undefined;
  }
}

export default async function OpengraphImage({
  params,
}: PageProps<'/posts/[slug]'>) {
  const { slug } = await params;
  const data = await loadPostImageData(slug);

  if (data === undefined) {
    return new ImageResponse(
      <div
        style={{ backgroundImage: `url(${origin}/opengraph-image.png)` }}
        tw="h-full w-full"
      />,
      size,
    );
  }

  return new ImageResponse(
    <div
      style={{ backgroundImage: `url(${origin}/images/og-content.png)` }}
      tw="bg-neutral-900 flex flex-col h-full w-full px-48 pt-40 pb-80"
    >
      <time tw="text-8xl text-neutral-500">
        {dateFormat.format(new Date(data.publishedAt))}
      </time>
      <h1 tw="text-8xl font-medium text-neutral-50 pt-6">{data.title}</h1>
    </div>,
    {
      fonts: [
        { data: data.geist400, name: 'Geist', weight: 400 },
        { data: data.geist500, name: 'Geist', weight: 500 },
      ],
      ...size,
    },
  );
}
