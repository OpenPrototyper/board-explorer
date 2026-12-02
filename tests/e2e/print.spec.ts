import { expect, test } from '@playwright/test';

test('printing shows the pinout and pin lists in the light theme, without the controls', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/boards/esp32-devkitc-v4/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#stage svg .pill.pn[data-pin="io12"]').focus();
  await expect(page.locator('#bx-pop')).toBeVisible();

  await page.emulateMedia({ colorScheme: 'dark', media: 'print' });
  for (const hidden of ['.site-header', '.site-footer', '.stage-bar', '#bx-pop']) {
    await expect(page.locator(hidden)).toBeHidden();
  }
  await expect(page.locator('.kbtn:visible')).toHaveCount(0); // key buttons and "Show on board"
  await expect(page.getByRole('button', { name: 'Print pinout' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'Datasheet', exact: true })).toBeHidden();
  const look = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const row = document.querySelector('#pin-io12')!;
    return { bg: body.backgroundColor, ink: body.color, rowBreak: getComputedStyle(row).breakInside };
  });
  expect(look).toEqual({ bg: 'rgb(255, 255, 255)', ink: 'rgb(20, 33, 61)', rowBreak: 'avoid' });
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32-DevKitC V4' })).toBeVisible();
  await expect(page.locator('#stage svg.poster')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Every pin', exact: true })).toBeVisible();
  await expect(page.locator('[id^="pin-"].pn:visible')).toHaveCount(38);
});

test('a pin row prints with its warning although every row is closed', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  expect(await page.locator('#pins details[open]').count()).toBe(0);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#pin-io12 .warn')).toBeVisible();
});

test('a pin dimmed by the colour key prints at full strength', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  const pad = page.locator('#stage svg .pad.pn[data-pin="io12"]');
  const row = page.locator('#pin-io12');
  await expect(pad).toHaveAttribute('data-dim', '');
  await expect(pad).toHaveCSS('opacity', '0.14');
  await page.emulateMedia({ media: 'print' });
  await expect(pad).toHaveCSS('opacity', '1');
  await expect(row).toHaveCSS('opacity', '1');
  await expect(page.locator('#stage svg .pill.pn[data-pin="io12"]')).toHaveCSS('opacity', '1');
});

test('every row prints open: pin warnings, Watch out, parts, Sources and a community board\'s note', async ({ page }) => {
  // What differs between factories, under a community board's banner.
  await page.goto('/boards/nodemcu-esp8266/');
  const differs = page.locator('details.qrow', { has: page.locator('summary', { hasText: 'What differs between factories' }) });
  await expect(differs).not.toHaveAttribute('open', /.*/);
  await page.emulateMedia({ media: 'print' });
  await expect(differs.locator('.qrow-body')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });

  await page.goto('/boards/arduino-uno-r3/');
  expect(await page.locator('details[open]').count()).toBe(0);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#watch ~ .watch .qrow-body p').first()).toBeVisible();
  await expect(page.locator('#sources ol li').first()).toBeVisible();
  await expect(page.locator('#part-usb-chip .qrow-body').first()).toBeVisible();
  await expect(page.locator('#part-usb-chip details.sub .qrow-body').first()).toBeVisible();
  await expect(page.locator('#part-usb-chip .lead')).toBeHidden();
  await expect(page.locator('#pins > details .qrow-body')).toBeVisible();
  await expect(page.locator('.qrow-sum:visible').first()).toBeVisible();
  // No chevron is printed.
  expect(await page.locator('#sources summary').evaluate((e) => getComputedStyle(e, '::after').display)).toBe('none');
});
