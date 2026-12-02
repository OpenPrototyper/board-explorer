import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Browser, type BrowserType, type CDPSession, type Locator, type Page } from '@playwright/test';
import type { ViewerHandle } from '../../src/viewer/index';
import { openPartRow } from './part-row';

/*
 * The board page's stage opens on the 3D model (src/scripts/stage3d.ts). It runs in the `webgl` project, the one with
 * software WebGL. `?bxtest=1` puts the viewer's handle, with its test hooks, on window.__bxViewer.
 */

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

const url = '/boards/esp32-devkitc-v4/';

/** Console and page errors, as they arrive. */
function errorsOf(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

/** Every script the page asks for whose URL names three.js. */
function threeScripts(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (r) => { if (r.resourceType() === 'script' && r.url().includes('three')) urls.push(r.url()); });
  return urls;
}

/**
 * Waits until the stage shows the model: `has-3d`, the 3D view, one canvas; then for the fonts and two frames, so the
 * browser has laid out and painted the new canvas before a test points at it (a touch that lands before then can
 * still be taken for a scroll, on a busy machine).
 */
async function opened(page: Page): Promise<void> {
  const stage = page.locator('#stage');
  await expect(stage).toHaveClass(/\bhas-3d\b/, { timeout: 30_000 });
  await expect(stage).toHaveAttribute('data-view', '3d');
  await expect(stage.locator('.stage-3d canvas')).toHaveCount(1);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    await frame();
    await frame();
  });
}

/**
 * Whether someone looking at the page sees the element: bigger than a speck, at full strength, and on top at its
 * middle. (Playwright's own visibility test passes a clipped element, which is how the drawing hides in 3D.)
 */
async function seen(el: Locator): Promise<boolean> {
  // The page's own scrollIntoView: Playwright's waits for the element to hold still over two frames, which takes
  // seconds when software rendering beside other tests draws few.
  return el.evaluate((e) => {
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return false;
    for (let a: Element | null = e; a; a = a.parentElement) if (getComputedStyle(a).opacity !== '1') return false;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && e.contains(hit);
  });
}

/**
 * A point on the canvas, nearest its middle, at least 32 px from every part label. Viewport pixels. (A touch that
 * lands near a label is moved onto it by the browser's touch adjustment, and a label is a button, not the canvas.)
 */
async function onCanvas(page: Page): Promise<{ x: number; y: number }> {
  const p = await page.locator('#stage canvas').evaluate((canvas) => {
    const r = canvas.getBoundingClientRect();
    const labels = [...document.querySelectorAll('#stage .bx-label.on')].map((l) => l.getBoundingClientRect());
    const clear = (x: number, y: number) =>
      labels.every((b) => Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom)) >= 32);
    const spots: { x: number; y: number; d: number }[] = [];
    for (let i = 1; i < 20; i++) {
      for (let j = 1; j < 20; j++) {
        const x = r.left + (r.width * i) / 20;
        const y = r.top + (r.height * j) / 20;
        if (y < 0 || y > innerHeight) continue;
        if (document.elementFromPoint(x, y) === canvas && clear(x, y)) spots.push({ x, y, d: Math.hypot(i - 10, j - 10) });
      }
    }
    spots.sort((a, b) => a.d - b.d);
    return spots[0] ?? null;
  });
  expect(p, 'a bare spot on the canvas').not.toBeNull();
  return { x: p!.x, y: p!.y };
}

const pressed = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Where the model draws a pin, in viewport pixels, and whether it is in sight from the camera. */
async function onModel(page: Page, pin: string): Promise<{ x: number; y: number; visible: boolean }> {
  return page.evaluate((id) => {
    const p = window.__bxViewer!.project({ pin: id })!;
    const r = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y, visible: p.visible };
  }, pin);
}

type Rect = { x: number; y: number; width: number; height: number };

/** How far a point is from a box: 0 inside it. */
const gapTo = (p: { x: number; y: number }, b: Rect): number =>
  Math.hypot(Math.max(b.x - p.x, 0, p.x - (b.x + b.width)), Math.max(b.y - p.y, 0, p.y - (b.y + b.height)));

/** The box lies wholly inside the viewport. */
function expectInside(b: Rect | null, viewport: { width: number; height: number }): void {
  expect(b, 'the pop-up has a box').not.toBeNull();
  expect(b!.x).toBeGreaterThanOrEqual(0);
  expect(b!.y).toBeGreaterThanOrEqual(0);
  expect(b!.x + b!.width).toBeLessThanOrEqual(viewport.width);
  expect(b!.y + b!.height).toBeLessThanOrEqual(viewport.height);
}

/** Every pin id of the page's board, from the view model the stage was built from. */
const pinIds = (page: Page): Promise<string[]> => page.evaluate(() =>
  (JSON.parse(document.getElementById('bx-model')!.textContent!) as { headers: { pins: { id: string }[] }[] })
    .headers.flatMap((h) => h.pins.map((p) => p.id)));

/** Each pin's marker opacity on the model: 1 lit, 0.14 faded. */
const opacities = (page: Page, ids: string[]): Promise<Record<string, number | null>> => page.evaluate((list) =>
  Object.fromEntries(list.map((id) => [id, window.__bxViewer!.test!.markerOpacity(id)])), ids);

const ringed = (page: Page): Promise<string[]> => page.evaluate(() => window.__bxViewer!.test!.ringed());

/** Part labels off, so nothing but the model is under the pointer. (They start off in a window under 600 px.) */
async function labelsOff(page: Page): Promise<void> {
  const button = pressed(page, 'Labels');
  if ((await button.getAttribute('aria-pressed')) === 'true') await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
}

/** Waits for two frames, so whatever the last change asked the viewer to draw has been drawn. */
const frames = (page: Page): Promise<void> => page.evaluate(() => new Promise<void>((done) =>
  requestAnimationFrame(() => requestAnimationFrame(() => done()))));

/**
 * Presses a view button, then takes the mouse off the stage: left over the stage, it would point at whatever pin of
 * the drawing scrolls under it, and that pin's pop-up would cover the drawing.
 */
async function view(page: Page, name: '3D' | 'Pinout' | 'Underside'): Promise<void> {
  await pressed(page, name).click();
  await page.mouse.move(0, 0);
}

test('the stage opens on the model; Pinout shows the drawing, 3D hides it; a drag ends the hint', async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto(url);
  await opened(page);
  const hint = page.locator('#stage .hint');
  await expect(hint).toBeVisible();
  await expect(hint).toHaveText('Drag to turn');
  await expect(pressed(page, '3D')).toHaveAttribute('aria-pressed', 'true');
  const pill = page.locator('#stage svg .pill.pn').first();
  expect(await seen(pill)).toBe(false);

  await view(page, 'Pinout');
  await expect(page.locator('#stage')).toHaveAttribute('data-view', 'top');
  await expect(pressed(page, 'Pinout')).toHaveAttribute('aria-pressed', 'true');
  await expect(pressed(page, '3D')).toHaveAttribute('aria-pressed', 'false');
  // The camera's move, then the fade; slow where software rendering beside other tests draws few frames.
  await expect.poll(() => seen(pill), { timeout: 10_000 }).toBe(true);

  await view(page, '3D');
  await expect(page.locator('#stage')).toHaveAttribute('data-view', '3d');
  await expect.poll(() => seen(pill)).toBe(false);

  // Labels off, so the turning model cannot slide a part label under the pointer between finding a spot and pressing.
  await pressed(page, 'Labels').click();
  await expect(hint).toBeVisible();
  const p = await onCanvas(page);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x + 80, p.y + 10, { steps: 6 });
  await page.mouse.up();
  await expect(hint).toBeHidden();
  expect(errors).toEqual([]);
});

test('the model fills the page column and the colour key is on the first screen at 1280 x 800', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/boards/arduino-uno-r3/');
  await opened(page);
  const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
  const key = await box('#stage .key');
  expect(key.y + key.height).toBeLessThanOrEqual(800);
  expect((await box('#stage .stage-3d')).height).toBeGreaterThanOrEqual(360);
  expect(Math.abs((await box('#stage')).width - (await box('.board')).width)).toBeLessThanOrEqual(1);
});

// The model's height comes from where the stage sits on each board (facts on two lines, a community banner, a title row
// that wraps on a tablet), not from the Uno's.
for (const [board, width, height] of [
  ['teensy-4-0', 1280, 800],
  ['arduino-uno-r3', 768, 1024],
  ['nodemcu-esp8266', 1440, 900],
  ['nodemcu-esp8266', 1920, 1080],
] as const) {
  test(`on ${board} at ${width} x ${height} the whole stage, its colour key too, is on the first screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`/boards/${board}/`);
    await opened(page);
    const box = async (sel: string) => (await page.locator(sel).first().boundingBox())!;
    await expect.poll(async () => { const k = await box('#stage .key'); return k.y + k.height; }).toBeLessThanOrEqual(height);
    const canvas = await box('#stage .stage-3d');
    expect(canvas.height).toBeGreaterThanOrEqual(360);
    expect(canvas.height).toBeLessThanOrEqual(640);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test('on a community board at 1280 x 800 the banner keeps its place above the stage and the model keeps its 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/boards/nodemcu-esp8266/');
  await opened(page);
  const banner = (await page.getByRole('note', { name: 'Community design' }).boundingBox())!;
  await expect(page.getByRole('note', { name: 'Community design' })).toContainText('Community design. No single maker stands behind this board.');
  expect(banner.y + banner.height).toBeLessThanOrEqual((await page.locator('#stage').boundingBox())!.y);
  expect((await page.locator('#stage .stage-3d').boundingBox())!.height).toBeGreaterThanOrEqual(360);
});

test('the ESP32 has no Underside button; a board with parts underneath has one', async ({ page }) => {
  await page.goto(url);
  await opened(page);
  await expect(page.getByRole('group', { name: 'View' }).getByRole('button')).toHaveText(['3D', 'Pinout']);
  await page.goto('/boards/zz-test-everything/');
  await opened(page);
  await expect(page.getByRole('group', { name: 'View' }).getByRole('button')).toHaveText(['3D', 'Pinout', 'Underside']);
  await view(page, 'Underside');
  await expect(page.locator('#stage')).toHaveAttribute('data-view', 'underside');
  await expect(pressed(page, 'Underside')).toHaveAttribute('aria-pressed', 'true');
  expect(await seen(page.locator('#stage svg .pill.pn').first())).toBe(false);
});

test('the render loop pauses while the stage is off screen and runs again when it is back', async ({ page }) => {
  await page.goto(`${url}?bxtest=1`);
  await opened(page);
  const loops = () => page.evaluate(() => window.__bxViewer!.test!.loops());
  await page.locator('#stage canvas').evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(loops, { timeout: 15_000 }).toBe(1);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('#stage canvas')).not.toBeInViewport();
  await expect.poll(loops, { timeout: 15_000 }).toBe(0);
  await page.locator('#stage canvas').evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(loops, { timeout: 15_000 }).toBe(1);
});

// With the model still: the idle turn would carry the label along, and Playwright clicks only what holds still.
test.describe('with the model still, Labels', () => {
  test.use({ reducedMotion: 'reduce' });

  test('Labels turns the part labels off and on; clicking a label counts as the first touch', async ({ page }) => {
    await page.goto(url);
    await opened(page);
    const labels = page.locator('#stage .bx-label:visible');
    await expect.poll(() => labels.count()).toBeGreaterThan(0);
    const button = pressed(page, 'Labels');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(labels).toHaveCount(0);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => labels.count()).toBeGreaterThan(0);
    await expect(page.locator('#stage .hint')).toBeVisible();
    await labels.first().click();
    await expect(page.locator('#stage .hint')).toBeHidden();
  });
});

test('in 3D the drawing\'s pins are still the next Tab stop after the stage\'s buttons', async ({ page }) => {
  await page.goto(url);
  await opened(page);
  await pressed(page, 'Full screen').focus();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.matches('#stage svg .pill.pn') ?? false)).toBe(true);
});

test('in the Pinout view the drawing takes the pointer: pointing at a pad shows its pop-up', async ({ page }) => {
  await page.goto(url);
  await opened(page);
  await view(page, 'Pinout');
  const pad = page.locator('#stage svg .pad.pn[data-pin="io12"]');
  await expect.poll(() => seen(pad), { timeout: 10_000 }).toBe(true);
  await pad.hover();
  await expect(page.locator('#bx-pop')).toBeVisible();
  await expect(page.locator('#bx-pop')).toContainText('IO12');
});

test.describe('with the model still', () => {
  // No idle turn, so the part labels stay where they are and a point found bare on the canvas stays bare.
  test.use({ reducedMotion: 'reduce' });

  test('a plain mouse wheel scrolls the page and says how to zoom; Ctrl + wheel zooms the model', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const distance = () => page.evaluate(() => window.__bxViewer!.test!.distance());
    const scrollY = () => page.evaluate(() => window.scrollY);
    // Each time the zoom hint is shown or hidden, with when: on a busy machine the 2 s may be over before a check.
    await page.evaluate(() => {
      const hint = document.querySelector<HTMLElement>('#stage .zoom-hint')!;
      const log: [number, boolean][] = [];
      (window as unknown as { __hintLog: typeof log }).__hintLog = log;
      new MutationObserver(() => log.push([performance.now(), hint.hasAttribute('hidden')])).observe(hint, { attributes: true, attributeFilter: ['hidden'] });
    });
    const hintLog = () => page.evaluate(() => (window as unknown as { __hintLog: [number, boolean][] }).__hintLog);
    const d0 = await distance();
    const y0 = await scrollY();
    let p = await onCanvas(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.wheel(0, 240);
    await expect.poll(scrollY).toBeGreaterThan(y0 + 50);
    expect(await distance()).toBeCloseTo(d0, 6);
    await expect.poll(async () => (await hintLog()).map(([, hidden]) => hidden), { timeout: 8000 }).toEqual([false, true]);
    const [[shown], [gone]] = await hintLog();
    expect(gone! - shown!).toBeGreaterThanOrEqual(1900);
    await expect(page.locator('#stage .zoom-hint')).toHaveText('Ctrl + scroll to zoom');

    await page.waitForTimeout(300); // the wheel's smooth scroll ends
    const y1 = await scrollY();
    p = await onCanvas(page);
    await page.mouse.move(p.x, p.y);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -240);
    await page.keyboard.up('Control');
    await expect.poll(distance).toBeLessThan(d0 * 0.95);
    expect(await scrollY()).toBe(y1);
    // A second plain wheel scrolls again but does not show the hint again.
    p = await onCanvas(page);
    await page.mouse.move(p.x, p.y);
    await page.mouse.wheel(0, 120);
    await expect.poll(scrollY).toBeGreaterThan(y1);
    expect(await hintLog()).toHaveLength(2);
  });
});

test('a lost WebGL context is restored: the model draws again, the picked part still picked', async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto(`${url}?bxtest=1`);
  await opened(page);
  await openPartRow(page, 'usb');
  await page.locator('#parts button[data-part="usb"]').click();
  await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.selected())).toBe('usb');
  await page.evaluate(() => {
    const gl = document.querySelector<HTMLCanvasElement>('#stage canvas')!.getContext('webgl2')!;
    const lose = gl.getExtension('WEBGL_lose_context')!;
    (window as unknown as { __lose: typeof lose }).__lose = lose;
    lose.loseContext();
  });
  // Lost is not gone: the stage stays in 3D while it waits.
  await expect(page.locator('#stage')).toHaveClass(/\bhas-3d\b/);
  await page.evaluate(() => (window as unknown as { __lose: { restoreContext(): void } }).__lose.restoreContext());
  await expect.poll(() => page.evaluate(() => window.__bxViewer?.test?.selected() ?? 'none'), { timeout: 30_000 }).toBe('usb');
  await expect(page.locator('#stage')).toHaveClass(/\bhas-3d\b/);
  await expect(page.locator('#stage canvas')).toHaveCount(1);
  expect(await page.evaluate(() => window.__bxViewer!.test!.viewers())).toBe(1);
  await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.drawn()), { timeout: 30_000 }).toBeGreaterThan(0.01);
  expect(errors).toEqual([]);
});

test('a lost WebGL context that is not restored within 3 s puts the drawing back; a restore after that is ignored', async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto(`${url}?bxtest=1`);
  await opened(page);
  // The page's own timers from here on are the test's to run, so the 3 s need not be waited for.
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1_000)); // frozen: only runFor moves it, however slow the machine
  await page.evaluate(() => {
    const lose = document.querySelector<HTMLCanvasElement>('#stage canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!;
    (window as unknown as { __lose: typeof lose }).__lose = lose;
    lose.loseContext();
  });
  await page.clock.runFor(2_000);
  await expect(page.locator('#stage')).toHaveClass(/\bhas-3d\b/);
  await page.clock.runFor(1_500);
  await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
  await expect(page.locator('#stage canvas')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'View' })).toBeHidden();
  await page.evaluate(() => (window as unknown as { __lose: { restoreContext(): void } }).__lose.restoreContext());
  await page.clock.runFor(1_000);
  await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
  await expect(page.locator('#stage canvas')).toHaveCount(0);
  expect(await seen(page.locator('#stage svg .pill.pn').first())).toBe(true);
  expect(errors).toEqual([]);
});

test.describe('leaving the page', () => {
  test('going to the datasheet and back leaves one canvas and no console error', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await page.getByRole('link', { name: 'Datasheet', exact: true }).click();
    await expect(page).toHaveURL(/\/datasheet\/$/);
    await page.goBack();
    await opened(page);
    expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBe(1);
    expect(await page.evaluate(() => window.__bxViewer!.test!.viewers())).toBe(1);
    expect(errors).toEqual([]);
  });

  /**
   * Playwright switches the browser's back/forward cache off, for every test, and its headless shell has none; these
   * tests start full Chromium (new headless) with the cache on, so Back restores the page as it was left. A machine
   * that installed only the headless shell has no full Chromium: the test is skipped there, saying why.
   */
  async function cachingBrowser(playwright: { chromium: BrowserType }): Promise<Browser | null> {
    const browser = await playwright.chromium.launch({
      channel: 'chromium',
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
      ignoreDefaultArgs: ['--disable-back-forward-cache'],
    }).catch((e: Error) => {
      if (!/executable doesn't exist|playwright install/i.test(e.message)) throw e;
      return null;
    });
    test.skip(!browser, 'Needs full Chromium, which has a back/forward cache (the headless shell has none): run `npx playwright install chromium`.');
    return browser;
  }

  test('with the back/forward cache on, leaving frees the model, and coming back mounts a fresh one in the view it was left in', async ({ playwright, baseURL }) => {
    const browser = await cachingBrowser(playwright);
    if (!browser) return;
    try {
      const page = await (await browser.newContext({ baseURL, viewport: { width: 1280, height: 900 } })).newPage();
      // Full Chromium asks for /favicon.ico, which the site has not got; the headless shell never asks.
      const errors: string[] = [];
      page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.endsWith('/favicon.ico')) errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.goto(`${url}?bxtest=1`);
      await opened(page);
      await view(page, 'Pinout');
      await page.evaluate(() => { (window as unknown as { left: unknown }).left = window.__bxViewer; });
      await page.getByRole('link', { name: 'Datasheet', exact: true }).click();
      await expect(page).toHaveURL(/\/datasheet\/$/);
      // A page restored from the cache fires pageshow, not load.
      await page.goBack({ waitUntil: 'commit' });
      // The same page, from the cache: a fresh load would not know `left`.
      expect(await page.evaluate(() => !!(window as unknown as { left?: unknown }).left)).toBe(true);
      await expect.poll(() => page.evaluate(() => !!window.__bxViewer && window.__bxViewer !== (window as unknown as { left: unknown }).left)).toBe(true);
      // The viewer it had was disposed as the page was left: it freed its geometries and textures then.
      expect(await page.evaluate(() => (window as unknown as { left: ViewerHandle }).left.test!.leftAtDispose())).not.toBeNull();
      await expect(page.locator('#stage')).toHaveClass(/\bhas-3d\b/);
      expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBe(1);
      expect(await page.evaluate(() => window.__bxViewer!.test!.viewers())).toBe(1);
      await expect(page.locator('#stage')).toHaveAttribute('data-view', 'top');
      await expect(pressed(page, 'Pinout')).toHaveAttribute('aria-pressed', 'true');
      await view(page, '3D');
      await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.render().triangles)).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    } finally {
      await browser.close();
    }
  });

  test('with the back/forward cache on, a part picked before leaving is in view at once when the page comes back', async ({ playwright, baseURL }) => {
    const browser = await cachingBrowser(playwright);
    if (!browser) return;
    try {
      const page = await (await browser.newContext({ baseURL, viewport: { width: 1280, height: 900 } })).newPage();
      await page.goto(`${url}?bxtest=1`);
      await opened(page);
      const overview = await page.evaluate(() => window.__bxViewer!.test!.distance());
      await openPartRow(page, 'usb');
      await page.locator('#parts button[data-part="usb"]').click();
      await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.selected())).toBe('usb');
      await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.looping())).toBe(false);
      await page.evaluate(() => { (window as unknown as { left: unknown }).left = window.__bxViewer; });
      await page.getByRole('link', { name: 'Datasheet', exact: true }).click();
      await expect(page).toHaveURL(/\/datasheet\/$/);
      await page.goBack({ waitUntil: 'commit' });
      // Read in the first frame the fresh viewer is there: it is at the part already, close in. A flight would
      // start at the overview's distance and ease away from it.
      const now = await (await page.waitForFunction(() => {
        const v = window.__bxViewer;
        return v && v !== (window as unknown as { left: unknown }).left ? { part: v.test!.selected(), distance: v.test!.distance() } : null;
      }, null, { polling: 'raf' })).jsonValue();
      expect(now?.part).toBe('usb');
      expect(now!.distance).toBeLessThan(overview * 0.8);
    } finally {
      await browser.close();
    }
  });
});

test('printing shows the drawing, never the canvas', async ({ page }) => {
  await page.goto(url);
  await opened(page);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#stage canvas')).toBeHidden();
  await expect(page.locator('#stage .hint')).toBeHidden();
  expect(await seen(page.locator('#stage svg .pill.pn').first())).toBe(true);
  expect((await page.locator('#stage svg.poster').boundingBox())!.width).toBeGreaterThan(200);
});

test('three.js loads only once a stage is on screen, and never on a page without one', async ({ page }) => {
  const scripts = threeScripts(page);
  // The home page has a stage, with the model (tests/e2e/home.spec.ts).
  for (const path of ['/boards/esp32-devkitc-v4/datasheet/', '/families/esp32/', '/makers/espressif/', '/add-a-board/']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(scripts).toEqual([]);

  // A short window: the stage is up under the title, so only a very short one leaves it below the fold.
  await page.setViewportSize({ width: 1280, height: 150 });
  await page.goto(url);
  const stage = page.locator('#stage');
  expect((await stage.boundingBox())!.y, 'the stage starts below the fold').toBeGreaterThan(150);
  await page.waitForLoadState('networkidle');
  expect(scripts).toEqual([]);
  await expect(stage).not.toHaveClass(/\bhas-3d\b/);
  await stage.scrollIntoViewIfNeeded();
  await opened(page);
  expect(scripts.length).toBeGreaterThan(0);
});

test.describe('without WebGL', () => {
  test('the drawing stays, the 3D controls stay hidden, and three.js never loads', async ({ page }) => {
    await page.addInitScript(() => {
      (HTMLCanvasElement.prototype as unknown as { getContext: () => null }).getContext = () => null;
    });
    const errors = errorsOf(page);
    const scripts = threeScripts(page);
    await page.goto(url);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
    expect(await seen(page.locator('#stage svg .pill.pn').first())).toBe(true);
    await expect(page.getByRole('group', { name: 'View' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Labels', exact: true })).toBeHidden();
    await expect(page.locator('#stage .hint')).toBeHidden();
    await expect(page.locator('#stage canvas')).toHaveCount(0);
    expect(scripts).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('Pinout shows the drawing at once, with no fade', async ({ page }) => {
    await page.goto(url);
    await opened(page);
    await pressed(page, 'Pinout').click();
    expect(await page.locator('#stage .drawing').evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
  });
});

test('the idle turn stops while reduced motion is on and turns again when it is off', async ({ page }) => {
  await page.goto(`${url}?bxtest=1`);
  await opened(page);
  const turn = async () => {
    const a = await page.evaluate(() => window.__bxViewer!.test!.azimuth());
    await page.waitForTimeout(400);
    return Math.abs((await page.evaluate(() => window.__bxViewer!.test!.azimuth())) - a);
  };
  // Generous timeouts: the turn moves only on a frame, and software rendering beside other tests draws few.
  await expect.poll(turn, { timeout: 15_000 }).toBeGreaterThan(0.01);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(turn, { timeout: 15_000 }).toBeLessThan(1e-6);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(turn, { timeout: 15_000 }).toBeGreaterThan(0.01);
});

/** One finger from `from` to `to`, in viewport pixels, through the browser's real touch input. */
async function touchDrag(cdp: CDPSession, from: { x: number; y: number }, to: { x: number; y: number }, steps = 10): Promise<void> {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] });
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

  test('a finger that starts on the model turns it and the page stays; one that starts above the stage scrolls', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    const stage = page.locator('#stage');
    // The top of the stage 40% of the way down the screen, with page above it to start a scroll from.
    await stage.evaluate((s) => window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4));
    await opened(page);
    const box = (await page.locator('#stage canvas').boundingBox())!;
    expect(box.height, 'page left outside the canvas to scroll by').toBeLessThanOrEqual(844 * 0.85);
    const azimuth = () => page.evaluate(() => window.__bxViewer!.test!.azimuth());
    const scrollY = () => page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page);

    const a0 = await azimuth();
    const y0 = await scrollY();
    const p = await onCanvas(page);
    await touchDrag(cdp, p, { x: p.x - 120, y: p.y - 120 });
    await expect.poll(async () => Math.abs((await azimuth()) - a0)).toBeGreaterThan(0.1);
    expect(await scrollY()).toBe(y0);

    const top = (await stage.boundingBox())!.y;
    await touchDrag(cdp, { x: 195, y: top - 30 }, { x: 195, y: top - 230 });
    await expect.poll(scrollY).toBeGreaterThan(y0 + 50);

    // A smaller phone keeps the rule: at least 15% of the screen's height is page outside the canvas.
    await page.setViewportSize({ width: 375, height: 667 });
    const canvas = page.locator('#stage canvas');
    await expect.poll(async () => (await canvas.boundingBox())!.width).toBeLessThan(box.width);
    expect((await canvas.boundingBox())!.height, 'page left outside the canvas at 375 x 667').toBeLessThanOrEqual(667 * 0.85);
  });

  test('a tap on a pin of the model shows its pop-up, inside the screen; a tap on empty stage hides it', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await opened(page);
    // Labels start off on a phone (a finger near one would be moved onto it by the browser's touch adjustment). A tap
    // on a stage button leaves focus there, which the tap on the pin then takes away, after it has opened the pop-up:
    // that must not close it.
    await expect(pressed(page, 'Labels')).toHaveAttribute('aria-pressed', 'false');
    await pressed(page, '3D').tap();
    await page.locator('#stage canvas').evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const p = await onModel(page, 'io34');
    expect(p.visible).toBe(true);
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, [p.x, p.y])).toBe('CANVAS');
    await page.touchscreen.tap(p.x, p.y);
    const pop = page.locator('#bx-pop');
    await expect(pop).toBeVisible();
    await expect(pop.locator('.pop-head')).toContainText('IO34');
    const box = await pop.boundingBox();
    expectInside(box, page.viewportSize()!);
    expect(gapTo(p, box!), 'the pop-up leaves the pin in sight').toBeGreaterThanOrEqual(6);
    expect(await ringed(page)).toEqual(['io34']);

    // Empty stage: just inside the canvas's top left corner, where only the stage colour is.
    const c = (await page.locator('#stage canvas').boundingBox())!;
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, [c.x + 10, c.y + 10])).toBe('CANVAS');
    await page.touchscreen.tap(c.x + 10, c.y + 10);
    await expect(pop).toBeHidden();
    expect(await ringed(page)).toEqual([]);
  });

  test('part labels start off on a phone; the Labels button turns them on', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await opened(page);
    const button = pressed(page, 'Labels');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#stage .bx-label:visible')).toHaveCount(0);
    await button.tap();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.locator('#stage .bx-label:visible').count()).toBeGreaterThan(0);
  });

  test('the model is on the first screen: the stage comes right after the board\'s name, maker and banner', async ({ page }) => {
    // The ESP32 with a short name, the Pi 4 with a long one, and a community design, whose banner comes first.
    for (const board of ['esp32-devkitc-v4', 'raspberry-pi-4-model-b', 'nodemcu-esp8266']) {
      await page.goto(`/boards/${board}/?bxtest=1`);
      // Read in the page's order, the name still comes first, and the summary still follows it.
      expect(await page.evaluate(() => {
        const after = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
        const [h1, stage, summary] = ['h1', '#stage', '.summary'].map((s) => document.querySelector(s)!);
        return after(h1!, stage!) && after(h1!, summary!);
      })).toBe(true);
      const banner = page.locator('.community');
      if (await banner.count()) {
        // The banner's wording is fixed and runs long on a phone (about 530 px at 390): the stage follows it directly.
        const b = (await banner.boundingBox())!;
        expect((await page.locator('#stage').boundingBox())!.y - (b.y + b.height), board).toBeLessThan(40);
        continue;
      }
      // Nothing scrolled: the model is drawn because the stage is on screen as the page opens.
      await opened(page);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      const canvas = (await page.locator('#stage canvas').boundingBox())!;
      expect(canvas.y + canvas.height, `${board}: the whole canvas on the first screen`).toBeLessThanOrEqual(844);
    }
  });
});

test('picking a colour hides the part labels until it is cleared; labels the visitor turned off stay off', async ({ page }) => {
  // A two-column page: the stage is 351 px wide, but the window is not a phone's, so the labels start on.
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto(`${url}?bxtest=1`);
  await page.locator('#stage').scrollIntoViewIfNeeded();
  await opened(page);
  const button = pressed(page, 'Labels');
  const shown = page.locator('#stage .bx-label:visible');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => shown.count()).toBeGreaterThan(0);

  const power = page.locator('.kbtn[data-focus="power"]');
  const ground = page.locator('.kbtn[data-focus="ground"]');
  await power.click();
  await expect(shown).toHaveCount(0);
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await ground.click(); // another colour: still hidden
  await expect(shown).toHaveCount(0);
  await ground.click(); // cleared: back
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => shown.count()).toBeGreaterThan(0);

  await button.click(); // the visitor turns them off
  await power.click();
  await power.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(shown).toHaveCount(0);
});

test.describe('lit pins, with the model still', () => {
  test.use({ reducedMotion: 'reduce' });

  test('while a colour is picked its pins grow and glow, the rest fade, and no draw call is added', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const ids = await pinIds(page);
    const look = () => page.evaluate((list) => Object.fromEntries(list.map((id) => {
      const t = window.__bxViewer!.test!;
      return [id, { scale: t.markerScale(id), glow: t.markerGlow(id), opacity: t.markerOpacity(id) }];
    })), ids);
    const calls = () => page.evaluate(() => window.__bxViewer!.test!.render().calls);
    await frames(page);
    const before = await calls();
    for (const v of Object.values(await look())) expect(v).toEqual({ scale: 1, glow: 0, opacity: 1 });

    await page.locator('.kbtn[data-focus="power"]').click();
    await frames(page);
    const lit = await look();
    for (const id of ['3v3', '5v']) {
      expect(lit[id]!.scale, id).toBeCloseTo(1.6, 5);
      expect(lit[id]!.glow, id).toBeGreaterThan(0);
      expect(lit[id]!.opacity, id).toBe(1);
    }
    for (const [id, v] of Object.entries(lit)) if (id !== '3v3' && id !== '5v') expect(v, id).toEqual({ scale: 1, glow: 0, opacity: 0.14 });
    expect(await calls(), 'draw calls with a colour picked').toBeLessThanOrEqual(before);

    await page.locator('.kbtn[data-focus="power"]').click();
    await frames(page);
    for (const v of Object.values(await look())) expect(v).toEqual({ scale: 1, glow: 0, opacity: 1 });
  });
});

test('the colour key lights the model: Power lights its two pins, fades the rest and stops the idle turn', async ({ page }) => {
  await page.goto(`${url}?bxtest=1`);
  await opened(page);
  const ids = await pinIds(page);
  expect(ids.length).toBeGreaterThan(30);
  const looping = () => page.evaluate(() => window.__bxViewer!.test!.looping());
  const azimuth = () => page.evaluate(() => window.__bxViewer!.test!.azimuth());
  // The model turns by itself until the visitor touches it or picks a colour.
  await expect.poll(looping, { timeout: 15_000 }).toBe(true);

  await page.locator('.kbtn[data-focus="power"]').click();
  const lit = await opacities(page, ids);
  expect(Object.keys(lit).filter((id) => lit[id] === 1).sort()).toEqual(['3v3', '5v']);
  expect(Object.values(lit).filter((o) => o !== 1).every((o) => o === 0.14)).toBe(true);
  // Picking a colour is a touch: the turn stops for good, and the hint goes.
  await expect.poll(looping, { timeout: 15_000 }).toBe(false);
  const a = await azimuth();
  await page.waitForTimeout(600);
  expect(await azimuth()).toBe(a);
  await expect(page.locator('#stage .hint')).toHaveCount(0);

  // Pressed again, the key lets go: every pin lit.
  await page.locator('.kbtn[data-focus="power"]').click();
  expect(Object.values(await opacities(page, ids)).every((o) => o === 1)).toBe(true);
});

test('a colour picked before the model is drawn lights it once it is', async ({ page }) => {
  // So short a phone that the stage, right under the board's name, starts below the fold.
  await page.setViewportSize({ width: 390, height: 250 });
  await page.goto(`${url}?bxtest=1`);
  // "Show on board" in the watch-outs, far below the stage: it picks its pins and brings the stage on screen.
  const reveal = page.locator('.kbtn[data-reveal][data-focus="watch:one-supply"]');
  await page.locator('.qrow:has(.kbtn[data-focus="watch:one-supply"]) summary').click();
  await reveal.scrollIntoViewIfNeeded();
  await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
  await reveal.click();
  await opened(page);
  const ids = await pinIds(page);
  await expect.poll(async () => {
    const o = await opacities(page, ids);
    return Object.keys(o).filter((id) => o[id] === 1).sort();
  }).toEqual(['3v3', '5v']);
});

test.describe('pin pop-ups on the model, with the model still', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const viewport of [{ width: 1280, height: 900 }, { width: 320, height: 700 }]) {
    test(`pointing at a pin shows its pop-up beside it, wholly inside a ${viewport.width} px screen`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(`${url}?bxtest=1`);
      await page.locator('#stage').scrollIntoViewIfNeeded();
      await opened(page);
      await labelsOff(page);
      await page.locator('#stage canvas').evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const p = await onModel(page, 'io34');
      expect(p.visible).toBe(true);
      expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, [p.x, p.y])).toBe('CANVAS');
      await expect(page.locator('#stage .hint')).toHaveCount(1);
      await page.mouse.move(p.x, p.y);
      const pop = page.locator('#bx-pop');
      await expect(pop).toBeVisible();
      await expect(pop.locator('.pop-head')).toContainText('IO34');
      await expect(pop.getByRole('link', { name: 'See it in the list' })).toHaveAttribute('href', '#pin-io34');
      const box = await pop.boundingBox();
      expectInside(box, viewport);
      expect(gapTo(p, box!), 'the pop-up leaves the pin in sight').toBeGreaterThanOrEqual(6);
      expect(await ringed(page)).toEqual(['io34']);
      // Pointing at a pin is a touch: the hint goes (and the idle turn would stop).
      await expect(page.locator('#stage .hint')).toHaveCount(0);

      // Off the pin, onto empty stage: the pop-up and the ring go.
      const c = (await page.locator('#stage canvas').boundingBox())!;
      await page.mouse.move(c.x + 10, c.y + 10, { steps: 4 });
      await expect(pop).toBeHidden();
      expect(await ringed(page)).toEqual([]);
    });
  }

  test('Escape closes a pop-up opened on the model and leaves focus where it was', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page); // a click: focus stays on the Labels button
    await expect(pressed(page, 'Labels')).toBeFocused();
    const p = await onModel(page, 'io34');
    await page.mouse.move(p.x, p.y);
    const pop = page.locator('#bx-pop');
    await expect(pop).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(pop).toBeHidden();
    await expect(pressed(page, 'Labels')).toBeFocused();
    expect(await page.evaluate(() => document.activeElement?.matches('.pill') ?? false)).toBe(false);
  });

  test('a tap on a pin with nothing to show does not stop pointing at the others', async ({ page }) => {
    // The page as served, less io34's pop-up data.
    await page.route((u) => u.pathname === url && u.search === '?bxtest=1', async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/(<script type="application\/json" id="bx-pins">)([^<]*)(<\/script>)/, (_, open: string, json: string, close: string) => {
        const pins = JSON.parse(json) as Record<string, unknown>;
        delete pins.io34;
        return open + JSON.stringify(pins).replace(/</g, '\\u003c') + close;
      });
      await route.fulfill({ response: res, body });
    });
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    const pop = page.locator('#bx-pop');
    const a = await onModel(page, 'io34');
    await page.mouse.click(a.x, a.y);
    await page.waitForTimeout(300);
    await expect(pop).toBeHidden();
    const b = await onModel(page, 'io35');
    expect(b.visible).toBe(true);
    await page.mouse.move(b.x, b.y, { steps: 3 });
    await expect(pop).toBeVisible();
    await expect(pop.locator('.pop-head')).toContainText('IO35');
  });

  test('in full screen, pointing at a pin opens its pop-up over the stage, wholly inside the window', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await pressed(page, 'Full screen').click();
    await expect(page.locator('#stage')).toHaveClass(/\bis-full\b/);
    await labelsOff(page);
    await page.mouse.move(0, 0);
    // The canvas settles into its full-screen box, and the camera refits to it.
    await expect.poll(async () => {
      const one = await onModel(page, 'io34');
      await frames(page);
      const two = await onModel(page, 'io34');
      return Math.hypot(one.x - two.x, one.y - two.y);
    }).toBeLessThan(0.5);
    const p = await onModel(page, 'io34');
    expect(p.visible).toBe(true);
    expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, [p.x, p.y])).toBe('CANVAS');
    await page.mouse.move(p.x, p.y);
    const pop = page.locator('#bx-pop');
    await expect(pop).toBeVisible();
    await expect(pop.locator('.pop-head')).toContainText('IO34');
    const box = await pop.boundingBox();
    expectInside(box, page.viewportSize()!);
    expect(gapTo(p, box!), 'the pop-up leaves the pin in sight').toBeGreaterThanOrEqual(6);
    // On top: what the page shows at the pop-up's middle is the pop-up, not the full-screen stage.
    expect(await pop.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    })).toBe(true);
  });

  test('the mouse can go from the pin onto its pop-up and use the link', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    const p = await onModel(page, 'io34');
    await page.mouse.move(p.x, p.y);
    const pop = page.locator('#bx-pop');
    await expect(pop).toBeVisible();
    const link = pop.getByRole('link', { name: 'See it in the list' });
    const l = (await link.boundingBox())!;
    await page.mouse.move(l.x + 20, l.y + l.height / 2, { steps: 8 });
    await page.waitForTimeout(400); // longer than the pop-up's grace before it hides
    await expect(pop).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/#pin-io34$/);
  });

  test('in 3D, Tab into the stage then ArrowDown shows the second pin\'s pop-up, pointing at that pin on the model', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await pressed(page, 'Full screen').focus();
    await page.keyboard.press('Tab');
    const pop = page.locator('#bx-pop');
    await expect(page.locator('#stage svg .pill.pn[data-pin="3v3"]')).toBeFocused();
    await expect(pop.locator('.pop-head')).toContainText('3V3');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#stage svg .pill.pn[data-pin="en"]')).toBeFocused();
    await expect(page.locator('#stage')).toHaveAttribute('data-view', '3d');
    await expect(pop).toBeVisible();
    await expect(pop.locator('.pop-head')).toContainText('EN');
    expect(await ringed(page)).toEqual(['en']);
    // Beside the pin where the model shows it, or by the canvas's top left corner where it does not.
    await expect.poll(async () => {
      const p = await onModel(page, 'en');
      const c = (await page.locator('#stage canvas').boundingBox())!;
      const at = p.visible ? p : { x: c.x, y: c.y };
      const g = gapTo(at, (await pop.boundingBox())!);
      return g >= 6 && g <= (p.visible ? 12 : 13);
    }).toBe(true);
    expectInside(await pop.boundingBox(), page.viewportSize()!);
    await page.keyboard.press('Escape');
    await expect(pop).toBeHidden();
    expect(await ringed(page)).toEqual([]);
  });

  test('a pill whose pin is out of sight from the camera has its pop-up by the canvas\'s top left corner, clear of the stage\'s buttons', async ({ page }) => {
    await page.goto('/boards/zz-test-everything/?bxtest=1');
    await opened(page);
    // The stage's corner well on screen, so the pop-up can sit right beside it.
    await page.locator('#stage').evaluate((s) => window.scrollBy(0, s.getBoundingClientRect().top - 100));
    const p = await onModel(page, 'tp-1');
    expect(p.visible, 'a test pad under the board, seen from above').toBe(false);
    await page.locator('#stage svg .pill.pn[data-pin="tp-1"]').focus();
    const pop = page.locator('#bx-pop');
    await expect(pop).toBeVisible();
    await expect(page.locator('#stage')).toHaveAttribute('data-view', '3d');
    // Beside the corner and below the bar of buttons above it: 9 px across and 8 px down.
    await expect.poll(async () => {
      const c = (await page.locator('#stage canvas').boundingBox())!;
      const g = gapTo({ x: c.x, y: c.y }, (await pop.boundingBox())!);
      return g >= 6 && g <= 13;
    }).toBe(true);
    const bar = (await page.locator('#stage .stage-bar').boundingBox())!;
    const box = (await pop.boundingBox())!;
    expect(box.y, 'the pop-up is clear of the stage\'s buttons').toBeGreaterThanOrEqual(bar.y + bar.height);
    expectInside(box, page.viewportSize()!);
    expect(await ringed(page)).toEqual(['tp-1']);
  });
});

test('a throw while the model mounts leaves nothing behind: no canvas, no WebGL context, no listener', async ({ page }) => {
  const errors = errorsOf(page);
  const warnings: string[] = [];
  page.on('console', (m) => { if (m.type() === 'warning') warnings.push(m.text()); });
  await page.addInitScript(() => {
    const w = window as unknown as { __contexts: WebGLRenderingContext[]; __live: Set<unknown[]> };
    // Every WebGL context made on a canvas in the page (the support check's own canvas is never in the page).
    w.__contexts = [];
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
      const ctx = (getContext as (...a: unknown[]) => unknown).apply(this, args);
      if (ctx && this.isConnected && /webgl/.test(String(args[0]))) w.__contexts.push(ctx as WebGLRenderingContext);
      return ctx;
    } as typeof getContext;
    // Every listener the viewer or three.js adds and has not removed (told apart by the script it comes from).
    w.__live = new Set();
    const ours = () => /\/(viewer|three)\.[\w-]+\.js/.test(new Error().stack ?? '');
    const capture = (o: unknown) => (typeof o === 'boolean' ? o : !!(o as { capture?: boolean } | undefined)?.capture);
    const add = EventTarget.prototype.addEventListener;
    const remove = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: unknown, o?: unknown) {
      if (ours()) w.__live.add([this, type, fn, capture(o)]);
      return add.call(this, type, fn as EventListener, o as AddEventListenerOptions);
    };
    EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, fn: unknown, o?: unknown) {
      for (const e of w.__live) if (e[0] === this && e[1] === type && e[2] === fn && e[3] === capture(o)) w.__live.delete(e);
      return remove.call(this, type, fn as EventListener, o as EventListenerOptions);
    };
    // The mount throws late, once the renderer, the controls, the labels and the listeners are all made: the viewer
    // asks for the screen's pixel density last.
    const matchMedia = window.matchMedia.bind(window);
    window.matchMedia = (q: string) => {
      if (q.includes('resolution')) throw new Error('test: the mount fails here');
      return matchMedia(q);
    };
  });
  await page.goto(url);
  await expect.poll(() => warnings.some((t) => t.includes('could not be drawn')), { timeout: 30_000 }).toBe(true);
  await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
  await expect(page.locator('#stage canvas')).toHaveCount(0);
  expect(await seen(page.locator('#stage svg .pill.pn').first())).toBe(true);
  const left = await page.evaluate(() => {
    const w = window as unknown as { __contexts: WebGLRenderingContext[]; __live: Set<[EventTarget, string]> };
    return {
      contexts: w.__contexts.length,
      lost: w.__contexts.every((c) => c.isContextLost()),
      // Listeners on a canvas or a label that has left the page go with it; any other would outlive the viewer.
      listeners: [...w.__live].filter(([t]) => !(t instanceof Node) || t.isConnected).map(([t, type]) => `${t.constructor.name} ${type}`),
    };
  });
  expect(left.contexts, 'the viewer made a context before it threw').toBeGreaterThan(0);
  expect(left.lost, 'every context it made is let go').toBe(true);
  expect(left.listeners).toEqual([]);
  expect(errors).toEqual([]);
});

test('with no theme picked, a light/dark flip of the device repaints the page and the model; a picked theme stays', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`${url}?bxtest=1`);
  await opened(page);
  const html = page.locator('html');
  const background = () => page.evaluate(() => window.__bxViewer!.test!.background());
  await expect(html).toHaveAttribute('data-theme', 'light');
  expect(await background()).toBe('#e3e9f1');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect.poll(background).toBe('#16233b');

  // The visitor picks light: the device's next flip changes nothing.
  await page.locator('.site-header [data-theme-switch]').click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect.poll(background).toBe('#e3e9f1');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(200);
  await expect(html).toHaveAttribute('data-theme', 'light');
  expect(await background()).toBe('#e3e9f1');
});

for (const board of ['esp32-devkitc-v4', 'zz-test-everything']) {
  test(`with the model on screen, ${board} passes axe in both themes, keeps 44 px targets and never scrolls sideways`, async ({ page }) => {
    test.slow(); // two loads with the model, two axe runs, five widths: slow in software rendering beside other tests
    const errors = errorsOf(page);
    const viewport = page.viewportSize()!;
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`/boards/${board}/`);
      await opened(page);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect.soft(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`), `axe in ${scheme}`).toEqual([]);
    }
    const short = await page.locator('#stage button:visible').evaluateAll((els) =>
      els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent!.trim()));
    expect.soft(short, 'targets under 44 px tall').toEqual([]);
    for (const width of [320, 360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const over = await page.evaluate(() => new Promise<number>((done) => requestAnimationFrame(() => requestAnimationFrame(() =>
        done(document.documentElement.scrollWidth - document.documentElement.clientWidth)))));
      expect.soft(over, `sideways scroll at ${width}px`).toBe(0);
    }
    await page.setViewportSize(viewport);
    expect(errors).toEqual([]);
  });
}
