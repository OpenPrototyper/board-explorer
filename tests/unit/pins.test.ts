import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { focusIds, focusPins, pinPops, pinTags, placedPins } from '../../src/lib/pins';
import { loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
const pin = (name: string) => esp.headers.flatMap((h) => h.pins).find((p) => p.name === name)!;

describe('pins', () => {
  it('places pins along the header', () => {
    const placed = placedPins(esp);
    expect(placed).toHaveLength(38);
    expect([placed[0].no, placed[0].x, placed[0].z]).toEqual([1, -22.88, 12.7]);
    expect(placed[18].x).toBeCloseTo(-22.88 + 18 * 2.54, 5);
    expect([placed[19].header.label, placed[19].no]).toEqual(['J3', 1]);
  });
  it('builds focus sets with the approved sizes', () => {
    const size = (f: string) => focusPins(esp, f).length;
    expect([size('power'), size('ground'), size('digital'), size('analog'), size('bus')]).toEqual([2, 3, 20, 15, 8]);
    expect([size('careful'), size('do-not-use'), size('watch:wifi-analog'), size('watch:one-supply')]).toEqual([5, 6, 9, 2]);
    expect(focusIds(esp)).toEqual(['power', 'ground', 'digital', 'analog', 'bus', 'careful', 'do-not-use', 'watch:one-supply', 'watch:flash-pins', 'watch:read-at-reset', 'watch:wifi-analog']);
  });
  it('orders and labels tags', () => {
    expect(pinTags(pin('IO12')).map((t) => [t.label, t.tone])).toEqual([['Careful', 'careful'], ['Analog in*', 'analog'], ['Touch', 'note']]);
    expect(pinTags(pin('IO5')).map((t) => t.label)).toEqual(['Careful', 'SPI']);
    expect(pinTags(pin('TX')).map((t) => t.label)).toEqual(['Serial']);
    expect(pinTags(pin('3V3'))).toEqual([]);
  });
  it('builds pop-up data as plain strings', () => {
    const pops = pinPops(esp);
    expect(Object.keys(pops)).toHaveLength(38);
    expect(pops.io34).toMatchObject({ name: 'IO34', code: '34', printed: '34', category: 'Analog in' });
    expect(pops.tx.shared).toEqual(['USB-to-UART bridge']);
    expect(JSON.stringify(pops)).not.toMatch(/[{}]\w|undefined/);
  });
  it('strips citations and tidies spacing in every pop-up string', () => {
    for (const p of Object.values(pinPops(esp))) {
      for (const s of [p.warning, p.note].filter((x): x is string => x !== undefined)) {
        expect(s).not.toMatch(/[{}`]|  | \./);
      }
    }
  });
  it('copes with a pin that has no optional fields', () => {
    const b = mini as unknown as Board;
    expect(pinTags(b.headers[0].pins[2])).toEqual([]);
    expect(pinPops(b).d1).toEqual({ name: 'D1', category: 'Digital', tags: [], shared: [] });
    expect(focusIds(b)).toEqual(['power', 'ground', 'digital']);
  });
  it('keeps code spans intact in pop-up text', () => {
    const b = structuredClone(mini) as unknown as Board;
    b.headers[0].pins[2].note = 'Send `{ab}  x` {guide} now `{open .';
    expect(pinPops(b).d1.note).toBe('Send {ab}  x now `{open.');
  });
  it('throws for a sharedWith id that is not a part', () => {
    const b = structuredClone(mini) as unknown as Board;
    b.headers[0].pins[2].sharedWith = ['nope'];
    expect(() => pinPops(b)).toThrow(/d1.*nope/);
  });
});
