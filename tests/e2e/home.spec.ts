import { expect, test } from '@playwright/test';

test('home page has the approved sections and a working stage', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: "What's on your board?" })).toBeVisible();
  for (const h of ['Start with the family you know', 'Or narrow it down', 'One colour key for every board', 'Every fact links to its source']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('#stage')).toHaveAttribute('data-board', 'esp32-devkitc-v4');
  await expect(page.locator('#stage svg .pad.pn')).toHaveCount(38);
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  expect(await page.locator('#stage svg .pad.pn:not([data-dim])').count()).toBe(2);
  await page.getByRole('link', { name: 'Open this board' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/$/);
});

test('search and filters narrow the boards and can be cleared', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#boards [data-card]:visible');
  await expect(cards).toHaveCount(1);
  await page.getByLabel('Type the name printed on your board').fill('arduino');
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('No boards match. Clear the search and filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole('button', { name: 'Runs Linux' }).click();
  await expect(cards).toHaveCount(0);
  await page.getByRole('button', { name: 'Runs Linux' }).click();
  await page.getByRole('button', { name: 'Wi-Fi' }).click();
  await expect(cards).toHaveCount(1);
  await expect(page.getByText('Showing 1 of 1 boards')).toBeVisible();
});

test('Find my board goes straight to a single match', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Type the name printed on your board').fill('devkitc');
  await page.getByRole('button', { name: 'Find my board' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/$/);
});

test('Find my board with several matches says so and moves to the first one', async ({ page }) => {
  // Until a second board lands, serve the home page with a copy of the card under another id.
  await page.route('**/', async (route) => {
    const res = await route.fetch();
    const html = await res.text();
    const card = html.match(/<li class="card"[\s\S]*?<\/li>/)![0];
    const copy = card.replaceAll('esp32-devkitc-v4', 'esp32-devkitc-copy').replace('ESP32-DevKitC V4', 'ESP32-DevKitC copy');
    await route.fulfill({ response: res, body: html.replace(card, card + copy) });
  });
  await page.goto('/');
  await expect(page.locator('#boards [data-card]')).toHaveCount(2);
  await page.getByLabel('Type the name printed on your board').fill('devkitc');
  await page.getByRole('button', { name: 'Find my board' }).click();
  await expect(page.locator('#find-status')).toHaveText('2 boards match. Pick one below.');
  await expect(page.locator('#boards [data-card] a').first()).toBeFocused();
  await expect(page).toHaveURL(/\/$/);
});

test('on the home page a pin goes to its row on the board page', async ({ page }) => {
  await page.goto('/');
  await page.locator('#stage svg .pill.pn[data-pin="io12"]').focus();
  const link = page.locator('#bx-pop').getByRole('link', { name: 'See it in the list' });
  await expect(link).toHaveAttribute('href', '/boards/esp32-devkitc-v4/#pin-io12');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/#pin-io12$/);
  await expect(page.locator('#pin-io12')).toBeInViewport();
});

test('on the home page the pop-up link opens the board page at the pin', async ({ page, isMobile }) => {
  await page.goto('/');
  const pad = page.locator('#stage svg .pad.pn[data-pin="io23"]');
  if (isMobile) await pad.tap(); else await pad.hover();
  await page.locator('#bx-pop').getByRole('link', { name: 'See it in the list' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/#pin-io23$/);
  await expect(page.locator('#pin-io23')).toBeInViewport();
});

test('the colour key explains control pins too', async ({ page }) => {
  await page.goto('/');
  const control = page.locator('#key li', { hasText: 'Control' });
  await expect(control).toHaveText('ControlReset and other control pins. A plain outline.');
  await expect(control.locator('.sw.c-control')).toHaveCount(1);
});

test('family and maker pages list their boards', async ({ page }) => {
  await page.goto('/families/esp32/');
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32' })).toBeVisible();
  await expect(page.locator('[data-card]')).toHaveCount(1);
  await page.goto('/makers/espressif/');
  await expect(page.getByRole('heading', { level: 1, name: 'Espressif' })).toBeVisible();
  await expect(page.locator('[data-card]')).toHaveCount(1);
  await page.goto('/add-a-board/');
  await expect(page.getByRole('heading', { level: 1, name: 'Add a board' })).toBeVisible();
});
