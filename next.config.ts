import type { NextConfig } from 'next';

import { readdir } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { sep } from 'node:path';

import { withContentCollections } from '@content-collections/next';
import bundleAnalyzer from '@next/bundle-analyzer';
import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from 'next/constants';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});
const buildYear = new Date().getUTCFullYear().toString();
const isFixture = process.env.PORTFOLIO_TEST_BUILD === '1';
const isHosted =
  process.env.VERCEL_ENV === 'production' ||
  process.env.VERCEL_ENV === 'preview';
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://va.vercel-scripts.com https://giscus.app",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://vitals.vercel-insights.com https://*.vercel-analytics.com https://giscus.app",
  'frame-src https://giscus.app',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // WebKit also upgrades localhost requests, but the local server uses HTTP.
  ...(isHosted ? ['upgrade-insecure-requests'] : []),
].join('; ');
const nextConfig: NextConfig = {
  distDir: isFixture ? 'build/portfolio-tests' : '.next',
  allowedDevOrigins: ['127.0.0.1'],
  cacheComponents: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
    // Concurrent worktrees each get their own page generation pool.
    ...(isFixture && {
      cpus: Math.min(3, Math.max(1, availableParallelism() - 1)),
      // The ephemeral Actions runner never restores this build cache.
      turbopackFileSystemCacheForBuild: process.env.GITHUB_ACTIONS !== 'true',
    }),
  },
  partialPrefetching: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
    qualities: [75, 90],
  },
  env: {
    NEXT_PUBLIC_BUILD_YEAR: buildYear,
  },
  headers() {
    return Promise.resolve([
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value:
              'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          ...(isHosted
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=63072000; includeSubDomains; preload',
                },
              ]
            : []),
        ],
      },
    ]);
  },
  // Include content files in the build output for Vercel deployment
  outputFileTracingIncludes: {
    '/*': ['./content/**/*'],
  },
  reactCompiler: true,
  redirects: () =>
    Promise.resolve([
      { source: '/tech', destination: '/', permanent: true },
      { source: '/tech/ai', destination: '/agents', permanent: true },
      { source: '/ai', destination: '/agents', permanent: true },
      { source: '/work', destination: '/', permanent: true },
      { source: '/work/:path*', destination: '/tech/:path*', permanent: true },
      { source: '/sports', destination: '/sport', permanent: true },
      {
        destination:
          'https://youtube.com/playlist?list=PLsRdk5eWpljHyLv2oJwTuefYzEMCIM7qq',
        permanent: true,
        source: '/talks/videos',
      },
      {
        destination: '/talks/ui-that-builds-itself',
        permanent: true,
        source: '/talks/mcp-ui-and-the-future-of-interactive-conversations',
      },
      {
        destination: '/workshops/building-generative-ui-with-mcp-in-react',
        permanent: true,
        source: '/workshops/building-interactive-chat-interfaces-with-mcp-ui',
      },
      {
        destination:
          'https://glennreyes.notion.site/Tools-6df9f0a402784ef7a093452d464e793e',
        permanent: false,
        source: '/tools',
      },
    ]),
  rewrites: () =>
    Promise.resolve([
      // Older shares may still request the original image URLs.
      { source: '/opengraph-image.png', destination: '/opengraph-image' },
      {
        source: '/posts/:slug/opengraph-image',
        destination: '/posts/:slug/opengraph-image/card',
      },
      {
        source: '/photo.jpg',
        destination: '/photo',
      },
      {
        source: '/photo/speaking.jpg',
        destination: '/photo/speaking',
      },
    ]),
};

// Public paths in posts and portfolio entries don't carry the blur data
// Next generates for static imports. Build it once, outside the request path.
async function imagePreviews() {
  const { default: sharp } = await import('sharp');
  const files = (await readdir('public', { recursive: true }))
    .filter((file) => /\.(?:jpe?g|png|webp|avif)$/i.test(file))
    .map((file) => ({
      file: 'public/' + file,
      src: '/' + file.replaceAll(sep, '/'),
    }));
  const entries = await Promise.all(
    files.map(async ({ file, src }) => {
      const preview = await sharp(file)
        .autoOrient()
        .resize(8, 8, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 40 })
        .toBuffer();
      return [src, 'data:image/webp;base64,' + preview.toString('base64')];
    }),
  );
  return JSON.stringify(Object.fromEntries(entries));
}

let previews: Promise<string> | undefined;

export default async function siteConfig(phase: string) {
  const config = { ...nextConfig };
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    previews ??= imagePreviews();
    config.compiler = {
      defineServer: {
        'process.env.SITE_IMAGE_PREVIEWS': await previews,
      },
    };
  }
  return withContentCollections(withBundleAnalyzer(config));
}
