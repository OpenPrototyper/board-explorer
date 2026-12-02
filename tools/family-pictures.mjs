// npm run pictures:families
// Makes the pictures on the home page's family tiles (spec 8): for each family in src/data/families.json that has a
// `picture` (a board id), the board's 3D model on the stage's own colour, once per theme, as
// public/families/<family-id>-<theme>.webp (480 x 300 px). Exits non-zero on any failure. Takes the board:check lock,
// because it builds into the shared dist/; run it alone. Run it again after the model of a pictured board or the
// viewer's look changes, and commit the files.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { releaseLock, takeLock } from './board-lock.mjs';

const W = 480;
const H = 300;
// The share of the canvas that must be drawn: the same as DRAWN in tests/e2e/every-board.spec.ts.
const DRAWN = 0.03;

const families = JSON.parse(readFileSync('src/data/families.json', 'utf8')).filter((f) => f.picture);
if (families.length === 0) {
  console.error('no family in src/data/families.json has a picture');
  process.exit(1);
}

// The lock, as tools/board-check.mjs takes it.
const lock = resolve(process.env.BX_CHECK_LOCK ?? join('.board-check', '.lock'));
mkdirSync(dirname(lock), { recursive: true });
if (!takeLock(lock)) {
  console.error('board:check or pictures:families is already running (one at a time)');
  console.error(`If no other run is going, remove ${lock} and try again.`);
  process.exit(1);
}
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

if (spawnSync('npx', ['astro', 'build'], { stdio: 'inherit' }).status !== 0) process.exit(1);

const free = (port) =>
  new Promise((ok) => {
    const s = createServer();
    s.once('error', () => ok(false));
    s.listen(port, '127.0.0.1', () => s.close(() => ok(true)));
  });
let port = 4330;
while (!(await free(port))) port++;

const outDir = resolve('public', 'families');
mkdirSync(outDir, { recursive: true });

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
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const theme of ['light', 'dark']) {
      // Reduced motion: no idle turn and every camera move instant, so the picture is the same on every run.
      const ctx = await browser.newContext({ viewport: { width: 900, height: 700 }, colorScheme: theme, reducedMotion: 'reduce' });
      await ctx.addInitScript((t) => {
        try { localStorage.setItem('bx-theme', t); } catch {}
      }, theme);
      for (const f of families) {
        const file = join(outDir, `${f.id}-${theme}.webp`);
        try {
          const page = await ctx.newPage();
          const errors = [];
          page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
          page.on('pageerror', (e) => errors.push(String(e)));
          await page.goto(`${base}/boards/${f.picture}/?bxtest=1`, { waitUntil: 'networkidle' });
          // No hints, no controls over the model. The canvas is made exactly W x H: the viewer follows its size.
          await page.addStyleTag({ content: `.hint, .zoom-hint { display: none !important; } .stage-3d { width: ${W}px !important; height: ${H}px !important; aspect-ratio: auto !important; max-height: none !important; }` });
          const stage = page.locator('#stage');
          await stage.scrollIntoViewIfNeeded();
          await page.waitForSelector('#stage.has-3d', { timeout: 30_000 });
          await page.waitForFunction((min) => (window.__bxViewer?.test?.drawn() ?? 0) >= min, DRAWN, { timeout: 30_000 });
          const labels = stage.locator('[data-labels]');
          if ((await labels.getAttribute('aria-pressed')) === 'true') await labels.click();
          await page.mouse.move(0, 0);
          await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
          const canvas = stage.locator('.stage-3d');
          const box = await canvas.boundingBox();
          if (!box || Math.round(box.width) !== W || Math.round(box.height) !== H) {
            throw new Error(`the canvas is ${box?.width} x ${box?.height}, not ${W} x ${H}`);
          }
          const png = await canvas.screenshot({ type: 'png' });
          // WebP in the page: no image library is a dependency of this project.
          const b64 = await page.evaluate(async (data) => {
            const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
            const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
            const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
            canvas.getContext('2d').drawImage(bitmap, 0, 0);
            const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.8 });
            const out = new Uint8Array(await blob.arrayBuffer());
            let s = '';
            for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode(...out.subarray(i, i + 0x8000));
            return btoa(s);
          }, png.toString('base64'));
          const webp = Buffer.from(b64, 'base64');
          if (webp.subarray(8, 12).toString() !== 'WEBP') throw new Error('the browser did not make a WebP');
          writeFileSync(file, webp);
          for (const e of errors) throw new Error(`console error: ${e}`);
          console.log(`${f.id}-${theme}.webp  ${webp.length} bytes  (${f.picture})`);
          await page.close();
        } catch (e) {
          console.error(`${f.id} (${f.picture}, ${theme}): ${e.message ?? e}`);
          failed = true;
        }
      }
      await ctx.close();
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
process.exit(failed ? 1 : 0);
