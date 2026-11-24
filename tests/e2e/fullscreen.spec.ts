import { expect, test } from '@playwright/test';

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
