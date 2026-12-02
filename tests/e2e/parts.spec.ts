import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test';
import type { ViewerHandle } from '../../src/viewer/index';
import { openPartRow } from './part-row';

/*
 * Selecting a part (src/scripts/parts.ts): a tap on the model, a part label or a "Show on board" button in "Parts on
 * the board" shows that part's card: over the right side of the model on a wide screen, under the stage on a phone.
 * Watch out stays where it is. Runs in the `webgl` project (software WebGL); `?bxtest=1` puts the viewer's handle, with
 * its test hooks, on window.__bxViewer.
 */

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

const url = '/boards/esp32-devkitc-v4/';

function errorsOf(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

/** Waits until the stage shows the model, then for the fonts and two frames. */
async function opened(page: Page): Promise<void> {
  const stage = page.locator('#stage');
  await expect(stage).toHaveClass(/\bhas-3d\b/, { timeout: 30_000 });
  await expect(stage.locator('.stage-3d canvas')).toHaveCount(1);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    await frame();
    await frame();
  });
}

const pressed = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function labelsOff(page: Page): Promise<void> {
  const button = pressed(page, 'Labels');
  if ((await button.getAttribute('aria-pressed')) === 'true') await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
}

/** Where the model draws a pin or a part, in viewport pixels, and whether it is in sight from the camera. */
async function onModel(page: Page, id: { pin: string } | { part: string }): Promise<{ x: number; y: number; visible: boolean }> {
  return page.evaluate((what) => {
    const p = window.__bxViewer!.project(what)!;
    const r = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y, visible: p.visible };
  }, id);
}

const tagAt = (page: Page, p: { x: number; y: number }) =>
  page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.tagName, [p.x, p.y]);

const selected = (page: Page) => page.evaluate(() => window.__bxViewer!.test!.selected());
/** Waits for two frames, so whatever the last change asked for has been drawn. */
const frames = (page: Page): Promise<void> => page.evaluate(() => new Promise<void>((done) =>
  requestAnimationFrame(() => requestAnimationFrame(() => done()))));
const panel = (page: Page) => page.locator('#part-panel');
const heading = (page: Page) => panel(page).getByRole('heading', { level: 2 });
const close = (page: Page) => panel(page).getByRole('button', { name: 'Close' });
/** Whether the card is over the model: in the stage's scene. */
const overModel = (page: Page) => panel(page).evaluate((el) => !!el.closest('#stage .scene'));
/** Whether the card is under the stage, in the page. */
const underStage = (page: Page) => panel(page).evaluate((el) => !el.closest('#stage') && !!el.closest('.explore'));
const hash = (page: Page) => page.evaluate(() => location.hash);

type Rect = { x: number; y: number; width: number; height: number };
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
const covers = (a: Rect, p: { x: number; y: number }) => p.x >= a.x && p.x <= a.x + a.width && p.y >= a.y && p.y <= a.y + a.height;

/** The box lies wholly inside the viewport. */
async function inside(page: Page, el: Locator): Promise<boolean> {
  const b = await el.boundingBox();
  const v = page.viewportSize()!;
  return !!b && b.x >= 0 && b.y >= 0 && b.x + b.width <= v.width && b.y + b.height <= v.height;
}

/** The text a reader gets from an element, white space collapsed. */
const words = (el: Locator) => el.evaluate((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim());

/** One finger from `from` to `to`, in viewport pixels, through the browser's real touch input. */
async function touchDrag(cdp: CDPSession, from: { x: number; y: number }, to: { x: number; y: number }, steps = 10): Promise<void> {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: from.x, y: from.y }] });
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test.describe('with the model still', () => {
  test.use({ reducedMotion: 'reduce' });

  test('a click on a part of the model shows its card over the model, and Watch out stays; Next, Previous and Close step and put it away', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    await page.mouse.move(0, 0);
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();

    const p = await onModel(page, { part: 'usb' });
    expect(p.visible).toBe(true);
    expect(await tagAt(page, p)).toBe('CANVAS');
    await page.mouse.click(p.x, p.y);

    await expect(panel(page)).toBeVisible();
    expect(await overModel(page)).toBe(true);
    await expect(heading(page)).toHaveText('Micro-USB port');
    await expect(panel(page)).toContainText('Power in, and the data link to your computer.');
    // Its sources are in a row of their own, closed until clicked.
    await expect(panel(page).locator('details.sub summary')).toHaveText('Sources (1)');
    await panel(page).locator('details.sub summary').click();
    await expect(panel(page)).toContainText('ESP32-DevKitC V4 user guide');
    await panel(page).locator('details.sub summary').click();
    // Watch out no longer gives way to the part.
    await expect(page.locator('#watch')).toBeVisible();
    expect(await selected(page)).toBe('usb');
    // The address names the part, and the page did not jump to its entry in the list.
    expect(await hash(page)).toBe('#part-usb');
    await expect(page.locator('#stage canvas')).toBeInViewport();
    await expect(page.locator('li#part-usb')).not.toBeInViewport();
    // Everything its row in "Parts on the board" says once open, facts and all (its heading is the row's summary).
    await openPartRow(page, 'usb');
    const entry = (await words(page.locator('li#part-usb .qrow-body').first())).replace(/ ?Show on board$/, '');
    expect(await words(panel(page).locator('.part-body'))).toBe(`Micro-USB port ${entry}`);

    // Next and Previous step in the data file's order: usb, then boot.
    await panel(page).getByRole('button', { name: 'Next' }).click();
    await expect(heading(page)).toHaveText('Boot button');
    expect(await selected(page)).toBe('boot');
    expect(await hash(page)).toBe('#part-boot');
    await panel(page).getByRole('button', { name: 'Previous' }).click();
    await expect(heading(page)).toHaveText('Micro-USB port');
    expect(await selected(page)).toBe('usb');

    await close(page).click();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();
    expect(await selected(page)).toBeNull();
    expect(await hash(page)).toBe('');
    expect(errors).toEqual([]);
  });

  test('loading the page with #part-boot selects the Boot button and brings the stage on screen', async ({ page }) => {
    await page.goto(`${url}?bxtest=1#part-boot`);
    await opened(page);
    await expect(heading(page)).toHaveText('Boot button');
    await expect.poll(() => selected(page)).toBe('boot');
    await expect(page.locator('#stage canvas')).toBeInViewport();
  });

  test('"Show on board" selects its part and takes focus to it; Escape in the card puts it away, and focus goes back to the button', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const show = page.locator('#parts button[data-part="en"]');
    await openPartRow(page, 'en');
    await expect(show).toHaveText('Show on board');
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText('EN button');
    await expect(heading(page)).toBeFocused();
    await expect(page.locator('#stage canvas')).toBeInViewport();
    expect(await selected(page)).toBe('en');
    await expect(page.locator('#watch')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();
    await expect(show).toBeFocused();
    expect(await selected(page)).toBeNull();
  });

  test('"Show on board" from Pinout turns the stage to 3D first, and the part is selected', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await pressed(page, 'Pinout').click();
    await expect(page.locator('#stage')).toHaveAttribute('data-view', 'top');
    await openPartRow(page, 'usb');
    await page.locator('#parts button[data-part="usb"]').click();
    await expect(page.locator('#stage')).toHaveAttribute('data-view', '3d');
    await expect(pressed(page, '3D')).toHaveAttribute('aria-pressed', 'true');
    await expect(pressed(page, 'Pinout')).toHaveAttribute('aria-pressed', 'false');
    expect(await selected(page)).toBe('usb');
  });

  test('a part picked from Underside that lies on the top face leaves the Underside button not pressed', async ({ page }) => {
    await page.goto('/boards/zz-test-everything/?bxtest=1');
    await opened(page);
    await pressed(page, 'Underside').click();
    await expect(pressed(page, 'Underside')).toHaveAttribute('aria-pressed', 'true');
    await openPartRow(page, 'fpga');
    await page.locator('#parts button[data-part="fpga"]').click();
    expect(await selected(page)).toBe('fpga');
    await expect(pressed(page, 'Underside')).toHaveAttribute('aria-pressed', 'false');
    await expect(pressed(page, '3D')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#stage')).toHaveAttribute('data-view', '3d');
  });

  test('Close takes focus back to what picked the part: its "Show on board" button, or its label on the model', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const back = close(page);
    const show = page.locator('#parts button[data-part="boot"]');
    await openPartRow(page, 'boot');
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText('Boot button');
    // Next does not change what picked it.
    await panel(page).getByRole('button', { name: 'Next' }).click();
    await back.focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeHidden();
    await expect(show).toBeFocused();

    await page.locator('#stage').scrollIntoViewIfNeeded();
    // A label further along the model, at the stage's left, clear of the card.
    const label = page.locator('#stage .bx-label.on', { hasText: 'EN button' });
    const name = (await label.textContent())!.trim();
    await label.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText(name);
    await back.focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#stage .bx-label', { hasText: name })).toBeFocused();
  });

  // The picked part's own label stays shown while its part is picked, even where it then covers a pin: focus is on it.
  test('Close takes focus back to what picked the part: its "Show on board" button, or its label on the model (the first label shown)', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const back = close(page);
    const show = page.locator('#parts button[data-part="boot"]');
    await openPartRow(page, 'boot');
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText('Boot button');
    // Next does not change what picked it.
    await panel(page).getByRole('button', { name: 'Next' }).click();
    await back.focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeHidden();
    await expect(show).toBeFocused();

    await page.locator('#stage').scrollIntoViewIfNeeded();
    const label = page.locator('#stage .bx-label.on').first();
    const name = (await label.textContent())!.trim();
    await label.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText(name);
    // The label that picked it is still there, with focus, once the camera has flown to the part.
    await frames(page);
    await expect(page.locator('#stage .bx-label.on.sel', { hasText: name })).toBeFocused();
    await back.focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#stage .bx-label', { hasText: name })).toBeFocused();
  });

  test('the address picks the part: an in-page link or an edited address selects it or lets it go; a malformed one is ignored', async ({ page }) => {
    const errors = errorsOf(page);
    /** Sets the address's #part, and waits for the page to have heard of it. */
    const goHash = (hash: string) => page.evaluate((h) => new Promise<void>((done) => {
      window.addEventListener('hashchange', () => requestAnimationFrame(() => done()), { once: true });
      location.hash = h;
    }), hash);
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    // A link to a part from elsewhere on the page.
    await page.evaluate(() => {
      const a = Object.assign(document.createElement('a'), { href: '#part-en', id: 'to-en', textContent: 'The EN button' });
      document.getElementById('pins')!.prepend(a);
    });
    await page.locator('#to-en').click();
    await expect(heading(page)).toHaveText('EN button');
    expect(await selected(page)).toBe('en');
    // The stage, not the part's entry in the list the browser jumped to.
    await expect(page.locator('#stage canvas')).toBeInViewport();

    await goHash('#part-boot');
    await expect(heading(page)).toHaveText('Boot button');
    expect(await selected(page)).toBe('boot');
    // An edited address, like Back, leaves the stage on screen and the part's row in the list as it was: the card
    // says it all.
    await expect(page.locator('#stage canvas')).toBeInViewport();
    await expect(page.locator('li#part-boot > details')).not.toHaveAttribute('open', /.*/);
    // A jump to something else on the page leaves the part as it is.
    await goHash('#pin-io12');
    expect(await selected(page)).toBe('boot');
    await expect(heading(page)).toHaveText('Boot button');
    // The part already shown, asked for again from down there, brings the stage back.
    await goHash('#part-boot');
    expect(await selected(page)).toBe('boot');
    await expect(page.locator('#stage canvas')).toBeInViewport();
    await expect(page.locator('li#part-boot > details')).not.toHaveAttribute('open', /.*/);
    // A part the board does not have, or no part at all, lets it go.
    await goHash('#part-nope');
    await expect(panel(page)).toBeHidden();
    expect(await selected(page)).toBeNull();
    await goHash('#part-boot');
    await expect(heading(page)).toHaveText('Boot button');
    await goHash('');
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();
    // A malformed address throws nothing and picks nothing, after load and at load.
    await goHash('#part-%E0%A4%A');
    await expect(panel(page)).toBeHidden();
    await page.goto(`${url}?bxtest=1#part-%E0%A4%A`);
    await opened(page);
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Back from a source the card links to brings the card back with the stage on screen, not the part\'s row in the list', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    await page.mouse.move(0, 0);
    const p = await onModel(page, { part: 'usb' });
    await page.mouse.click(p.x, p.y);
    await expect(heading(page)).toHaveText('Micro-USB port');
    expect(await hash(page)).toBe('#part-usb');
    // Follow the source the card names.
    const sources = panel(page).locator('details.sub', { hasText: 'Sources' });
    await sources.locator('summary').click();
    const link = sources.locator('a[href^="#source-"]').first();
    const href = (await link.getAttribute('href'))!;
    await link.click();
    await expect(page.locator(href)).toBeInViewport();
    expect(await hash(page)).toBe(href);
    await expect(page.locator('#stage canvas')).not.toBeInViewport();

    await page.goBack();
    await expect.poll(() => hash(page)).toBe('#part-usb');
    await frames(page);
    await expect(page.locator('#stage canvas')).toBeInViewport();
    await expect(panel(page)).toBeVisible();
    await expect(heading(page)).toHaveText('Micro-USB port');
    expect(await selected(page)).toBe('usb');
    await expect(page.locator('li#part-usb > details')).not.toHaveAttribute('open', /.*/);
    expect(errors).toEqual([]);
  });

  test('a part picked by its label from the keyboard: Escape puts it away and the label keeps focus', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const label = page.locator('#stage .bx-label.on', { hasText: 'EN button' });
    const name = (await label.textContent())!.trim();
    await label.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText(name);
    await expect(label).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    expect(await selected(page)).toBeNull();
    await expect(page.locator('#stage .bx-label', { hasText: name })).toBeFocused();
  });

  test('with a pin\'s pop-up open, the first Escape closes the pop-up and the card stays; the next puts the part away', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const label = page.locator('#stage .bx-label.on', { hasText: 'EN button' });
    const name = (await label.textContent())!.trim();
    await label.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText(name);
    // Focus in the card, and a pin pointed at on the model, clear of the card.
    await panel(page).getByRole('button', { name: 'Next' }).focus();
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.looping())).toBe(false);
    await frames(page);
    const card = (await panel(page).boundingBox())!;
    const pin = await page.evaluate((cardX) => {
      const v = window.__bxViewer!;
      const canvas = document.querySelector('#stage canvas');
      const host = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
      const ids = (JSON.parse(document.getElementById('bx-model')!.textContent!) as { headers: { pins: { id: string }[] }[] })
        .headers.flatMap((h) => h.pins.map((p) => p.id));
      return ids.map((id) => ({ id, p: v.project({ pin: id })! })).filter((x) => x.p.visible)
        .map(({ id, p }) => ({ id, x: host.left + p.x, y: host.top + p.y }))
        .find((p) => p.x < cardX - 40 && document.elementFromPoint(p.x, p.y) === canvas) ?? null;
    }, card.x);
    expect(pin, 'a pin in sight left of the card').not.toBeNull();
    await page.mouse.move(pin!.x, pin!.y, { steps: 3 });
    const pop = page.locator('#bx-pop');
    await expect(pop).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(pop).toBeHidden();
    await expect(panel(page)).toBeVisible();
    await expect(heading(page)).toHaveText(name);
    expect(await selected(page)).not.toBeNull();
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    expect(await selected(page)).toBeNull();
  });

  test('the stage\'s status line, always in the layout, says which part was picked', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    await page.mouse.move(0, 0);
    const status = page.locator('#stage .part-status');
    await expect(status).toHaveAttribute('aria-live', 'polite');
    // In the layout before anything is said: a live region that appears with its text is often not read out.
    expect(await status.evaluate((e) => e.getClientRects().length > 0 && !e.closest('[hidden]'))).toBe(true);
    await expect(status).toHaveText('');
    const p = await onModel(page, { part: 'usb' });
    await page.mouse.click(p.x, p.y);
    await expect(status).toHaveText('Micro-USB port selected');
    await panel(page).getByRole('button', { name: 'Next' }).click();
    await expect(status).toHaveText('Boot button selected');
    await close(page).click();
    await expect(status).toHaveText('');
  });

  test('picking the part already shown changes nothing', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    await page.mouse.move(0, 0);
    const p = await onModel(page, { part: 'usb' });
    await page.mouse.click(p.x, p.y);
    await expect(heading(page)).toHaveText('Micro-USB port');
    await page.evaluate(() => {
      const w = window as unknown as { picks: number };
      w.picks = 0;
      document.addEventListener('bx:part', () => { w.picks++; });
      document.querySelector<HTMLElement>('#part-panel h2')!.dataset.mark = 'first';
    });
    const q = await onModel(page, { part: 'usb' });
    expect(q.visible).toBe(true);
    // A tap on the model, which is on screen, scrolls nothing: the stage is not asked to come into view.
    await page.evaluate(() => {
      const w = window as unknown as { reveals: number };
      w.reveals = 0;
      const stage = document.getElementById('stage')!;
      const own = stage.scrollIntoView.bind(stage);
      stage.scrollIntoView = (o?: boolean | ScrollIntoViewOptions) => { w.reveals++; own(o); };
    });
    await page.mouse.click(q.x, q.y);
    await frames(page);
    expect(await page.evaluate(() => (window as unknown as { reveals: number }).reveals)).toBe(0);
    await openPartRow(page, 'usb');
    await page.locator('#parts button[data-part="usb"]').click();
    await expect(heading(page)).toBeFocused();
    expect(await page.evaluate(() => (window as unknown as { picks: number }).picks)).toBe(0);
    await expect(heading(page)).toHaveAttribute('data-mark', 'first');
  });

  test('a lost WebGL context that comes back keeps the part: the panel stays and the model has it picked again', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await openPartRow(page, 'boot');
    await page.locator('#parts button[data-part="boot"]').click();
    await expect(heading(page)).toHaveText('Boot button');
    await page.evaluate(() => {
      const lose = document.querySelector<HTMLCanvasElement>('#stage canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!;
      (window as unknown as { __lose: typeof lose }).__lose = lose;
      lose.loseContext();
    });
    await expect(panel(page)).toBeVisible();
    await page.evaluate(() => (window as unknown as { __lose: { restoreContext(): void } }).__lose.restoreContext());
    await expect.poll(() => page.evaluate(() => window.__bxViewer?.test?.selected() ?? 'none'), { timeout: 30_000 }).toBe('boot');
    await expect(heading(page)).toHaveText('Boot button');
    expect(errors).toEqual([]);
  });

  test('a tap on empty stage clears the part', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    await openPartRow(page, 'boot');
    await page.locator('#parts button[data-part="boot"]').click();
    await expect(heading(page)).toHaveText('Boot button');
    await expect.poll(() => selected(page)).toBe('boot');
    const c = (await page.locator('#stage canvas').boundingBox())!;
    expect(await tagAt(page, { x: c.x + 10, y: c.y + 10 })).toBe('CANVAS');
    await page.mouse.click(c.x + 10, c.y + 10);
    await expect(panel(page)).toBeHidden();
    expect(await selected(page)).toBeNull();
  });

  test('a part label never sits over a pin of the model', async ({ page }) => {
    for (const board of ['esp32-devkitc-v4', 'arduino-uno-r3']) {
      await page.goto(`/boards/${board}/?bxtest=1`);
      await page.locator('#stage').scrollIntoViewIfNeeded();
      await opened(page);
      await expect(pressed(page, 'Labels')).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => page.locator('#stage .bx-label.on').count()).toBeGreaterThan(0);
      const over = await page.evaluate(() => {
        const v = window.__bxViewer!;
        const host = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
        const ids = (JSON.parse(document.getElementById('bx-model')!.textContent!) as { headers: { pins: { id: string }[] }[] })
          .headers.flatMap((h) => h.pins.map((p) => p.id));
        const pins = ids.map((id) => ({ id, p: v.project({ pin: id })! })).filter((x) => x.p.visible)
          .map(({ id, p }) => ({ id, x: host.left + p.x, y: host.top + p.y }));
        const out: string[] = [];
        for (const label of document.querySelectorAll('#stage .bx-label.on')) {
          const r = label.getBoundingClientRect();
          for (const pin of pins) if (pin.x >= r.left && pin.x <= r.right && pin.y >= r.top && pin.y <= r.bottom) out.push(`${label.textContent} over ${pin.id}`);
        }
        return out;
      });
      expect(over, board).toEqual([]);
    }
  });

  test('Ctrl + wheel over a part label zooms the model, not the page', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    const label = page.locator('#stage .bx-label.on').first();
    await expect(label).toHaveCount(1);
    const b = (await label.locator('span').boundingBox())!;
    await page.evaluate(() => {
      window.addEventListener('wheel', (e) => { document.documentElement.dataset.wheel = String(e.defaultPrevented); }, { passive: true });
    });
    const distance = () => page.evaluate(() => window.__bxViewer!.test!.distance());
    const d0 = await distance();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -400);
    await page.keyboard.up('Control');
    await expect.poll(distance).toBeLessThan(d0 - 1);
    await expect(page.locator('html')).toHaveAttribute('data-wheel', 'true');
  });

  test('with a mouse, a click on a pin opens its pop-up and pointing still moves it to other pins', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    await labelsOff(page);
    const a = await onModel(page, { pin: 'io34' });
    expect(a.visible).toBe(true);
    await page.mouse.click(a.x, a.y);
    const pop = page.locator('#bx-pop');
    await expect(pop.locator('.pop-head')).toContainText('IO34');
    // The nearest other pin in sight that the pop-up leaves bare.
    const b = await page.evaluate((from) => {
      const v = window.__bxViewer!;
      const canvas = document.querySelector('#stage canvas');
      const host = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
      const ids = (JSON.parse(document.getElementById('bx-model')!.textContent!) as { headers: { pins: { id: string }[] }[] })
        .headers.flatMap((h) => h.pins.map((p) => p.id)).filter((id) => id !== 'io34');
      return ids.map((id) => ({ id, p: v.project({ pin: id })! })).filter((x) => x.p.visible)
        .map(({ id, p }) => ({ id, x: host.left + p.x, y: host.top + p.y }))
        .filter((p) => document.elementFromPoint(p.x, p.y) === canvas)
        .sort((m, n) => Math.hypot(m.x - from.x, m.y - from.y) - Math.hypot(n.x - from.x, n.y - from.y))[0] ?? null;
    }, a);
    expect(b, 'a pin in sight beside the pop-up').not.toBeNull();
    const name = (await page.evaluate((id) => (JSON.parse(document.getElementById('bx-pins')!.textContent!) as Record<string, { name: string }>)[id]!.name, b!.id));
    await page.mouse.move(b!.x, b!.y, { steps: 3 });
    await expect(pop.locator('.pop-head')).toContainText(name);
  });
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('Close gives focus back to the label that picked the part, and it keeps it while the camera flies back', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await opened(page);
    // The idle turn stops for good (as at a visitor's first touch), so the labels hold still to be picked from.
    await page.evaluate(() => window.__bxViewer!.interact());
    const settled = () => expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.looping()), { timeout: 30_000 }).toBe(false);
    await settled();
    await frames(page);
    const label = page.locator('#stage .bx-label.on').first();
    const name = (await label.textContent())!.trim();
    const own = page.locator('#stage .bx-label', { hasText: name });
    await label.focus();
    await page.keyboard.press('Enter');
    await expect(heading(page)).toHaveText(name);
    // The camera flies to the part; the label that picked it stays, with focus.
    await settled();
    await frames(page);
    await expect(own).toBeFocused();
    await close(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeHidden();
    await expect(own).toBeFocused();
    // The camera flies back to the whole board, frame by frame; the label keeps focus all the way.
    await settled();
    await frames(page);
    await expect(own).toBeFocused();
    await expect(own).toHaveClass(/\bon\b/);
  });
});

test.describe('on a wide page', () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const uno = '/boards/arduino-uno-r3/?bxtest=1';

  test('a part picked on the model shows the card down the model\'s right side, and the part is drawn clear of it, to its left', async ({ page }) => {
    const errors = errorsOf(page);
    await page.goto(uno);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await opened(page);
    // The chip itself, where the model draws it: the overview leaves its label out, which would cover a pin. (A label
    // sends the same pick; the Close tests above pick by label.)
    const at = await onModel(page, { part: 'usb-chip' });
    expect(at.visible).toBe(true);
    expect(await tagAt(page, at)).toBe('CANVAS');
    await page.mouse.click(at.x, at.y);
    await expect(panel(page)).toBeVisible();
    await expect(heading(page)).toHaveText('USB chip');
    expect(await overModel(page)).toBe(true);
    await expect.poll(() => page.evaluate(() => window.__bxViewer!.test!.looping())).toBe(false);
    await frames(page);
    const card = (await panel(page).boundingBox())!;
    const scene = (await page.locator('#stage .scene').boundingBox())!;
    const canvas = (await page.locator('#stage canvas').boundingBox())!;
    // 12 px in from the right of the model's area, at most 380 px wide, within the model's area top to bottom: never
    // over the stage's bar or the colour key.
    expect(Math.abs(scene.x + scene.width - (card.x + card.width) - 12)).toBeLessThanOrEqual(2);
    expect(card.width).toBeLessThanOrEqual(380);
    expect(card.y).toBeGreaterThanOrEqual(canvas.y);
    expect(card.y + card.height).toBeLessThanOrEqual(canvas.y + canvas.height);
    const key = (await page.locator('#stage .key').boundingBox())!;
    expect(card.y + card.height).toBeLessThanOrEqual(key.y);
    // Watch out stays where it is.
    await expect(page.locator('#watch')).toBeVisible();
    // The part is drawn in the room the card leaves, to its left.
    const p = await onModel(page, { part: 'usb-chip' });
    expect(p.x).toBeLessThan(card.x);
    expect(p.x).toBeGreaterThan(canvas.x);
    // A long part scrolls inside the card, under Previous, Next and Close.
    expect(await panel(page).locator('.part-body').evaluate((el) => getComputedStyle(el).overflowY)).toBe('auto');
    // Pinout with the part still picked: the flat drawing sits clear of the card too.
    await pressed(page, 'Pinout').click();
    await expect(page.locator('#stage')).toHaveAttribute('data-view', 'top');
    await expect(panel(page)).toBeVisible();
    const poster = (await page.locator('#stage .drawing .poster').boundingBox())!;
    expect(poster.x + poster.width).toBeLessThanOrEqual(card.x);
    expect(errors).toEqual([]);
  });

  test('a page opened at a part shows the card down the right of the stage from its first paint, before the model is drawn', async ({ page }) => {
    // The model's chunk (three.js) is held back, so the stage stays on the flat drawing while the card is looked at.
    let release!: () => void;
    const held = new Promise<void>((done) => { release = done; });
    await page.route(/\/_astro\/[^/]+\.js$/, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes('THREE.WebGLRenderer')) await held;
      await route.fulfill({ response, body });
    });
    try {
      await page.goto('/boards/arduino-uno-r3/?bxtest=1#part-mcu', { waitUntil: 'domcontentloaded' });
      await expect(heading(page)).toHaveText('ATmega328P');
      await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
      expect(await overModel(page)).toBe(true);
      const card = (await panel(page).boundingBox())!;
      const scene = (await page.locator('#stage .scene').boundingBox())!;
      // A card, not plain text: its own background, over the scene, 12 px in from its top, right and bottom.
      expect(await panel(page).evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
      expect(await panel(page).evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
      expect(Math.abs(scene.x + scene.width - (card.x + card.width) - 12)).toBeLessThanOrEqual(2);
      expect(Math.abs(card.y - scene.y - 12)).toBeLessThanOrEqual(2);
      expect(Math.abs(scene.y + scene.height - (card.y + card.height) - 12)).toBeLessThanOrEqual(2);
      expect(card.width).toBeLessThanOrEqual(380);
      // The flat drawing sits clear of it.
      const poster = (await page.locator('#stage .drawing .poster').boundingBox())!;
      expect(poster.x + poster.width).toBeLessThanOrEqual(card.x);
      await expect(page.locator('#stage')).not.toHaveClass(/\bhas-3d\b/);
    } finally {
      release();
    }
    // Once the model is drawn the card stays where it was.
    await opened(page);
    await expect(heading(page)).toHaveText('ATmega328P');
    expect(await overModel(page)).toBe(true);
    expect(await panel(page).evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
  });

  test('the card follows the window across 748 px: under the stage when narrow, over the model when wide, keeping focus', async ({ page }) => {
    await page.goto(uno);
    await opened(page);
    await openPartRow(page, 'usb-chip');
    await page.locator('#parts button[data-part="usb-chip"]').click();
    await expect(heading(page)).toHaveText('USB chip');
    expect(await overModel(page)).toBe(true);
    const next = panel(page).getByRole('button', { name: 'Next' });
    await next.focus();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => underStage(page)).toBe(true);
    await expect(next).toBeFocused();
    const stage = (await page.locator('#stage').boundingBox())!;
    expect((await panel(page).boundingBox())!.y).toBeGreaterThanOrEqual(stage.y + stage.height - 1);
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(() => overModel(page)).toBe(true);
    await expect(next).toBeFocused();
    expect(await selected(page)).toBe('usb-chip');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

  test('on the Uno, "Show on board" puts the card right under the stage, which keeps to 55% of the screen, its heading on screen', async ({ page }) => {
    await page.goto('/boards/arduino-uno-r3/?bxtest=1');
    const show = page.locator('#parts button[data-part="usb-chip"]');
    await openPartRow(page, 'usb-chip');
    await show.scrollIntoViewIfNeeded();
    await show.tap();
    await opened(page);
    await expect(heading(page)).toHaveText('USB chip');
    expect(await underStage(page)).toBe(true);
    await expect.poll(() => inside(page, heading(page))).toBe(true);
    await expect.poll(async () => (await page.locator('#stage').boundingBox())!.height).toBeLessThanOrEqual(844 * 0.55);
    const stage = (await page.locator('#stage').boundingBox())!;
    expect((await panel(page).boundingBox())!.y).toBeGreaterThanOrEqual(stage.y + stage.height - 1);
    await expect.poll(() => inside(page, page.locator('#stage canvas'))).toBe(true);
  });

  test('after "Show on board" or a tap on the model, the canvas and the part\'s heading are both on screen', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    const show = page.locator('#parts button[data-part="boot"]');
    await openPartRow(page, 'boot');
    await show.scrollIntoViewIfNeeded();
    await show.tap();
    await opened(page);
    await expect(heading(page)).toHaveText('Boot button');
    const canvas = page.locator('#stage canvas');
    await expect.poll(() => inside(page, canvas)).toBe(true);
    await expect.poll(() => inside(page, heading(page))).toBe(true);
    // The card sits right under the stage, and the stage keeps to 55% of the screen's height.
    const stage = (await page.locator('#stage').boundingBox())!;
    expect(stage.height).toBeLessThanOrEqual(844 * 0.55);
    const top = (await panel(page).boundingBox())!.y;
    expect(top).toBeGreaterThanOrEqual(stage.y + stage.height);
    expect(top - (stage.y + stage.height)).toBeLessThanOrEqual(40);

    // Close, then the stage lower down the screen, and a tap on the model.
    await close(page).tap();
    await expect(panel(page)).toBeHidden();
    await page.locator('#stage').evaluate((s) => window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.45));
    await page.waitForTimeout(100);
    const p = await onModel(page, { part: 'usb' });
    expect(p.visible).toBe(true);
    expect(await tagAt(page, p)).toBe('CANVAS');
    await page.touchscreen.tap(p.x, p.y);
    await expect(heading(page)).toHaveText('Micro-USB port');
    await expect.poll(() => inside(page, canvas)).toBe(true);
    await expect.poll(() => inside(page, heading(page))).toBe(true);
  });

  test('a tap on a part label selects its part; a finger that starts on a label turns the model', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    const stage = page.locator('#stage');
    await stage.evaluate((s) => window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3));
    await opened(page);
    await pressed(page, 'Labels').tap();
    await expect(pressed(page, 'Labels')).toHaveAttribute('aria-pressed', 'true');
    // The first label shown, by the middle of its pill. (Turned, the model may leave no label clear of the pins.)
    const pill = async () => {
      const spans = page.locator('#stage .bx-label.on > span');
      await expect.poll(() => spans.count()).toBeGreaterThan(0);
      const b = (await spans.first().boundingBox())!;
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, name: (await spans.first().textContent())! };
    };

    const tapAt = await pill();
    await page.touchscreen.tap(tapAt.x, tapAt.y);
    await expect(heading(page)).toHaveText(tapAt.name);
    await expect.poll(() => selected(page)).not.toBeNull();
    await close(page).tap();
    await expect.poll(() => selected(page)).toBeNull();

    const azimuth = () => page.evaluate(() => window.__bxViewer!.test!.azimuth());
    const scrollY = () => page.evaluate(() => window.scrollY);
    const cdp = await page.context().newCDPSession(page);
    await stage.evaluate((s) => window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3));
    const a0 = await azimuth();
    const y0 = await scrollY();
    const from = await pill();
    await touchDrag(cdp, from, { x: from.x - 110, y: from.y - 90 });
    await expect.poll(async () => Math.abs((await azimuth()) - a0)).toBeGreaterThan(0.1);
    expect(await scrollY()).toBe(y0);
    expect(await selected(page)).toBeNull();
  });

  test('a pin\'s pop-up never covers the view switch or Full screen, and opens below the pin where there is room', async ({ page }) => {
    await page.goto(`${url}?bxtest=1`);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await opened(page);
    await pressed(page, '3D').tap();
    const pop = page.locator('#bx-pop');
    // The stage at the top of the screen, then with the canvas's bottom at the bottom of the screen.
    for (const place of ['top', 'bottom'] as const) {
      await page.locator('#stage').evaluate((s, at) => {
        const r = s.getBoundingClientRect();
        const canvas = s.querySelector('canvas')!.getBoundingClientRect();
        window.scrollTo(0, window.scrollY + (at === 'top' ? r.top - 8 : canvas.bottom - window.innerHeight + 4));
      }, place);
      await page.waitForTimeout(100);
      const pins = await page.evaluate(() => {
        const v = window.__bxViewer!;
        const canvas = document.querySelector('#stage canvas')!;
        const host = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
        const ids = (JSON.parse(document.getElementById('bx-model')!.textContent!) as { headers: { pins: { id: string }[] }[] })
          .headers.flatMap((h) => h.pins.map((p) => p.id));
        const seen = ids.map((id) => ({ id, p: v.project({ pin: id })! })).filter((x) => x.p.visible)
          .map(({ id, p }) => ({ id, x: host.left + p.x, y: host.top + p.y }))
          .filter((p) => document.elementFromPoint(p.x, p.y) === canvas);
        const by = (k: (p: { x: number; y: number }) => number) => [...seen].sort((a, b) => k(a) - k(b));
        const pick = [by((p) => p.x)[0], by((p) => -p.x)[0], by((p) => p.y)[0], by((p) => -p.y)[0], seen[Math.floor(seen.length / 2)]];
        return [...new Map(pick.filter(Boolean).map((p) => [p!.id, p!])).values()];
      });
      expect(pins.length).toBeGreaterThan(2);
      const views = (await page.getByRole('group', { name: 'View' }).boundingBox())!;
      const full = (await pressed(page, 'Full screen').boundingBox())!;
      for (const pin of pins) {
        // The last pin's pop-up stays until a tap elsewhere, and may lie over this pin.
        await page.keyboard.press('Escape');
        await expect(pop).toBeHidden();
        await page.touchscreen.tap(pin.x, pin.y);
        await expect(pop).toBeVisible();
        const box = (await pop.boundingBox())!;
        expect(meets(box, views), `${place}: ${pin.id}'s pop-up over the view switch`).toBe(false);
        expect(meets(box, full), `${place}: ${pin.id}'s pop-up over Full screen`).toBe(false);
        if (pin.y + 9 + box.height <= 844 - 8) expect(box.y, `${place}: ${pin.id}'s pop-up below it`).toBeGreaterThan(pin.y);
        else expect(covers(box, pin), `${place}: ${pin.id}'s pop-up leaves it in sight`).toBe(false);
      }
    }
  });
});

test.describe('without WebGL', () => {
  test('the "Show on board" buttons are hidden and the parts list and its addresses work as before', async ({ page }) => {
    await page.addInitScript(() => {
      (HTMLCanvasElement.prototype as unknown as { getContext: () => null }).getContext = () => null;
    });
    const errors = errorsOf(page);
    await page.goto(url);
    await expect(page.locator('#parts h3').first()).toBeVisible();
    await expect(page.locator('#parts button[data-part]')).toHaveCount(7);
    for (const b of await page.locator('#parts button[data-part]').all()) await expect(b).toBeHidden();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();

    await page.goto(`${url}#part-boot`);
    await expect(page.locator('li#part-boot')).toBeInViewport();
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#watch')).toBeVisible();
    expect(errors).toEqual([]);
  });
});
