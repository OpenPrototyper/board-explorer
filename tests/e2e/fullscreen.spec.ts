import { expect, test, type Locator, type Page } from '@playwright/test';
import type { ViewerHandle } from '../../src/viewer/index';

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

const url = '/boards/esp32-devkitc-v4/';

// iPhone Safari has no full screen for elements, and a refused request leaves the page the same way: CSS mode only.
const withoutBrowserFullscreen = (page: Page) =>
  page.addInitScript(() => { delete (Element.prototype as Partial<Element>).requestFullscreen; });

/**
 * Presses Full screen as a visitor does: with a finger on a phone. (A mouse click there would leave the pointer over
 * whichever pad full screen brings under it, and that pad's pop-up would open.)
 */
const enterFull = (page: Page, isMobile: boolean) => {
  const button = page.getByRole('button', { name: 'Full screen', exact: true });
  return isMobile ? button.tap() : button.click();
};

test('the stage fills the window and comes back to the same place', async ({ page, isMobile }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
  const before = await page.evaluate(() => window.scrollY);
  await enterFull(page, isMobile);
  const stage = page.locator('#stage');
  await expect(stage).toHaveClass(/is-full/);
  const box = await stage.boundingBox();
  const view = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  expect(Math.round(box!.width)).toBe(view.width);
  expect(Math.round(box!.height)).toBe(view.height);
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  expect(await page.locator('#stage svg .pad.pn:not([data-dim])').count()).toBe(2);
  await page.keyboard.press('Escape');
  await expect(stage).not.toHaveClass(/is-full/);
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});

test('in full screen a pin pop-up is above the stage and inside the window', async ({ page, isMobile }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await enterFull(page, isMobile);
  const pad = page.locator('#stage svg .pad.pn[data-pin="io12"]');
  await pad.scrollIntoViewIfNeeded();
  if (isMobile) await pad.tap(); else await pad.hover();
  const pop = page.locator('#bx-pop');
  await expect(pop).toBeVisible();
  const r = await pop.boundingBox();
  const view = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  expect(r!.x).toBeGreaterThanOrEqual(0);
  expect(r!.y).toBeGreaterThanOrEqual(0);
  expect(r!.x + r!.width).toBeLessThanOrEqual(view.width);
  expect(r!.y + r!.height).toBeLessThanOrEqual(view.height);
  // Nothing of the stage covers the pop-up's middle.
  const onTop = await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('#bx-pop'), { x: r!.x + r!.width / 2, y: r!.y + r!.height / 2 });
  expect(onTop).toBe(true);
});

test('both theme switches stay in step; the second shows only in full screen', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  const second = page.locator('#stage [data-theme-switch]');
  await expect(second).toBeHidden();
  await page.getByRole('button', { name: 'Full screen', exact: true }).click();
  await expect(second).toBeVisible();
  const was = await page.evaluate(() => document.documentElement.dataset.theme);
  await second.click();
  const now = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(now).not.toBe(was);
  const labels = await page.locator('[data-theme-label]').allTextContents();
  expect(new Set(labels).size).toBe(1);
});

for (const mode of ['browser', 'css'] as const) {
  test(`Tab stays inside the stage (${mode} full screen)`, async ({ page }) => {
    if (mode === 'css') await withoutBrowserFullscreen(page);
    await page.goto(url);
    await page.getByRole('button', { name: 'Full screen', exact: true }).click();
    await expect(page.locator('#stage')).toHaveClass(/is-full/);
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id ?? null)).toBe(mode === 'browser' ? 'stage' : null);
    const stops: string[] = [];
    for (let i = 0; i < 24; i++) {
      await page.keyboard.press('Tab');
      stops.push(await page.evaluate(() => {
        const at = document.activeElement;
        if (!at || at === document.body) return 'none'; // past the last stop, focus leaves the page before it wraps
        return at.closest('#stage') ? 'stage' : `outside: ${at.outerHTML.slice(0, 80)}`;
      }));
    }
    expect(stops.filter((s) => s.startsWith('outside'))).toEqual([]);
    expect(stops.filter((s) => s === 'stage').length).toBeGreaterThanOrEqual(20);
    // Leaving full screen gives the page back.
    await page.getByRole('button', { name: 'Exit full screen', exact: true }).click();
    await expect(page.locator('#stage')).not.toHaveClass(/is-full/);
    expect(await page.locator('[inert]').count()).toBe(0);
  });

  test(`Enter on a pin leaves full screen and goes to its row (${mode} full screen)`, async ({ page }) => {
    if (mode === 'css') await withoutBrowserFullscreen(page);
    await page.goto(url);
    await page.getByRole('button', { name: 'Full screen', exact: true }).click();
    const stage = page.locator('#stage');
    await expect(stage).toHaveClass(/is-full/);
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id ?? null)).toBe(mode === 'browser' ? 'stage' : null);
    await page.locator('#stage svg .pill.pn[data-pin="io34"]').focus();
    await expect(page.locator('#bx-pop')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(stage).not.toHaveClass(/is-full/);
    const row = page.locator('#pin-io34');
    await expect(row).toBeFocused();
    await expect(row).toBeInViewport();
    expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();
    // Nothing scrolls the page back to where it was before full screen.
    await page.waitForTimeout(500);
    await expect(row).toBeInViewport();
    await expect(row).toBeFocused();
  });
}

test('in full screen the pop-up link leaves full screen and goes to the row', async ({ page, isMobile }) => {
  await withoutBrowserFullscreen(page);
  await page.goto(url);
  await enterFull(page, isMobile);
  const pad = page.locator('#stage svg .pad.pn[data-pin="io34"]');
  if (isMobile) await pad.tap(); else await pad.hover();
  await page.locator('#bx-pop').getByRole('link', { name: 'See it in the list' }).click();
  await expect(page.locator('#stage')).not.toHaveClass(/is-full/);
  await expect(page).toHaveURL(/#pin-io34$/);
  await expect(page.locator('#pin-io34')).toBeFocused();
  await expect(page.locator('#pin-io34')).toBeInViewport();
});

// Left and entered again quickly, the browser's note that its own full screen ended can come after the new entry. It
// says nothing about the new one, which stays; once the browser's own full screen was on, its end still leaves ours.
test('a late note that the browser\'s full screen ended does not undo a new entry', async ({ page, isMobile }) => {
  await withoutBrowserFullscreen(page);
  await page.goto(url);
  const stage = page.locator('#stage');
  await enterFull(page, isMobile);
  await page.getByRole('button', { name: 'Exit full screen' }).click();
  await enterFull(page, isMobile);
  await expect(stage).toHaveClass(/is-full/);
  await page.evaluate(() => document.dispatchEvent(new Event('fullscreenchange')));
  await expect(stage).toHaveClass(/is-full/);
  await expect(page.locator('#stage [data-theme-switch]')).toBeVisible();
});

/*
 * Full screen with the model drawn: these run in the `webgl` project (tag @webgl), with software WebGL. The canvas
 * fills the stage, and a part picked there shows as a card over the model: down its right side on a wide screen, over
 * its foot on a phone (spec 7.3 of the calm board page). `?bxtest=1` puts the viewer's handle, with its test hooks, on
 * window.__bxViewer.
 */
test.describe('with the 3D model', { tag: '@webgl' }, () => {
  function errorsOf(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    return errors;
  }

  const frames = (page: Page) => page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    await frame();
    await frame();
  });

  /** Waits until the stage shows the model, then for the fonts and two frames. */
  async function opened(page: Page): Promise<void> {
    await expect(page.locator('#stage')).toHaveClass(/\bhas-3d\b/, { timeout: 30_000 });
    await expect(page.locator('#stage .stage-3d canvas')).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready);
    await frames(page);
  }

  const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

  async function labelsOff(page: Page): Promise<void> {
    const labels = button(page, 'Labels');
    if ((await labels.getAttribute('aria-pressed')) === 'true') await labels.click();
    await expect(labels).toHaveAttribute('aria-pressed', 'false');
  }

  async function box(el: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
    const b = await el.boundingBox();
    expect(b).not.toBeNull();
    return b!;
  }

  /** Full screen on, and the canvas holding still in its new box (the camera refits to it). */
  async function goFull(page: Page): Promise<void> {
    await button(page, 'Full screen').click();
    await expect(page.locator('#stage')).toHaveClass(/\bis-full\b/);
    const canvas = page.locator('#stage canvas');
    await expect.poll(async () => {
      const one = await box(canvas);
      await frames(page);
      const two = await box(canvas);
      return Math.abs(one.width - two.width) + Math.abs(one.height - two.height) + Math.abs(one.y - two.y);
    }).toBeLessThan(0.5);
    await frames(page);
  }

  /** Wholly in the window, and what a pointer at its middle reaches. */
  async function usable(page: Page, el: Locator): Promise<boolean> {
    const b = await box(el);
    const v = page.viewportSize()!;
    if (b.x < 0 || b.y < 0 || b.x + b.width > v.width || b.y + b.height > v.height) return false;
    return el.evaluate((e, [x, y]) => e.contains(document.elementFromPoint(x!, y!)), [b.x + b.width / 2, b.y + b.height / 2]);
  }

  /** Where the model draws a part, in viewport pixels, and whether it is in sight. */
  const partAt = (page: Page, part: string) => page.evaluate((id) => {
    const p = window.__bxViewer!.project({ part: id })!;
    const r = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y, visible: p.visible };
  }, part);

  const selected = (page: Page) => page.evaluate(() => window.__bxViewer!.test!.selected());

  for (const shape of [
    { name: 'a desktop', use: { viewport: { width: 1280, height: 900 } } },
    { name: 'a phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ]) {
    test.describe(`on ${shape.name}`, () => {
      test.use({ ...shape.use, reducedMotion: 'reduce' });

      test('the canvas fills the stage; the view switch, Labels, the colour key and the theme switch stay usable', async ({ page }) => {
        const errors = errorsOf(page);
        await page.goto(`${url}?bxtest=1`);
        await opened(page);
        await goFull(page);
        const stage = page.locator('#stage');
        const view = page.viewportSize()!;
        const canvas = await box(stage.locator('canvas'));
        const bar = await box(stage.locator('.stage-bar'));
        const key = await box(stage.locator('.key'));
        // As wide as the window less the stage's padding, and as tall as the bar and the colour key leave.
        expect(canvas.width).toBeGreaterThanOrEqual(view.width - 24 - 2);
        expect(canvas.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
        expect(canvas.y + canvas.height).toBeLessThanOrEqual(key.y + 1);
        expect(key.y - (bar.y + bar.height) - canvas.height, 'room left over between the bar and the key').toBeLessThan(30);
        expect(key.y + key.height).toBeGreaterThan(view.height - 40);

        const controls = [button(page, '3D'), button(page, 'Pinout'), button(page, 'Labels'), button(page, 'Exit full screen'),
          stage.locator('[data-theme-switch]'), stage.locator('.kbtn[data-focus="power"]')];
        for (const c of controls) expect(await usable(page, c), await c.textContent() ?? '').toBe(true);

        await button(page, 'Pinout').click();
        await expect(stage).toHaveAttribute('data-view', 'top');
        await button(page, '3D').click();
        await expect(stage).toHaveAttribute('data-view', '3d');
        await stage.locator('.kbtn[data-focus="power"]').click();
        await expect(page.locator('html')).toHaveAttribute('data-focus', 'power');
        const was = await page.evaluate(() => document.documentElement.dataset.theme);
        await stage.locator('[data-theme-switch]').click();
        await expect(page.locator('html')).not.toHaveAttribute('data-theme', was!);
        await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.background())).toBe(
          await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--stage').trim().toLowerCase()));
        expect(errors).toEqual([]);
      });

      test('a part picked in full screen is a card over the model (down its right side wide, over its foot on a phone); leaving keeps it picked, with one canvas', async ({ page, isMobile }) => {
        const errors = errorsOf(page);
        await page.goto(`${url}?bxtest=1`);
        await opened(page);
        await labelsOff(page);
        await goFull(page);
        const p = await partAt(page, 'usb');
        expect(p.visible).toBe(true);
        if (isMobile) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y);

        const panel = page.locator('#part-panel');
        const heading = panel.getByRole('heading', { level: 2 });
        await expect(panel).toBeVisible();
        await expect(heading).toHaveText('Micro-USB port');
        // Inside the stage, the one thing the browser's full screen shows; over the model, never over the key.
        expect(await panel.evaluate((el) => !!el.closest('#stage .scene'))).toBe(true);
        await frames(page);
        const card = await box(panel);
        const canvas = await box(page.locator('#stage canvas'));
        expect(card.y + card.height).toBeLessThanOrEqual(canvas.y + canvas.height + 1);
        expect(card.x).toBeGreaterThanOrEqual(canvas.x - 1);
        expect(card.x + card.width).toBeLessThanOrEqual(canvas.x + canvas.width + 1);
        if (isMobile) {
          // Over the canvas's lower half; the camera has flown to the part, which stays in sight above the card.
          expect(card.y).toBeGreaterThanOrEqual(canvas.y + canvas.height / 2);
          await expect.poll(async () => (await partAt(page, 'usb')).y).toBeLessThan(card.y);
        } else {
          // Down the right side, 12 px in from the model's area, as on the page; the part stays in sight to its left.
          const scene = await box(page.locator('#stage .scene'));
          expect(Math.abs(scene.x + scene.width - (card.x + card.width) - 12)).toBeLessThanOrEqual(2);
          expect(card.width).toBeLessThanOrEqual(380);
          expect(card.y).toBeGreaterThanOrEqual(canvas.y);
          await expect.poll(async () => (await partAt(page, 'usb')).x).toBeLessThan(card.x);
        }
        for (const c of [panel.getByRole('button', { name: 'Next' }), panel.getByRole('button', { name: 'Close' }),
          page.locator('#stage .kbtn[data-focus="power"]'), button(page, 'Exit full screen'), button(page, 'Pinout')]) {
          expect(await usable(page, c), await c.textContent() ?? '').toBe(true);
        }

        await panel.getByRole('button', { name: 'Next' }).click();
        await expect(heading).toHaveText('Boot button');
        await button(page, 'Exit full screen').click();
        await expect(page.locator('#stage')).not.toHaveClass(/\bis-full\b/);
        expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBe(1);
        expect(await selected(page)).toBe('boot');
        // Still over the model on a wide page; back in its place under the stage on a phone. Watch out stays.
        await expect(panel).toBeVisible();
        await expect(heading).toHaveText('Boot button');
        if (isMobile) expect(await panel.evaluate((el) => !el.closest('#stage') && !!el.closest('.explore'))).toBe(true);
        else expect(await panel.evaluate((el) => !!el.closest('#stage .scene'))).toBe(true);
        await expect(page.locator('#watch')).toBeVisible();
        expect(await page.locator('[inert]').count()).toBe(0);
        expect(errors).toEqual([]);
      });

      /**
       * The part is in the middle of the room the card leaves on the canvas. On a phone, above a card over the foot:
       * across the middle, and between the canvas's top and the card's. Wide, left of a card down the right side:
       * between the canvas's left and the card's, and up and down the middle.
       */
      async function framedClearOfCard(page: Page, part: string, isMobile: boolean): Promise<void> {
        const panel = page.locator('#part-panel');
        await expect(panel).toBeVisible();
        await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.looping())).toBe(false);
        await frames(page);
        const card = await box(panel);
        const canvas = await box(page.locator('#stage canvas'));
        const p = await partAt(page, part);
        if (isMobile) {
          const open = card.y - canvas.y;
          expect(open, 'room above the card').toBeGreaterThan(100);
          expect(Math.abs(p.y - (canvas.y + open / 2)), `${part} in the middle of the room above the card, up and down`).toBeLessThan(0.12 * open);
          expect(Math.abs(p.x - (canvas.x + canvas.width / 2)), `${part} in the middle, across`).toBeLessThan(0.1 * canvas.width);
        } else {
          const open = card.x - canvas.x;
          expect(open, 'room left of the card').toBeGreaterThan(200);
          expect(Math.abs(p.x - (canvas.x + open / 2)), `${part} in the middle of the room left of the card, across`).toBeLessThan(0.12 * open);
          expect(Math.abs(p.y - (canvas.y + canvas.height / 2)), `${part} in the middle, up and down`).toBeLessThan(0.1 * canvas.height);
        }
      }

      test('in full screen a part picked on the model is framed in the middle of the room the card leaves', async ({ page, isMobile }) => {
        await page.goto(`${url}?bxtest=1`);
        await opened(page);
        await labelsOff(page);
        await goFull(page);
        const p = await partAt(page, 'usb');
        if (isMobile) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y);
        await framedClearOfCard(page, 'usb', isMobile);
      });

      test('in full screen a part opened from the page\'s address is framed clear of the card too, with reduced motion', async ({ page, isMobile }) => {
        await page.goto(`${url}?bxtest=1#part-usb`);
        await opened(page);
        await expect.poll(() => selected(page)).toBe('usb');
        await goFull(page);
        await framedClearOfCard(page, 'usb', isMobile);
      });
    });
  }

  test.describe('with the model still', () => {
    test.use({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });

    test('Escape in the card puts the part away and stays in full screen; the next Escape leaves (a wide window)', async ({ page }) => {
      await withoutBrowserFullscreen(page);
      await page.goto(`${url}?bxtest=1`);
      await opened(page);
      await labelsOff(page);
      await goFull(page);
      const p = await partAt(page, 'usb');
      await page.mouse.click(p.x, p.y);
      const panel = page.locator('#part-panel');
      await expect(panel).toBeVisible();
      // The side card, over the model.
      expect(await panel.evaluate((el) => !!el.closest('#stage .scene'))).toBe(true);
      await panel.getByRole('button', { name: 'Next' }).focus();
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
      expect(await selected(page)).toBeNull();
      await expect(page.locator('#stage')).toHaveClass(/\bis-full\b/);
      // Focus stays in the stage: the rest of the page is out of reach in full screen.
      expect(await page.evaluate(() => !!document.activeElement?.closest('#stage'))).toBe(true);
      await page.keyboard.press('Escape');
      await expect(page.locator('#stage')).not.toHaveClass(/\bis-full\b/);
    });

    test('a part picked by its label from the keyboard in full screen: Escape puts it away, the label keeps focus and the stage stays full screen; the next Escape leaves', async ({ page }) => {
      await withoutBrowserFullscreen(page);
      await page.goto(`${url}?bxtest=1`);
      await opened(page);
      await goFull(page);
      const name = (await page.locator('#stage .bx-label.on').first().textContent())!.trim();
      const label = page.locator('#stage .bx-label', { hasText: name });
      await label.focus();
      await page.keyboard.press('Enter');
      const panel = page.locator('#part-panel');
      await expect(panel.getByRole('heading', { level: 2 })).toHaveText(name);
      await expect(label).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(panel).toBeHidden();
      expect(await selected(page)).toBeNull();
      await expect(page.locator('#stage .bx-label', { hasText: name })).toBeFocused();
      await expect(page.locator('#stage')).toHaveClass(/\bis-full\b/);
      await page.keyboard.press('Escape');
      await expect(page.locator('#stage')).not.toHaveClass(/\bis-full\b/);
    });
  });

  test('five theme changes and five trips in and out of full screen leave one canvas, one viewer and one render loop', async ({ page }) => {
    test.slow(); // ten trips with the model turning, each redrawn full screen in software rendering
    const errors = errorsOf(page);
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    for (let i = 0; i < 5; i++) await page.locator('.site-header [data-theme-switch]').click();
    for (let i = 0; i < 5; i++) {
      await button(page, 'Full screen').click();
      await expect(page.locator('#stage')).toHaveClass(/\bis-full\b/);
      await page.locator('#stage [data-theme-switch]').click();
      await button(page, 'Exit full screen').click();
      await expect(page.locator('#stage')).not.toHaveClass(/\bis-full\b/);
    }
    expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBe(1);
    expect(await page.evaluate(() => window.__bxViewer!.test!.viewers())).toBe(1);
    // The idle turn is still going (nothing here touched the model): exactly one loop asks for frames.
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.loops()), { timeout: 15_000 }).toBe(1);
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.background())).toBe(
      await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--stage').trim().toLowerCase()));
    expect(errors).toEqual([]);
  });
});
