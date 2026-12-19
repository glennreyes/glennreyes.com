import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('presets work without AI and restore through history and shared links', async ({
  page,
  context,
}) => {
  const calls: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/api/remix')) {
      calls.push(request.url());
    }
  });
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('/?remix=invalid');
  const projects = page.getByRole('region', { name: 'Selected projects' });
  await expect(projects).toBeVisible();
  const portfolio = page.getByRole('region', { name: 'Remixed portfolio' });
  const input = page.getByRole('textbox', {
    name: 'What would you like to see?',
  });
  const preset = page.getByRole('button', { name: 'Find a speaker' });
  await expect(preset).toBeEnabled();
  await preset.press('Enter');
  await expect(input).toHaveValue('Show me your talks');
  await expect(input).toBeEditable();
  await expect(page.getByText(/Custom requests use AI/)).toBeHidden();
  await input.press('Enter');
  await expect(preset).toHaveAttribute('aria-pressed', 'true');
  await expect(portfolio.getByRole('link').first()).toHaveAttribute(
    'href',
    '/talks',
  );
  await expect(portfolio.getByRole('link').nth(1)).toHaveAttribute(
    'href',
    '/workshops',
  );
  await expect(projects).toBeHidden();
  await page.getByRole('button', { name: 'Copy link' }).click();
  await expect(page.getByText('Copied', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    page.url(),
  );
  await page.getByRole('button', { name: 'Outside tech' }).click();
  await expect(input).toHaveValue('What do you do for fun?');
  await expect(portfolio.getByRole('link').first()).toHaveAttribute(
    'href',
    '/freediving',
  );
  await page.goBack();
  await expect(preset).toHaveAttribute('aria-pressed', 'true');
  await expect(input).toHaveValue('Show me your talks');
  await page.reload();
  await expect(portfolio.getByRole('link')).toHaveCount(4);
  await expect(input).toHaveValue('Show me your talks');
  await page.getByText('Under the hood', { exact: true }).click();
  await expect(
    portfolio.getByText('Shared layout', { exact: true }),
  ).toBeVisible();
  await expect(portfolio.locator('pre')).toContainText('appearances');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page).toHaveURL('/');
  await expect(projects).toBeVisible();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  await page.getByRole('button', { name: 'I’m hiring' }).click();
  await expect(input).toHaveValue('Show me your best work');
  await page.getByRole('button', { name: 'Surprise me' }).click();
  await expect(input).toHaveValue('Pick three stories for me');
  expect(calls).toHaveLength(0);
});

test('composes custom requests and keeps raw prompts out of shared URLs', async ({
  page,
}) => {
  const requests: unknown[] = [];
  await page.route('**/api/remix', async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      json: {
        source: 'ai',
        sections: ['aguila', 'freediving'],
        model: 'test-model',
        tokens: 56,
      },
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Teach me AI' }).click();
  await expect(
    page
      .getByRole('region', { name: 'Remixed portfolio' })
      .getByRole('heading', { name: 'My favorite agent skills' }),
  ).toBeVisible();
  const prompt = page.getByRole('textbox', {
    name: 'What would you like to see?',
  });
  await expect(prompt).toHaveValue('Teach me to build AI apps');
  await prompt.fill('Only keep the tattoo project and add freediving');
  await expect(page.getByText(/Custom requests use AI/)).toBeVisible();
  await prompt.press('Enter');
  await expect(page).toHaveURL('/?remix=aguila.freediving');
  expect(requests).toEqual([
    {
      prompt: 'Only keep the tattoo project and add freediving',
      current: ['workshop', 'skills', 'mcp', 'writing', 'aguila'],
    },
  ]);
  await page.getByText('Under the hood', { exact: true }).click();
  await expect(page.getByText('test-model')).toBeVisible();
  await expect(page.getByText(/56 tokens/)).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'The swipe felt off. The dots felt fine.',
    }),
  ).toBeVisible();
});

test('a shared skills remix opens the Agents page for manual copying on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.goto('/?remix=skills');
  const portfolio = page.getByRole('region', { name: 'Remixed portfolio' });
  await expect(
    portfolio.getByRole('button', { name: 'Copy prompt' }),
  ).toHaveCount(0);
  await portfolio
    .getByRole('link', { name: /My favorite agent skills/ })
    .click();
  await expect(page).toHaveURL('/agents#skills');
  const skills = page.getByRole('region', { name: 'My favorite agent skills' });
  await expect(
    skills.getByRole('textbox', { name: 'Try it on' }),
  ).toBeEditable();
  const performance = skills.getByText(
    'Find out why a Next.js page feels slow',
  );
  await performance.evaluate((node) =>
    node.scrollIntoView({ block: 'center' }),
  );
  await performance.click();
  const headerBottom = await page
    .getByRole('banner')
    .evaluate((node) => node.getBoundingClientRect().bottom);
  await expect
    .poll(() =>
      performance.evaluate((node) => node.getBoundingClientRect().top),
    )
    .toBeGreaterThanOrEqual(headerBottom);
  const route = '/' + 'x'.repeat(110);
  await skills.getByRole('textbox', { name: 'Route' }).fill(route);
  await skills.getByRole('button', { name: 'Copy prompt' }).click();
  await expect(
    skills.getByText('Copy the selected prompt manually.'),
  ).toBeVisible();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
    await skills.getByText(/^Investigate why/).textContent(),
  );
  await expect(skills.getByText(/^Investigate why/)).toContainText(route);
  await expect(page).toHaveURL('/agents#skills');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test('mobile topic matching, no results and inspection stay accessible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const input = page.getByRole('textbox', {
    name: 'What would you like to see?',
  });
  await input.fill('MCP and running');
  await input.press('Enter');
  await expect(page).toHaveURL('/?remix=mcp.running');
  await page.getByText('Under the hood', { exact: true }).click();
  await expect(
    page.getByText('Local topic matching', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('main')).toContainText('From Bohol to Vienna');
  await input.fill('A totally unrelated thing');
  await input.press('Enter');
  await expect(page.getByText(/couldn’t match/)).toBeVisible();
  await expect(page).toHaveURL('/?remix=mcp.running');
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test('the featured image stays beside its text on a tablet', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Teach me AI' }).click();
  const featured = page
    .getByRole('region', { name: 'Remixed portfolio' })
    .getByRole('link')
    .first();
  const imageEnd = await featured
    .getByRole('img')
    .evaluate((node) => node.getBoundingClientRect().right);
  const titleStart = await featured
    .getByRole('heading')
    .evaluate((node) => node.getBoundingClientRect().left);
  expect(imageEnd).toBeLessThan(titleStart);
});

test('a late response cannot overwrite a newer preset', async ({ page }) => {
  const { promise, resolve } = Promise.withResolvers<void>();
  await page.route('**/api/remix', async (route) => {
    await promise;
    await route.fulfill({ json: { source: 'ai', sections: ['talk'] } });
  });
  await page.goto('/');
  const input = page.getByRole('textbox', {
    name: 'What would you like to see?',
  });
  await input.fill('Find me a speaker');
  const pending = page.waitForRequest('**/api/remix');
  await input.press('Enter');
  await pending;
  const cancelled = page.waitForEvent('requestfailed', {
    predicate: (request) => request.url().endsWith('/api/remix'),
  });
  await page.getByRole('button', { name: 'Outside tech' }).click();
  resolve();
  await cancelled;
  await expect(page).toHaveURL('/?remix=freediving.running.hyrox');
  await expect(input).toBeEditable();
});
