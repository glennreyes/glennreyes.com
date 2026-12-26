import type { Locator } from '@playwright/test';

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const surfaceRadius = '17px';

const routes = [
  '/freediving',
  '/sport',
  '/sport/running',
  '/sport/hyrox',
  '/agents',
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
test('HYROX portrait keeps its proportions and even card padding', async ({
  page,
}) => {
  await page.goto('/sport/hyrox');
  await page.evaluate(() => document.fonts.ready);
  const card = page.getByRole('region', { name: 'HYROX Barcelona' });
  const photo = card.getByRole('img');
  let portraitWidth: number | undefined;
  for (const width of [390, 900, 1023, 1024, 1100, 1279, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const frame = await card.boundingBox();
    const image = await photo.boundingBox();
    if (frame === null || image === null) {
      throw new Error('Missing HYROX card or portrait');
    }
    expect(image.height).toBeCloseTo(image.width * 1.5, 0);
    const top = image.y - frame.y;
    expect(image.x - frame.x).toBeCloseTo(top, 0);
    if (width >= 900) {
      portraitWidth ??= image.width;
      expect(image.width).toBe(portraitWidth);
      expect(frame.height - top - image.height).toBeCloseTo(top, 0);
    } else {
      expect(frame.width - top - image.width).toBeCloseTo(top, 0);
    }
  }
});

test('sports cards link their photos, copy and padding to each chapter', async ({
  page,
}) => {
  for (const [name, path] of [
    ['Explore Freediving', '/freediving'],
    ['Running', '/sport/running'],
    ['HYROX', '/sport/hyrox'],
  ] as const) {
    await page.goto('/sport');
    const card = page
      .getByRole('main')
      .getByRole('link', { name, exact: true });
    await expect(card).toHaveAttribute('href', path);
    await expect(card.getByRole('img')).toBeVisible();
    await expect(card.locator('p')).toBeVisible();
    await card.click({ position: { x: 12, y: 12 } });
    await expect(page).toHaveURL(path);
  }
});

test('published personal chapters render full interactive sections', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/sports');
  await expect(page).toHaveURL('/sport');
  await expect(page.locator('html')).toHaveAttribute('data-chapter', 'sport');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sports.' }),
  ).toBeVisible();
  const sportsMain = page.getByRole('main');
  await expect(sportsMain.getByText('HYROX format')).toHaveCount(0);
  await expect(sportsMain.getByText('Other chapter')).toHaveCount(0);
  await expect(sportsMain.getByText(/BIM/)).toHaveCount(0);
  const freedivingBox = await sportsMain
    .getByRole('heading', { level: 2, name: 'Freediving' })
    .boundingBox();
  const runningBox = await sportsMain
    .getByRole('heading', { level: 2, name: 'Running' })
    .boundingBox();
  const hyroxBox = await sportsMain
    .getByRole('heading', { level: 2, name: 'HYROX' })
    .boundingBox();
  if (freedivingBox === null || runningBox === null || hyroxBox === null) {
    throw new Error('Sports headings are missing');
  }
  expect(freedivingBox.y).toBeLessThan(runningBox.y);
  expect(Math.abs(runningBox.y - hyroxBox.y)).toBeLessThan(2);
  await sportsMain
    .getByRole('link', { name: 'Explore Freediving' })
    .press('Enter');
  await expect(page).toHaveURL('/freediving');
  await expect(page.locator('html')).toHaveAttribute(
    'data-chapter',
    'freediving',
  );
  await expect(
    page.getByRole('heading', { name: 'Breath Work', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Gallery', exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Dive log', exact: true }),
  ).toHaveCount(0);
  await expect(page.getByText('Unitydive')).toHaveCount(0);
  await expect(page.getByText('Sports overview')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Personal bests' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Molchanovs Wave 3' }),
  ).toBeVisible();
  await expect(page.getByText('~85 m')).toHaveCount(0);
  await expect(page.getByText('21/09/1987')).toHaveCount(0);
  await expect(page.getByText('Master Freediver')).toBeVisible();
  await expect(page.getByText(/Montecino/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Show certificate QR code' }).click();
  const certificateDialog = page.getByRole('dialog', {
    name: 'Wave 3 certificate',
  });
  await expect(certificateDialog).toBeVisible();
  await expect(
    certificateDialog.getByRole('link', { name: 'Open certificate' }),
  ).toHaveAttribute(
    'href',
    'https://move.molchanovs.com/certificate_preview/1789100435510x802390606718444900',
  );
  await page.keyboard.press('Escape');
  await expect(certificateDialog).toBeHidden();
  await expect(
    page.getByRole('heading', { name: 'What it does' }),
  ).toBeVisible();
  await page.getByRole('radio', { name: 'CO2 table' }).check();
  await expect(page.getByText('Round 1', { exact: true })).toBeVisible();
  await page.getByRole('radio', { name: 'Static hold' }).check();
  const soundToggle = page.getByRole('button', { name: 'Sound' });
  await expect(soundToggle).toHaveAttribute('aria-pressed', 'true');
  await soundToggle.click();
  await expect(soundToggle).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.getByRole('button', { name: 'Mark contraction' }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Switch chapter' })
      .getByText(/AI agent workflows/),
  ).toBeVisible();

  await page.goto('/sport/hyrox');
  await expect(page.locator('html')).toHaveAttribute('data-chapter', 'sport');
  await expect(
    page.getByRole('heading', { name: 'Race splits' }),
  ).toBeVisible();
  await expect(page.getByText('1:27:56').first()).toBeVisible();
  await expect(page.getByText('45:55', { exact: true })).toHaveCount(2);
  await expect(
    page.getByRole('heading', { name: 'HYROX Barcelona' }),
  ).toBeVisible();
  await expect(page.getByText(/^Run 8 · 1 km$/)).toBeVisible();
  await expect(page.getByText('35–39', { exact: true })).toBeVisible();
  await expect(page.getByText(/Verona/i)).toHaveCount(0);
  await expect(page.getByText('Sports overview')).toHaveCount(0);
  await page.getByRole('button', { name: 'Next target' }).click();
  await expect(page.getByText('Target finish')).toBeVisible();
  await expect(page.getByText('1:19:55')).toBeVisible();
  await expect(page.getByText('8 × 1 km, 6:15–6:30/km')).toBeVisible();
  await expect(page.getByText('50:40', { exact: true })).toBeVisible();
  await expect(
    page
      .getByRole('region', { name: 'Switch chapter' })
      .getByText(/AI agent workflows/),
  ).toBeVisible();

  await page.goto('/sport/running');
  await expect(
    page.getByRole('heading', { name: 'Bohol International Marathon 2026' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Vienna City Marathon 2027' }),
  ).toBeVisible();
  await expect(page.getByText('Marathon season')).toHaveCount(0);
  await expect(page.getByText('7:21 /km')).toBeVisible();
  await expect(page.getByText(/Bib/)).toHaveCount(0);
  const journal = page.getByRole('region', { name: 'Running journal' });
  await expect(
    journal.getByRole('link', { name: 'View recent runs on Strava' }),
  ).toHaveAttribute('href', 'https://www.strava.com/athletes/14875783');
  await expect(journal.locator('iframe, time, figure, fieldset')).toHaveCount(
    0,
  );
  await expect(journal.getByText('Pace trend')).toHaveCount(0);
  await expect(page.getByText('Sports overview')).toHaveCount(0);
  await expect(
    page
      .getByRole('region', { name: 'Switch chapter' })
      .getByText(/AI agent workflows/),
  ).toBeVisible();
});

test('the Agents page keeps prompts off the homepage and links directly to the experiments', async ({
  page,
}) => {
  await page.goto('/');
  const skills = page.getByRole('region', { name: 'My favorite agent skills' });
  await expect(skills).toHaveCount(0);
  const agents = page.getByRole('link', { name: 'Agents', exact: true });
  await agents.click();
  await expect(page).toHaveURL('/agents');
  await expect(agents).toHaveAttribute('aria-current', 'page');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Agents.' }),
  ).toBeVisible();
  await expect(skills).toBeVisible();
  await page.getByRole('link', { name: 'Remix my website' }).click();
  await expect(page).toHaveURL('/#remix');
  await expect(
    page.getByRole('region', { name: 'Remix my website' }),
  ).toBeInViewport();
  await page.goto('/ai#skills');
  await expect(page).toHaveURL('/agents#skills');
  await page.goto('/tech/ai');
  await expect(page).toHaveURL('/agents');
  await page.getByRole('link', { name: 'MCP sandbox' }).click();
  await expect(page).toHaveURL('/mcp/about#sandbox');
  await expect(
    page.getByRole('heading', { name: 'Live MCP sandbox' }),
  ).toBeInViewport();
});

test('agent skills keep drafts local and copy the exact preview', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/api/remix')) {
      requests.push(request.url());
    }
  });
  await page.goto('/agents#skills');
  const skills = page.getByRole('region', { name: 'My favorite agent skills' });
  const example = skills.getByRole('textbox', { name: 'Try it on' });
  await expect(example).toBeEditable();
  await expect(example).toHaveValue('my checkout form');
  await example.focus();
  await page.keyboard.type('my signup dialog');
  const preview = skills.getByText(/^Walk through/);
  await expect(preview).toContainText(
    'Walk through my signup dialog using only the keyboard.',
  );
  await page.keyboard.press('Tab');
  const copy = skills.getByRole('button', { name: 'Copy prompt' });
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(skills.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await preview.textContent(),
  );
  await expect(skills.getByRole('link', { name: /SKILL.md/ })).toHaveAttribute(
    'href',
    'https://github.com/glennreyes/glennreyes.com/blob/main/.agents/skills/web-design-guidelines/SKILL.md',
  );

  await skills.getByText('Turn a code change into a short post').press('Enter');
  await expect(example).toBeHidden();
  await skills
    .getByRole('textbox', { name: 'Change' })
    .fill('fixing a flicker');
  await expect(skills.getByText(/^Draft a short/)).toContainText(
    'fixing a flicker.',
  );
  await skills.getByText('Review a keyboard flow').press('Space');
  await expect(example).toHaveValue('my signup dialog');
  await example.clear();
  await expect(copy).toBeVisible();
  await expect(preview).toContainText('my checkout form');
  await expect(page).toHaveURL('/agents#skills');
  expect(requests).toEqual([]);
});

test('homepage keeps Sports in navigation without a separate section', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Sports' })).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Sports', exact: true }),
  ).toHaveAttribute('href', '/sport');
});

test('the command palette keeps professional links and searches together', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: /⌘K/ });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Intent switcher' });
  const input = dialog.getByRole('combobox', { name: 'Search Tech' });
  const results = dialog.getByRole('listbox');
  const selected = dialog.getByRole('option', { selected: true });
  await expect(input).toBeFocused();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await expect(results).not.toContainText(/sport|freediving|running|hyrox/i);
  await expect(selected).toHaveAttribute('href', '/');
  await input.press('ArrowDown');
  await expect(selected).toHaveAttribute('href', '/posts');
  await input.press('ArrowDown');
  await expect(selected).toHaveAttribute('href', '/projects');
  await input.fill('prompts');
  await expect(selected).toHaveAttribute('href', '/agents');
  await input.fill('Sessions');
  await expect(selected).toHaveAttribute('href', '/speaking');
  await input.fill('work');
  await expect(results).not.toContainText(/freediving/i);
  await input.fill('ConsentFile');
  await expect(selected).toHaveAttribute(
    'href',
    '/posts/coding-agent-consent-system',
  );
  await input.fill('one font size');
  await expect(selected).toHaveAttribute('href', '/posts/font-size');
  await input.fill('zzzz');
  await expect(dialog.getByText(/No matches/)).toBeVisible();
  await expect(dialog).not.toContainText(/freediving|running|hyrox/i);
  await input.clear();
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the palette switches in place and reopens in the current chapter', async ({
  browserName,
  page,
}) => {
  await page.goto('/projects');
  const dialog = page.getByRole('dialog', { name: 'Intent switcher' });
  const input = dialog.getByRole('combobox');
  const results = dialog.getByRole('listbox');
  await page.getByRole('button', { name: /⌘K/ }).click();
  await input.fill('agents');
  // On macOS, WebKit uses Option-Tab to include buttons in the tab order.
  await input.press(
    browserName === 'webkit' && process.platform === 'darwin'
      ? 'Alt+Tab'
      : 'Tab',
  );
  await expect(
    dialog.getByRole('button', { name: 'Switch to Sports' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/projects');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await expect(input).toHaveAccessibleName('Search Sports');
  await expect(results).not.toContainText(/projects|agents|sessions/i);
  await expect(results).toContainText('Running');
  await expect(results).toContainText('HYROX');
  await input.press('ArrowDown');
  await input.press('Enter');
  await expect(page).toHaveURL('/freediving');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(input).toHaveAccessibleName('Search Sports');
  await dialog.getByRole('button', { name: 'Switch to Tech' }).click();
  await expect(input).toHaveAccessibleName('Search Tech');
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(input).toHaveAccessibleName('Search Sports');
});

test('explicit searches still jump directly across chapters', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: /⌘K/ }).click();
  const dialog = page.getByRole('dialog', { name: 'Intent switcher' });
  const input = dialog.getByRole('combobox');
  const selected = dialog.getByRole('option', { selected: true });
  await input.fill('hyrox');
  await expect(selected).toHaveAttribute('href', '/sport/hyrox');
  await selected.click();
  await expect(page).toHaveURL('/sport/hyrox');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('ControlOrMeta+k');
  await expect(input).toHaveAccessibleName('Search Sports');
  await input.fill('agents');
  await input.press('Enter');
  await expect(page).toHaveURL('/agents');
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

async function expectTabletGrid(cards: Locator) {
  await expect(cards).toHaveCount(3);
  const [first, second, last] = await cardBounds(cards);
  if (first === undefined || second === undefined || last === undefined) {
    throw new Error('Expected three cards');
  }
  expect(second.y).toBe(first.y);
  expect(second.x).toBeGreaterThan(first.x + first.width);
  expect(last.y).toBeGreaterThan(first.y + first.height);
  expect(last.x).toBe(first.x);
  expect(last.width).toBeCloseTo(second.x + second.width - first.x, 0);
}

test('Speaking gives appearances a full row on tablets', async ({ page }) => {
  await page.setViewportSize({ width: 799, height: 1024 });
  await page.goto('/speaking');
  const panels = page.getByRole('main').getByRole('region');
  await expectTabletGrid(panels);

  await page.setViewportSize({ width: 1280, height: 900 });
  const desktop = await cardBounds(panels);
  expect(new Set(desktop.map(({ x }) => x)).size).toBe(3);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await cardBounds(panels);
  expect(new Set(mobile.map(({ x }) => x)).size).toBe(1);
});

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

  await page.setViewportSize({ width: 799, height: 1024 });
  await expectTabletGrid(projectLinks);
  await expectTabletGrid(sectionLinks);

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

test('homepage footer offers email, copy and X in keyboard order', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  const contact = footer.getByRole('region', { name: 'Get in touch' });
  const email = contact.getByRole('link', { name: 'glenn@glennreyes.com' });
  const copy = contact.getByRole('button', { name: 'Copy email address' });
  const xLink = contact.getByRole('link', { name: 'Glenn Reyes on X' });
  await expect(email).toHaveAttribute('href', 'mailto:glenn@glennreyes.com');
  await expect(copy).toBeEnabled();
  await email.focus();
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await expect(copy).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(contact.getByRole('status')).toHaveText('Email address copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'glenn@glennreyes.com',
  );
  await page.keyboard.press('Tab');
  await expect(xLink).toBeFocused();
  await expect(xLink).toHaveCSS('outline-style', 'solid');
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

test('breath pacer animates with transform, pauses offscreen, and preserves controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/freediving');

  const section = page.getByRole('region', { name: 'Breath Work' });
  await section.scrollIntoViewIfNeeded();
  await section.getByRole('button', { name: 'Sound' }).click();

  const progressCircle = section.locator('svg circle.stroke-foreground');
  await expect(progressCircle).toHaveCSS('transition-duration', '0s');

  const dot = section.locator('.metronome-dot');
  await expect(dot).toHaveCSS('left', '0px');

  const restAlignment = await dot.evaluate((element) => {
    const track = element.parentElement;
    if (track === null) {
      return null;
    }
    const leftTick = track.children.item(1);
    if (leftTick === null) {
      return null;
    }
    const dotBox = element.getBoundingClientRect();
    const tickBox = leftTick.getBoundingClientRect();
    return Math.abs(
      dotBox.left + dotBox.width / 2 - (tickBox.left + tickBox.width / 2),
    );
  });
  expect(restAlignment).not.toBeNull();
  expect(restAlignment ?? 99).toBeLessThanOrEqual(1);

  await section.getByRole('button', { name: 'Start' }).click();

  const animationCheck = await dot.evaluate((element) => {
    const track = element.parentElement;
    const rightTick = track?.children.item(3) ?? null;
    const [animation] = element.getAnimations();
    if (
      rightTick === null ||
      animation === undefined ||
      !(animation.effect instanceof KeyframeEffect)
    ) {
      return null;
    }
    const properties = new Set<string>();
    for (const keyframe of animation.effect.getKeyframes()) {
      for (const property of Object.keys(keyframe)) {
        if (
          property !== 'offset' &&
          property !== 'computedOffset' &&
          property !== 'easing' &&
          property !== 'composite'
        ) {
          properties.add(property);
        }
      }
    }
    animation.pause();
    animation.currentTime = 1000;
    const peakBox = element.getBoundingClientRect();
    const tickBox = rightTick.getBoundingClientRect();
    const leftDuringAnimation = window.getComputedStyle(element).left;
    animation.play();
    return {
      properties: [...properties],
      leftDuringAnimation,
      peakOffset: Math.abs(
        peakBox.left + peakBox.width / 2 - (tickBox.left + tickBox.width / 2),
      ),
    };
  });
  expect(animationCheck).not.toBeNull();
  expect(animationCheck?.properties).toEqual(['transform']);
  expect(animationCheck?.leftDuringAnimation).toBe('0px');
  expect(animationCheck?.peakOffset ?? 99).toBeLessThanOrEqual(1);

  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await expect
    .poll(() => dot.evaluate((element) => element.getAnimations().length))
    .toBe(0);

  const liveRegion = section.locator('[aria-live="polite"]');
  await expect(liveRegion).toContainText(/00:0[1-9]/);

  await section.scrollIntoViewIfNeeded();
  await expect
    .poll(() => dot.evaluate((element) => element.getAnimations().length))
    .toBe(1);

  await section.getByRole('button', { name: 'Pause' }).click();
  await expect(section.getByRole('button', { name: 'Resume' })).toBeVisible();
  await section.getByRole('button', { name: 'Reset' }).click();
  await expect(liveRegion).toContainText('Ready');

  await section.getByRole('radio', { name: 'Tidal 1:2' }).check();
  await expect(section.getByText('4s in · 8s out')).toBeVisible();
  await section.getByRole('radio', { name: '4-7-8' }).check();
  await expect(section.getByText('19s cycle')).toBeVisible();
  await section.getByRole('radio', { name: 'Static hold' }).check();
  await section.getByRole('button', { name: 'Start' }).click();
  await expect(liveRegion).toContainText(/00:0[1-9]/);
  await section.getByRole('button', { name: 'Mark contraction' }).click();
  await expect(section.getByText(/^C1 · 00:0/)).toBeVisible();
  await section.getByRole('button', { name: 'Reset' }).click();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await section.getByRole('button', { name: 'Start' }).click();
  await expect(dot).toHaveCSS('animation-name', 'none');
  const reducedMotionOffset = await dot.evaluate((element) => {
    const track = element.parentElement;
    const midTick = track?.children.item(2) ?? null;
    if (midTick === null) {
      return null;
    }
    const dotBox = element.getBoundingClientRect();
    const tickBox = midTick.getBoundingClientRect();
    return Math.abs(
      dotBox.left + dotBox.width / 2 - (tickBox.left + tickBox.width / 2),
    );
  });
  expect(reducedMotionOffset).not.toBeNull();
  expect(reducedMotionOffset ?? 99).toBeLessThanOrEqual(1.5);
});
