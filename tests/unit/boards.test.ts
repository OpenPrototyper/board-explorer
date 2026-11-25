import { describe, expect, it } from 'vitest';
import { layoutPoster } from '../../src/lib/poster';
import { validateBoard } from '../../src/schema/validate';
import { drawingIssues } from './drawing-issues';
import { ctx, loadBoards } from './helpers';

const boards = loadBoards();
const esp = boards.find((b) => b.id === 'esp32-devkitc-v4')!;
const pins = esp.headers.flatMap((h) => h.pins);
const ids = (f: (p: (typeof pins)[number]) => boolean) => pins.filter(f).map((p) => p.name);

describe('every board', () => {
  it.each(boards.map((b) => [b.id, b] as const))('%s passes cross-reference checks', (_id, board) => {
    expect(validateBoard(board, ctx())).toEqual([]);
  });
  it.each(boards.map((b) => [b.id, b] as const))('%s has a flat drawing with nothing out of place', (_id, board) => {
    expect(drawingIssues(layoutPoster(board))).toEqual([]);
  });
});

describe('esp32-devkitc-v4', () => {
  it('has two headers of 19 pins in the vendor order', () => {
    expect(esp.headers.map((h) => [h.label, h.pins.length])).toEqual([['J2', 19], ['J3', 19]]);
    expect(esp.headers[0].pins.map((p) => p.name)).toEqual(['3V3', 'EN', 'VP', 'VN', 'IO34', 'IO35', 'IO32', 'IO33', 'IO25', 'IO26', 'IO27', 'IO14', 'IO12', 'GND', 'IO13', 'D2', 'D3', 'CMD', '5V']);
    expect(esp.headers[1].pins.map((p) => p.name)).toEqual(['GND', 'IO23', 'IO22', 'TX', 'RX', 'IO21', 'GND', 'IO19', 'IO18', 'IO5', 'IO17', 'IO16', 'IO4', 'IO0', 'IO2', 'IO15', 'D1', 'D0', 'CLK']);
  });
  it('categorises pins as approved', () => {
    expect(ids((p) => p.category === 'power')).toEqual(['3V3', '5V']);
    expect(ids((p) => p.category === 'ground')).toHaveLength(3);
    expect(ids((p) => p.category === 'analog')).toEqual(['VP', 'VN', 'IO34', 'IO35']);
    expect(ids((p) => p.category === 'bus')).toEqual(['TX', 'RX']);
    expect(ids((p) => p.warning?.level === 'careful').sort()).toEqual(['IO0', 'IO12', 'IO15', 'IO2', 'IO5']);
    expect(ids((p) => p.warning?.level === 'do-not-use').sort()).toEqual(['CLK', 'CMD', 'D0', 'D1', 'D2', 'D3']);
    expect(ids((p) => !!p.tags?.some((t) => t.id === 'analog-in' && t.limited))).toHaveLength(9);
    expect(ids((p) => !!p.tags?.some((t) => t.id === 'analog-in'))).not.toContain('IO0');
  });
  it('has the five watch-outs with the right pin counts', () => {
    expect(esp.watchOuts.map((w) => [w.id, w.pins?.length ?? 0])).toEqual([
      ['signals-3v3', 0], ['one-supply', 2], ['flash-pins', 6], ['read-at-reset', 5], ['wifi-analog', 9],
    ]);
  });
  it('places the headers from the dimension drawing', () => {
    expect(esp.size).toEqual({ x: 48.26, z: 27.94, t: 1.6 });
    expect(esp.headers.map((h) => [h.origin.x, h.origin.z, h.pitch])).toEqual([[-22.88, 12.7, 2.54], [-22.88, -12.7, 2.54]]);
  });
  it('gives every limit row and fact a source', () => {
    const rows = [...esp.limits.absoluteMax, ...esp.limits.recommended, ...esp.limits.drive];
    expect(rows.length).toBeGreaterThanOrEqual(9);
    expect(rows.every((r) => r.src.length > 0)).toBe(true);
    expect(esp.facts.every((f) => f.src.length > 0)).toBe(true);
  });
});
