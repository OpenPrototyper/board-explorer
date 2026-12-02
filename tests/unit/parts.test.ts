import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import type { Board, Part } from '../../src/schema/board';
import { stepPart } from '../../src/scripts/parts';
import PartsList from '../../src/components/board/PartsList.astro';
import PartPanel from '../../src/components/board/PartPanel.astro';
import Stage from '../../src/components/board/Stage.astro';
import { loadBoards } from './helpers';

describe('stepPart', () => {
  const order = ['module', 'usb', 'boot'];
  it('steps to the next and the previous part', () => {
    expect(stepPart(order, 'module', 1)).toBe('usb');
    expect(stepPart(order, 'usb', 1)).toBe('boot');
    expect(stepPart(order, 'boot', -1)).toBe('usb');
  });
  it('wraps at both ends', () => {
    expect(stepPart(order, 'boot', 1)).toBe('module');
    expect(stepPart(order, 'module', -1)).toBe('boot');
  });
  it('from no part, 1 gives the first and -1 the last', () => {
    expect(stepPart(order, null, 1)).toBe('module');
    expect(stepPart(order, null, -1)).toBe('boot');
  });
  it('from a part not in the order, steps as from no part', () => {
    expect(stepPart(order, 'gone', 1)).toBe('module');
    expect(stepPart(order, 'gone', -1)).toBe('boot');
  });
  it('with one part, stays on it', () => {
    expect(stepPart(['only'], 'only', 1)).toBe('only');
    expect(stepPart(['only'], 'only', -1)).toBe('only');
  });
});

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
/** A part with everything a part can have, and one with no shapes (it is not on the model). */
const full: Part = {
  id: 'demo',
  name: 'Demo chip',
  partNumber: 'DEMO-1',
  summary: 'What the demo chip does {devkitc-user-guide}.',
  facts: [['Supply', '3.3 V {esp32-datasheet}']],
  pins: ['io0', '3v3'],
  body: ['How the demo chip works.'],
  tryIt: 'Press the demo button.',
  shapes: [{ kind: 'chip', x: 0, z: 0, w: 4, d: 4, h: 1 }],
  src: ['devkitc-user-guide', 'esp32-datasheet'],
} as Part;
const loose: Part = { id: 'loose', name: 'Loose part', summary: 'Not drawn on the model.', src: ['devkitc-user-guide'] } as Part;
/** A part with no body, no "Try it" and no sources: it has no sub-rows at all. */
const bare: Part = { id: 'bare', name: 'Bare part', summary: 'Nothing more.', src: [], shapes: [{ kind: 'chip', x: 0, z: 0, w: 1, d: 1, h: 1 }] } as Part;
const board: Board = { ...esp, parts: [...esp.parts, full, loose] };

/** The text a reader gets, with tags and runs of white space gone. */
const text = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
/** Each list entry's inner HTML, by part id. */
const entries = (html: string): Map<string, string> =>
  new Map([...html.matchAll(/<li[^>]* id="part-([^"]+)"[^>]*>([\s\S]*?)<\/li>\s*(?=<li[^>]* id="part-|<\/ul>)/g)].map((m) => [m[1]!, m[2]!]));
/** Each template's inner HTML, by part id. */
const templates = (html: string): Map<string, string> =>
  new Map([...html.matchAll(/<template id="part-tpl-([^"]+)"[^>]*>([\s\S]*?)<\/template>/g)].map((m) => [m[1]!, m[2]!]));

describe('the parts list and the part panel', () => {
  it('give each part on the model a "Show on board" button, and only those', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(PartsList, { props: { board } });
    const shown = [...html.matchAll(/<button[^>]*\bdata-part="([^"]+)"[^>]*>\s*Show on board\s*<\/button>/g)].map((m) => m[1]);
    expect(shown).toEqual([...esp.parts.map((p) => p.id), 'demo']);
    expect(html).toMatch(/<button[^>]*class="[^"]*\bjs-only\b[^"]*"[^>]*data-part="demo"/);
  });

  it('render each part on the model once in a template, with the same content as its entry in the list', async () => {
    const c = await AstroContainer.create();
    const list = entries(await c.renderToString(PartsList, { props: { board } }));
    const tpl = templates(await c.renderToString(PartPanel, { props: { board } }));
    expect([...tpl.keys()]).toEqual([...esp.parts.map((p) => p.id), 'demo']);
    for (const [id, inner] of tpl) {
      // The row's lead line (the opening of the summary, clipped by CSS) is the row's own; the rest is the card's.
      const entry = list.get(id)!.replace(/<span class="lead"[^>]*>[\s\S]*?<\/span>/, '');
      expect(text(inner), id).toBe(text(entry).replace(/ ?Show on board$/, ''));
    }
    expect(list.get('loose')).toContain('Not drawn on the model.');
  });

  it('show a part\'s name, part number, summary, facts, pins as pills, body, "Try it" and sources, in that order', async () => {
    const c = await AstroContainer.create();
    const inner = templates(await c.renderToString(PartPanel, { props: { board } })).get('demo')!;
    expect(inner).toMatch(/<h2[^>]*>Demo chip<\/h2>/);
    expect(inner).toMatch(/<span class="pill c-digital"[^>]*>IO0<\/span>/);
    expect(inner).toMatch(/<span class="pill c-power"[^>]*>3V3<\/span>/);
    expect(inner).toMatch(/<span class="w-careful"[^>]*><span class="pill c-digital"/);
    expect(inner).toMatch(/<a[^>]*href="#source-1"[^>]*>ESP32-DevKitC V4 user guide<\/a>/);
    const words = text(inner);
    const order = ['Demo chip', 'Part number: DEMO-1', 'What the demo chip does', 'Supply 3.3 V', 'Pins it uses: IO0 3V3',
      'How it works How the demo chip works.', 'Try it: Press the demo button.', 'Sources (2) ESP32-DevKitC V4 user guide'];
    const at = order.map((w) => words.indexOf(w));
    expect(at.every((i) => i >= 0), `${words}`).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('puts How it works and Sources in closed rows of their own, and leaves out a row with nothing in it', async () => {
    const c = await AstroContainer.create();
    const tpl = templates(await c.renderToString(PartPanel, { props: { board: { ...board, parts: [full, bare] } } }));
    expect(tpl.get('demo')).toMatch(/<details class="qrow sub[^"]*"[^>]*>\s*<summary[^>]*><strong[^>]*>How it works<\/strong>/);
    expect(tpl.get('demo')).toMatch(/<details class="qrow sub[^"]*"[^>]*>\s*<summary[^>]*><strong[^>]*>Sources \(2\)<\/strong>/);
    expect(tpl.get('demo')).not.toMatch(/<details[^>]*\bopen\b/);
    expect(text(tpl.get('bare')!)).not.toMatch(/How it works|Sources/);
    // In the list the row's summary holds the name, so the part has no heading of its own there.
    const list = entries(await c.renderToString(PartsList, { props: { board } }));
    expect(list.get('demo')).toMatch(/<summary[^>]*><h3[^>]*>Demo chip<\/h3>/);
    expect(list.get('demo')).not.toMatch(/<h2/);
  });

  it('has a card hidden until a part is picked, with Previous, Next and Close; the stage\'s status line announces the pick', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(PartPanel, { props: { board } });
    expect(html).toMatch(/<section[^>]*id="part-panel"[^>]*hidden/);
    // Not a live region itself: it would read the whole part out at each step. The stage's status line, always in the
    // layout (a live region that appears with its text is often not read), says "<part> selected" instead.
    expect(html).not.toMatch(/<section[^>]*id="part-panel"[^>]*aria-live/);
    const stage = await c.renderToString(Stage, { props: { board } });
    const status = stage.match(/<p[^>]*class="part-status[^"]*"[^>]*>/)?.[0] ?? '';
    expect(status).toMatch(/aria-live="polite"/);
    expect(status).not.toMatch(/\bhidden\b/);
    // In this order: Previous, Next, then Close, a cross named "Close".
    expect(html).toMatch(/<button[^>]*data-part-step="-1"[^>]*>Previous<\/button>\s*<button[^>]*data-part-step="1"[^>]*>Next<\/button>\s*<button[^>]*data-part-close[^>]*>×<\/button>/);
    expect(html).toMatch(/<button type="button"[^>]*data-part-close[^>]*aria-label="Close"[^>]*>×<\/button>/);
    expect(html).not.toMatch(/data-part-back|>Back</);
  });

  it('render nothing for a board with no part on the model', async () => {
    const c = await AstroContainer.create();
    expect((await c.renderToString(PartPanel, { props: { board: { ...esp, parts: [loose] } } })).trim()).toBe('');
  });
});
