import { expect, test } from '@playwright/test';

test('the whole header becomes a centered glass pill after scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const header = page.getByRole('banner');
  const glass = header.locator('.nav-glass');
  const brand = header.getByRole('link', { name: 'Glenn Reyes, home' });
  await expect(header).toHaveAttribute('data-scrolled', 'false');
  await expect(glass).toHaveCSS('opacity', '0');
  const initialBrand = await brand.boundingBox();
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 600);
  await expect(header).toHaveAttribute('data-scrolled', 'true');
  await expect(glass).toHaveCSS('opacity', '1');
  await expect
    .poll(async () => (await brand.boundingBox())?.x ?? 0)
    .toBeGreaterThan((initialBrand?.x ?? 0) + 10);
  const pill = await glass.boundingBox();
  if (!pill) {
    throw new Error('The glass pill is missing');
  }
  expect(Math.abs(pill.x + pill.width / 2 - 720)).toBeLessThan(2);
  await expect(brand).toBeVisible();
  await expect(
    header.getByRole('link', { name: 'Projects', exact: true }),
  ).toBeVisible();
  await page.mouse.wheel(0, -2000);
  await expect(header).toHaveAttribute('data-scrolled', 'false');
  await expect(glass).toHaveCSS('opacity', '0');
});

test('mobile glass navigation preserves the direct Tech link with reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/freediving');
  await page.mouse.move(185, 400);
  await page.mouse.wheel(0, 400);
  const header = page.getByRole('banner');
  await expect(header).toHaveAttribute('data-scrolled', 'true');
  await expect(
    header.getByRole('link', { name: 'Tech', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await header.getByRole('link', { name: 'Tech', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('a direct contact link offers manual copying on a narrow screen', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#contact');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const contact = page.getByRole('region', { name: 'Get in touch' });
  const copy = contact.getByRole('button', { name: 'Copy email address' });
  await expect(copy).toBeEnabled();
  await expect(contact).toBeInViewport({ ratio: 1 });
  await copy.click();
  await expect(contact.getByRole('status')).toHaveText(
    'Copy the selected address.',
  );
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(
    'glenn@glennreyes.com',
  );
});

test('loads styles, Geist, and freediving photos on the HTTP preview', async ({
  page,
}) => {
  await page.goto('/freediving');

  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveCSS('font-size', '17px');
  const loadedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((face) => face.status === 'loaded')
      .map((face) => face.family);
  });
  expect(loadedFonts).toContain('Geist');

  const photo = page
    .getByRole('img', {
      name: /freediver silhouetted in blue water/,
    })
    .first();
  await expect(photo).toBeVisible();
  await expect
    .poll(() =>
      photo.evaluate((element) =>
        element instanceof HTMLImageElement ? element.naturalWidth : 0,
      ),
    )
    .toBeGreaterThan(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Tech', exact: true })
    .click();
  await expect(page).toHaveURL('/');
  const menu = page.getByRole('button', { name: 'Open Menu' });
  await menu.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(menu).toBeFocused();
});

test('loads the Remix texture and the two personal story photos', async ({
  page,
}) => {
  const lines = page.waitForResponse(/\/remix-lines[^/]*\.svg$/);
  await page.goto('/?remix=freediving.about');
  const panel = page.getByRole('region', { name: 'Remix my website' });
  await expect(panel).toHaveCSS('mask-image', /remix-lines/, {
    pseudo: 'before',
  });
  expect((await lines).ok()).toBe(true);

  const stories = page.getByRole('region', { name: 'Remixed portfolio' });
  for (const { href, filename } of [
    { href: '/freediving', filename: /blue-canyon\.webp/ },
    { href: '/about', filename: /cycling\.jpg/ },
  ]) {
    const photo = stories.locator(`a[href="${href}"]`).getByRole('img');
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toHaveAttribute('src', filename);
    await photo.evaluate(async (element) => {
      if (element instanceof HTMLImageElement) {
        await element.decode();
      }
    });
  }
});

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`fades the photo preview in place only when motion is allowed (${motion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const { promise, resolve } = Promise.withResolvers<void>();
    await page.route(
      (url) =>
        url.searchParams.get('url') === '/media/freediving/blue-canyon.webp',
      async (route) => {
        await promise;
        await route.continue();
      },
    );
    await page.goto('/sport', { waitUntil: 'domcontentloaded' });
    const photo = page
      .getByRole('img', { name: /freediver silhouetted/ })
      .first();
    await expect(page.locator('html')).toHaveAttribute('data-chapter', 'sport');
    await expect(photo).toHaveCSS('background-image', /data:image/);
    // Pause just the image fade so the intermediate frame is deterministic.
    await page.addStyleTag({
      content:
        'main img + [aria-hidden="true"] { animation-play-state: paused !important; }',
    });
    const preview = photo.locator('..').locator('[aria-hidden="true"]');
    if (motion === 'no-preference') {
      const background = await photo.evaluate(
        (element) => getComputedStyle(element).backgroundImage,
      );
      await expect(preview).toHaveCSS('background-image', background);
      await expect(preview).toHaveCSS('opacity', '1');
    }
    const frame = await photo.boundingBox();
    resolve();
    await photo.evaluate((element) => {
      if (!(element instanceof HTMLImageElement)) {
        throw new Error('Expected the Sports cover photo');
      }
      return element.decode();
    });
    await expect(photo).toHaveCSS('background-image', 'none');
    if (motion === 'no-preference') {
      await expect(preview).toHaveCSS('animation-name', 'fade-out');
      const halfway = await preview.evaluate((element) => {
        const [fade] = element.getAnimations();
        if (fade === undefined || fade.effect === null) {
          throw new Error('Expected the preview to fade over the photo');
        }
        fade.currentTime = Number(fade.effect.getComputedTiming().endTime) / 2;
        const opacity = getComputedStyle(element).opacity;
        fade.finish();
        return Number(opacity);
      });
      expect(halfway).toBeCloseTo(0.5);
    }
    await expect(preview).toHaveCount(0);
    await expect(photo).toHaveCSS('opacity', '1');
    expect(await photo.boundingBox()).toEqual(frame);
  });
}

test('loads the background grain on screen and omits it from print', async ({
  page,
}) => {
  const tile = page.waitForResponse(/\/grain[^/]*\.png$/);
  await page.goto('/');
  expect((await tile).ok()).toBe(true);
  const body = page.locator('body');
  await expect(body).toHaveCSS('mask-image', /grain/, { pseudo: 'before' });
  await expect(body).toHaveCSS('pointer-events', 'none', { pseudo: 'before' });
  await page.emulateMedia({ media: 'print' });
  await expect(body).toHaveCSS('mask-image', 'none', { pseudo: 'before' });
});

test('switches text and background together on consecutive frames', async ({
  page,
}) => {
  await page.emulateMedia({
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
  await page.goto('/');
  const themes = page.getByRole('group', { name: 'Color theme' });
  const colors = await themes.evaluate(async (group) => {
    const samples = [];
    for (const scheme of ['dark', 'light', 'dark']) {
      const button = group.querySelector(
        `[aria-label="Switch to ${scheme} theme"]`,
      );
      if (!(button instanceof HTMLButtonElement)) {
        throw new Error(`Missing ${scheme} theme button`);
      }
      button.click();
      await new Promise(requestAnimationFrame);
      const style = getComputedStyle(document.body);
      samples.push([style.color, style.backgroundColor]);
    }
    return samples;
  });
  const white = 'rgb(255, 255, 255)';
  const black = 'rgb(0, 0, 0)';
  expect(colors).toEqual([
    [white, black],
    [black, white],
    [white, black],
  ]);
  const dark = themes.getByRole('button', { name: 'Switch to dark theme' });
  await expect(dark).toHaveCSS('transition-property', /background-color/);

  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Intent switcher' });
  const input = dialog.getByRole('combobox');
  await input.fill('Toggle dark mode');
  await input.press('Enter');
  await expect(dialog).toContainText('Switched to light theme.');
  await expect(input).toBeFocused();
  await input.clear();
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(dark).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).not.toHaveAttribute('data-changing-theme');

  // Switching between system and the matching explicit scheme keeps hover
  // transitions intact and does not toggle the theme-change marker.
  const socialLink = page.getByRole('link', { name: 'Glenn Reyes on X' });
  await socialLink.scrollIntoViewIfNeeded();
  await socialLink.hover();
  await page.waitForTimeout(200);
  await socialLink.evaluate((link) => {
    link.addEventListener(
      'transitionrun',
      (event) => {
        if (
          !(event instanceof TransitionEvent) ||
          event.propertyName !== 'background-color'
        ) {
          return;
        }
        const fade = link
          .getAnimations()
          .find(
            (animation) =>
              'transitionProperty' in animation &&
              animation.transitionProperty === 'background-color',
          );
        if (fade) {
          fade.pause();
          fade.currentTime = 70;
          Reflect.set(window, '__hoverFade', fade);
        }
      },
      { once: true },
    );
  });
  await page.mouse.move(10, 500);
  await page.waitForFunction(() => {
    const fade = Reflect.get(window, '__hoverFade');
    return (
      fade !== undefined &&
      typeof fade === 'object' &&
      fade !== null &&
      'playState' in fade &&
      fade.playState === 'paused'
    );
  });
  const sameResolvedResult = await themes.evaluate(async (group) => {
    const root = document.documentElement;
    let sawMarker = false;
    const observer = new MutationObserver(() => {
      if (root.hasAttribute('data-changing-theme')) {
        sawMarker = true;
      }
    });
    observer.observe(root, {
      attributes: true,
      attributeFilter: ['data-changing-theme'],
    });
    const systemButton = group.querySelector(
      '[aria-label="Switch to system theme"]',
    );
    if (!(systemButton instanceof HTMLButtonElement)) {
      throw new Error('Missing system theme button');
    }
    systemButton.click();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    observer.disconnect();
    const fade = Reflect.get(window, '__hoverFade');
    const playState =
      fade !== undefined &&
      typeof fade === 'object' &&
      fade !== null &&
      'playState' in fade
        ? fade.playState
        : null;
    if (
      fade !== undefined &&
      typeof fade === 'object' &&
      fade !== null &&
      'finish' in fade &&
      typeof fade.finish === 'function'
    ) {
      fade.finish();
    }
    Reflect.deleteProperty(window, '__hoverFade');
    return {
      scheme: root.dataset.colorScheme,
      sawMarker,
      playState,
    };
  });
  expect(sameResolvedResult).toEqual({
    scheme: 'system',
    sawMarker: false,
    playState: 'paused',
  });

  // Even if animation frames pause (for example in a background tab), the
  // fallback timer still clears data-changing-theme.
  const pausedFrameCleanup = await themes.evaluate(async (group) => {
    const originalRaf = window.requestAnimationFrame;
    let id = 0;
    window.requestAnimationFrame = () => {
      id += 1;
      return id;
    };
    try {
      const darkButton = group.querySelector(
        '[aria-label="Switch to dark theme"]',
      );
      if (!(darkButton instanceof HTMLButtonElement)) {
        throw new Error('Missing dark theme button');
      }
      darkButton.click();
      const setImmediately = document.documentElement.hasAttribute(
        'data-changing-theme',
      );
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      return {
        setImmediately,
        clearedAfterFallback: !document.documentElement.hasAttribute(
          'data-changing-theme',
        ),
      };
    } finally {
      window.requestAnimationFrame = originalRaf;
    }
  });
  expect(pausedFrameCleanup).toEqual({
    setImmediately: true,
    clearedAfterFallback: true,
  });

  // Under reduced motion, switching themes starts zero transitions.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reducedStarts = await themes.evaluate(async (group) => {
    let starts = 0;
    const onRun = () => {
      starts += 1;
    };
    document.addEventListener('transitionrun', onRun, true);
    const lightButton = group.querySelector(
      '[aria-label="Switch to light theme"]',
    );
    if (!(lightButton instanceof HTMLButtonElement)) {
      throw new Error('Missing light theme button');
    }
    lightButton.click();
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    document.removeEventListener('transitionrun', onRun, true);
    return starts;
  });
  expect(reducedStarts).toBe(0);
});

test('restores theme choices and follows the system setting', async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('theme') === null) {
      localStorage.setItem('theme', 'dark');
    }
  });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-color-scheme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-color-scheme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-color-scheme', 'light');
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await page.getByRole('button', { name: 'Switch to system theme' }).click();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(0, 0, 0)',
  );
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
});
