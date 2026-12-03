import { expect, test } from '@playwright/test';

test('theme follows the device, switches, and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Switch to dark' })).toBeVisible();
});

test('without matchMedia the theme switch still says what it does and still switches', async ({ page }) => {
  // An old or stripped-down browser: the head script already guards for it, and so must the switch.
  await page.addInitScript(() => { Object.defineProperty(window, 'matchMedia', { value: undefined, configurable: true }); });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.locator('.site-header').getByRole('button', { name: 'Switch to dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
});

test('a corrupt stored theme falls back to the device setting', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bx-theme', 'banana'));
  await page.emulateMedia({ colorScheme: 'light' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(errors).toEqual([]);
});

test('the footer claims no licence', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-footer p')).toHaveText("Each board is one data file, checked against the maker's own documents.");
});

test('the footer credits Open Prototype with a link to its page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-footer').getByRole('link', { name: 'Made by Open Prototype' })).toHaveAttribute('href', 'https://links.openprototype.dev/');
});

test('the legal page carries the trademark notices and the three.js licence', async ({ page }) => {
  await page.goto('/');
  await page.locator('.site-footer').getByRole('link', { name: 'Legal' }).click();
  await expect(page).toHaveURL(/\/legal\/$/);
  await expect(page.getByText('Raspberry Pi is a trademark of Raspberry Pi Ltd.')).toBeVisible();
  await expect(page.getByText('No board maker made, endorsed or sponsors it.')).toBeVisible();
  await expect(page.locator('pre')).toContainText('three.js authors');
  await expect(page.locator('pre')).toContainText('Permission is hereby granted');
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/OpenPrototyper/board-explorer');
});

test('the chip logo is in the header, and every icon the page names loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-header .mark svg rect')).toHaveCount(7);
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((ls) => ls.map((l) => (l as HTMLLinkElement).href));
  expect(icons.length).toBe(3);
  for (const href of icons) expect((await page.request.get(href)).status(), href).toBe(200);
});

test('a shared link gets a large preview card whose image is on this site', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Board Explorer/);
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toBe('https://board-explorer.vercel.app/og.png');
  expect((await page.request.get('/og.png')).status()).toBe(200);
});

test('header links and wordmark are present', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Board Explorer' })).toBeVisible();
  for (const name of ['Boards', 'Families', 'Colour key', 'Add a board']) {
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })).toBeVisible();
  }
});
