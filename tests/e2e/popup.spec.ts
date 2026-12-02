import { expect, test } from '@playwright/test';

const url = '/boards/esp32-devkitc-v4/';

test('pointing at a pin shows what it is', async ({ page, isMobile }) => {
  await page.goto(url);
  const pad = page.locator('#stage svg .pad.pn[data-pin="io12"]');
  if (isMobile) await pad.tap(); else await pad.hover();
  const pop = page.locator('#bx-pop');
  await expect(pop).toBeVisible();
  await expect(pop).toContainText('IO12');
  await expect(pop).toContainText('In code: 12');
  await expect(pop).toContainText('Careful');
  await expect(pop).toContainText('Analog in*');
  await expect(pop.getByRole('link', { name: 'See it in the list' })).toHaveAttribute('href', '#pin-io12');
});

test('keyboard reaches pins, Escape closes and returns focus', async ({ page }) => {
  await page.goto(url);
  const pill = (id: string) => page.locator(`#stage svg .pill.pn[data-pin="${id}"]`);
  await expect(page.locator('#stage svg .pill.pn[tabindex="0"]')).toHaveCount(1);
  await pill('3v3').focus();
  await expect(page.locator('#bx-pop')).toContainText('3V3');
  await page.keyboard.press('ArrowDown');
  await expect(pill('en')).toBeFocused();
  await expect(page.locator('#bx-pop')).toContainText('EN');
  await page.keyboard.press('ArrowRight');
  await expect(pill('io23')).toBeFocused();
  await page.keyboard.press('End');
  await expect(pill('clk')).toBeFocused();
  await pill('tx').focus();
  await expect(page.locator('#bx-pop')).toContainText('Also wired to: USB-to-UART bridge');
  await page.keyboard.press('Escape');
  await expect(page.locator('#bx-pop')).toBeHidden();
  await expect(pill('tx')).toBeFocused();
  await expect(page.locator('#stage svg .pill.pn[tabindex="0"]')).toHaveCount(1);
});

test('the pop-up stays inside a 320 px wide screen for pins at both edges', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(url);
  for (const id of ['3v3', 'clk']) {
    await page.locator(`#stage svg .pill.pn[data-pin="${id}"]`).focus();
    const box = await page.locator('#bx-pop').boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(700);
    await page.keyboard.press('Escape');
  }
});

test('pill names say when a pin needs care', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('#stage svg .pill.pn[data-pin="io12"]')).toHaveAttribute('aria-label', 'IO12, Digital, Careful');
  await expect(page.locator('#stage svg .pill.pn[data-pin="d2"]')).toHaveAttribute('aria-label', 'D2, Digital, Do not use');
});

test('one Tab into the drawing shows a visible focus ring on the pill', async ({ page }) => {
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[tabindex="0"]').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const pill = page.locator('#stage svg .pill.pn[tabindex="0"]');
  await expect(pill).toBeFocused();
  await expect(pill.locator('rect.focus')).toBeVisible();
});

test('a pin that must not be used shows its warning, not a code to type', async ({ page }) => {
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[data-pin="d2"]').focus();
  const pop = page.locator('#bx-pop');
  await expect(pop).toBeVisible();
  await expect(pop).toContainText('Do not use');
  await expect(pop).not.toContainText('In code');
  await expect(pop).toContainText('Leave it unconnected');
});

test('a tap on a pill or a pad opens the pop-up, a tap elsewhere closes it', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch only');
  await page.goto(url);
  const pop = page.locator('#bx-pop');
  await page.locator('#stage svg .pill.pn[data-pin="io23"]').tap();
  await expect(pop).toContainText('IO23');
  await page.locator('#stage svg .pad.pn[data-pin="io4"]').tap();
  await expect(pop).toContainText('IO4');
  await page.locator('h1').tap();
  await expect(pop).toBeHidden();
});

test('a tap just beside a pad opens that pin', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch only');
  await page.goto(url);
  const pad = page.locator('#stage svg .pad.pn[data-pin="io23"]');
  await pad.scrollIntoViewIfNeeded();
  const a = (await pad.boundingBox())!;
  const b = (await page.locator('#stage svg .pill.pn[data-pin="io23"]').boundingBox())!;
  // 4 px past the pad's edge, on the side away from its pill: on the board, not on any pin.
  const cx = a.x + a.width / 2;
  const cy = a.y + a.height / 2;
  const dx = cx - (b.x + b.width / 2);
  const dy = cy - (b.y + b.height / 2);
  const len = Math.hypot(dx, dy);
  const x = cx + (dx / len) * (a.width / 2 + 4);
  const y = cy + (dy / len) * (a.height / 2 + 4);
  const hit = await page.evaluate(([px, py]) => {
    const e = document.elementFromPoint(px, py);
    return { pin: !!e?.closest('.pn'), drawing: !!e?.closest('svg.poster') };
  }, [x, y]);
  expect(hit).toEqual({ pin: false, drawing: true });
  await page.touchscreen.tap(x, y);
  await expect(page.locator('#bx-pop')).toBeVisible();
  await expect(page.locator('#bx-pop .pop-head')).toContainText('IO23');
});

test('"See it in the list" is at least 44 px tall', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[data-pin="io12"]').focus();
  const box = await page.getByRole('link', { name: 'See it in the list' }).boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
});

test('there is only one pop-up and it stays hidden without a pin', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('#bx-pop')).toHaveCount(1);
  await expect(page.locator('#bx-pop')).toBeHidden();
});

test('Enter on a pin goes to its row in the pin list', async ({ page }) => {
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[tabindex="0"]').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#pin-vp')).toBeFocused();
  await expect(page.locator('#pin-vp')).toBeInViewport();
  await expect(page.locator('#bx-pop')).toBeHidden();
});

type Box = { x: number; y: number; width: number; height: number };
function expectBeside(pop: Box, pill: Box, vw: number, vh: number) {
  expect(pop.x).toBeGreaterThanOrEqual(0);
  expect(pop.y).toBeGreaterThanOrEqual(0);
  expect(pop.x + pop.width).toBeLessThanOrEqual(vw);
  expect(pop.y + pop.height).toBeLessThanOrEqual(vh);
  const overlapY = pop.y < pill.y + pill.height && pop.y + pop.height > pill.y;
  const beside = pop.x >= pill.x + pill.width - 1 || pop.x + pop.width <= pill.x + 1;
  const above = pop.y + pop.height <= pill.y + 1;
  const below = pop.y >= pill.y + pill.height - 1;
  expect((overlapY && beside) || above || below).toBe(true);
}

test('after a long jump the pop-up sits beside the pin that took focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[tabindex="0"]').focus();
  await page.keyboard.press('End');
  const pill = page.locator('#stage svg .pill.pn:focus');
  await expect(page.locator('#bx-pop')).toBeVisible();
  await page.waitForTimeout(150);
  expectBeside((await page.locator('#bx-pop').boundingBox())!, (await pill.boundingBox())!, 1280, 600);
});

test('the pop-up follows its pin when the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[data-pin="io12"]').focus();
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(300);
  const pill = page.locator('#stage svg .pill.pn[data-pin="io12"]');
  await expect(page.locator('#bx-pop')).toBeVisible();
  expectBeside((await page.locator('#bx-pop').boundingBox())!, (await pill.boundingBox())!, 1280, 900);
});

test('moving the pointer away from the pin and the pop-up hides it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'pointer only');
  await page.goto(url);
  await page.locator('#stage svg .pad.pn[data-pin="io12"]').hover();
  await expect(page.locator('#bx-pop')).toBeVisible();
  await page.mouse.move(900, 40);
  await expect(page.locator('#bx-pop')).toBeHidden();
});

test('Tab from a pill to a key button closes the pop-up', async ({ page }) => {
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[tabindex="0"]').focus();
  await expect(page.locator('#bx-pop')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('#bx-pop')).toBeHidden();
});

test('"See it in the list" opens that pin\'s row and shows it', async ({ page, isMobile }) => {
  await page.goto(url);
  const pad = page.locator('#stage svg .pad.pn[data-pin="io12"]');
  if (isMobile) await pad.tap(); else await pad.hover();
  await expect(page.locator('#pin-io12 details')).not.toHaveAttribute('open', /.*/);
  await page.locator('#bx-pop').getByRole('link', { name: 'See it in the list' }).click();
  await expect(page.locator('#pin-io12 details')).toHaveAttribute('open', '');
  await expect(page.locator('#pin-io12 .warn')).toBeInViewport();
});

test('Enter on a pin opens that pin\'s row', async ({ page }) => {
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[tabindex="0"]').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('#pin-vp')).toBeInViewport();
  await expect(page.locator('#pin-vp details')).toHaveAttribute('open', '');
});
