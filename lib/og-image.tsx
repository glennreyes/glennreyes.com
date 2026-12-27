import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';
import sharp from 'sharp';

import { name } from '@/lib/constants';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

interface Card {
  title: string;
  detail: string;
  photo?: string;
  position?: 'right' | 'top';
  home?: boolean;
}

const portrait = join(process.cwd(), 'assets/images/photo.jpg');
const homePortraitSize = 192;

async function picture(
  file: string,
  width: number,
  height: number,
  position?: Card['position'],
) {
  const source = sharp(await readFile(file));
  if (file.endsWith('.svg')) {
    const artwork = await source
      .trim()
      .resize(width, height, { fit: 'contain', background: 'transparent' })
      .png()
      .toBuffer();
    return `data:image/png;base64,${artwork.toString('base64')}`;
  }
  const data = await source
    .resize(width, height, { position })
    .jpeg({ quality: 92 })
    .toBuffer();
  return `data:image/jpeg;base64,${data.toString('base64')}`;
}

async function loadAssets(
  home: boolean,
  photo?: string,
  position?: Card['position'],
) {
  'use cache';

  const portraitSize = home ? homePortraitSize : 72;

  // Keep the font bytes intact across the cache's serialization boundary.
  return Promise.all([
    readFile(
      join(
        process.cwd(),
        'node_modules/@fontsource/geist/files/geist-latin-400-normal.woff',
      ),
      'base64',
    ),
    readFile(
      join(
        process.cwd(),
        'node_modules/@fontsource/geist/files/geist-latin-500-normal.woff',
      ),
      'base64',
    ),
    picture(portrait, portraitSize, portraitSize),
    readFile(join(process.cwd(), 'assets/images/grain.png'), 'base64'),
    photo === undefined ? undefined : picture(photo, 420, 486, position),
    photo === undefined && !home
      ? readFile(join(process.cwd(), 'assets/images/remix-lines.svg'), 'base64')
      : undefined,
  ]);
}

async function renderImage({
  title,
  detail,
  photo,
  position,
  home = false,
}: Card) {
  const [regular, medium, avatar, grain, image, waves] = await loadAssets(
    home,
    photo,
    position,
  );
  const fontSize = title.length > 66 ? 56 : title.length > 40 ? 68 : 84;

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: home ? 'center' : 'space-between',
        width: '100%',
        height: '100%',
        padding: 72,
        backgroundColor: '#000',
        backgroundImage:
          'radial-gradient(ellipse 83% 135% at 88% 0%, #103a3a, #09121b 46%, #000 94%)',
        color: '#fff',
        fontFamily: 'Geist',
        fontSize: 36,
        letterSpacing: '-0.025em',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `url(data:image/png;base64,${grain})`,
          opacity: 0.12,
        }}
      />
      {waves !== undefined && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: 900,
            height: 300,
            opacity: 0.4,
            backgroundImage:
              'linear-gradient(155deg, transparent 53%, #14b8a6)',
            maskImage: `url(data:image/svg+xml;base64,${waves})`,
          }}
        />
      )}
      {home && (
        <img
          src={avatar}
          alt=""
          width={homePortraitSize}
          height={homePortraitSize}
          style={{ borderRadius: '50%', marginRight: 48 }}
        />
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: home ? 'center' : 'space-between',
          width: home ? 'auto' : image === undefined ? '100%' : 608,
          height: '100%',
          padding: '12px 0',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: home ? 12 : 20,
          }}
        >
          {!home && <div style={{ color: '#5eead4' }}>{detail}</div>}
          <div
            style={{
              fontSize,
              fontWeight: 500,
              lineHeight: 1.1,
              letterSpacing: '-0.045em',
              textWrap: 'balance',
              lineClamp: 4,
            }}
          >
            {title}
          </div>
          {home && <div style={{ color: '#a3a3a3' }}>{detail}</div>}
        </div>
        {!home && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <img
              src={avatar}
              alt=""
              width={72}
              height={72}
              style={{ borderRadius: 36 }}
            />
            {name}
          </div>
        )}
      </div>
      {image !== undefined && (
        <img
          src={image}
          alt=""
          width={420}
          height={486}
          style={{ borderRadius: 36 }}
        />
      )}
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Geist', data: Buffer.from(regular, 'base64'), weight: 400 },
        { name: 'Geist', data: Buffer.from(medium, 'base64'), weight: 500 },
      ],
    },
  );
}

function imageAlt({ title, detail, home = false }: Card) {
  return home
    ? `${name} — ${detail}`
    : `${title.replace(/\.$/, '')} — ${detail} · ${name}`;
}

export function pageImage(card: Card) {
  return { alt: imageAlt(card), render: () => renderImage(card) };
}

interface Params {
  slug: string;
}

function createDetailImage(load: (slug: string) => Promise<Card | undefined>) {
  async function generateImageMetadata({
    params,
  }: {
    params: Partial<Params>;
  }) {
    // Next also enumerates image IDs before resolving the parent slug.
    if (params.slug === undefined) {
      return [];
    }
    const card = await load(params.slug);
    return card === undefined
      ? []
      : [{ alt: imageAlt(card), id: 'card', contentType, size }];
  }

  async function render({ params }: { params: Promise<Params> }) {
    const card = await load((await params).slug);
    return card === undefined
      ? new Response(null, { status: 404 })
      : renderImage(card);
  }

  return { generateImageMetadata, render };
}

export function detailImage<Entry extends Params>(
  list: () => Entry[] | Promise<Entry[]>,
  describe: (entry: Entry) => Card,
) {
  return createDetailImage(async (slug) => {
    const entries = await list();
    const entry = entries.find((candidate) => candidate.slug === slug);
    return entry === undefined ? undefined : describe(entry);
  });
}

export function detailImageBySlug<Entry>(
  findBySlug: (slug: string) => Entry | undefined | Promise<Entry | undefined>,
  describe: (entry: Entry) => Card,
) {
  return createDetailImage(async (slug) => {
    const entry = await findBySlug(slug);
    return entry === undefined ? undefined : describe(entry);
  });
}
