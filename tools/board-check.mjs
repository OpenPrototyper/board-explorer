// npm run board:check -- <id>
// Validates, builds, previews and saves screenshots into .board-check/<id>/. Exits non-zero on any failure,
// console error, page that does not answer 200, or board page whose 3D model is not drawn. One run at a time: every
// run builds into the same dist/.
// Besides each page whole and its stage, it saves the stage in each view the 3D model offers (3D, Pinout and, where
// the board has one, Underside) in the light theme at 1280 px and the dark theme at 390 px: model-<view>-<width>-<theme>.png,
// and with the first part that has a shape selected: model-part-<width>-<theme>.png.
// A model counts as drawn when pixels are on the canvas, not when the stage says so.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { releaseLock, takeLock } from './board-lock.mjs';

// Same pattern as ID_PATTERN in src/schema/board.ts.
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const id = process.argv[2];
if (!id || id.startsWith('--')) {
  console.error('usage: npm run board:check -- <id>');
  process.exit(2);
}
if (!ID_PATTERN.test(id)) {
  console.error(`"${id}" is not a board id: use lowercase letters, digits and single hyphens, as in esp32-devkitc-v4`);
  process.exit(2);
}
// The lock (tools/board-lock.mjs): a file only one run can create, holding that run's process id. It goes however
// this run ends: done, failed, thrown or stopped (Ctrl+C or a kill), through the exit handler, which also stops the
// preview server. A run killed outright (SIGKILL) cannot remove it: a lock whose process no longer runs is taken
// over, with a warning. BX_CHECK_LOCK moves it (the tests use a temporary one).
const lock = resolve(process.env.BX_CHECK_LOCK ?? join('.board-check', '.lock'));
mkdirSync(dirname(lock), { recursive: true });
if (!takeLock(lock)) {
  console.error('board:check is already running (one at a time)');
  console.error(`If no other run is going, remove ${lock} and try again.`);
  process.exit(1);
}
// Only this run's own lock is removed.
const release = () => {
  try {
    releaseLock(lock);
  } catch {}
};
let server;
process.on('exit', () => {
  server?.kill();
  release();
});
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));

const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }).status === 0;

if (!run('node', ['tools/board-validate.mjs', id])) process.exit(1);
if (!run('npx', ['astro', 'build'])) process.exit(1);

const free = (port) =>
  new Promise((ok) => {
    const s = createServer();
    s.once('error', () => ok(false));
    s.listen(port, '127.0.0.1', () => s.close(() => ok(true)));
  });
let port = 4330;
while (!(await free(port))) port++;

const out = resolve('.board-check', id);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

server = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', String(port)], { stdio: 'ignore' });
let failed = false;
try {
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(base + '/')).ok) break;
    } catch {}
    if (i > 100) throw new Error('preview server did not start');
    await new Promise((r) => setTimeout(r, 200));
  }
  // Software WebGL (SwiftShader), as the end-to-end tests draw the model, so it draws on a machine without a GPU.
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // The stage's views, as its buttons name them (src/components/board/Stage.astro).
  const VIEWS = [['3d', '3d'], ['top', 'pinout'], ['underside', 'underside']];
  // The share of the canvas that must be drawn: the same as DRAWN in tests/e2e/every-board.spec.ts.
  const DRAWN = 0.03;
  const modelShots = new Set(['light-1280', 'dark-390']);
  try {
    const pages = [['board', `/boards/${id}/`], ['datasheet', `/boards/${id}/datasheet/`]];
    for (const theme of ['light', 'dark']) {
      for (const width of [1280, 390]) {
        // Reduced motion for the views of the model: no idle turn, every camera move instant, so each is the view itself.
        const shots = modelShots.has(`${theme}-${width}`);
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, ...(shots ? { reducedMotion: 'reduce' } : {}) });
        await ctx.addInitScript((t) => {
          try { localStorage.setItem('bx-theme', t); } catch {}
        }, theme);
        for (const [name, path] of pages) {
          const page = await ctx.newPage();
          const errors = [];
          page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
          page.on('pageerror', (e) => errors.push(String(e)));
          // ?bxtest=1 puts the viewer's test hooks on window, so the canvas's pixels can be counted.
          const res = await page.goto(base + path + (name === 'board' ? '?bxtest=1' : ''), { waitUntil: 'networkidle' });
          const status = res?.status();
          if (status !== 200) {
            console.error(`${path} (${width}px, ${theme}) answered ${status ?? 'nothing'}, not 200`);
            failed = true;
          }
          const file = `${name}-${width}-${theme}.png`;
          await page.screenshot({ path: resolve(out, file), fullPage: true });
          if (name === 'board') {
            const stage = page.locator('#stage');
            if (await stage.count()) await stage.screenshot({ path: resolve(out, `stage-${width}-${theme}.png`) });
            if (shots && (await stage.count())) {
              await stage.scrollIntoViewIfNeeded();
              const classed = await page.waitForSelector('#stage.has-3d', { timeout: 30_000 }).then(() => true, () => false);
              // Drawn means pixels: the class says only that the viewer mounted, and a model whose geometry went NaN
              // leaves it set over a blank canvas (the same test as tests/e2e/every-board.spec.ts).
              const share = classed
                ? await page.evaluate(() => window.__bxViewer?.test?.drawn() ?? 0).catch(() => 0)
                : 0;
              const drawn = share >= DRAWN;
              if (!drawn) {
                console.error(`${path} (${width}px, ${theme}): the 3D model was not drawn (${(share * 100).toFixed(1)}% of the canvas)`);
                failed = true;
              }
              for (const [view, file] of drawn ? VIEWS : []) {
                const button = stage.locator(`.views [data-view="${view}"]`);
                if (!(await button.count())) continue;
                await button.click();
                await page.mouse.move(0, 0); // off the stage, so no pin's pop-up opens over it
                await page.waitForFunction((v) => document.getElementById('stage')?.dataset.view === v, view);
                await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
                await stage.screenshot({ path: resolve(out, `model-${file}-${width}-${theme}.png`) });
              }
              // One part selected: the first with a shape (its "Show on board" button), as in the 3D view.
              const show = page.locator('#parts button[data-part]').first();
              if (drawn && (await show.count())) {
                await stage.locator('.views [data-view="3d"]').click();
                // The button is in the part's row, which is closed until clicked.
                const row = show.locator('xpath=ancestor::details[1]');
                if (!(await row.evaluate((d) => d.open))) await row.locator('summary').first().click();
                await show.click();
                await page.mouse.move(0, 0);
                await page.waitForFunction(() => window.__bxViewer?.test?.selected() != null);
                await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
                await stage.screenshot({ path: resolve(out, `model-part-${width}-${theme}.png`) });
              }
            }
          }
          for (const e of errors) {
            console.error(`console error on ${path} (${width}px, ${theme}): ${e}`);
            failed = true;
          }
          await page.close();
        }
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
} catch (e) {
  console.error(e);
  failed = true;
} finally {
  server.kill();
  release();
}
console.log(`screenshots: ${out}`);
process.exit(failed ? 1 : 0);
