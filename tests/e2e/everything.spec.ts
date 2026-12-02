import { expect, test } from '@playwright/test';

// The fixture board (tests/fixtures/boards), built only for these tests: every header arrangement, a community design.
const url = '/boards/zz-test-everything/';

test('community banner, callouts and unconnected pins render', async ({ page }) => {
  await page.goto('/boards/zz-test-everything/');
  await expect(page.locator('aside.community')).toContainText('No single maker stands behind this board');
  await expect(page.locator('#stage svg .callout')).toHaveCount(5);
  await expect(page.locator('#stage svg .mark')).toHaveCount(5);
  // Underside pads are outlined on the board too, with their own dashes and the word "underside".
  await expect(page.locator('#stage svg .mark.underside')).toHaveCount(1);
  await expect(page.locator('#stage svg .mark.underside text')).toHaveText('TP (underside)');
  const dashes = await page.locator('#stage svg .mark rect').evaluateAll((els) => els.map((e) => getComputedStyle(e).strokeDasharray));
  expect(new Set(dashes.slice(0, 4)).size).toBe(1);
  expect(dashes[4]).not.toBe(dashes[0]);
  const pills = await page.locator('#stage svg .pill.pn').evaluateAll((els) => els.map((e) => e.getAttribute('data-pin')));
  expect(new Set(pills).size).toBe(pills.length);
  await expect(page.locator('[id^="pin-"].pn')).toHaveCount(pills.length);
  await expect(page.locator('main')).toContainText('Not connected');
  await expect(page.locator('main')).not.toContainText(/undefined|NaN|\{[a-z-]+\}/);
});
test('the fixture board is not listed anywhere', async ({ page }) => {
  for (const path of ['/', '/families/fpga/']) {
    await page.goto(path);
    await expect(page.locator('a[href*="zz-test-"]')).toHaveCount(0);
  }
});
// Console errors, sideways scroll, axe and 44 px targets for this board and its datasheet: quality.spec.ts.
test('the banner sits under the "made by" line, with the exact words and the note', async ({ page }) => {
  await page.goto(url);
  const banner = page.locator('.titlerow + aside.community[role="note"][aria-label="Community design"]');
  await expect(banner).toHaveCount(1);
  await expect(banner).toContainText(
    'Community design. No single maker stands behind this board. Factories copy it and change it, so the board in your hand may differ from this page. Every fact here still links to where it came from.',
  );
  await expect(banner).toContainText('Made up for tests. Copies of a community board differ between factories.');
  await expect(banner.locator('svg[aria-hidden="true"]')).toHaveCount(1);
  await page.goto('/boards/esp32-devkitc-v4/');
  await expect(page.locator('aside.community')).toHaveCount(0);
});

test('the generated datasheet says it is a community design', async ({ page }) => {
  await page.goto(`${url}datasheet/`);
  await expect(page.locator('dl.facts dt:text-is("Design") + dd')).toHaveText('Community design');
});

test('callouts are titled and hold each pin once, in order', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('#stage svg .callout .callout-title')).toHaveText([
    'J3: Expansion block',
    'J4: End row',
    'J5: Inner row',
    'E1: Edge connector',
    'TP: Test pads (underside)',
  ]);
  // Underside pads are not on the board drawing; their pins are only in the callout.
  await expect(page.locator('#stage svg .pad.pn[data-pin^="tp-"]')).toHaveCount(0);
  await expect(page.locator('#stage svg .callout .pill.pn[data-pin^="tp-"]')).toHaveCount(3);
  await expect(page.locator('#stage svg .callout').nth(0).locator('.pill.pn')).toHaveCount(10);
  await expect(page.locator('#stage svg .callout').nth(0).locator('.no')).toHaveText(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  await expect(page.locator('#stage svg .hole')).toHaveCount(2);
  // An unconnected pin is drawn like a control pin, and has no colour-key button.
  await expect(page.locator('#stage svg .pill.pn.c-nc[data-pin="j1-9"]')).toHaveAttribute('aria-label', 'NC, Not connected');
  await expect(page.locator('#stage svg .pad.pn.c-nc[data-pin="j1-9"]')).toHaveCount(1);
  await expect(page.locator('#pin-j1-9 .tag')).toHaveText(['Not connected']);
  await expect(page.locator('#stage .kbtn[data-focus]')).toHaveText(['Power', 'Ground', 'Digital', 'Analog in', 'Bus', 'Careful']);
});

test('a header numbered from 21 shows 21 onwards in the drawing, the pin list and the datasheet', async ({ page }) => {
  const from21 = ['21', '22', '23', '24', '25', '26'];
  await page.goto(url);
  await expect(page.locator('#stage svg .callout[aria-label="J5: Inner row"] .no')).toHaveText(from21);
  await expect(page.locator('#pins [id^="pin-j5-"] .no')).toHaveText(from21);
  await expect(page.locator('#pins [id^="pin-j1-"] .no').first()).toHaveText('1');
  await page.goto(`${url}datasheet/`);
  const j5 = page.locator('#pins h3:text("Header J5") + * tbody tr');
  await expect(j5.locator('td:first-child')).toHaveText(from21);
});

test('a callout pill opens its pop-up and dims with the colour key', async ({ page }) => {
  await page.goto(url);
  await page.locator('#stage svg .pill.pn[data-pin="j3-3"]').focus();
  await expect(page.locator('#bx-pop')).toContainText('Read at reset.');
  await page.keyboard.press('Escape');
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  await expect(page.locator('#stage svg .pill.pn[data-pin="j3-1"]')).not.toHaveAttribute('data-dim');
  await expect(page.locator('#stage svg .pill.pn[data-pin="j3-2"]')).toHaveAttribute('data-dim', '');
  await expect(page.locator('#stage svg .pill.pn[data-pin="tp-1"]')).toHaveAttribute('data-dim', '');
});

test('the keyboard walks callouts as headers, in header order', async ({ page }) => {
  await page.goto(url);
  const pill = (id: string) => page.locator(`#stage svg .pill.pn[data-pin="${id}"]`);
  await expect(page.locator('#stage svg .pill.pn[tabindex="0"]')).toHaveCount(1);
  await expect(pill('j1-1')).toHaveAttribute('tabindex', '0');
  await pill('j2-1').focus();
  await page.keyboard.press('ArrowRight'); // J2 -> J3, the first callout
  await expect(pill('j3-1')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(pill('j3-2')).toBeFocused();
  await page.keyboard.press('ArrowRight'); // J3 -> J4, same position
  await expect(pill('j4-2')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(pill('j3-2')).toBeFocused();
  await page.keyboard.press('End');
  await expect(pill('j3-10')).toBeFocused();
  await page.keyboard.press('ArrowRight'); // clamped to J4's last pin
  await expect(pill('j4-4')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(pill('j4-1')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(pill('j4-1')).toBeFocused();
  await pill('j1-1').focus();
  await page.keyboard.press('ArrowLeft'); // wraps round to the last header, the underside pads
  await expect(pill('tp-1')).toBeFocused();
  await expect(page.locator('#stage svg .pill.pn[tabindex="0"]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.locator('#pin-tp-1')).toBeFocused();
});

test('mark labels carry a halo in the board colour, so they read over parts: both themes, on screen and in print', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const media of ['screen', 'print'] as const) {
      await page.emulateMedia({ colorScheme, media });
      await page.goto(url);
      const mask = await page.locator('#stage svg .pcb').evaluate((e) => getComputedStyle(e).fill);
      const halos = await page.locator('#stage svg .mark text').evaluateAll((els) =>
        els.map((e) => {
          const s = getComputedStyle(e);
          return [s.paintOrder, s.stroke, s.strokeWidth, s.strokeLinejoin].join(' | ');
        }),
      );
      expect(halos).toEqual(Array(5).fill(`stroke | ${mask} | 0.35px | round`));
    }
  }
});
