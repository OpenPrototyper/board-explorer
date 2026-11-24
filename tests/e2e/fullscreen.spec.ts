import { expect, test, type Page } from '@playwright/test';

const url = '/boards/esp32-devkitc-v4/';

// iPhone Safari has no full screen for elements, and a refused request leaves the page the same way: CSS mode only.
const withoutBrowserFullscreen = (page: Page) =>
  page.addInitScript(() => { delete (Element.prototype as Partial<Element>).requestFullscreen; });

test('the stage fills the window and comes back to the same place', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await page.evaluate(() => window.scrollTo(0, 300));
  const before = await page.evaluate(() => window.scrollY);
  await page.getByRole('button', { name: 'Full screen', exact: true }).click();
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
  await page.getByRole('button', { name: 'Full screen', exact: true }).click();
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
  await page.getByRole('button', { name: 'Full screen', exact: true }).click();
  const pad = page.locator('#stage svg .pad.pn[data-pin="io34"]');
  if (isMobile) await pad.tap(); else await pad.hover();
  await page.locator('#bx-pop').getByRole('link', { name: 'See it in the list' }).click();
  await expect(page.locator('#stage')).not.toHaveClass(/is-full/);
  await expect(page).toHaveURL(/#pin-io34$/);
  await expect(page.locator('#pin-io34')).toBeFocused();
  await expect(page.locator('#pin-io34')).toBeInViewport();
});
