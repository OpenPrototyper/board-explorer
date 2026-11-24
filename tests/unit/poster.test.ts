import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { validateBoard } from '../../src/schema/validate';
import { POSTER, isAligned, layoutPoster } from '../../src/lib/poster';
import { ctx, loadBoardFrom, loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
const everything = loadBoardFrom('tests/fixtures/boards/zz-test-everything');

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
    expect([left[0].no, left[18].no]).toEqual([1, 19]);
  });
  it('spaces pads by the pitch and centres each pill on its pad', () => {
    const pads = p.pads.slice(0, 19);
    expect(pads[1].cy - pads[0].cy).toBeCloseTo(2.54, 5);
    for (const pad of p.pads) {
      const pill = p.pills.find((x) => x.pinId === pad.pinId)!;
      expect(pill.y + pill.h / 2).toBeCloseTo(pad.cy, 5);
      expect([pad.w, pad.h]).toEqual([2 * POSTER.padR, 2 * POSTER.padR]);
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
  it('calls nothing out on the ESP32', () => {
    expect([p.callouts, p.marks, p.holes, p.outline]).toEqual([[], [], [], undefined]);
  });
  it('a header along z becomes a callout', () => {
    const b = structuredClone(mini) as unknown as Board;
    b.headers[0].axis = 'z';
    const m = layoutPoster(b);
    expect(m.callouts.map((c) => c.headerId)).toEqual(['j1']);
    expect(m.marks.map((c) => c.headerId)).toEqual(['j1']);
    expect(m.pills).toEqual([]);
    expect(m.callouts[0].pills.map((x) => [x.no, x.side])).toEqual([[1, 'right'], [2, 'right'], [3, 'right']]);
  });
});

describe('layoutPoster for every arrangement', () => {
  it('uses a fixture that passes the validator', () => {
    expect(validateBoard(everything, ctx())).toEqual([]);
  });

  const t = layoutPoster(everything);
  it('keeps simple rows aligned and calls out the rest', () => {
    expect(everything.headers.map((h) => isAligned(everything, h))).toEqual([true, true, false, false, false, false, false]);
    expect(t.callouts.map((c) => c.headerId)).toEqual(['block', 'end', 'inner', 'edge', 'under']);
    expect(t.marks.map((m) => m.headerId)).toEqual(['block', 'end', 'inner', 'edge']);
  });
  it('lays two rows out as pairs', () => {
    const c = t.callouts[0];
    expect(c.twoRows).toBe(true);
    expect(c.pills.filter((p) => p.side === 'left').map((p) => p.no)).toEqual([1, 3, 5, 7, 9]);
    expect(c.pills[0].y).toBeCloseTo(c.pills[1].y, 5);
  });
  it('leaves the underside off the board drawing', () => {
    const under = everything.headers.find((h) => h.id === 'under')!.pins.map((p) => p.id);
    expect(t.pads.some((p) => under.includes(p.pinId))).toBe(false);
    expect(t.parts.some((p) => p.partId === 'under-chip')).toBe(false);
  });
  it('widens a pad for a span and draws the holes', () => {
    const ring = t.pads.find((p) => p.pinId === 'ring0')!;
    expect(Math.max(ring.w, ring.h)).toBeCloseTo(4 * 1.27, 5);
    expect(t.holes).toHaveLength(2);
  });
  it('shrinks pads on a fine pitch so no two pads overlap', () => {
    const e1 = t.pads.find((p) => p.pinId === 'e1')!;
    expect(e1.w).toBeLessThan(1.27);
    expect(e1.h).toBeCloseTo(2 * POSTER.padR, 5);
    for (let i = 0; i < t.pads.length; i++) for (let j = i + 1; j < t.pads.length; j++) {
      const a = t.pads[i], b = t.pads[j];
      const apartX = Math.abs(a.cx - b.cx) >= (a.w + b.w) / 2 - 1e-9;
      const apartY = Math.abs(a.cy - b.cy) >= (a.h + b.h) / 2 - 1e-9;
      expect(apartX || apartY, `${a.pinId} and ${b.pinId}`).toBe(true);
    }
  });
  it('keeps everything inside the poster and nothing overlapping', () => {
    const boxes = [...t.pills, ...t.callouts.flatMap((c) => c.pills)];
    for (const r of [...boxes, ...t.callouts, ...t.marks]) {
      expect(r.x).toBeGreaterThanOrEqual(-1e-9);
      expect(r.x + r.w).toBeLessThanOrEqual(t.width + 1e-9);
      expect(r.y + r.h).toBeLessThanOrEqual(t.height + 1e-9);
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      expect(a.x + a.w <= b.x + 1e-9 || b.x + b.w <= a.x + 1e-9 || a.y + a.h <= b.y + 1e-9 || b.y + b.h <= a.y + 1e-9).toBe(true);
    }
  });

  it('titles callouts with label and title, and marks the underside', () => {
    expect(t.callouts.map((c) => c.title)).toEqual([
      'J3: Expansion block', 'J4: End row', 'J5: Inner row', 'E1: Edge connector', 'TP: Test pads (underside)',
    ]);
  });
  it('stacks callouts under the board, 3 mm apart', () => {
    const boardBottom = Math.max(t.board.y + t.board.h, ...t.pills.map((p) => p.y + p.h));
    expect(t.callouts[0].y).toBeGreaterThanOrEqual(boardBottom + 3 - 1e-9);
    for (let i = 1; i < t.callouts.length; i++) {
      expect(t.callouts[i].y).toBeCloseTo(t.callouts[i - 1].y + t.callouts[i - 1].h + 3, 5);
    }
  });
  it('puts one-row callout pills after a 5 mm number column, a line apart', () => {
    const end = t.callouts.find((c) => c.headerId === 'end')!;
    expect(end.pills.map((p) => p.no)).toEqual([1, 2, 3, 4]);
    expect(end.pills.every((p) => p.side === 'right' && Math.abs(p.x - (end.x + 5)) < 1e-9)).toBe(true);
    expect(end.pills[1].y - end.pills[0].y).toBeCloseTo(POSTER.pillH + POSTER.gap, 5);
    expect(end.pills[0].y).toBeCloseTo(end.y + 3, 5);
  });
  it('outlines a called-out header 0.6 mm outside its pads', () => {
    const block = t.marks.find((m) => m.headerId === 'block')!;
    const pads = t.pads.filter((p) => p.pinId.startsWith('j3-'));
    expect(block.label).toBe('J3');
    expect(block.x).toBeCloseTo(Math.min(...pads.map((p) => p.cx - p.w / 2)) - 0.6, 5);
    expect(block.y + block.h).toBeCloseTo(Math.max(...pads.map((p) => p.cy + p.h / 2)) + 0.6, 5);
  });
  it('carries warnings into callouts', () => {
    expect(t.callouts[0].pills.find((p) => p.pinId === 'j3-3')!.warning).toBe('careful');
  });
  it('reserves no pill column on a side without an aligned header', () => {
    const b = structuredClone(everything);
    b.headers = b.headers.filter((h) => h.id !== 'right');
    const one = layoutPoster(b);
    expect(one.pills.every((p) => p.side === 'left')).toBe(true);
    expect(one.board.x).toBeCloseTo(POSTER.pillW + POSTER.gap, 5);
    expect(one.width).toBeCloseTo(30 + POSTER.pillW + POSTER.gap, 5);
  });
  it('turns a shape by a quarter turn', () => {
    const b = structuredClone(everything);
    const usb = () => b.parts.find((p) => p.id === 'usb')!.shapes![0];
    const before = layoutPoster(b).parts.find((p) => p.partId === 'usb')!;
    expect([before.w, before.h]).toEqual([8.94, 7.35]);
    for (const rot of [90, 270, -90]) {
      usb().rot = rot;
      const after = layoutPoster(b).parts.find((p) => p.partId === 'usb')!;
      expect([after.w, after.h]).toEqual([7.35, 8.94]);
    }
  });
  it('draws a polygon outline in poster coordinates', () => {
    const b = structuredClone(everything);
    b.outline = { type: 'polygon', points: [[-30, -15], [30, -15], [30, 15], [-20, 15], [-30, 5]] };
    const poly = layoutPoster(b);
    expect(poly.outline).toHaveLength(5);
    expect(poly.board.r).toBe(0);
    expect([poly.board.w, poly.board.h]).toEqual([30, 60]);
    // the point at x = -30, z = 5 sits at the board's top, 10 mm from its left side
    const [px, py] = poly.outline![4];
    expect(px - poly.board.x).toBeCloseTo(10, 5);
    expect(py).toBeCloseTo(poly.board.y, 5);
  });
});
