import AxeBuilder from '@axe-core/playwright';
import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test';
import type { ViewerHandle } from '../../src/viewer/index';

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

test('losing the WebGL context puts the drawing back', async ({ page }) => {
  const errors = errorsOf(page);
  await page.goto(url);
  await opened(page);
  await page.evaluate(() => document.querySelector<HTMLCanvasElement>('#stage canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
  await expect(page.locator('#stage canvas')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'View' })).toBeHidden();
  await expect(page.locator('#stage .hint')).toBeHidden();
  expect(await seen(page.locator('#stage svg .pill.pn').first())).toBe(true);
  expect(errors).toEqual([]);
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
  // The home page's stage stays the flat drawing until it gets the model too (plan 2, task 10).
  for (const path of ['/boards/esp32-devkitc-v4/datasheet/', '/families/esp32/', '/']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(scripts).toEqual([]);

  await page.setViewportSize({ width: 390, height: 400 });
  await page.goto(url);
  const stage = page.locator('#stage');
  expect((await stage.boundingBox())!.y, 'the stage starts below the fold').toBeGreaterThan(400);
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
  });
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
