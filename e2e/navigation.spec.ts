import type { Locator } from '@playwright/test';

import { expect, test } from '@playwright/test';

// The fill draws the highlight's left edge and its clip the right edge.
function highlightOffset(link: Locator) {
  return link.evaluate((element) => {
    const highlight = element
      .closest('nav')
      ?.querySelector(':scope > [aria-hidden="true"]');
    const fill = highlight?.firstElementChild;
    if (!highlight || !fill) {
      return Number.POSITIVE_INFINITY;
    }
    const target = element.getBoundingClientRect();
    return Math.max(
      Math.abs(fill.getBoundingClientRect().left - target.left),
      Math.abs(highlight.getBoundingClientRect().right - target.right),
    );
  });
}

test.describe('Navigation', () => {
  // Sample the moving highlight without other browsers competing for frames.
  test(
    'slides the current highlight between primary links',
    { lock: '-exclusive-' },
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto('/posts');
      const nav = page.getByRole('navigation', { name: 'Main navigation' });
      const posts = nav.getByRole('link', { name: 'Posts' });
      const about = nav.getByRole('link', { name: 'About' });
      await expect(posts).toHaveAttribute('aria-current', 'page');

      await page.evaluate(() =>
        window.scrollTo({ top: 500, behavior: 'instant' }),
      );
      await expect(page.getByRole('banner')).toHaveAttribute(
        'data-scrolled',
        'true',
      );

      const previousRight = await posts.evaluate(
        (link) => link.getBoundingClientRect().right,
      );
      const [midSlide] = await Promise.all([
        page.waitForFunction((start) => {
          const link = document.querySelector('header nav a[href="/about"]');
          const highlight = link
            ?.closest('nav')
            ?.querySelector(':scope > [aria-hidden="true"]');
          const fill = highlight?.firstElementChild;
          if (!link || !highlight || !fill) {
            return false;
          }
          const left = fill.getBoundingClientRect().left;
          const pill = highlight.getBoundingClientRect();
          const target = link.getBoundingClientRect();
          if (left <= start || left >= target.left - 1) {
            return false;
          }
          const hit = document.elementFromPoint(
            target.left + target.width / 2,
            target.top + target.height / 2,
          );
          return {
            clickable: link.contains(hit),
            inRow: Math.abs(pill.top - target.top) < 2,
          };
        }, previousRight),
        about.press('Enter'),
      ]);
      expect(await midSlide.jsonValue()).toEqual({
        clickable: true,
        inRow: true,
      });
      await expect(about).toHaveAttribute('aria-current', 'page');
      await expect.poll(() => highlightOffset(about)).toBeLessThan(0.5);
    },
  );

  test('moves the highlight as soon as a primary link is clicked', async ({
    page,
  }) => {
    // Hold the About page and its prefetch so the navigation stays pending.
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      (url) => url.pathname === '/about' || url.pathname.startsWith('/about.'),
      async (route) => {
        await held;
        await route.continue();
      },
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/posts');
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    const posts = nav.getByRole('link', { name: 'Posts' });
    const about = nav.getByRole('link', { name: 'About' });
    await expect(posts).toHaveAttribute('aria-current', 'page');

    await about.click();
    await expect.poll(() => highlightOffset(about)).toBeLessThan(0.5);
    await expect(posts).toHaveAttribute('aria-current', 'page');

    release();
    await expect(about).toHaveAttribute('aria-current', 'page');
    expect(await highlightOffset(about)).toBeLessThan(0.5);
  });

  test('keeps the primary links in place when clicking between pages', async ({
    page,
  }) => {
    await page.goto('/posts');
    const nav = page.getByRole('list', { name: 'Chapter links' });
    const links = nav.getByRole('link');
    const projects = nav.getByRole('link', { name: 'Projects' });
    await expect(nav.getByRole('link', { name: 'Posts' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    function linkPositions() {
      return links.evaluateAll((elements) =>
        elements.map((element) => {
          const { left, width } = element.getBoundingClientRect();
          return { left, width };
        }),
      );
    }

    const before = await linkPositions();
    await projects.click();
    await expect(projects).toHaveAttribute('aria-current', 'page');
    expect(await linkPositions()).toEqual(before);
  });

  test('should navigate from home to about page', async ({ page }) => {
    await page.goto('/');

    // Click on About link in navigation
    await page.getByRole('link', { name: 'About', exact: true }).click();

    // Wait for navigation
    await page.waitForURL('/about');

    // Verify we're on the about page
    await expect(page).toHaveURL('/about');
    await expect(
      page.getByRole('heading', { level: 1, name: /Hey, I.m Glenn Reyes/i }),
    ).toBeVisible();
  });

  test('should navigate back to home by clicking the name', async ({
    page,
  }) => {
    await page.goto('/about');

    // Click avatar/logo link in navbar to go home
    await page
      .getByRole('banner')
      .getByRole('link', { name: 'Glenn Reyes' })
      .click();

    // Wait for navigation
    await page.waitForURL('/');

    // Verify we're on the home page
    await expect(page).toHaveURL('/');
  });

  test('groups Tech navigation and keeps personal chapters discoverable', async ({
    page,
  }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main navigation' });
    const primary = nav.getByRole('list', { name: 'Chapter links' });
    const secondary = nav.getByRole('list', { name: 'Other chapters' });
    await expect(primary.getByRole('link')).toHaveText([
      'Posts',
      'Projects',
      'Agents',
      'Sessions',
      'About',
    ]);
    await expect(secondary.getByRole('link')).toHaveText(['Sports']);
    await primary.getByRole('link', { name: 'Sessions' }).click();
    await expect(page).toHaveURL('/speaking');
    for (const name of ['Talks', 'Workshops', 'Appearances']) {
      await expect(
        page
          .getByRole('region', { name, exact: true })
          .getByRole('heading', { name, exact: true }),
      ).toBeVisible();
    }
    await secondary.getByRole('link', { name: 'Sports' }).click();
    await expect(page).toHaveURL('/sport');
    await expect(primary.getByRole('link')).toHaveText([
      'Overview',
      'Freediving',
      'Running',
      'HYROX',
    ]);
    await expect(
      primary.getByRole('link', { name: 'Overview' }),
    ).toHaveAttribute('aria-current', 'page');
    await primary.getByRole('link', { name: 'Freediving' }).click();
    await expect(page).toHaveURL('/freediving');
    await expect(primary.getByRole('link')).toHaveText([
      'Overview',
      'Freediving',
      'Running',
      'HYROX',
    ]);
    await expect(
      primary.getByRole('link', { name: 'Freediving' }),
    ).toHaveAttribute('aria-current', 'page');
    await primary.getByRole('link', { name: 'HYROX' }).click();
    await expect(page).toHaveURL('/sport/hyrox');
    await expect(primary.getByRole('link', { name: 'HYROX' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await secondary.getByRole('link', { name: 'Tech', exact: true }).click();
    await expect(page).toHaveURL('/');
  });

  test('returns to Tech on mobile without opening a menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of [
      '/freediving',
      '/sport',
      '/sport/running',
      '/sport/hyrox',
    ]) {
      await page.goto(route);
      await expect(page.getByRole('dialog')).toBeHidden();
      const tech = page
        .getByRole('banner')
        .getByRole('link', { name: 'Tech', exact: true });
      await expect(tech).toBeVisible();
      await tech.click();
      await expect(page).toHaveURL('/');
    }
  });

  test('switches chapters and dismisses the menu on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const menu = page.getByRole('button', { name: 'Open Menu' });
    const dialog = page.getByRole('dialog');
    await menu.click();
    await expect(dialog).toHaveAccessibleName('Tech');
    await expect(
      dialog.getByRole('list', { name: 'Chapter links' }).getByRole('link'),
    ).toHaveText(['Home', 'Posts', 'Projects', 'Agents', 'Sessions', 'About']);
    await dialog.getByRole('link', { name: 'Agents' }).click();
    await expect(page).toHaveURL('/agents');
    await expect(dialog).toBeHidden();
    await menu.click();
    await expect(dialog.getByRole('link', { name: 'Agents' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await dialog.getByRole('link', { name: 'Sports' }).click();
    await expect(page).toHaveURL('/sport');
    await expect(dialog).toBeHidden();

    await menu.click();
    await expect(dialog).toHaveAccessibleName('Sports');
    await expect(
      dialog.getByRole('link', { name: 'Home', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await dialog.getByRole('link', { name: 'Freediving' }).click();
    await expect(page).toHaveURL('/freediving');
    await expect(dialog).toBeHidden();

    await menu.click();
    await expect(dialog).toHaveAccessibleName('Sports');
    await expect(
      dialog.getByRole('link', { name: 'Freediving', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await dialog.getByRole('link', { name: 'Tech' }).click();
    await expect(page).toHaveURL('/');
    await expect(dialog).toBeHidden();
  });
});
