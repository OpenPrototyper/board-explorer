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
