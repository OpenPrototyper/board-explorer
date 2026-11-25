import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { focusIds, focusPins, pinPops, pinPosition, pinTags, placedPins } from '../../src/lib/pins';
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
  it('numbers a header from its firstNumber, as the Pico numbers its right row 21 to 40', () => {
    const b = structuredClone(esp);
    b.headers[1].firstNumber = 21;
    b.headers[1].pins.push({ ...b.headers[1].pins[0], id: 'extra' });
    const right = placedPins(b).filter((p) => p.header.id === b.headers[1].id).map((p) => p.no);
    expect(right).toEqual(Array.from({ length: 20 }, (_, i) => 21 + i));
    expect(placedPins(b)[0].no).toBe(1);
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

const H = (o: object) => ({ id: 'h', label: 'H', title: 'H', axis: 'x', origin: { x: 0, z: 0 }, pitch: 2, step: 1, style: 'male-up', pins: [], ...o }) as any;
const pins = (n: number, f: (i: number) => object = () => ({})) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, category: 'digital', src: [], ...f(i) }));

describe('pinPosition', () => {
  it.each([
    ['single row',            H({ pins: pins(3) }),                                             2, { x: 4, z: 0, row: 0 }],
    ['single row, step -1',   H({ step: -1, pins: pins(3) }),                                   2, { x: -4, z: 0, row: 0 }],
    ['along z',               H({ axis: 'z', pins: pins(3) }),                                  1, { x: 0, z: 2, row: 0 }],
    ['zigzag, second pin',    H({ rows: 2, pins: pins(6) }),                                    1, { x: 0, z: 2, row: 1 }],
    ['zigzag, last pin',      H({ rows: 2, rowStep: -1, rowPitch: 3, pins: pins(6) }),          5, { x: 4, z: -3, row: 1 }],
    ['by-row, fourth pin',    H({ rows: 2, order: 'by-row', pins: pins(6) }),                   3, { x: 0, z: 2, row: 1 }],
    ['two rows along z',      H({ axis: 'z', rows: 2, pins: pins(4) }),                         3, { x: 2, z: 2, row: 1 }],
    ['after a span of four',  H({ pins: pins(3, (i) => (i === 0 ? { span: 4 } : {})) }),        1, { x: 8, z: 0, row: 0 }],
    ['a span of four itself', H({ pins: pins(3, (i) => (i === 0 ? { span: 4 } : {})) }),        0, { x: 3, z: 0, row: 0 }],
  ])('%s', (_name, header, index, want) => {
    expect(pinPosition(header, index)).toMatchObject(want);
  });
});
