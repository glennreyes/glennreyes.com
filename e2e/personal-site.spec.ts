import type { Locator } from '@playwright/test';

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const surfaceRadius = '17px';

const routes = [
  '/freediving',
  '/sport',
  '/sport/running',
  '/sport/hyrox',
  '/tech/ai',
  '/projects',
  '/speaking',
];
for (const route of routes) {
  test('accessible chapter ' + route, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
  });
}
test('published personal chapters render full interactive sections', async ({
  page,
}) => {
  await page.goto('/sports');
  await expect(page).toHaveURL('/sport');
  await expect(page.locator('html')).toHaveAttribute('data-chapter', 'sport');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sports.' }),
  ).toBeVisible();
  const sportsMain = page.getByRole('main');
  const freedivingBox = await sportsMain
    .getByRole('heading', { level: 2, name: 'Freediving' })
    .boundingBox();
  const runningBox = await sportsMain
    .getByRole('heading', { level: 2, name: 'Running' })
    .boundingBox();
  if (freedivingBox === null || runningBox === null) {
    throw new Error('Sports headings are missing');
  }
  expect(freedivingBox.y).toBeLessThan(runningBox.y);
  await sportsMain.getByRole('link', { name: 'Explore Freediving' }).click();
  await expect(page).toHaveURL('/freediving');
  await expect(page.locator('html')).toHaveAttribute(
    'data-chapter',
    'freediving',
  );
  await expect(
    page.getByRole('heading', { name: 'Gallery', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Dive log', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'One breath', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Dive spots' }).click();
  await expect(page.getByText('Napaling Reef, Panglao')).toBeVisible();

  await page.goto('/sport/hyrox');
  await expect(page.locator('html')).toHaveAttribute('data-chapter', 'sport');
  await expect(
    page.getByRole('heading', { name: '8-station benchmark ledger' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Next target' }).click();
  await expect(page.getByText('Target finish')).toBeVisible();

  await page.goto('/sport/running');
  await expect(
    page.getByRole('heading', { name: 'Marathon season, 2027.' }),
  ).toBeVisible();
  const sampleButton = page.getByRole('button', {
    name: 'Preview sample rhythm',
  });
  if (await sampleButton.isVisible()) {
    await sampleButton.click();
    await expect(page.getByText('over 12 weeks')).toBeVisible();
  }
});

test('homepage keeps freediving visible under Sports', async ({ page }) => {
  await page.goto('/');
  const sports = page.getByRole('region', { name: 'Sports' });
  await expect(sports).toBeVisible();
  const photo = sports.getByRole('img', {
    name: /freediver silhouetted in blue water/,
  });
  await photo.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      photo.evaluate((element) =>
        element instanceof HTMLImageElement ? element.naturalWidth : 0,
      ),
    )
    .toBeGreaterThan(0);
  await expect(
    sports.getByRole('link', { name: 'Explore Freediving' }),
  ).toHaveAttribute('href', '/freediving');
  await expect(
    sports.getByRole('link', { name: 'All Sports' }),
  ).toHaveAttribute('href', '/sport');
});

test('intent switcher opens with ⌘K trigger and jumps between chapters', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /⌘K/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Intent switcher' });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole('searchbox', {
    name: 'Jump to chapter, post, or action',
  });
  await input.fill('hyrox');
  await dialog.getByRole('button', { name: /HYROX 8-station ledger/ }).click();
  await expect(page).toHaveURL('/sport/hyrox');
});

test('mcp about page invokes the live MCP sandbox', async ({ page }) => {
  await page.goto('/mcp/about');
  await expect(
    page.getByRole('heading', { name: 'Live MCP sandbox' }),
  ).toBeVisible();
  await expect(page.getByText('Glenn Reyes Profile Snapshot')).toBeVisible();
  await page.getByRole('button', { name: 'get_all_posts' }).click();
  await expect(page.getByText('Blog Posts')).toBeVisible();
});

test('maintains one font size, Geist, and no horizontal overflow on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', ...routes]) {
    await page.goto(route);
    const result = await page.locator('main').evaluate((element) => {
      const sizes = Array.from(
        element.querySelectorAll('h1,h2,h3,p,figcaption,a,button,input,span'),
      )
        .filter((node) => node.getClientRects().length > 0)
        .map((node) => window.getComputedStyle(node).fontSize);
      return {
        sizes: [...new Set(sizes)],
        font: window.getComputedStyle(element).fontFamily,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expect(result.sizes).toEqual(['17px']);
    expect(result.font).toContain('Geist');
    expect(result.overflow).toBe(false);
  }
});
test('keeps Sessions current on a talk detail page', async ({ page }) => {
  await page.goto('/talks/ui-that-builds-itself');
  const sessions = page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Sessions', exact: true });
  await expect(sessions).toHaveAttribute('aria-current', 'location');
});
test('dark themes retain accessible contrast', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'dark');
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute(
    'data-color-scheme',
    'dark',
  );
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test('project hover fills the card', async ({ page }) => {
  await page.goto('/');
  const card = page
    .getByRole('region', { name: 'Selected projects' })
    .getByRole('link')
    .filter({ has: page.getByRole('heading', { name: 'ConsentFile' }) });
  await expect(card.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  const resting = await card.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await card.hover();
  await expect
    .poll(() =>
      card.evaluate((element) => getComputedStyle(element).backgroundColor),
    )
    .not.toBe(resting);
});

function cardBounds(cards: Locator) {
  return cards.evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );
}

test('homepage cards align across breakpoints', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');

  const main = page.getByRole('main');
  const projects = main.getByRole('region', { name: 'Selected projects' });
  const sections = main.getByRole('region', {
    name: 'Writing, speaking and teaching',
  });
  const projectLinks = projects.getByRole('link');
  const sectionLinks = sections.getByRole('link');

  await expect(projects.getByRole('heading', { level: 3 })).toHaveText([
    'ConsentFile',
    'How I Steer Coding Agents',
    'Generative UI with MCP',
  ]);
  await expect(sectionLinks).toHaveCount(3);

  for (const [group, title, href] of [
    [projects, 'ConsentFile', '/posts/coding-agent-consent-system'],
    [projects, 'How I Steer Coding Agents', '/posts/building-aguila-tattoo'],
    [
      projects,
      'Generative UI with MCP',
      'https://github.com/glennreyes/generative-ui-mcp-workshop',
    ],
    [sections, 'Writing', '/posts'],
    [sections, 'Speaking', '/speaking'],
    [sections, 'Teaching', '/workshops'],
  ] as const) {
    const heading = page.getByRole('heading', { name: title, exact: true });
    const card = group.getByRole('link').filter({ has: heading });
    await expect(card).toHaveAttribute('href', href);
    await expect(card.locator('p')).not.toBeEmpty();
    await expect(card).toHaveCSS('border-top-style', 'solid');
    await expect(card).toHaveCSS('border-radius', surfaceRadius);
  }

  const [projectRow, sectionRow, heading] = await Promise.all([
    cardBounds(projectLinks),
    cardBounds(sectionLinks),
    projects.getByRole('heading', { name: 'Selected projects' }).boundingBox(),
  ]);
  const [firstProject] = projectRow;
  if (heading === null || firstProject === undefined) {
    throw new Error('Selected projects is missing its heading or cards');
  }
  expect(heading.y + heading.height).toBeLessThan(firstProject.y);
  expect(new Set(projectRow.map(({ x }) => x)).size).toBe(3);
  expect(new Set(sectionRow.map(({ x }) => x)).size).toBe(3);
  for (const row of [projectRow, sectionRow]) {
    const columns = row.map(({ x }) => x);
    expect(columns).toEqual(columns.toSorted((left, right) => left - right));
    expect(new Set(row.map(({ y }) => y)).size).toBe(1);
    expect(new Set(row.map(({ width }) => Math.round(width))).size).toBe(1);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileRows = await Promise.all([
    cardBounds(projectLinks),
    cardBounds(sectionLinks),
  ]);
  for (const row of mobileRows) {
    expect(new Set(row.map(({ x }) => x)).size).toBe(1);
    let previousBottom = 0;
    for (const { y, height } of row) {
      expect(y).toBeGreaterThan(previousBottom);
      previousBottom = y + height;
    }
  }

  await projects
    .getByRole('link')
    .filter({
      has: page.getByRole('heading', { name: 'How I Steer Coding Agents' }),
    })
    .click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'What It Took to Ship With Codex',
  );
});

test('projects use the landing page cards with images', async ({ page }) => {
  await page.goto('/projects');
  const cards = page.getByRole('main').getByRole('list').getByRole('link');
  await expect(cards.getByRole('heading')).toHaveText([
    'ConsentFile',
    'How I Steer Coding Agents',
    'Generative UI with MCP',
  ]);
  const destinations = [
    '/posts/coding-agent-consent-system',
    '/posts/building-aguila-tattoo',
    'https://github.com/glennreyes/generative-ui-mcp-workshop',
  ];

  for (const [index, href] of destinations.entries()) {
    const card = cards.nth(index);
    const image = card.getByRole('img');
    await expect(card).toHaveAttribute('href', href);
    await expect(card).toHaveCSS('border-radius', surfaceRadius);
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            element instanceof HTMLImageElement && element.naturalWidth > 0,
        ),
      )
      .toBe(true);
  }

  await page.goto('/posts/tuner');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Building a Tuner with Tone.js and React',
  );
});

test('homepage footer keeps the contact invitation', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(
    footer.getByRole('heading', { name: 'Let’s build something together.' }),
  ).toBeVisible();
  await expect(
    footer.getByRole('link', { name: 'glenn@glennreyes.com' }),
  ).toHaveAttribute('href', 'mailto:glenn@glennreyes.com');
  const xLink = footer.getByRole('link', { name: 'Glenn Reyes on X' });
  await expect(xLink).toHaveAttribute('href', 'https://x.com/glnnreyes');
  await expect(xLink).toHaveText('');
  await expect(xLink.locator('svg')).toBeVisible();
  await expect(footer.getByText('Away from the screen')).toHaveCount(0);
  await expect(footer.getByRole('link', { name: 'Freediving' })).toHaveCount(0);
  await expect(
    footer.getByRole('link', { name: 'Running & HYROX' }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('main').getByRole('link', { name: 'All posts' }),
  ).toHaveCount(0);
});
