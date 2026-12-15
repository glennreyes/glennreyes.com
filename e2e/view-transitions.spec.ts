import { setTimeout as delay } from 'node:timers/promises';

import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Retain short-lived animation events so a slow CI worker can't miss them.
  await page.addInitScript(() => {
    document.addEventListener('animationstart', (event) => {
      if (
        event.pseudoElement.startsWith('::view-transition-group(') &&
        event.pseudoElement !== '::view-transition-group(page)'
      ) {
        document.documentElement.dataset.sharedGroup = event.pseudoElement;
      }
      if (event.animationName === 'page-in') {
        document.documentElement.dataset.arrival = location.pathname;
      }
    });
  });
});

test('opens the photo on a slow route and moves it back into the Sports overview', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Simulate a slow response, including the prefetch. React can lose a
  // transition type when a navigation suspends for this long.
  await page.route(
    (url) =>
      url.pathname === '/freediving' || url.pathname.startsWith('/freediving.'),
    async (route) => {
      await delay(600);
      await route.continue();
    },
  );
  await page.goto('/sport');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-chapter', 'sport');
  await expect(root).not.toHaveAttribute('data-arrival');
  const photo = page
    .getByRole('img', { name: /freediver silhouetted/ })
    .first();
  const box = await photo.boundingBox();
  if (box === null) {
    throw new Error('Freediving cover is missing');
  }
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL('/freediving');
  await expect(root).toHaveAttribute('data-arrival', '/freediving');
  await expect(root).toHaveAttribute(
    'data-shared-group',
    /photo-.*blue-canyon/,
  );
  await page.evaluate(() => document.activeViewTransition?.finished);
  await root.evaluate((element) =>
    element.removeAttribute('data-shared-group'),
  );
  await page.getByRole('link', { name: 'Overview' }).click();
  await expect(root).toHaveAttribute('data-arrival', '/sport');
  await expect(root).toHaveAttribute(
    'data-shared-group',
    /photo-.*blue-canyon/,
  );
});

test('keeps the selected title and restores a scrolled archive on Back', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/posts');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-chapter', 'tech');
  const post = page.getByRole('link', { name: 'One Font Size', exact: true });
  await post.scrollIntoViewIfNeeded();
  await post.focus();
  const scroll = await page.evaluate(() => window.scrollY);
  await post.press('Enter');
  await expect(page).toHaveURL('/posts/font-size');
  await expect(root).toHaveAttribute(
    'data-shared-group',
    /title-posts-font-size/,
  );
  await page.evaluate(() => document.activeViewTransition?.finished);
  await Promise.all([
    page.waitForFunction(() =>
      document
        .getAnimations()
        .some((animation) => animation.id === 'history-item'),
    ),
    page.goBack(),
  ]);
  await expect(page).toHaveURL('/posts');
  await expect(post).toBeInViewport();
  expect(
    Math.abs((await page.evaluate(() => window.scrollY)) - scroll),
  ).toBeLessThan(2);
});

test('switches sections without moving the header, then follows a session title', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/projects');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-chapter', 'tech');
  const name = page
    .getByRole('banner')
    .getByRole('link', { name: 'Glenn Reyes, home' });
  const before = await name.boundingBox();
  await page.getByRole('link', { name: 'Sessions', exact: true }).click();
  await expect(root).toHaveAttribute('data-arrival', '/speaking');
  await expect(root).not.toHaveAttribute('data-shared-group');
  expect(await name.boundingBox()).toEqual(before);
  await page.getByRole('main').locator('a[href^="/talks/"]').first().click();
  await expect(root).toHaveAttribute('data-shared-group', /preview-talks-/);
});

test('reduced motion skips the page and shared-element animations', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/sport');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-chapter', 'sport');
  await page.getByRole('link', { name: 'Explore Freediving' }).click();
  await expect(root).toHaveAttribute('data-chapter', 'freediving');
  await page.evaluate(() => document.activeViewTransition?.finished);
  await expect(root).not.toHaveAttribute('data-arrival');
  await expect(root).not.toHaveAttribute('data-shared-group');
  await page.goBack();
  await expect(root).toHaveAttribute('data-chapter', 'sport');
  expect(
    await page.evaluate(() =>
      document
        .getAnimations()
        .some((animation) => animation.id === 'history-item'),
    ),
  ).toBe(false);
});
