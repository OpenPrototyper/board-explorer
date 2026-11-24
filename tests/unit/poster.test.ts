import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { POSTER, layoutPoster } from '../../src/lib/poster';
import { loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;

describe('layoutPoster', () => {
  const p = layoutPoster(esp);
  it('is as wide as the board plus two pill columns', () => {
    expect(p.width).toBeCloseTo(27.94 + 2 * (POSTER.pillW + POSTER.gap), 5);
    expect(p.board.w).toBeCloseTo(27.94, 5);
    expect(p.board.h).toBeCloseTo(48.26, 5);
  });
  it('is tall enough for the antenna overhang', () => {
    expect(p.height).toBeGreaterThan(48.26 + 6);
    expect(p.board.y).toBeGreaterThan(6);
  });
  it('puts J2 on the left and J3 on the right, antenna end first', () => {
    const left = p.pills.filter((x) => x.side === 'left');
    const right = p.pills.filter((x) => x.side === 'right');
    expect([left.length, right.length]).toEqual([19, 19]);
    expect(left[0].name).toBe('3V3');
    expect(right[0].name).toBe('GND');
    expect(left[0].y).toBeLessThan(left[18].y);
    expect(left.every((x) => x.x + x.w <= p.board.x)).toBe(true);
    expect(right.every((x) => x.x >= p.board.x + p.board.w)).toBe(true);
  });
  it('spaces pads by the pitch and centres each pill on its pad', () => {
    const pads = p.pads.slice(0, 19);
    expect(pads[1].cy - pads[0].cy).toBeCloseTo(2.54, 5);
    for (const pad of p.pads) {
      const pill = p.pills.find((x) => x.pinId === pad.pinId)!;
      expect(pill.y + pill.h / 2).toBeCloseTo(pad.cy, 5);
    }
  });
  it('keeps everything inside the poster', () => {
    for (const r of [...p.pills, ...p.parts]) {
      expect(r.x).toBeGreaterThanOrEqual(-1e-9);
      expect(r.y).toBeGreaterThanOrEqual(-1e-9);
      expect(r.x + r.w).toBeLessThanOrEqual(p.width + 1e-9);
      expect(r.y + r.h).toBeLessThanOrEqual(p.height + 1e-9);
    }
  });
  it('carries category and warning onto pads and pills', () => {
    const io12 = p.pads.find((x) => x.pinId === 'io12')!;
    expect([io12.category, io12.warning]).toEqual(['digital', 'careful']);
    expect(p.pills.find((x) => x.pinId === 'd2')!.warning).toBe('do-not-use');
  });
  it('rejects layouts it cannot draw', () => {
    const b = structuredClone(mini) as unknown as Board;
    b.headers[0].axis = 'z';
    expect(() => layoutPoster(b)).toThrow('layoutPoster supports headers along x only');
  });
});
