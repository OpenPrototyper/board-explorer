import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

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

test('a closed pin row shows its pill, tags and what the board prints; open, its warning, then its note', async ({ page }) => {
  await page.goto(url);
  const io12 = page.locator('#pin-io12');
  // Closed: what the row starts with, and the warning kept for the click.
  await expect(io12.locator('.pill')).toBeVisible();
  await expect(io12.locator('.tag')).toContainText(['Careful']);
  await expect(io12).toContainText('printed 12');
  await expect(io12.locator('.warn')).toBeHidden();
  await io12.locator('summary').click();
  await expect(io12.locator('.warn')).toHaveText(/^\s*Read at reset\. Must be low at reset\./);
  await expect(io12.locator('.warn a.cite')).toHaveCount(3);
  const d2 = page.locator('#pin-d2');
  await d2.locator('summary').click();
  // The warning first, then the note.
  await expect(d2.locator('.more')).toHaveText(/^\s*Leave it unconnected\.[\s\S]*GPIO9\. Reserved for flash memory\.\s*$/);
  await expect(d2.locator('.warn a.cite')).toHaveCount(2);
  await expect(d2.locator('.pill')).toHaveCSS('text-decoration-line', 'line-through');
  await expect(d2.locator('.tag')).toHaveText(['Do not use']);
  await page.locator('#pin-io0 summary').click();
  await expect(page.locator('#pin-io0 .more')).toHaveText(/^\s*Read at reset\.[\s\S]*Wired to the Boot button\./);
  await expect(page.locator('#pin-io34')).toContainText(/IO34\s*printed 34/);
  for (const id of ['3v3', 'd2', 'tx']) await expect(page.locator(`#pin-${id}`)).not.toContainText('printed');
});

test('a pin with nothing more to say is a plain line with no chevron', async ({ page }) => {
  await page.goto(url);
  const gnd = page.locator('#pins .pin-row:has(.pill:text-is("GND"))').first();
  await expect(gnd).toBeVisible();
  await expect(gnd.locator('details')).toHaveCount(0);
  await expect(gnd.locator('.qrow-sum.plain')).toHaveCount(1);
  await expect(gnd.locator('.qrow-sum.plain')).toHaveCSS('cursor', 'default');
});

test('"How to read these names" holds the intro and the tag footnote, closed', async ({ page }) => {
  await page.goto('/boards/arduino-uno-r3/');
  const how = page.locator('#pins > details.qrow');
  await expect(how.locator('summary')).toHaveText('How to read these names');
  await expect(how.locator('.qrow-body')).toBeHidden();
  await how.locator('summary').click();
  await expect(how.locator('.qrow-body p')).toHaveCount(2);
});

test('a part row shows its name and a lead line; open, its details with How it works closed', async ({ page }) => {
  await page.goto('/boards/arduino-uno-r3/');
  const row = page.locator('#part-usb-chip details.qrow').first();
  await expect(row.locator('summary h3')).toHaveText('USB chip');
  await expect(row.locator('summary .lead')).toBeVisible();
  await expect(row.locator('summary .lead')).toHaveAttribute('aria-hidden', 'true');
  const body = row.locator(':scope > .qrow-body');
  await expect(body).toBeHidden();
  await row.locator('summary').first().click();
  await expect(row.locator('summary .lead')).toBeHidden();
  await expect(body).toContainText('ATMEGA16U2-MU(R)');
  await expect(body).toContainText('Package');
  await expect(row.locator('.uses .pill').first()).toBeVisible();
  const how = row.locator('details.sub', { hasText: 'How it works' });
  await expect(how).toHaveCount(1);
  await expect(how).not.toHaveAttribute('open', /.*/);
  await expect(row.locator('details.sub', { hasText: /^\s*Sources \(\d+\)/ })).toHaveCount(1);
});

test('an address naming a pin opens its row and shows it', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/#pin-io12');
  await expect(page.locator('#pin-io12 details')).toHaveAttribute('open', '');
  await expect(page.locator('#pin-io12')).toBeInViewport();
  await expect(page.locator('#pin-io12 .warn')).toBeVisible();
});

test('an address naming a source opens Sources at it', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/#source-3');
  await expect(page.locator('#sources details')).toHaveAttribute('open', '');
  await expect(page.locator('#source-3')).toBeInViewport();
});

test('an address naming a part opens its row when there is no model', async ({ page }) => {
  await page.goto('/boards/arduino-uno-r3/#part-usb-chip');
  await expect(page.locator('#part-usb-chip details').first()).toHaveAttribute('open', '');
  await expect(page.locator('#part-usb-chip')).toBeInViewport();
});

test('a board with no Watch out has no Watch out heading, and no row anywhere is empty', async ({ page }) => {
  for (const id of ['zz-test-everything', 'zz-test-shapes']) {
    await page.goto(`/boards/${id}/`);
    await expect(page.locator('#watch'), id).toHaveCount(0);
  }
  for (const id of ['zz-test-everything', 'zz-test-shapes', 'esp32-devkitc-v4']) {
    await page.goto(`/boards/${id}/`);
    const empty = await page.locator('details.qrow').evaluateAll((els) =>
      els.filter((d) => !d.querySelector(':scope > .qrow-body')?.textContent?.trim()).map((d) => d.closest('[id]')?.id ?? d.textContent!.trim().slice(0, 30)));
    expect(empty, `${id}: rows with an empty body`).toEqual([]);
  }
});

test('the colour key dims pin rows, open or closed, and a dimmed row still opens', async ({ page }) => {
  await page.goto(url);
  await page.locator('#pin-io12 summary').click(); // one open, the rest closed
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  const dimmed = await page.locator('#pins .pn:not([data-dim])').evaluateAll((els) => els.map((e) => e.id));
  const power = await page.locator('#pins .pn:not([data-dim]) .pill.c-power').count();
  expect(dimmed.length).toBeGreaterThan(0);
  expect(power).toBe(dimmed.length); // only the power pins stay lit
  await expect(page.locator('#pin-io12')).toHaveAttribute('data-dim', '');
  await expect(page.locator('#pin-io0')).toHaveAttribute('data-dim', '');
  await page.locator('#pin-io0 summary').click();
  await expect(page.locator('#pin-io0 details')).toHaveAttribute('open', '');
});

/** Text as the page shows it to a reader: citations and backticks gone, runs of space made one. */
const plain = (t: string) => t.replace(/`([^`]*)`|\{[a-z0-9]+(?:-[a-z0-9]+)*\}/g, (_m, c?: string) => c ?? '').replace(/\s+/g, ' ').replace(/ ([.,;:!?])/g, '$1').trim();

for (const id of ['arduino-uno-r3', 'nodemcu-esp8266']) {
  test(`${id}: every sentence of the data is in the page, with every row closed`, async ({ page }) => {
    const board = JSON.parse(readFileSync(`boards/${id}/board.json`, 'utf8'));
    const fields: string[] = [
      board.summary, board.pinIntro, board.tagFootnote, board.provenanceNote, board.modelNote,
      ...board.watchOuts.flatMap((w: { title: string; text: string }) => [w.title, w.text]),
      ...board.headers.flatMap((h: { pins: { warning?: { text: string }; note?: string }[] }) =>
        h.pins.flatMap((p) => [p.warning?.text, p.note])),
      ...board.parts.flatMap((p: { summary: string; body?: string[]; tryIt?: string }) => [p.summary, ...(p.body ?? []), p.tryIt]),
    ].filter((f): f is string => typeof f === 'string' && f.trim() !== '');
    await page.goto(`/boards/${id}/`);
    expect(await page.locator('details[open]').count()).toBe(0);
    // The page's words: its scripts and styles are not read, and a source number is not one of the data's words.
    const text = plain(await page.evaluate(() => {
      const copy = document.body.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('script, style, .marks').forEach((e) => e.remove());
      return copy.textContent ?? '';
    }));
    expect(fields.length).toBeGreaterThan(20);
    for (const f of fields) expect(text, `${id}: "${plain(f).slice(0, 50)}"`).toContain(plain(f));
  });
}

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
