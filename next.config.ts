import type { NextConfig } from 'next';

import { withContentCollections } from '@content-collections/next';
import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});
const buildYear = new Date().getUTCFullYear().toString();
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
  distDir:
    process.env.PORTFOLIO_TEST_BUILD === '1'
      ? 'build/portfolio-tests'
      : '.next',
  allowedDevOrigins: ['127.0.0.1'],
  cacheComponents: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'date-fns'],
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

export default withContentCollections(withBundleAnalyzer(nextConfig));
