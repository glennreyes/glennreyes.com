import { expect, test } from '@playwright/test';
import { parse } from 'parse5';
import type { DefaultTreeAdapterTypes } from 'parse5';
import sharp from 'sharp';

test.use({ userAgent: 'Twitterbot/1.0' });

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

function isElementNode(node: DefaultTreeAdapterTypes.ChildNode) {
  return 'tagName' in node;
}

// Check the HTML head delivered to the crawler without loading subresources.
function readMetadata(html: string) {
  const root = parse(html, { scriptingEnabled: false })
    .childNodes.filter(isElementNode)
    .find((element) => element.tagName === 'html');
  const head = root?.childNodes
    .filter(isElementNode)
    .find((element) => element.tagName === 'head');
  if (head === undefined) {
    throw new Error('Missing document head');
  }
  const tags = head.childNodes
    .filter(isElementNode)
    .filter((element) => element.tagName === 'meta')
    .map(({ attrs }) => new Map(attrs.map(({ name, value }) => [name, value])));

  return (key: string) => {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    const matches = tags.filter((tag) => tag.get(attribute) === key);
    expect(matches, key).toHaveLength(1);
    const content = matches[0]?.get('content');
    if (content === undefined) {
      throw new Error(`Missing content for ${key}`);
    }
    return content;
  };
}

for (const [path, title] of pages) {
  test(`shares the page image for ${path}`, async ({ request }) => {
    const page = await request.get(path);
    expect(page.ok()).toBe(true);
    const meta = readMetadata(await page.text());
    expect(new URL(meta('og:url')).pathname).toBe(path);

    const image = meta('og:image');
    const url = new URL(image);
    const route = path === '/' ? '' : path;
    expect(url.pathname).toMatch(
      new RegExp(`^${route}/opengraph-image(/card)?$`),
    );
    expect(meta('og:image:width')).toBe('1200');
    expect(meta('og:image:height')).toBe('630');
    const alt = meta('og:image:alt');
    expect(alt).toContain(title);
    expect(meta('twitter:image:alt')).toBe(alt);
    expect(meta('twitter:image')).toBe(image);
    expect(meta('twitter:card')).toBe('summary_large_image');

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
