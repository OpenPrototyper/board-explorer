import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { ViewerHandle } from '../../src/viewer/index';

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

// The catalogue is whatever boards/*/board.json holds, so these tests need no edit when a board is added. The home
// page lists these boards only: fixture boards (tests/fixtures) have pages but are never listed.
const repo = fileURLToPath(new URL('../../', import.meta.url));
const json = (path: string) => JSON.parse(readFileSync(repo + path, 'utf8'));
interface B { id: string; name: string; maker: string; families: string[]; aliases: string[]; filters: { wireless: string[]; logic: string; shape: string[]; core: string; armCortex: boolean; linux: boolean } }
const makers: { id: string; name: string }[] = json('src/data/makers.json');
const families: { id: string; name: string; blurb: string; picture?: string }[] = json('src/data/families.json');
const blurbs: Record<string, string> = Object.fromEntries(families.map((f) => [f.id, f.blurb]));
const catalogue: B[] = readdirSync(repo + 'boards', { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => json(`boards/${d.name}/board.json`) as B)
  .sort((a, b) => a.id.localeCompare(b.id));
const total = catalogue.length;

// What the search box looks through (src/lib/catalog.ts): name, maker, aliases, core and families, every word of the query.
const haystack = (b: B) =>
  [b.name, makers.find((m) => m.id === b.maker)!.name, ...b.aliases, b.filters.core, ...b.families].join(' ').toLowerCase();
const matching = (query: string) => catalogue.filter((b) => query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => haystack(b).includes(w)));
const filterIds = (b: B) => [
  ...b.filters.wireless,
  ...(b.filters.logic === '5' ? ['logic-5v'] : []),
  ...(b.filters.shape.includes('breadboard') ? ['breadboard'] : []),
  ...(b.filters.linux ? ['linux'] : []),
  ...(b.filters.armCortex ? ['arm-cortex'] : []),
];
const filterLabels: Record<string, string> = {
  wifi: 'Wi-Fi', bluetooth: 'Bluetooth', 'logic-5v': '5 V logic', breadboard: 'Fits a breadboard', linux: 'Runs Linux', 'arm-cortex': 'ARM Cortex',
};
// A family name (lower case, one word) that some boards carry and some do not.
const words = () => [...new Set(catalogue.flatMap((b) => [...b.families, b.maker, ...b.name.toLowerCase().split(/[^a-z0-9]+/)]).filter((w) => w.length > 2))];
function narrowingWord(): string {
  const w = words().find((x) => matching(x).length > 0 && matching(x).length < total);
  if (!w) throw new Error('the catalogue has no word that narrows the boards');
  return w;
}
function severalMatchWord(): string {
  const w = words().find((x) => matching(x).length >= 2 && matching(x).length < total);
  if (!w) throw new Error('the catalogue has no word that matches several boards');
  return w;
}
function singleMatchQuery(): { text: string; id: string } {
  const b = catalogue.find((x) => matching(x.name).length === 1);
  if (!b) throw new Error('no board name matches only itself');
  return { text: b.name, id: b.id };
}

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

test('each family tile shows a picture of one of our boards, in the theme, and not the blurb', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const tiles = page.locator('#families .tiles > li');
  await expect(tiles).toHaveCount(families.length);
  const pictured = families.filter((f) => catalogue.some((b) => b.families.includes(f.id)));
  expect(pictured.length).toBe(11);
  const pictureOf = (id: string) => families.find((f) => f.id === id)!.picture!;
  const check = async (suffix: string) => {
    for (const f of pictured) {
      const tile = page.locator('#families .tile', { has: page.locator(`img[src$="/pictures/${pictureOf(f.id)}-light.webp"]`) });
      const img = tile.locator('img:visible');
      await expect(img, `${f.id} in ${suffix}`).toHaveCount(1);
      await expect(img).toHaveAttribute('src', new RegExp(`/pictures/${pictureOf(f.id)}-${suffix}\\.webp$`));
      await img.scrollIntoViewIfNeeded(); // loading="lazy": it loads when near the screen
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth), `${f.id} ${suffix} loaded`).toBeGreaterThan(0);
      await expect(tile).not.toContainText(blurbs[f.id]);
    }
  };
  await check('light');
  const switcher = page.locator('.site-header [data-theme-switch]:visible').first();
  await switcher.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await check('dark');
  const srcs = await page.locator('#families img').evaluateAll((l) => l.map((i) => i.getAttribute('alt')));
  expect(srcs.length).toBe(pictured.length * 2);
  expect(srcs.every((a) => a === '')).toBe(true);
});

test('each board card shows a picture of the board, in the theme, and it is not a second stop for Tab', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const cards = page.locator('#boards [data-card]');
  await expect(cards).toHaveCount(total);
  const check = async (suffix: string) => {
    for (const b of catalogue) {
      const card = page.locator(`#boards [data-card][data-id="${b.id}"]`);
      const img = card.locator('img:visible');
      await expect(img, `${b.id} in ${suffix}`).toHaveCount(1);
      await expect(img).toHaveAttribute('src', `/pictures/${b.id}-${suffix}.webp`);
      await expect(img).toHaveAttribute('alt', '');
      await img.scrollIntoViewIfNeeded(); // loading="lazy": it loads when near the screen
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth), `${b.id} ${suffix} loaded`).toBeGreaterThan(0);
      const link = card.locator('a:has(img)');
      await expect(link).toHaveAttribute('href', `/boards/${b.id}/`);
      await expect(link).toHaveAttribute('tabindex', '-1');
      await expect(link).toHaveAttribute('aria-hidden', 'true');
    }
  };
  await check('light');
  await page.locator('.site-header [data-theme-switch]:visible').first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await check('dark');
  // The name is the one link in the Tab order.
  expect(await cards.first().locator('a:not([tabindex="-1"])').count()).toBe(1);
});

test('a card the search hides never downloads its picture', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const asked: string[] = [];
  page.on('request', (r) => { const m = /\/pictures\/(.+)-(?:light|dark)\.webp$/.exec(r.url()); if (m) asked.push(m[1]); });
  await page.goto('/');
  // Search before anyone scrolls: only the cards near the top (within the browser's lazy-load distance, at most 3000 px
  // below the screen) may have loaded a picture by now. Eager images would have fetched every card's.
  const NEAR = 3000;
  const word = narrowingWord();
  const keep = new Set(matching(word).map((b) => b.id));
  const depth: Record<string, number> = await page.evaluate(() => Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>('#boards [data-card]')].map((c) => [c.dataset.id!, c.getBoundingClientRect().top + scrollY])));
  await page.getByLabel('Type the name printed on your board').fill(word);
  await expect(page.locator('#boards [data-card]:visible')).toHaveCount(keep.size);
  // Then look at the whole page, top to bottom.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForLoadState('networkidle');
  // A board that a family tile pictures is fetched for that tile, so it says nothing about its card.
  const tiled = new Set(families.map((f) => f.picture));
  const far = catalogue.filter((b) => !keep.has(b.id) && !tiled.has(b.id) && depth[b.id] > page.viewportSize()!.height + NEAR);
  expect(far.length, 'some hidden card sits far below the top').toBeGreaterThan(0);
  expect(asked.filter((id) => far.some((b) => b.id === id)), 'pictures fetched for hidden cards').toEqual([]);
  // The cards that are shown did load theirs.
  for (const img of await page.locator('#boards [data-card]:visible img:visible').all()) {
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  }
});

test('search and filters narrow the boards and can be cleared', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#boards [data-card]:visible');
  const search = page.getByLabel('Type the name printed on your board');
  await expect(cards).toHaveCount(total);
  await expect(page.getByText(`Showing ${total} of ${total} boards`)).toBeVisible();

  // A word that no board carries finds nothing; clearing brings every board back.
  await search.fill('zzqx-no-such-board');
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('No boards match. Clear the search and filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(cards).toHaveCount(total);

  // A real word narrows to exactly the boards that carry it, fewer than all of them.
  const word = narrowingWord();
  await search.fill(word);
  await expect(cards).toHaveCount(matching(word).length);
  expect(matching(word).length).toBeLessThan(total);
  await expect(page.getByText(`Showing ${matching(word).length} of ${total} boards`)).toBeVisible();
  await search.fill('');
  await expect(cards).toHaveCount(total);

  // Each filter shows exactly the boards that have it (none is fine), and a second click lifts it.
  for (const [id, label] of Object.entries(filterLabels)) {
    const want = catalogue.filter((b) => filterIds(b).includes(id)).length;
    await page.getByRole('button', { name: label }).click();
    await expect(cards, `filter ${label}`).toHaveCount(want);
    await expect(page.getByText(`Showing ${want} of ${total} boards`)).toBeVisible();
    await page.getByRole('button', { name: label }).click();
    await expect(cards).toHaveCount(total);
  }
});

test('Find my board goes straight to a single match', async ({ page }) => {
  const query = singleMatchQuery();
  await page.goto('/');
  await page.getByLabel('Type the name printed on your board').fill(query.text);
  await page.getByRole('button', { name: 'Find my board' }).click();
  await expect(page).toHaveURL(new RegExp(`/boards/${query.id}/$`));
});

test('Find my board with several matches says so and moves to the first one', async ({ page }) => {
  const word = severalMatchWord();
  const n = matching(word).length;
  await page.goto('/');
  await page.getByLabel('Type the name printed on your board').fill(word);
  await page.getByRole('button', { name: 'Find my board' }).click();
  await expect(page.locator('#find-status')).toHaveText(`${n} boards match. Pick one below.`);
  await expect(page.locator('#boards [data-card]:visible a').first()).toBeFocused();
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
  for (const f of families) {
    const ids = catalogue.filter((b) => b.families.includes(f.id)).map((b) => b.id);
    if (ids.length === 0) continue; // a family with no board has no page
    await page.goto(`/families/${f.id}/`);
    await expect(page.getByRole('heading', { level: 1, name: f.name, exact: true })).toBeVisible();
    await expect(page.locator('[data-card]'), `family ${f.id}`).toHaveCount(ids.length);
    for (const id of ids) await expect(page.locator(`[data-card] a[href="/boards/${id}/"]`).first()).toBeVisible();
  }
  for (const m of makers) {
    const ids = catalogue.filter((b) => b.maker === m.id).map((b) => b.id);
    if (ids.length === 0) continue;
    await page.goto(`/makers/${m.id}/`);
    await expect(page.getByRole('heading', { level: 1, name: m.name, exact: true })).toBeVisible();
    await expect(page.locator('[data-card]'), `maker ${m.id}`).toHaveCount(ids.length);
    for (const id of ids) await expect(page.locator(`[data-card] a[href="/boards/${id}/"]`).first()).toBeVisible();
  }
  await page.goto('/add-a-board/');
  await expect(page.getByRole('heading', { level: 1, name: 'Add a board' })).toBeVisible();
});

/*
 * The home page's stage with the model drawn: these run in the `webgl` project (tag @webgl), with software WebGL. It
 * mounts the same viewer as a board page, for the featured board.
 */
test.describe('with the 3D model', { tag: '@webgl' }, () => {
  test.use({ reducedMotion: 'reduce' });

  function errorsOf(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    return errors;
  }

  async function opened(page: Page): Promise<void> {
    await expect(page.locator('#stage')).toHaveClass(/\bhas-3d\b/, { timeout: 30_000 });
    await expect(page.locator('#stage .stage-3d canvas')).toHaveCount(1);
    await page.evaluate(async () => {
      await document.fonts.ready;
      const frame = () => new Promise((done) => requestAnimationFrame(done));
      await frame();
      await frame();
    });
  }

  test('the stage draws the featured board in 3D, goes full screen, and still links to its page', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto('/?bxtest=1');
    await opened(page);
    const stage = page.locator('#stage');
    await expect(stage).toHaveAttribute('data-board', 'esp32-devkitc-v4');
    await expect(stage).toHaveAttribute('data-view', '3d');
    await expect(page.getByRole('group', { name: 'View' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open this board' })).toHaveAttribute('href', '/boards/esp32-devkitc-v4/');

    await page.getByRole('button', { name: 'Full screen', exact: true }).click();
    await expect(stage).toHaveClass(/\bis-full\b/);
    await expect.poll(async () => (await stage.locator('canvas').boundingBox())!.width).toBeGreaterThanOrEqual(1280 - 24 - 2);
    await page.getByRole('button', { name: 'Exit full screen', exact: true }).click();
    await expect(stage).not.toHaveClass(/\bis-full\b/);
    expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBe(1);

    await page.getByRole('link', { name: 'Open this board' }).click();
    await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/$/);
    expect(errors).toEqual([]);
  });

  test('a tap on a part shows it on the model and the status line names it; a tap on empty stage lets it go', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto('/?bxtest=1');
    await opened(page);
    const labels = page.getByRole('button', { name: 'Labels', exact: true });
    if ((await labels.getAttribute('aria-pressed')) === 'true') await labels.click();
    await page.mouse.move(0, 0);
    const at = (what: { part: string }) => page.evaluate((id) => {
      const p = window.__bxViewer!.project(id)!;
      const r = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
      return { x: r.left + p.x, y: r.top + p.y, visible: p.visible };
    }, what);
    const usb = await at({ part: 'usb' });
    expect(usb.visible).toBe(true);
    await page.mouse.click(usb.x, usb.y);
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.selected())).toBe('usb');
    await expect(page.locator('#stage .part-status')).toHaveText('Micro-USB port selected');
    // The home page has no panel to show the part in, and its address does not change.
    expect(await page.evaluate(() => location.hash)).toBe('');
    // With the labels off, the picked part's label still names it on the model, and it alone.
    const shown = page.locator('#stage .bx-label.on');
    await expect(shown).toHaveCount(1);
    await expect(shown).toHaveAttribute('data-part', 'usb');
    await expect(shown).toBeVisible();
    await expect(labels).toHaveAttribute('aria-pressed', 'false');

    const corner = await page.locator('#stage canvas').boundingBox();
    await page.mouse.click(corner!.x + 24, corner!.y + 24);
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.selected())).toBeNull();
    await expect(page.locator('#stage .part-status')).toHaveText('');
    await expect(shown).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
