import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { ViewerModel } from '../../src/lib/viewer-model';
import type { ViewerHandle } from '../../src/viewer/index';
import { openPartRow } from './part-row';

/*
 * Every board in the build, the test fixtures too, drawn in 3D (the `boards` project, software WebGL). Each board's page
 * reaches the model with no console error; the canvas is not blank in any view the board offers; a pad of every
 * header shows its pin's pop-up where the model draws it; every part with a shape answers a click where the model
 * draws it; axe passes on the whole page with the canvas there, a pop-up open and in full screen; and no width
 * scrolls sideways. With reduced motion, so the camera holds still and every move is instant. `?bxtest=1` puts the
 * viewer's handle on window.__bxViewer.
 */

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

/** The folders the build takes boards from (src/content.config.ts; the fixtures with BX_FIXTURE_BOARDS=1). */
const boards = ['boards', 'tests/fixtures/boards'].flatMap((dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'board.json')))
    .map((d) => d.name))
  .sort();

/**
 * The time a board's test may take: a page with the model, axe twice and the widths (about 15 s alone), then a few
 * seconds for each header and each part pointed at, which may need turning the model, on a machine busy with other
 * workers (measured at 40 to 55 s a board beside five others, the 48-part shapes fixture the most). With margin.
 */
function budget(id: string): number {
  const dir = existsSync(join('boards', id)) ? join('boards', id) : join('tests/fixtures/boards', id);
  const b = JSON.parse(readFileSync(join(dir, 'board.json'), 'utf8')) as { headers: unknown[]; parts: { shapes?: unknown[] }[] };
  const things = b.headers.length + b.parts.filter((p) => (p.shapes ?? []).length > 0).length;
  return 60_000 + 2_500 * things;
}

type Shape = ViewerModel['parts'][number]['shapes'][number];
/** A shape's footprint on the board, turned by its rot. */
const footprint = (s: Shape) => {
  const [hx, hz] = s.rot % 180 === 0 ? [s.w / 2, s.d / 2] : [s.d / 2, s.w / 2];
  return { x0: s.x - hx, x1: s.x + hx, z0: s.z - hz, z1: s.z + hz };
};
/**
 * Whether a part lies wholly under others, as the Heltec V3's LoRa chip under its OLED: each of its shapes inside the
 * footprint of a taller shape of another part on the same face. No angle shows it; its label is how it is picked.
 */
function buried(model: ViewerModel, part: ViewerModel['parts'][number]): boolean {
  const others = model.parts.filter((p) => p.id !== part.id).flatMap((p) => p.shapes);
  return part.shapes.every((s) => {
    const f = footprint(s);
    return others.some((o) => {
      const g = footprint(o);
      return o.face === s.face && o.h > s.h && g.x0 <= f.x0 && g.x1 >= f.x1 && g.z0 <= f.z0 && g.z1 >= f.z1;
    });
  });
}

type View = '3d' | 'top' | 'underside';
const LABEL: Record<View, string> = { '3d': '3D', top: 'Pinout', underside: 'Underside' };
/** The least share of the canvas the model covers in any view. */
const DRAWN = 0.03;

test.use({ reducedMotion: 'reduce' });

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

const frames = (page: Page): Promise<void> => page.evaluate(() => new Promise<void>((done) =>
  requestAnimationFrame(() => requestAnimationFrame(() => done()))));

/** Turns to a view by its button, takes the mouse off the stage and waits for it to be drawn. */
async function show(page: Page, v: View): Promise<void> {
  await page.getByRole('button', { name: LABEL[v], exact: true }).click();
  await page.mouse.move(0, 0);
  await expect(page.locator('#stage')).toHaveAttribute('data-view', v);
  await frames(page);
}

type Target = { pin: string } | { part: string };

/**
 * The first of `targets` the model draws in sight where the pointer can reach it: on the canvas (nothing of the page
 * over it) and where a tap lands on it, not on something in front. Viewport pixels.
 */
function reachable(page: Page, targets: Target[]) {
  return page.evaluate((list) => {
    const v = window.__bxViewer!;
    const r = document.querySelector('#stage .stage-3d')!.getBoundingClientRect();
    for (const t of list) {
      const p = v.project(t);
      if (!p?.visible) continue;
      const x = r.left + p.x;
      const y = r.top + p.y;
      if (y < 0 || y >= innerHeight || x < 0 || x >= innerWidth || document.elementFromPoint(x, y)?.tagName !== 'CANVAS') continue;
      // There and a pixel and a half to each side: the pointer's position is rounded.
      const lands = [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([dx, dy]) => {
        const hit = v.test!.hit(p.x + dx!, p.y + dy!);
        return 'pin' in t ? !!hit && 'pin' in hit && hit.pin === t.pin : !!hit && 'part' in hit && hit.part === t.part;
      });
      if (lands) return { target: t, x, y };
    }
    return null;
  }, targets);
}

/** Drags the model with the mouse from the canvas's middle, by the given share of its height across and down. */
async function turn(page: Page, across: number, down: number): Promise<void> {
  const c = (await page.locator('#stage canvas').boundingBox())!;
  const [x, y] = [c.x + c.width / 2, c.y + c.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + across * c.height, y + down * c.height, { steps: 6 });
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await frames(page);
}

/**
 * The first of `targets` that can be pointed at in the view now; where a taller part hides them all, turned as a
 * visitor would turn the model, an eighth of a turn at a time (OrbitControls turns a full turn for a drag the
 * canvas's height across), then from higher up. Null if none can be from any of those angles.
 */
async function inSight(page: Page, targets: Target[]) {
  for (const down of [0, 0.06]) {
    if (down) await turn(page, 0, down);
    for (let k = 0; k < 8; k++) {
      if (k > 0) await turn(page, 1 / 8, 0);
      const at = await reachable(page, targets);
      if (at) return at;
    }
  }
  return null;
}

/** Brings the canvas to the middle of the window, so every point on it can be pointed at. */
const centre = (page: Page) => page.locator('#stage canvas').evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' }));

for (const id of boards) {
  test(`${id}: draws in every view, shows a pin of every header, picks every part, passes axe, never scrolls sideways`, async ({ page }) => {
    test.setTimeout(budget(id));
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`/boards/${id}/?bxtest=1`);
    await page.locator('#stage').scrollIntoViewIfNeeded();
    await opened(page);
    const labels = page.getByRole('button', { name: 'Labels', exact: true });
    if ((await labels.getAttribute('aria-pressed')) === 'true') await labels.click();
    await centre(page);
    const model = await page.evaluate(() => JSON.parse(document.getElementById('bx-model')!.textContent!) as ViewerModel);
    const names = await page.evaluate(() => Object.fromEntries(Object.entries(
      JSON.parse(document.getElementById('bx-pins')!.textContent!) as Record<string, { name: string }>).map(([k, v]) => [k, v.name])));
    const views = (await page.locator('#stage .views [data-view]').evaluateAll((els) =>
      els.map((e) => (e as HTMLElement).dataset.view))) as View[];

    await test.step('the canvas is not blank in any view', async () => {
      for (const v of views) {
        await show(page, v);
        const share = await page.evaluate(() => window.__bxViewer!.test!.drawn());
        expect.soft(share, `${id}: share of the canvas drawn in ${v}`).toBeGreaterThan(DRAWN);
      }
    });

    // A pad of every header shows its pop-up, naming its pin, pointed at where the model draws it, from the view of
    // the face it is on. Pinout is left out: there the drawing is over the canvas and takes the pointer.
    // `posed`: the view the camera stands in, untouched (null once it has been turned), so a view is pressed again
    // only when the camera is elsewhere.
    let posed: View | null = views.at(-1)!;
    const look = async (v: View) => {
      if (posed !== v) await show(page, v);
      posed = v;
    };
    const sight = async (targets: Target[]) => {
      const at = await reachable(page, targets);
      if (at) return at;
      posed = null; // turned
      return inSight(page, targets);
    };
    const pop = page.locator('#bx-pop');
    await test.step('a pin of every header shows its pop-up', async () => {
      for (const h of model.headers) {
        const v: View = h.face === 'bottom' && views.includes('underside') ? 'underside' : '3d';
        await look(v);
        const at = await sight(h.pins.map((p) => ({ pin: p.id })));
        expect.soft(at, `${id}: a pin of header ${h.id} can be pointed at in ${v}`).not.toBeNull();
        if (!at || !('pin' in at.target)) continue;
        const pin = at.target.pin;
        await page.mouse.move(at.x, at.y);
        await expect.soft(pop.locator('.pop-head'), `${id}: pointing at ${pin} on the model names it`).toContainText(names[pin]!);
        await page.mouse.move(0, 0);
        await expect(pop).toBeHidden();
      }
    });

    // Every part with a shape answers a click where the model draws it, seen from its own face: those on top first.
    const faceOf = (p: ViewerModel['parts'][number]): View => (p.shapes.some((s) => s.face === 'top') ? '3d' : 'underside');
    const shaped = model.parts.filter((p) => p.shapes.length > 0).sort((a, b) => Number(faceOf(a) !== '3d') - Number(faceOf(b) !== '3d'));
    await test.step('every part with a shape answers a click', async () => {
      for (const part of shaped) {
        const v = faceOf(part);
        await look(v);
        if (buried(model, part)) {
          // Out of sight from every angle: a click on its label picks it, or, where the labels laid out leave its
          // label out (it would cover another or a pin), its "Show on board" button in the parts list.
          await labels.click();
          const label = page.locator(`#stage .bx-label.on[data-part="${part.id}"]`);
          if (await label.count()) await label.click();
          else {
            test.info().annotations.push({ type: 'buried', description: `${part.id}: label left out, picked from the parts list` });
            await openPartRow(page, part.id);
            await page.locator(`#parts button[data-part="${part.id}"]`).click();
          }
        } else {
          const at = await sight([{ part: part.id }]);
          expect.soft(at, `${id}: part ${part.id} can be seen in ${v}`).not.toBeNull();
          if (!at) continue;
          await page.mouse.click(at.x, at.y);
        }
        // The pick is synchronous with the click; polled on a timer, not on frames, which a busy machine draws few of.
        const picked = await page.waitForFunction((want) => window.__bxViewer!.test!.selected() === want, part.id, { polling: 100, timeout: 10_000 })
          .then(() => true, () => false);
        expect.soft(picked, `${id}: a click on ${part.id} picks it`).toBe(true);
        if ((await labels.getAttribute('aria-pressed')) === 'true') await labels.click();
        // A tap on empty stage would let go; the event it sends does the same without finding a bare spot. The camera
        // goes back to the 3D overview (from a turned camera too).
        await page.evaluate(() => document.dispatchEvent(new CustomEvent('bx:part-tap', { detail: { part: null } })));
        await page.waitForFunction(() => window.__bxViewer!.test!.selected() === null, null, { polling: 100 });
        posed = picked && v === '3d' ? '3d' : null;
        await centre(page);
        // The part's card came and went (over the model, or under the stage on a narrow page, where the canvas may
        // change size): two frames let the viewer refit to it (its resize observer) before the next part is looked for.
        await frames(page);
      }
    });

    // The whole page with the model drawn, twice: with a pin's pop-up open over the model, and in full screen.
    // (quality.spec.ts checks every page whole without WebGL.)
    const axe = async (state: string) => {
      const found = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect.soft(found.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), `${id}: axe ${state}`).toEqual([]);
    };
    await test.step('axe passes on the whole page with a pop-up open on the model, and in full screen', async () => {
      await look('3d');
      const at = await sight(model.headers.flatMap((h) => h.pins.map((p) => ({ pin: p.id }))));
      expect.soft(at, `${id}: a pin to point at for axe`).not.toBeNull();
      if (at) {
        await page.mouse.move(at.x, at.y);
        await expect(pop).toBeVisible();
        await axe('with a pop-up open');
        await page.mouse.move(0, 0);
        await expect(pop).toBeHidden();
      }
      await page.getByRole('button', { name: 'Full screen', exact: true }).click();
      await expect(page.locator('#stage')).toHaveClass(/\bis-full\b/);
      await frames(page);
      await axe('in full screen');
      await page.getByRole('button', { name: 'Exit full screen', exact: true }).click();
      await expect(page.locator('#stage')).not.toHaveClass(/\bis-full\b/);
    });

    await test.step('no width scrolls sideways', async () => {
      for (const width of [360, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        await frames(page);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect.soft(over, `${id}: sideways scroll at ${width}px`).toBe(0);
      }
    });
    expect(errors, `${id}: console errors`).toEqual([]);
  });
}
