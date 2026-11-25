import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { ViewerHandle } from '../../src/viewer/index';

/*
 * The 3D viewer, through its dev page /dev/viewer/?board=<id> (built only with BX_FIXTURE_BOARDS=1). The page puts
 * the handle on window.__bxViewer, writes the last viewer event to <html data-last="<event> <id>"> and sets
 * data-ready="1" once the first frame is drawn. Reduced motion keeps the model still, so a projected point stays put.
 */

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

const REPORT_DIR = '.superpowers/sdd/2026-11-24-board-explorer-2-viewer';

test.use({ reducedMotion: 'reduce' });

/** Opens a board in the dev viewer and waits for its first frame; returns the console errors, which keep arriving. */
async function open(page: Page, board: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/dev/viewer/?board=${board}`);
  await expect(page.locator('html')).toHaveAttribute('data-ready', '1', { timeout: 60_000 });
  return errors;
}

/** Where the viewer draws a pin or a part: inside the canvas (p), and on the page (x, y). */
async function onScreen(page: Page, id: { pin: string } | { part: string }) {
  const p = await page.evaluate((what) => window.__bxViewer!.project(what), id);
  const box = (await page.locator('#host canvas').boundingBox())!;
  expect(p, JSON.stringify(id)).not.toBeNull();
  return { p: p!, box, x: box.x + p!.x, y: box.y + p!.y };
}

type RGB = [number, number, number];

/** Decodes a PNG in the page: how many distinct colours it has, and the pixels at its centre and near its corner. */
async function pixels(page: Page, png: Buffer): Promise<{ colours: number; centre: RGB; corner: RGB }> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const colours = new Set<number>();
    for (let i = 0; i < d.length; i += 4) colours.add((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
    const at = (x: number, y: number): [number, number, number] => {
      const i = (y * c.width + x) * 4;
      return [d[i]!, d[i + 1]!, d[i + 2]!];
    };
    return { colours: colours.size, centre: at(c.width >> 1, c.height >> 1), corner: at(3, 3) };
  }, png.toString('base64'));
}

const hex = (s: string): RGB => [1, 3, 5].map((i) => parseInt(s.trim().slice(i, i + 2), 16)) as RGB;
const distance = (a: RGB, b: RGB) => Math.max(...a.map((v, i) => Math.abs(v - b[i]!)));

test('the test browser has WebGL 2', async ({ page }) => {
  await page.goto('about:blank');
  const ok = await page.evaluate(() => document.createElement('canvas').getContext('webgl2') !== null);
  expect(ok).toBe(true);
});

test('the ESP32 draws: ready, no console error, and the canvas is not blank', async ({ page }) => {
  const errors = await open(page, 'esp32-devkitc-v4');
  // The labels are HTML over the canvas: out of the way, so the pixels are the model's.
  await page.evaluate(() => window.__bxViewer!.setLabels(false));
  const px = await pixels(page, await page.locator('#host canvas').screenshot());
  const stage = hex(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--stage')));
  expect(px.colours).toBeGreaterThan(50);
  // The corner is the stage background; the centre is the board.
  expect(distance(px.corner, stage)).toBeLessThanOrEqual(2);
  expect(distance(px.centre, stage)).toBeGreaterThan(24);
  expect(errors).toEqual([]);
});

test('pointing at a pin reports it', async ({ page }) => {
  await open(page, 'esp32-devkitc-v4');
  await page.evaluate(() => window.__bxViewer!.setLabels(false));
  const { p, box, x, y } = await onScreen(page, { pin: 'io23' });
  expect(p.visible).toBe(true);
  expect(p.x).toBeGreaterThan(0);
  expect(p.x).toBeLessThan(box.width);
  expect(p.y).toBeGreaterThan(0);
  expect(p.y).toBeLessThan(box.height);
  await page.mouse.move(x, y);
  await expect(page.locator('html')).toHaveAttribute('data-last', 'onPinHover io23');
});

test('clicking a part reports it', async ({ page }) => {
  await open(page, 'esp32-devkitc-v4');
  await page.evaluate(() => window.__bxViewer!.setLabels(false));
  const { p, x, y } = await onScreen(page, { part: 'usb' });
  expect(p.visible).toBe(true);
  await page.mouse.click(x, y);
  await expect(page.locator('html')).toHaveAttribute('data-last', 'onPartTap usb');
});

test('a part label is a button that reports its part', async ({ page }) => {
  await open(page, 'esp32-devkitc-v4');
  const label = page.getByRole('button', { name: 'Micro-USB port' });
  await expect(label).toBeVisible();
  expect((await label.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await label.click();
  await expect(page.locator('html')).toHaveAttribute('data-last', 'onPartTap usb');
});

test('an underside part can be clicked in the underside view', async ({ page }) => {
  await open(page, 'zz-test-everything');
  await page.evaluate(() => window.__bxViewer!.setLabels(false));
  await page.getByRole('button', { name: 'Underside' }).click();
  const { p, x, y } = await onScreen(page, { part: 'under-chip' });
  expect(p.visible).toBe(true);
  await page.mouse.click(x, y);
  await expect(page.locator('html')).toHaveAttribute('data-last', 'onPartTap under-chip');
});

test('focus fades every other pin to 0.14, and null lights them all again', async ({ page }) => {
  await open(page, 'esp32-devkitc-v4');
  const read = () => page.evaluate(() => ['io23', 'io22', 'gnd-j3-1'].map((id) => window.__bxViewer!.test!.markerOpacity(id)));
  await page.evaluate(() => window.__bxViewer!.setFocus(['io23']));
  expect(await read()).toEqual([1, 0.14, 0.14]);
  await page.evaluate(() => window.__bxViewer!.setFocus(null));
  expect(await read()).toEqual([1, 1, 1]);
});

test('the shape zoo draws with no console error', async ({ page }) => {
  const errors = await open(page, 'zz-test-shapes');
  mkdirSync(REPORT_DIR, { recursive: true });
  await page.screenshot({ path: join(REPORT_DIR, 'task-6-shapes.png') });
  expect(errors).toEqual([]);
});

for (const board of ['esp32-devkitc-v4', 'zz-test-shapes']) {
  test(`dispose removes the canvas and frees every geometry and texture (${board})`, async ({ page }) => {
    await open(page, board);
    const before = await page.evaluate(() => window.__bxViewer!.test!.memory());
    expect(before.geometries).toBeGreaterThan(0);
    expect(before.textures).toBeGreaterThan(0);
    const { left, after, lost } = await page.evaluate(() => {
      const gl = document.querySelector<HTMLCanvasElement>('#host canvas')!.getContext('webgl2')!;
      window.__bxViewer!.dispose();
      return { left: window.__bxViewer!.test!.leftAtDispose(), after: window.__bxViewer!.test!.memory(), lost: gl.isContextLost() };
    });
    // The context itself is let go at once, not when the garbage collector gets round to the canvas.
    expect(lost).toBe(true);
    // Before the renderer itself goes, the one texture left is its own: three's 16 by 16 DFG lookup table for
    // physically based materials. Everything the viewer made is gone.
    expect(left).toEqual({ geometries: 0, textures: 1 });
    expect(after).toEqual({ geometries: 0, textures: 0 });
    await expect(page.locator('#host canvas')).toHaveCount(0);
    await expect(page.locator('#host > *')).toHaveCount(0);
  });
}

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the model turns slowly until the first drag, then stays where it is left', async ({ page }) => {
    // Software rendering beside other WebGL tests can hold a frame up for seconds, and the turn only moves on a frame.
    test.slow();
    await open(page, 'esp32-devkitc-v4');
    await page.evaluate(() => window.__bxViewer!.setLabels(false));
    const azimuth = () => page.evaluate(() => window.__bxViewer!.test!.azimuth());
    const t0 = Date.now();
    const a0 = await azimuth();
    // It turns: by 0.05 rad soon (a third of a second's turn), and never faster than 0.4 rad a second.
    // One turn in about 40 s is about 0.16 rad a second.
    await expect.poll(async () => Math.abs((await azimuth()) - a0), { timeout: 30_000 }).toBeGreaterThan(0.05);
    const turned = Math.abs((await azimuth()) - a0);
    expect(turned / ((Date.now() - t0) / 1000)).toBeLessThan(0.4);
    const box = (await page.locator('#host canvas').boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.8);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.8, { steps: 5 });
    await page.mouse.up();
    await expect(page.locator('html')).toHaveAttribute('data-interacted', '1');
    // The drag's glide dies away and the loop stops: it would run on for good if the idle turn had come back. (The
    // glide's damping counts frames, and software rendering beside other tests can draw under one a second.)
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.looping()), { timeout: 90_000 }).toBe(false);
    const a1 = await azimuth();
    await page.waitForTimeout(1500);
    expect(Math.abs((await azimuth()) - a1)).toBeLessThan(1e-6);
  });
});
