// npm run board:check -- <id>
// Validates, builds, previews and saves screenshots into .board-check/<id>/. Exits non-zero on any failure or console error.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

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

const server = spawn('npx', ['astro', 'preview', '--host', '127.0.0.1', '--port', String(port)], { stdio: 'ignore' });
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
  const browser = await chromium.launch();
  try {
    const pages = [['board', `/boards/${id}/`], ['datasheet', `/boards/${id}/datasheet/`]];
    for (const theme of ['light', 'dark']) {
      for (const width of [1280, 390]) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme });
        await ctx.addInitScript((t) => {
          try { localStorage.setItem('bx-theme', t); } catch {}
        }, theme);
        for (const [name, path] of pages) {
          const page = await ctx.newPage();
          const errors = [];
          page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
          page.on('pageerror', (e) => errors.push(String(e)));
          const res = await page.goto(base + path, { waitUntil: 'networkidle' });
          if (res?.status() === 404 && name === 'datasheet') {
            if (theme === 'light' && width === 1280) console.log(`note: ${path} does not exist yet; skipping datasheet screenshots`);
          } else {
            const file = `${name}-${width}-${theme}.png`;
            await page.screenshot({ path: resolve(out, file), fullPage: true });
            if (name === 'board') {
              const stage = page.locator('#stage');
              if (await stage.count()) await stage.screenshot({ path: resolve(out, `stage-${width}-${theme}.png`) });
            }
            for (const e of errors) {
              console.error(`console error on ${path} (${width}px, ${theme}): ${e}`);
              failed = true;
            }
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
}
console.log(`screenshots: ${out}`);
process.exit(failed ? 1 : 0);
