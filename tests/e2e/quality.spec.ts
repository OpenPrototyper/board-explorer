import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { existsSync, globSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Every board folder gives its page and its datasheet, so each new board is checked with no edit here. The fixture
// boards are built for the end-to-end run too: playwright.config.ts sets BX_FIXTURE_BOARDS=1.
const repo = fileURLToPath(new URL('../../', import.meta.url));
const boardIds = (dir: string) =>
  readdirSync(repo + dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(`${repo}${dir}/${d.name}/board.json`))
    .map((d) => d.name)
    .sort();
const boards = [...boardIds('boards'), ...boardIds('tests/fixtures/boards')];
// The list must not shrink silently (a wrong path, a renamed board.json): count the files a second way, name two boards.
const files = globSync('{boards,tests/fixtures/boards}/*/board.json', { cwd: repo });
const missing = ['esp32-devkitc-v4', 'zz-test-everything'].filter((id) => !boards.includes(id));
if (missing.length > 0 || boards.length !== files.length) {
  throw new Error(
    `quality.spec page list is wrong: ${boards.length} boards listed, ${files.length} board.json files found, ` +
      `missing ${missing.join(', ') || 'none'}`,
  );
}
const pages = [
  '/',
  '/families/esp32/',
  '/makers/espressif/',
  '/add-a-board/',
  '/legal/',
  ...boards.flatMap((id) => [`/boards/${id}/`, `/boards/${id}/datasheet/`]),
];
const widths = [320, 360, 390, 768, 1280];

// One test per page, spread over the workers: with fifty boards this file holds most of the run.
test.describe.configure({ mode: 'parallel' });

for (const path of pages) {
  test(`${path} passes the quality gates`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1:4321|data:|blob:)/.test(r.url())) problems.push(`external: ${r.url()}`); });
    const viewport = page.viewportSize()!;

    // One load per theme. Each check is soft, so a failing page reports everything wrong with it at once.
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      const response = await page.goto(path);
      expect.soft(response?.status(), `${path} status`).toBe(200);
      // Loaded (the page's scripts have run), then the web fonts and two frames, so axe and the measures see the page
      // as laid out. Not 'networkidle', which waits for half a second of quiet and times out on a busy machine.
      await page.evaluate(async () => {
        await document.fonts.ready;
        const frame = () => new Promise((done) => requestAnimationFrame(done));
        await frame();
        await frame();
      });
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect.soft(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`), `axe in ${scheme}`).toEqual([]);
      // Again with every row open (spec 12.6): what only some boards say, shown only once a row is opened. Then the
      // rows are closed again, for the measures below.
      const opened = await page.evaluate(() => {
        const closed = [...document.querySelectorAll('details')].filter((d) => !d.open);
        for (const d of closed) d.open = true;
        return closed.length;
      });
      if (opened > 0) {
        const open = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
        expect.soft(open.violations.map((v) => `${v.id}: ${v.nodes.length}`), `axe in ${scheme} with every row open`).toEqual([]);
        await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = false; }));
      }
      if (scheme === 'dark') continue;

      // Buttons and header links. Inline text links are exempt (plan 1 ruling).
      const short = await page.locator('button:visible, header a:visible').evaluateAll((els) =>
        els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent!.trim()));
      expect.soft(short, 'targets under 44 px tall').toEqual([]);

      for (const width of widths) {
        await page.setViewportSize({ width, height: 800 });
        // Two frames, so anything laid out on resize has settled before measuring.
        const over = await page.evaluate(() => new Promise<number>((done) => requestAnimationFrame(() => requestAnimationFrame(() =>
          done(document.documentElement.scrollWidth - document.documentElement.clientWidth)))));
        expect.soft(over, `sideways scroll at ${width}px`).toBe(0);
      }
      await page.setViewportSize(viewport);
    }
    expect(problems, 'console errors, failed or external requests').toEqual([]);
  });
}

test('reduced motion removes transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/boards/esp32-devkitc-v4/');
  const d = await page.locator('#stage svg .pad.pn').first().evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(d).toBe('0s');
});

test('with one row of each kind open, the page has no axe violations', async ({ page }) => {
  await page.goto('/boards/arduino-uno-r3/');
  await page.locator('#watch ~ .watch .qrow summary').first().click();
  await page.locator('#pins .pin-row:has(details) summary').first().click();
  const part = page.locator('#parts li').first();
  await part.locator('summary').first().click();
  await part.locator('details.sub summary').first().click();
  await page.locator('#sources summary').click();
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test('with every row open, the Nucleo F446RE page does not scroll sideways at 320 px', async ({ page }) => {
  await page.goto('/boards/nucleo-f446re/');
  await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  await page.setViewportSize({ width: 320, height: 800 });
  const over = await page.evaluate(() => new Promise<number>((done) => requestAnimationFrame(() => requestAnimationFrame(() =>
    done(document.documentElement.scrollWidth - document.documentElement.clientWidth)))));
  expect(over).toBe(0);
});
