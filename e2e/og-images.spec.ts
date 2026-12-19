import { expect, test } from '@playwright/test';
import sharp from 'sharp';

test.use({ javaScriptEnabled: false, userAgent: 'Twitterbot/1.0' });

const routes = [
  ['/', 'AI engineer & product builder'],
  ['/about', 'About me'],
  ['/agents', 'Agents'],
  ['/appearances', 'Appearances'],
  ['/freediving', 'Freediving'],
  ['/legal', 'Legal Notice'],
  ['/mcp/about', 'MCP Server'],
  ['/posts', 'Writing on code and life'],
  [
    '/posts/coding-agent-consent-system',
    'Letting a Coding Agent Build a Tamper-Evident Consent System',
  ],
  ['/posts/preview/font-size', 'One Font Size — Post preview'],
  ['/privacy', 'Privacy Policy'],
  ['/projects', 'Projects'],
  ['/speaking', 'Speaking & teaching'],
  ['/sport', 'Sports'],
  ['/sport/hyrox', 'HYROX'],
  ['/sport/running', 'Running'],
  ['/talks', 'Talks'],
  [
    '/talks/my-ai-knows-me-why-doesnt-the-ui',
    'My AI Knows Me. Why Doesn’t the UI? — Talk',
  ],
  ['/uses', 'Uses'],
  ['/workshops', 'Workshops'],
  [
    '/workshops/turn-a-chat-reply-into-an-mcp-app',
    'Turn a Chat Reply into an MCP App — Workshop',
  ],
] as const;

const conference = [
  [
    '/appearances/2026-03-dutch-ai-conference',
    'Dutch AI Conference 2026 — Amsterdam · March 2026',
  ],
  ['/talks/ui-that-builds-itself', 'UI That Builds Itself — Talk'],
  [
    '/workshops/building-generative-ui-with-mcp-in-react',
    'Building Generative UI with MCP in React — Workshop',
  ],
] as const;

const pages =
  process.env.PORTFOLIO_TEST_BUILD === '1'
    ? [...routes, ...conference]
    : routes;

for (const [path, title] of pages) {
  test(`shares the page image for ${path}`, async ({ page, request }) => {
    await page.goto(path, { waitUntil: 'domcontentloaded' });

    const shareUrl = await page
      .locator('meta[property="og:url"]')
      .getAttribute('content');
    expect(new URL(shareUrl ?? '').pathname).toBe(path);

    const image = await page
      .locator('meta[property="og:image"]')
      .getAttribute('content');
    if (image === null) {
      throw new Error('Missing Open Graph image');
    }
    const url = new URL(image);
    const route = path === '/' ? '' : path;
    expect(url.pathname).toMatch(
      new RegExp(`^${route}/opengraph-image(/card)?$`),
    );
    await expect(
      page.locator('meta[property="og:image:width"]'),
    ).toHaveAttribute('content', '1200');
    await expect(
      page.locator('meta[property="og:image:height"]'),
    ).toHaveAttribute('content', '630');
    const alt = await page
      .locator('meta[property="og:image:alt"]')
      .getAttribute('content');
    expect(alt).toContain(title);
    await expect(
      page.locator('meta[name="twitter:image:alt"]'),
    ).toHaveAttribute('content', alt ?? '');
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
      'content',
      image,
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );

    const response = await request.get(url.pathname + url.search);
    expect(response.ok()).toBe(true);
    expect(await sharp(await response.body()).metadata()).toMatchObject({
      format: 'png',
      width: 1200,
      height: 630,
    });
  });
}

test('keeps existing shares on the new cards and the 2023 article on its original artwork', async ({
  request,
}) => {
  for (const [oldUrl, currentUrl] of [
    ['/opengraph-image.png', '/opengraph-image'],
    [
      '/posts/font-size/opengraph-image',
      '/posts/font-size/opengraph-image/card',
    ],
  ] as const) {
    const original = await request.get(oldUrl);
    const current = await request.get(currentUrl);
    expect(original.ok()).toBe(true);
    expect((await original.body()).equals(await current.body())).toBe(true);
  }

  const screenshot = await request.get('/images/2023-rebuild/social.png');
  expect(await sharp(await screenshot.body()).metadata()).toMatchObject({
    width: 1920,
    height: 1080,
  });
});

test('unknown slugs do not get a share card', async ({ request }) => {
  for (const archive of [
    'posts',
    'posts/preview',
    'talks',
    'workshops',
    'appearances',
  ]) {
    const response = await request.get(
      `/${archive}/missing-slug/opengraph-image/card`,
    );
    expect(response.status()).toBe(404);
  }
});
