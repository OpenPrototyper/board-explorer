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

test('Watch out titles show without their text until a row is opened', async ({ page }) => {
  await page.goto(url);
  const rows = page.locator('#watch ~ .watch .qrow');
  const n = await rows.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    await expect(rows.nth(i).locator('summary')).toBeVisible();
    await expect(rows.nth(i).locator('.qrow-body')).toBeHidden();
  }
  await rows.first().locator('summary').click();
  await expect(rows.first().locator('.qrow-body')).toBeVisible();
});

test('a source number opens Sources at its entry', async ({ page }) => {
  await page.goto(url);
  await page.locator('#watch ~ .watch .qrow summary').first().click();
  const cite = page.locator('#watch ~ .watch .qrow').first().locator('a.cite').first();
  await expect(cite).toHaveText(/^\d+$/);
  const href = await cite.getAttribute('href');
  expect(href).toMatch(/^#source-\d+$/);
  await expect(page.locator('#sources details')).not.toHaveAttribute('open', /.*/);
  await cite.click();
  await expect(page.locator('#sources details')).toHaveAttribute('open', '');
  await expect(page.locator(href!)).toBeInViewport();
});

test('a Watch out row works from the keyboard and shows the focus ring', async ({ page }) => {
  await page.goto(url);
  const summary = page.locator('#watch ~ .watch .qrow summary').first();
  await summary.focus();
  await page.keyboard.press('Tab'); // away and back, so the ring is the keyboard's
  await page.keyboard.press('Shift+Tab');
  await expect(summary).toBeFocused();
  expect(await summary.evaluate((el) => getComputedStyle(el).outlineWidth)).toBe('3px');
  await page.keyboard.press('Enter');
  await expect(summary.locator('..')).toHaveAttribute('open', '');
  await page.keyboard.press('Space');
  await expect(summary.locator('..')).not.toHaveAttribute('open', /.*/);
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

test('a pin row shows its warning, then its note, and what the board prints', async ({ page }) => {
  await page.goto(url);
  const io12 = page.locator('#pin-io12');
  await expect(io12.locator('.warn')).toHaveText(/^\s*Read at reset\. Must be low at reset\./);
  await expect(io12.locator('.warn a.cite')).toHaveCount(3);
  await expect(io12).toContainText('printed 12');
  const d2 = page.locator('#pin-d2');
  // The warning first, then the note.
  await expect(d2.locator('.note')).toHaveText(/^\s*Leave it unconnected\.[\s\S]*GPIO9\. Reserved for flash memory\.\s*$/);
  await expect(d2.locator('.warn a.cite')).toHaveCount(2);
  await expect(d2.locator('.pill')).toHaveCSS('text-decoration-line', 'line-through');
  await expect(d2.locator('.tag')).toHaveText(['Do not use']);
  await expect(page.locator('#pin-io0 .note')).toHaveText(/^\s*Read at reset\.[\s\S]*Wired to the Boot button\./);
  await expect(page.locator('#pin-io34')).toContainText(/IO34\s*printed 34/);
  for (const id of ['3v3', 'd2', 'tx']) await expect(page.locator(`#pin-${id}`)).not.toContainText('printed');
});

test('only the key buttons act as key buttons, whatever <html data-focus> holds', async ({ page }) => {
  // Before the page scripts run, <html> already carries a focus, as it does once a key button is pressed.
  await page.addInitScript(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState === 'interactive') document.documentElement.dataset.focus = 'power';
    });
  });
  await page.goto(url);
  await page.locator('h1').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(38);
  await expect(page.locator('html')).not.toHaveAttribute('aria-pressed');
  await page.locator('#stage .kbtn[data-focus="ground"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(3);
  await expect(page.locator('html')).toHaveAttribute('data-focus', 'ground');
  await expect(page.locator('html')).not.toHaveAttribute('aria-pressed');
});

test('on a phone the stage comes right after the name and maker, before the summary and key facts; wider, after them', async ({ page, isMobile }) => {
  for (const board of ['esp32-devkitc-v4', 'nodemcu-esp8266']) {
    await page.goto(`/boards/${board}/`);
    const top = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
    const bottom = async (sel: string) => {
      const b = (await page.locator(sel).first().boundingBox())!;
      return b.y + b.height;
    };
    const title = board === 'nodemcu-esp8266' ? '.community' : '.maker';
    const stage = await top('#stage');
    if (isMobile) {
      expect(stage, `${board}: under the title block`).toBeGreaterThan(await bottom(title));
      expect(stage, `${board}: above the summary`).toBeLessThan(await top('.summary'));
      // Then the summary, the key facts and the two buttons, then Watch out.
      expect(await top('.summary')).toBeLessThan(await top('.facts'));
      expect(await bottom('.actions')).toBeLessThan(await top('#watch'));
      expect(await bottom('#stage')).toBeLessThan(await top('.summary'));
    } else {
      expect(stage, board).toBeGreaterThan(await bottom('.actions'));
    }
  }
});

test('the page reads and tabs in the order it is seen: on a phone the stage before the summary, wider after; the name first', async ({ page, isMobile }) => {
  /** The page's landmarks in document order: what a screen reader reads and Tab walks, in order. */
  const order = () => page.evaluate(() => {
    const els = { name: 'h1', stage: '#stage', summary: '.summary', actions: '.actions', panel: '#part-panel', watch: '#watch' };
    return Object.entries(els).map(([k, sel]) => [k, document.querySelector(sel)!] as const)
      .sort(([, a], [, b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map(([k]) => k);
  });
  await page.goto('/boards/esp32-devkitc-v4/');
  expect(await order()).toEqual(isMobile
    ? ['name', 'stage', 'panel', 'summary', 'actions', 'watch']
    : ['name', 'summary', 'actions', 'stage', 'panel', 'watch']);
  // Tab from the maker's link goes where the eye goes next: the stage on a phone, the summary's links wider.
  await page.locator('.maker a').focus();
  await page.keyboard.press('Tab');
  const next = await page.evaluate(() => (document.activeElement?.closest('#stage') ? 'stage' : document.activeElement?.closest('.lede') ? 'lede' : document.activeElement?.tagName));
  expect(next).toBe(isMobile ? 'stage' : 'lede');
  // Turned to the other width, the order follows the layout.
  await page.setViewportSize(isMobile ? { width: 1280, height: 900 } : { width: 390, height: 844 });
  await expect.poll(order).toEqual(isMobile
    ? ['name', 'summary', 'actions', 'stage', 'panel', 'watch']
    : ['name', 'stage', 'panel', 'summary', 'actions', 'watch']);
});

test('Show on board lights only the pins a warning is about and brings the stage into view', async ({ page }) => {
  await page.goto(url);
  await page.locator('.qrow:has(.kbtn[data-focus="watch:wifi-analog"]) summary').click();
  await page.locator('.kbtn[data-focus="watch:wifi-analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(9);
  await expect(page.locator('#stage')).toBeInViewport();
});
