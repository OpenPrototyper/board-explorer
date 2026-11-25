import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import WatchOut from '../../src/components/board/WatchOut.astro';
import PartsList from '../../src/components/board/PartsList.astro';
import PinoutPoster from '../../src/components/board/PinoutPoster.astro';
import CommunityBanner from '../../src/components/board/CommunityBanner.astro';
import BoardCard from '../../src/components/home/BoardCard.astro';
import { toCard } from '../../src/lib/catalog';
import { loadBoardFrom, loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
const everything = loadBoardFrom('tests/fixtures/boards/zz-test-everything');
const empty = { ...(mini as unknown as Board), watchOuts: [], parts: [] };

describe('board page sections', () => {
  it('render a heading over their list when there is something to list', async () => {
    const c = await AstroContainer.create();
    expect(await c.renderToString(WatchOut, { props: { board: esp } })).toContain('Watch out');
    expect(await c.renderToString(PartsList, { props: { board: esp } })).toContain('Parts on the board');
  });
  it('render nothing at all for an empty list', async () => {
    const c = await AstroContainer.create();
    expect((await c.renderToString(WatchOut, { props: { board: empty } })).trim()).toBe('');
    expect((await c.renderToString(PartsList, { props: { board: empty } })).trim()).toBe('');
  });
});

describe('community boards', () => {
  const words =
    'Community design. No single maker stands behind this board. Factories copy it and change it, so the board in your hand may differ from this page. Every fact here still links to where it came from.';
  it('label the card of a community design, and only that card', async () => {
    const c = await AstroContainer.create();
    const community = await c.renderToString(BoardCard, { props: { card: toCard(everything, 'Community design') } });
    expect(community).toMatch(/<span class="badge-community"[^>]*>Community design<\/span>/);
    expect(await c.renderToString(BoardCard, { props: { card: toCard(esp, 'Espressif') } })).not.toContain('badge-community');
  });
  it('show the banner words, then the note with its citations', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(CommunityBanner, { props: { note: 'Copies differ {esp32-datasheet}.', sources: esp.sources } });
    expect(html).toMatch(/^<aside class="community[^"]*" role="note" aria-label="Community design"/);
    const text = html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
    expect(text).toContain(words);
    expect(text.indexOf('Copies differ')).toBeGreaterThan(text.indexOf(words));
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toContain('href="#source-2"');
  });
});

describe('the flat drawing', () => {
  it('draws the ESP32 without callouts, marks or holes, every pad round', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(PinoutPoster, { props: { board: esp } });
    expect(html).not.toMatch(/class="[^"]*\b(callout|mark|hole)\b/);
    expect(html.match(/class="pad pn/g)).toHaveLength(38);
    expect(html.match(/<rect class="pad pn[^>]*width="1.6" height="1.6" rx="0.8"/g)).toHaveLength(38);
  });
  it('draws each pin of the fixture board as one pill, aligned or in a callout', async () => {
    const c = await AstroContainer.create();
    const html = await c.renderToString(PinoutPoster, { props: { board: everything } });
    const ids = [...html.matchAll(/class="pill pn[^"]*" data-pin="([^"]+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(everything.headers.flatMap((h) => h.pins.map((p) => p.id)));
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html.match(/<g class="callout"/g)).toHaveLength(5);
    expect(html.match(/<g class="mark"/g)).toHaveLength(4);
    expect(html.match(/<circle class="hole"/g)).toHaveLength(2);
    expect(html).toMatch(/<rect class="pad pn c-digital" data-pin="ring0"[^>]*width="5.08" height="1.6"/);
  });
  it('draws a polygon outline when the board has one', async () => {
    const c = await AstroContainer.create();
    const shaped = { ...everything, outline: { type: 'polygon' as const, points: [[-30, -15], [30, -15], [30, 15], [-30, 15]] as [number, number][] } };
    const html = await c.renderToString(PinoutPoster, { props: { board: shaped } });
    expect(html).toMatch(/<polygon class="pcb"[^>]*points="/);
    expect(html).not.toContain('<rect class="pcb"');
  });
});
