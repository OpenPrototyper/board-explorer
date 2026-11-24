import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import WatchOut from '../../src/components/board/WatchOut.astro';
import PartsList from '../../src/components/board/PartsList.astro';
import { loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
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
