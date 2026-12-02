import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('board page is complete without JavaScript', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await expect(page.locator('#stage svg .pill.pn')).toHaveCount(38);
  await expect(page.locator('#stage svg .pill.pn').first()).toContainText('3V3');
  await expect(page.locator('[id^="pin-"].pn')).toHaveCount(38);
  await expect(page.getByRole('heading', { name: 'Sources', exact: true })).toBeVisible();
  await expect(page.locator('.kbtn:visible')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Print this pinout' })).toBeHidden();
  await expect(page.getByRole('button', { name: /Switch to/ })).toBeHidden();
  // The 3D stage needs JavaScript: the drawing is the stage, with no canvas, view switch, Labels button or hint.
  await expect(page.locator('#stage svg.poster')).toBeVisible();
  expect((await page.locator('#stage svg.poster').boundingBox())!.width).toBeGreaterThan(200);
  await expect(page.locator('#stage canvas')).toHaveCount(0);
  for (const control of ['.views', '[data-labels]', '.hint']) {
    await expect(page.locator(`#stage ${control}`)).toHaveCount(1); // in the page, so hiding it is what is tested
    await expect(page.locator(`#stage ${control}`)).toBeHidden();
  }
});

test('Watch out and Sources rows open without JavaScript', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  const row = page.locator('#watch ~ .watch .qrow').first();
  await expect(row.locator('.qrow-body')).toBeHidden();
  await row.locator('summary').click();
  await expect(row.locator('.qrow-body p')).toBeVisible();
  const sources = page.locator('#sources details');
  await expect(sources.locator('ol')).toBeHidden();
  await sources.locator('summary').click();
  await expect(sources.locator('ol li')).toHaveCount(12);
});

test('a pin row and a part row open without JavaScript', async ({ page }) => {
  await page.goto('/boards/arduino-uno-r3/');
  const pin = page.locator('#pins .pin-row:has(details)').first();
  await expect(pin.locator('.qrow-body')).toBeHidden();
  await pin.locator('summary').click();
  await expect(pin.locator('.qrow-body')).toBeVisible();
  const part = page.locator('#parts li').first();
  await expect(part.locator('.qrow-body').first()).toBeHidden();
  await part.locator('summary').first().click();
  await expect(part.locator('.qrow-body').first()).toBeVisible();
  await expect(page.locator('#parts button[data-part]').first()).toBeHidden();
});
