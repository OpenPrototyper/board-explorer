import { expect, test } from '@playwright/test';

const url = '/boards/esp32-devkitc-v4/';

test('board page shows the approved content', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32-DevKitC V4' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View generated datasheet' })).toHaveAttribute('href', '/boards/esp32-devkitc-v4/datasheet/');
  for (const h of ['Watch out', 'Every pin', 'Parts on the board', 'Sources']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('#stage svg .pad.pn')).toHaveCount(38);
  await expect(page.locator('#stage svg .pill.pn')).toHaveCount(38);
  await expect(page.locator('[id^="pin-"].pn')).toHaveCount(38);
  await expect(page.locator('#stage .kbtn[data-focus]')).toHaveText(['Power', 'Ground', 'Digital', 'Analog in', 'Bus', 'Careful', 'Do not use']);
  await expect(page.locator('.kbtn[data-reveal]')).toHaveCount(4);
  await expect(page.locator('#pin-io12')).toContainText('Careful');
  await expect(page.locator('#pin-io12')).toContainText('Analog in*');
  await expect(page.locator('#pin-io23')).toContainText('SPI');
  await expect(page.locator('ol li[id^="source-"]')).toHaveCount(12);
  await expect(page.locator('main')).not.toContainText(/undefined|NaN|\{[a-z-]+\}/);
});

test('citations point at numbered sources', async ({ page }) => {
  await page.goto(url);
  const cite = page.locator('a.cite').first();
  const href = await cite.getAttribute('href');
  expect(href).toMatch(/^#source-\d+$/);
  await expect(page.locator(href!)).toHaveCount(1);
});

test('source links are https and open the vendor document', async ({ page }) => {
  await page.goto(url);
  const hrefs = await page.locator('ol li[id^="source-"] a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs).toHaveLength(12);
  expect(hrefs.every((h) => h.startsWith('https://'))).toBe(true);
});

const lit = (page: import('@playwright/test').Page, sel: string) =>
  page.locator(`${sel}:not([data-dim])`).count();

test('colour key lights the right pins and toggles off', async ({ page }) => {
  await page.goto(url);
  const careful = page.locator('#stage .kbtn[data-focus="careful"]');
  await careful.click();
  await expect(careful).toHaveAttribute('aria-pressed', 'true');
  expect(await lit(page, '#stage svg .pad.pn')).toBe(5);
  expect(await lit(page, '[id^="pin-"].pn')).toBe(5);
  await page.locator('#stage .kbtn[data-focus="analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(15);
  await expect(careful).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#stage .kbtn[data-focus="analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(38);
});

test('Show on board lights only the pins a warning is about and brings the stage into view', async ({ page }) => {
  await page.goto(url);
  await page.locator('.kbtn[data-focus="watch:wifi-analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(9);
  await expect(page.locator('#stage')).toBeInViewport();
});
