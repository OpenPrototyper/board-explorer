// npm run pictures [-- <board-id> ...]
// Makes the picture of every listed board (spec 10.1): the board's 3D model on the stage's own colour, once per theme,
// as public/pictures/<board-id>-<theme>.webp (720 x 450 px: twice the widest card or tile, 360 CSS px, so sharp on a 2x
// screen; drawn as a 480 x 300 canvas at 1.5 device pixels to the CSS pixel, which keeps the model framed as at
// 480 x 300). The board cards and the family tiles on the home page show them. Board ids as arguments redo only those
// boards. A file is written only for a page that drew with no console error, and only when it is under the size the
// unit test allows. Exits non-zero on any failure. Takes the board:check lock, because it builds into the shared dist/;
// run it alone. Run it again after the model of a board or the viewer's look changes, and commit the files.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { releaseLock, takeLock } from './board-lock.mjs';

// The canvas, in CSS pixels, and the device pixels to each: the picture is W * SCALE x H * SCALE.
const W = 480;
const H = 300;
const SCALE = 1.5;
const OUT_W = W * SCALE;
const OUT_H = H * SCALE;
// Each file is under this many bytes, as tests/unit/pictures.test.ts checks.
const MAX_BYTES = 40_000;
const QUALITY = 0.8;
// The share of the canvas that must be drawn: the same as DRAWN in tests/e2e/every-board.spec.ts.
const DRAWN = 0.03;

// Every listed board (the zz-test-* fixtures have a page but are never listed, as in src/lib/catalog.ts), or the ones named.
const all = readdirSync('boards', { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join('boards', d.name, 'board.json')))
  .map((d) => JSON.parse(readFileSync(join('boards', d.name, 'board.json'), 'utf8')).id)
  .filter((id) => !id.startsWith('zz-test-'))
  .sort();
const asked = process.argv.slice(2);
const unknown = asked.filter((id) => !all.includes(id));
if (unknown.length > 0) {
  console.error(`not a listed board: ${unknown.join(', ')}`);
  process.exit(1);
}
const ids = asked.length > 0 ? [...new Set(asked)] : all;
if (ids.length === 0) {
  console.error('no board in boards/');
  process.exit(1);
}

// The lock, as tools/board-check.mjs takes it.
const lock = resolve(process.env.BX_CHECK_LOCK ?? join('.board-check', '.lock'));
mkdirSync(dirname(lock), { recursive: true });
if (!takeLock(lock)) {
  console.error('board:check or pictures is already running (one at a time)');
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

const outDir = resolve('public', 'pictures');
mkdirSync(outDir, { recursive: true });

server = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', String(port)], { stdio: 'ignore' });
let failed = false;
let done = 0;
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
      const ctx = await browser.newContext({ viewport: { width: 900, height: 700 }, deviceScaleFactor: SCALE, colorScheme: theme, reducedMotion: 'reduce' });
      await ctx.addInitScript((t) => {
        try { localStorage.setItem('bx-theme', t); } catch {}
      }, theme);
      for (const id of ids) {
        const file = join(outDir, `${id}-${theme}.webp`);
        try {
          const page = await ctx.newPage();
          const errors = [];
          page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
          page.on('pageerror', (e) => errors.push(String(e)));
          await page.goto(`${base}/boards/${id}/?bxtest=1`, { waitUntil: 'networkidle' });
          // No hints, no controls over the model, no rounded corners (the scene's clip them). The canvas is made exactly
          // W x H: the viewer follows its size.
          await page.addStyleTag({ content: `.hint, .zoom-hint { display: none !important; } .scene { border-radius: 0 !important; } .stage-3d { width: ${W}px !important; height: ${H}px !important; aspect-ratio: auto !important; max-height: none !important; border-radius: 0 !important; }` });
          const stage = page.locator('#stage');
          await stage.scrollIntoViewIfNeeded();
          await page.waitForSelector('#stage.has-3d', { timeout: 30_000 });
          await page.waitForFunction((min) => (window.__bxViewer?.test?.drawn() ?? 0) >= min, DRAWN, { timeout: 30_000 });
          const labels = stage.locator('[data-labels]');
          if ((await labels.getAttribute('aria-pressed')) === 'true') await labels.click();
          await page.mouse.move(0, 0);
          const frames = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
          const canvas = stage.locator('.stage-3d');
          await canvas.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
          await frames();
          // On whole device pixels: the stage is moved so the canvas starts on an even CSS pixel (the text above it has
          // fractional heights), so the clip below takes exactly the canvas, with no blend of what is beside it.
          const even = (n) => 2 * Math.round(n / 2);
          let box = await canvas.boundingBox();
          if (!box) throw new Error('the canvas has no box');
          await stage.evaluate((el, [dx, dy]) => { el.style.translate = `${dx}px ${dy}px`; }, [even(box.x) - box.x, even(box.y) - box.y]);
          await frames();
          box = await canvas.boundingBox();
          const on = (n) => Math.abs(n - even(n)) < 0.01;
          if (!box || !on(box.x) || !on(box.y) || Math.abs(box.width - W) > 0.01 || Math.abs(box.height - H) > 0.01) {
            throw new Error(`the canvas is ${box?.width} x ${box?.height} at ${box?.x}, ${box?.y}, not ${W} x ${H} on whole device pixels`);
          }
          const view = page.viewportSize();
          if (box.y < 0 || box.y + H > view.height || box.x < 0 || box.x + W > view.width) throw new Error('the canvas is not wholly on screen');
          const png = await page.screenshot({ type: 'png', clip: { x: even(box.x), y: even(box.y), width: W, height: H } });
          // The PNG's own size, from its header.
          const [pw, ph] = [png.readUInt32BE(16), png.readUInt32BE(20)];
          if (pw !== OUT_W || ph !== OUT_H) throw new Error(`the screenshot is ${pw} x ${ph}, not ${OUT_W} x ${OUT_H}`);
          // WebP in the page: no image library is a dependency of this project.
          const b64 = await page.evaluate(async ([data, quality]) => {
            const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
            const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
            const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
            canvas.getContext('2d').drawImage(bitmap, 0, 0);
            const blob = await canvas.convertToBlob({ type: 'image/webp', quality });
            const out = new Uint8Array(await blob.arrayBuffer());
            let s = '';
            for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode(...out.subarray(i, i + 0x8000));
            return btoa(s);
          }, [png.toString('base64'), QUALITY]);
          const webp = Buffer.from(b64, 'base64');
          if (webp.subarray(8, 12).toString() !== 'WEBP') throw new Error('the browser did not make a WebP');
          // Only a page that passed is written: no console error while it drew, and a file the unit test allows.
          for (const e of errors) throw new Error(`console error: ${e}`);
          if (webp.length >= MAX_BYTES) throw new Error(`the WebP is ${webp.length} bytes, not under ${MAX_BYTES}: lower QUALITY`);
          writeFileSync(file, webp);
          console.log(`[${++done}/${ids.length * 2}] ${id}-${theme}.webp  ${webp.length} bytes`);
          await page.close();
        } catch (e) {
          done++;
          console.error(`[${done}/${ids.length * 2}] ${id} (${theme}): ${e.message ?? e}`);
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
