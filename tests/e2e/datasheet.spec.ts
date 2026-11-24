import { expect, test } from '@playwright/test';

test('generated datasheet has every section and stays black on white', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/boards/esp32-devkitc-v4/datasheet/');
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32-DevKitC V4' })).toBeVisible();
  for (const h of ['1 Features', '2 Limits', '3 Pin functions', '4 Parts on the board', '5 Where sources disagree', '6 Sources']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('table')).toHaveCount(6);
  await expect(page.locator('#pins table tbody tr')).toHaveCount(38);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
  await expect(page.getByRole('link', { name: 'Back to the visual page' })).toHaveAttribute('href', '/boards/esp32-devkitc-v4/');
  await expect(page.locator('main')).not.toContainText(/undefined|NaN|\{[a-z-]+\}/);
});

test('the way back opens the board page', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/datasheet/');
  await page.getByRole('link', { name: 'Back to the visual page' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32-DevKitC V4' })).toBeVisible();
});

test('the board page links to its datasheet', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await page.getByRole('link', { name: 'View generated datasheet' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/datasheet\/$/);
});
