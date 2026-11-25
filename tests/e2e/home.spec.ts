import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// The catalogue is whatever boards/*/board.json holds, so these tests need no edit when a board is added. The home
// page lists these boards only: fixture boards (tests/fixtures) have pages but are never listed.
const repo = fileURLToPath(new URL('../../', import.meta.url));
const json = (path: string) => JSON.parse(readFileSync(repo + path, 'utf8'));
interface B { id: string; name: string; maker: string; families: string[]; aliases: string[]; filters: { wireless: string[]; logic: string; shape: string[]; core: string; armCortex: boolean; linux: boolean } }
const makers: { id: string; name: string }[] = json('src/data/makers.json');
const families: { id: string; name: string }[] = json('src/data/families.json');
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
