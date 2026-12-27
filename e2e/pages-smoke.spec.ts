import type { Locator } from '@playwright/test';

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

async function expectContentWidthStagePhoto(main: Locator) {
  const stage = main.getByRole('img', {
    name: 'Glenn Reyes speaking on stage',
  });
  await expect(stage).toBeVisible();
  const projects = await main
    .getByRole('region', { name: 'A few things I’ve built' })
    .boundingBox();
  const photo = await stage.boundingBox();
  if (projects === null || photo === null) {
    throw new Error('The project previews or stage photo are missing');
  }
  expect(photo.x).toBeGreaterThan(0);
  expect(photo.x).toBeCloseTo(projects.x, 0);
  expect(photo.width).toBeCloseTo(projects.width, 0);
  const ratio = await stage.evaluate(async (image) => {
    if (!(image instanceof HTMLImageElement)) {
      throw new Error('Expected the stage photo to be an image');
    }
    await image.decode();
    return image.naturalHeight / image.naturalWidth;
  });
  await expect(stage).toHaveCSS('object-fit', 'cover');
  await expect(stage).toHaveCSS('object-position', '50% 100%');
  const visibleFraction = photo.height / (photo.width * ratio);
  expect(visibleFraction).toBeGreaterThan(0.85);
  expect(visibleFraction).toBeLessThan(0.9);
}

test.describe('Page Smoke Tests', () => {
  test.describe('Static Pages', () => {
    test('home page loads and displays content', async ({ page }) => {
      await page.goto('/');

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body')).toContainText('Glenn Reyes');
    });

    test('renders primary page content in initial HTML without JavaScript', async ({
      browser,
    }) => {
      const context = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await context.newPage();

        for (const { heading, route } of [
          { heading: 'Glenn Reyes', route: '/' },
          {
            heading: 'Building a Tuner with Tone.js and React',
            route: '/posts/tuner',
          },
        ]) {
          await page.goto(route);
          const main = page.getByRole('main');
          await expect(
            main.getByRole('heading', { level: 1, name: heading }),
          ).toBeVisible();
          await expect(main).not.toContainText('Just a moment.');
        }
      } finally {
        await context.close();
      }
    });

    test('about page loads and displays content', async ({ page }) => {
      await page.goto('/about');

      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 1 })).toContainText(
        'Glenn Reyes',
      );
      await expect(main).toContainText(
        'AI engineer and product builder based in Vienna',
      );
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        'About Glenn Reyes',
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        /\/about\/opengraph-image/,
      );
      await expect(main.getByRole('listitem')).toContainText([
        'AI agents',
        'coding agents',
        'generative UI and MCP Apps',
      ]);
      await expect(
        main.getByRole('link', { name: 'how a swipe feels' }),
      ).toHaveAttribute('href', '/posts/building-aguila-tattoo');
      await expectContentWidthStagePhoto(main);
      const socials = main.getByRole('navigation', {
        name: 'Social links',
      });
      await expect(socials.getByRole('link')).toHaveText([
        'GitHub',
        'X',
        'LinkedIn',
        'Instagram',
      ]);
      await expect(
        socials.getByRole('link', { name: 'LinkedIn' }),
      ).toHaveAttribute('href', 'https://www.linkedin.com/in/glnnreyes/');
      await expect(
        socials.getByRole('link', { name: 'Instagram' }),
      ).toHaveAttribute('href', 'https://www.instagram.com/glnnreyes/');
      await expect(
        page
          .getByRole('contentinfo')
          .getByRole('link', { name: 'glenn@glennreyes.com' }),
      ).toHaveAttribute('href', 'mailto:glenn@glennreyes.com');
      await expect(
        main.getByRole('link', { name: 'uses page' }),
      ).toHaveAttribute('href', '/uses');
      await expect(
        main.getByRole('link', { name: 'run', exact: true }),
      ).toHaveAttribute('href', '/sport');
      await expect(
        main.getByRole('link', { name: 'freediving', exact: true }),
      ).toHaveAttribute('href', '/freediving');
    });

    test('about page keeps photo, project and social links usable on mobile', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('/about');
      const main = page.getByRole('main');
      await expectContentWidthStagePhoto(main);
      const projects = main.getByRole('region', {
        name: 'A few things I’ve built',
      });
      await expect(projects.getByRole('link')).toHaveCount(2);
      for (const [name, href] of [
        [/Freediving between/, '/freediving'],
        [/running a half marathon/, '/sport/running'],
        [/HYROX Barcelona/, '/sport/hyrox'],
        [
          /Agenda assistant/,
          '/workshops/building-generative-ui-with-mcp-in-react',
        ],
        [/ConsentFile/, '/posts/coding-agent-consent-system'],
      ] as const) {
        const link = main.getByRole('link', { name });
        await expect(link).toHaveAttribute('href', href);
        await link.click({ trial: true });
        const bounds = await link.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
        const image = link.locator('img');
        await expect
          .poll(() =>
            image.evaluate(
              (element) =>
                element instanceof HTMLImageElement && element.naturalWidth > 0,
            ),
          )
          .toBe(true);
      }
      const socials = main.getByRole('navigation', { name: 'Social links' });
      const rows = await socials
        .getByRole('link')
        .evaluateAll((links) =>
          links.map((link) => link.getBoundingClientRect().top),
        );
      expect(new Set(rows).size).toBe(4);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(375);
    });

    test('appearances page loads and displays content', async ({ page }) => {
      await page.goto('/appearances');

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body')).toContainText('Appearances');
    });

    test('legal page loads and displays content', async ({ page }) => {
      await page.goto('/legal');

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body')).toContainText('Legal');
    });

    test('mcp about page loads and displays content', async ({ page }) => {
      await page.goto('/mcp/about');

      await expect(page.locator('h1')).toBeVisible();
    });

    test('posts page loads and displays content', async ({ page }) => {
      await page.goto('/posts');

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body')).toContainText('Writing');
    });

    test('privacy page loads and displays content', async ({ page }) => {
      await page.goto('/privacy');

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body')).toContainText('Privacy');
    });

    test('talks page loads and displays content', async ({ page }) => {
      await page.goto('/talks');

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Talks.',
      );
    });

    test('uses page loads and displays content', async ({ page }) => {
      await page.goto('/uses');

      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('body')).toContainText('Uses');
    });

    test('workshops page loads and displays content', async ({ page }) => {
      await page.goto('/workshops');

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        'Workshops.',
      );
    });
  });

  test.describe('Dynamic Pages', () => {
    for (const archive of ['appearances', 'posts', 'talks', 'workshops']) {
      test(`opens a detail page from /${archive}`, async ({ page }) => {
        await page.goto(`/${archive}`);
        const entry = page
          .getByRole('main')
          .locator(`h3 a[href^="/${archive}/"]`)
          .first();
        await expect(entry).toBeVisible();
        const title = await entry.innerText();
        await entry.click();
        await expect(page).toHaveURL(new RegExp(`/${archive}/[^/]+$`));
        await expect(page.getByRole('heading', { level: 1 })).toContainText(
          title,
        );
        if (archive === 'posts') {
          await expect(page.getByRole('article').first()).toBeVisible();
        }
      });
    }

    test('renders blog article headings without link underlines while keeping prose links underlined', async ({
      page,
    }) => {
      await page.goto('/posts/font-size');

      const article = page.getByRole('article');
      const h2 = article.locator('h2').first();
      const h2Anchor = h2.locator('a[data-heading-anchor]');
      const permalinkIcon = h2Anchor.locator('svg');
      const h3Anchor = article.locator('h3 a[data-heading-anchor]').first();
      const paragraph = article.locator('p').first();

      await expect(h2Anchor).toBeVisible();
      await expect(h3Anchor).toBeVisible();

      const styles = await h2.evaluate((heading) => {
        const anchor = heading.querySelector('a[data-heading-anchor]');
        const headingStyle = getComputedStyle(heading);
        const anchorStyle = anchor ? getComputedStyle(anchor) : null;

        return {
          anchorDecoration: anchorStyle?.textDecorationLine ?? null,
          headingMarginBottom: Number.parseFloat(headingStyle.marginBottom),
          headingMarginTop: Number.parseFloat(headingStyle.marginTop),
        };
      });

      const h3Decoration = await h3Anchor.evaluate(
        (anchor) => getComputedStyle(anchor).textDecorationLine,
      );
      const paragraphFontSize = await paragraph.evaluate(
        (element) => getComputedStyle(element).fontSize,
      );

      expect(styles.anchorDecoration).toBe('none');
      expect(h3Decoration).toBe('none');
      expect(styles.headingMarginTop).toBeGreaterThan(
        styles.headingMarginBottom,
      );
      await expect(paragraph).toHaveCSS('font-weight', '400');
      await expect(h2Anchor).toHaveCSS('font-weight', '500');
      await expect(h3Anchor).toHaveCSS('font-weight', '500');
      await expect(h2Anchor).toHaveCSS('font-size', paragraphFontSize);

      await expect(permalinkIcon).toHaveAttribute('aria-hidden', 'true');
      await expect(permalinkIcon).toHaveCSS('opacity', '0');
      await h2Anchor.focus();
      await expect(permalinkIcon).toBeVisible();
      await expect(permalinkIcon).toHaveCSS('opacity', '1');
      await page.keyboard.press('Tab');
      await expect(permalinkIcon).toHaveCSS('opacity', '0');
      await h2Anchor.hover({ position: { x: 8, y: 8 } });
      await expect(permalinkIcon).toHaveCSS('opacity', '1');

      await page.goto('/about');
      const inlineProseLink = page
        .getByRole('main')
        .getByRole('link', { name: 'uses page' });
      const inlineLinkDecoration = await inlineProseLink.evaluate(
        (anchor) => getComputedStyle(anchor).textDecorationLine,
      );
      expect(inlineLinkDecoration).toBe('underline');
    });
  });

  test.describe('Seeded conference', () => {
    test.skip(
      process.env.PORTFOLIO_TEST_BUILD !== '1',
      'Uses the conference in the local test database.',
    );

    test('previews talks, workshops, and appearances from Speaking', async ({
      page,
    }) => {
      await page.goto('/speaking');
      const main = page.getByRole('main');

      for (const [heading, archive, entry, slug] of [
        [
          'Talks',
          'talks',
          'My AI Knows Me. Why Doesn’t the UI?',
          'my-ai-knows-me-why-doesnt-the-ui',
        ],
        [
          'Workshops',
          'workshops',
          'Turn a Chat Reply into an MCP App',
          'turn-a-chat-reply-into-an-mcp-app',
        ],
        [
          'Appearances',
          'appearances',
          'Dutch AI Conference 2026',
          '2026-03-dutch-ai-conference',
        ],
      ]) {
        const column = main.getByRole('region', { name: heading, exact: true });
        await expect(
          column.getByRole('link', { name: new RegExp(`^${heading} `) }),
        ).toHaveAttribute('href', `/${archive}`);
        await expect(column.getByRole('link', { name: entry })).toHaveAttribute(
          'href',
          `/${archive}/${slug}`,
        );
      }

      await expect(main.getByText('MCP Apps', { exact: true })).toHaveCount(2);
      await expect(main.getByText('UI That Builds Itself')).toHaveCount(0);
      await expect(
        main.getByText('Building Generative UI with MCP in React'),
      ).toHaveCount(0);

      const appearance = main.getByRole('link', {
        name: /Dutch AI Conference/,
      });
      await expect(appearance.locator('time')).toHaveAttribute(
        'datetime',
        '2026-03-11',
      );
      await expect(appearance).toContainText('Amsterdam, Netherlands');
      await expect(appearance).toContainText('Talk & workshop');
      await appearance.click();
      await expect(page).toHaveURL('/appearances/2026-03-dutch-ai-conference');
    });

    for (const [collection, past, titles] of [
      [
        'talks',
        'UI That Builds Itself',
        [
          'My AI Knows Me. Why Doesn’t the UI?',
          'I Already Told the Other Agent',
          'The Eval Passed. The Agent Failed.',
        ],
      ],
      [
        'workshops',
        'Building Generative UI with MCP in React',
        [
          'Turn a Chat Reply into an MCP App',
          'Build a Harness for Coding Agents',
          'Test What Your AI Agent Can Read',
        ],
      ],
    ] as const) {
      test(`keeps current ${collection} separate from the archive`, async ({
        page,
      }) => {
        await page.goto('/speaking');
        const main = page.getByRole('main');
        await expect(
          main.locator(`a[href^="/${collection}/"] [data-shared]`),
        ).toHaveText([...titles]);
        await main.locator(`a[href="/${collection}#past"]`).click();
        await expect(page).toHaveURL(`/${collection}#past`);
        const archive = main.getByRole('region', { name: 'Past' });
        await expect(
          archive.getByRole('heading', { name: 'Past', exact: true }),
        ).toBeInViewport();
        await expect(archive.getByRole('link', { name: past })).toBeVisible();
        const current = main.getByRole('region', { name: 'Current' });
        await expect(current.getByRole('heading', { level: 3 })).toHaveText([
          ...titles,
        ]);
        await expect(current).toContainText('2027');
      });
    }

    for (const [talk, workshop] of [
      ['my-ai-knows-me-why-doesnt-the-ui', 'turn-a-chat-reply-into-an-mcp-app'],
      ['i-already-told-the-other-agent', 'build-a-harness-for-coding-agents'],
      ['the-eval-passed-the-agent-failed', 'test-what-your-ai-agent-can-read'],
    ] as const) {
      test(`pairs ${talk} with its workshop without adding appearances`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 800 });
        await page.goto(`/talks/${talk}`);
        const main = page.getByRole('main');
        for (const kind of ['talk', 'workshop']) {
          const isTalk = kind === 'talk';
          await expect(
            main.getByText(
              isTalk ? 'Talk · 30 minutes · 2027' : 'Workshop · 3 hours · 2027',
              { exact: true },
            ),
          ).toBeVisible();
          const title = await main
            .getByRole('heading', { level: 1 })
            .innerText();
          await expect(page).toHaveTitle(`${title} | Glenn Reyes`);
          await expect(
            main.getByRole('heading', { name: 'Prerequisites' }),
          ).toHaveCount(isTalk ? 0 : 1);
          await expect(
            main.getByRole('heading', { name: 'Appearances', exact: true }),
          ).toHaveCount(0);
          await expect(
            main.getByRole('link', { name: /recording|slides|workshop code/i }),
          ).toHaveCount(0);
          await expect(
            main
              .getByRole('region', {
                name: isTalk ? 'What you’ll see' : 'What you’ll build',
              })
              .getByRole('listitem'),
          ).toHaveCount(3);
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBe(320);
          expect(
            (
              await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
                .analyze()
            ).violations,
          ).toEqual([]);
          await main
            .getByRole('region', {
              name: isTalk ? 'Companion workshop' : 'Companion talk',
            })
            .getByRole('link')
            .click();
          await expect(page).toHaveURL(
            isTalk ? `/workshops/${workshop}` : `/talks/${talk}`,
          );
        }
      });
    }

    test('archived sessions pair their own visual and outcomes with available materials', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      for (const detail of [
        {
          route: '/talks/react-fiber',
          caption: 'How Fiber reorganizes rendering work',
          action: 'Slides',
          href: 'https://example.com/fiber-slides',
          highlights: 'What you’ll see',
        },
        {
          route: '/workshops/advanced-typescript-for-react',
          caption: 'A typed component API',
          action: 'Workshop code',
          href: 'https://github.com/glennreyes/advanced-typescript-workshop',
          highlights: 'What you’ll learn',
        },
      ]) {
        await page.goto(detail.route);
        const main = page.getByRole('main');
        await expect(
          main.locator('figure').getByText(detail.caption),
        ).toBeVisible();
        await expect(
          main
            .getByRole('region', { name: detail.highlights })
            .getByRole('listitem'),
        ).toHaveCount(3);
        await expect(
          main
            .locator('header')
            .getByRole('link', { name: detail.action, exact: true }),
        ).toHaveAttribute('href', detail.href);
        await expect(
          main.getByRole('heading', { name: 'Appearances', exact: true }),
        ).toHaveCount(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(320);
      }
    });

    test('talk and workshop feature their resources and actual session dates', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addInitScript(() => {
        localStorage.setItem('theme', 'dark');
      });

      for (const detail of [
        {
          route: '/talks/ui-that-builds-itself',
          action: 'Watch recording',
          href: 'https://aiconference.nl/session/mcp-ui-and-the-future-of-interactive-conversations/',
          highlight: 'What you’ll see',
          date: 'March 12, 2026',
        },
        {
          route: '/workshops/building-generative-ui-with-mcp-in-react',
          action: 'Workshop code',
          href: 'https://github.com/glennreyes/generative-ui-mcp-workshop',
          highlight: 'What you’ll build',
          date: 'March 11, 2026',
        },
      ]) {
        await page.goto(detail.route);
        const main = page.getByRole('main');
        await expect(
          main.getByRole('link', { name: detail.action, exact: true }),
        ).toHaveAttribute('href', detail.href);
        await main.getByRole('link', { name: detail.highlight }).click();
        await expect(page).toHaveURL(/#highlights$/);
        await expect(
          main.getByRole('heading', { name: detail.highlight }),
        ).toBeVisible();
        await expect(
          main
            .getByRole('region', { name: 'Appearances' })
            .getByText(detail.date),
        ).toBeVisible();
        const dimensions = await page.evaluate(() => ({
          viewport: window.innerWidth,
          page: document.documentElement.scrollWidth,
        }));
        expect(dimensions.page).toBe(dimensions.viewport);
        expect(
          (
            await new AxeBuilder({ page })
              .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
              .analyze()
          ).violations,
        ).toEqual([]);
      }

      const screenshot = page.getByRole('img', {
        name: /Conference Agenda Assistant/,
      });
      await screenshot.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          screenshot.evaluate((image) =>
            image instanceof HTMLImageElement ? image.naturalWidth : 0,
          ),
        )
        .toBeGreaterThan(0);
    });

    for (const archive of ['talks', 'workshops']) {
      test(`links an appearance to its ${archive} archive and back`, async ({
        page,
      }) => {
        const appearance = '/appearances/2026-03-dutch-ai-conference';
        await page.goto(appearance);
        const main = page.getByRole('main');
        const session = main.locator(`a[href^="/${archive}/"]`).first();
        await session.click();
        await expect(page).toHaveURL(new RegExp(`/${archive}/[^/]+$`));
        await main.locator(`a[href="${appearance}"]`).first().click();
        await expect(page).toHaveURL(appearance);
        await expect(main.getByRole('heading', { level: 1 })).toContainText(
          'Dutch AI Conference',
        );
      });
    }
  });
});
