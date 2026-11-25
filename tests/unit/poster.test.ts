import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { validateBoard } from '../../src/schema/validate';
import { POSTER, isAligned, layoutPoster, markLabelBox, type Poster, type PosterMark } from '../../src/lib/poster';
import { drawingIssues } from './drawing-issues';
import { ctx, loadBoardFrom, loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
const everything = loadBoardFrom('tests/fixtures/boards/zz-test-everything');
// A copy of wip/boards/teensy-4-0 (id renamed): pads on both long edges, three underside marks between them.
const crowded = loadBoardFrom('tests/fixtures/boards/zz-test-crowded');

type Box = { x: number; y: number; w: number; h: number };
/** A line's width, measured here as the layout measures text: 0.68 em for a capital or digit, else 0.6 em. */
const lineW = (l: string) => POSTER.markLabelSize * [...l].reduce((s, c) => s + (/[A-Z0-9]/.test(c) ? 0.68 : 0.6), 0);
/** A mark label's box: its widest line, each line markLabelSize tall from 0.75 em above its baseline, markLabelLineH apart. */
const labelBox = (m: PosterMark): Box => ({
  x: m.labelX,
  y: m.labelY - 0.75 * POSTER.markLabelSize,
  w: Math.max(...m.labelLines.map(lineW)),
  h: POSTER.markLabelSize + (m.labelLines.length - 1) * POSTER.markLabelLineH,
});
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w - 1e-9 && b.x < a.x + a.w - 1e-9 && a.y < b.y + b.h - 1e-9 && b.y < a.y + a.h - 1e-9;
/** A pad and what a label must keep clear of round it: a careful pad's ring (0.25 mm outside it) and 0.2 mm more. */
const padBox = (p: Poster['pads'][number]): Box => ({ x: p.cx - p.w / 2 - 0.45, y: p.cy - p.h / 2 - 0.45, w: p.w + 0.9, h: p.h + 0.9 });

/** Every mark label's box lies on the board. */
function expectLabelsOnBoard(p: Poster) {
  for (const m of p.marks) {
    const r = labelBox(m);
    expect(r.x, m.headerId).toBeGreaterThanOrEqual(p.board.x - 1e-9);
    expect(r.x + r.w, m.headerId).toBeLessThanOrEqual(p.board.x + p.board.w + 1e-9);
    expect(r.y, m.headerId).toBeGreaterThanOrEqual(p.board.y - 1e-9);
    expect(r.y + r.h, m.headerId).toBeLessThanOrEqual(p.board.y + p.board.h + 1e-9);
  }
}

/** Every mark label clear of every pad drawn (ring and gap included) and of every other mark's label. */
function expectLabelsClear(p: Poster) {
  for (const m of p.marks) {
    expect(p.pads.filter((pad) => overlaps(labelBox(m), padBox(pad))).map((pad) => pad.pinId), `pads under ${m.headerId}`).toEqual([]);
    for (const o of p.marks) if (o !== m) expect(overlaps(labelBox(m), labelBox(o)), `${m.headerId} over ${o.headerId}`).toBe(false);
  }
}

/** Where a mark's label sits against its mark. */
function where(m: PosterMark): string {
  const r = labelBox(m);
  if (r.y + r.h <= m.y + 1e-9) return 'above';
  if (r.y >= m.y + m.h - 1e-9) return 'below';
  return r.y - m.y < m.y + m.h - (r.y + r.h) ? 'inside at the top' : 'inside at the bottom';
}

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
    expect(t.marks.map((m) => m.headerId)).toEqual(['block', 'end', 'inner', 'edge', 'under']);
  });
  it('outlines underside pads on the board too, dashed apart and labelled as underside', () => {
    expect(t.marks.map((m) => [m.label, m.underside])).toEqual([
      ['J3', false], ['J4', false], ['J5', false], ['E1', false], ['TP (underside)', true],
    ]);
    // TP: three pads 2.54 mm apart along x from (12.7, -6.35), so poster x 6.35 and y 12.7 from the board centre.
    const under = t.marks.find((m) => m.headerId === 'under')!;
    const cx = t.board.x + t.board.w / 2;
    const cy = t.board.y + t.board.h / 2;
    expect(under.x - cx).toBeCloseTo(6.35 - POSTER.padR - POSTER.markPad, 5);
    expect(under.y - cy).toBeCloseTo(12.7 - POSTER.padR - POSTER.markPad, 5);
    expect([under.w, under.h].map((v) => Math.round(v * 1000) / 1000)).toEqual([2.8, 2 * 2.54 + 2.8]);
  });
  it('draws the fixture without a drawing issue, every mark label on the board', () => {
    expect(drawingIssues(t)).toEqual([]);
    expect(t.marks.map((m) => m.labelLines)).toEqual([['J3'], ['J4'], ['J5'], ['E1'], ['TP (underside)']]);
    expectLabelsOnBoard(t);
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
  it('numbers callout pills from the header firstNumber, odd and even on their own sides', () => {
    const b = structuredClone(everything);
    // J5, an inner row of six, numbered from 21 in the fixture; and J3, two rows, numbered from 21 here.
    expect(t.callouts.find((c) => c.headerId === 'inner')!.pills.map((p) => p.no)).toEqual([21, 22, 23, 24, 25, 26]);
    b.headers.find((h) => h.id === 'block')!.firstNumber = 21;
    const block = layoutPoster(b).callouts.find((c) => c.headerId === 'block')!;
    expect(block.pills.filter((p) => p.side === 'left').map((p) => p.no)).toEqual([21, 23, 25, 27, 29]);
    expect(block.pills.filter((p) => p.side === 'right').map((p) => p.no)).toEqual([22, 24, 26, 28, 30]);
  });
  it('numbers a Pico-like right row 21 to 40, beside the board and in a callout', () => {
    const b = structuredClone(esp);
    b.headers[1].firstNumber = 21;
    b.headers[1].pins.push({ ...b.headers[1].pins[0], id: 'extra' });
    b.headers[1].origin.x = -24.13;
    const nos = (p: ReturnType<typeof layoutPoster>) => p.pills.filter((x) => x.side === 'right').map((x) => x.no);
    expect(nos(layoutPoster(b))).toEqual(Array.from({ length: 20 }, (_, i) => 21 + i));
    b.headers[1].axis = 'z'; // now called out
    const c = layoutPoster(b).callouts[0];
    expect(c.pills.map((x) => x.no)).toEqual(Array.from({ length: 20 }, (_, i) => 21 + i));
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
  it('wraps a callout title wider than the drawing onto a second line, so the title never sets the width', () => {
    const b = structuredClone(everything);
    const end = b.headers.find((h) => h.id === 'end')!;
    end.title = 'Five holes across the far end of the board, for power and the program button';
    const long = layoutPoster(b);
    const c = long.callouts.find((x) => x.headerId === 'end')!;
    const before = t.callouts.find((x) => x.headerId === 'end')!;
    expect(long.width).toBeCloseTo(t.width, 5);
    expect(c.title).toBe(`J4: ${end.title}`);
    expect(c.titleLines).toEqual(['J4: Five holes across the far end of the', 'board, for power and the program button']);
    expect(c.titleLines.join(' ')).toBe(c.title);
    for (const line of c.titleLines) expect(0.6 * POSTER.titleSize * line.length).toBeLessThanOrEqual(long.width - 2 * POSTER.margin);
    // The second line's height is reserved: the pills move down by one title line.
    expect(c.pills[0].y - c.y).toBeCloseTo(POSTER.titleH + POSTER.titleLineH, 5);
    expect(c.h).toBeCloseTo(before.h + POSTER.titleLineH, 5);
    expect(drawingIssues(long)).toEqual([]);
    expect(t.callouts.every((x) => x.titleLines.length === 1 && x.titleLines[0] === x.title)).toBe(true);
  });
  it('draws a Teensy-like board: underside rows marked, long titles wrapped, nothing out of place', () => {
    const pins = (prefix: string, n: number) =>
      Array.from({ length: n }, (_, i) => ({ id: `${prefix}-${i}`, name: `${i}`, category: 'digital' as const, src: ['test-guide'] }));
    const row = (id: string, label: string, title: string, at: Partial<Board['headers'][number]>, n: number) =>
      ({ id, label, title, axis: 'x', origin: { x: 0, z: 0 }, pitch: 2.54, step: 1, style: 'holes', ...at, pins: pins(id, n) }) as Board['headers'][number];
    const b = structuredClone(everything);
    b.size = { x: 35.56, z: 17.78, t: 1.57 };
    b.outline = { type: 'rounded-rect', radius: 0 };
    b.holes = [];
    b.parts = b.parts.filter((p) => p.id === 'fpga');
    b.headers = [
      row('vin-row', 'Vin row', 'Long row from Vin to pin 13', { origin: { x: -16.51, z: -7.62 } }, 14),
      row('pin0-row', 'Pin 0 row', 'Long row from GND to pin 12', { origin: { x: -16.51, z: 7.62 } }, 14),
      row('end-row', 'End row', 'Five holes across the end', { axis: 'z', origin: { x: 16.51, z: -5.08 } }, 5),
      row('vusb', 'VUSB', 'Hole beside the USB socket', { origin: { x: -13.97, z: -5.08 } }, 1),
      row('pads', 'Pads 24-33', 'Pins 24 to 33', { axis: 'z', origin: { x: 12.25, z: -5.08 }, rows: 2, rowPitch: 4.17, rowStep: -1, face: 'bottom', style: 'smt-pad' }, 10),
      row('usb-host', 'USB host', 'Two pads beside the USB socket', { axis: 'z', origin: { x: -15.87, z: -1.145 }, pitch: 2.29, face: 'bottom', style: 'smt-pad' }, 2),
      row('sd', 'Memory-card pads', 'Eight memory-card pads', { axis: 'z', origin: { x: -8.61, z: -3.5 }, pitch: 1, face: 'bottom', style: 'smt-pad' }, 8),
    ];
    b.facts = [];
    b.cardFacts = ['54 pins', 'Test', 'Test'];
    expect(validateBoard(b, ctx())).toEqual([]);
    const teensy = layoutPoster(b);
    expect(drawingIssues(teensy)).toEqual([]);
    expect(teensy.marks.filter((m) => m.underside).map((m) => m.label)).toEqual([
      'Pads 24-33 (underside)', 'USB host (underside)', 'Memory-card pads (underside)',
    ]);
    expect(teensy.pads).toHaveLength(14 + 14 + 5 + 1);
    // Board and its two pill columns: no callout title widens it.
    expect(teensy.width).toBeCloseTo(17.78 + 2 * (POSTER.pillW + POSTER.gap), 5);
    expect(teensy.callouts.find((c) => c.headerId === 'usb-host')!.titleLines).toHaveLength(2);
    // A mark label wider than the board wraps, and every label stays on the board, clear of the pill columns.
    expect(teensy.marks.find((m) => m.headerId === 'sd')!.labelLines).toEqual(['Memory-card pads', '(underside)']);
    expectLabelsOnBoard(teensy);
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

describe('mark labels', () => {
  it('keep clear of every pad and every other label on a crowded board (a copy of the Teensy 4.0), on the board', () => {
    expect(validateBoard(crowded, ctx())).toEqual([]);
    const p = layoutPoster(crowded);
    expect(p.marks.map((m) => m.headerId)).toEqual(['end-row', 'vusb', 'pads-24-33', 'usb-host', 'sd-pads']);
    expectLabelsClear(p);
    expectLabelsOnBoard(p);
    expect(drawingIssues(p)).toEqual([]);
    // One line at the board's width would cross a long row's pads wherever it went: the label wraps narrower.
    expect(p.marks.find((m) => m.headerId === 'pads-24-33')!.labelLines).toEqual(['Pads 24-33', '(underside)']);
  });

  /**
   * The mini board, 12 mm wide so a label cannot slide round a pad, with J1 on the underside (its own pads are not
   * drawn) and a one-pad row at each x in `xs`.
   */
  function blocked(xs: number[]): Board {
    const b = structuredClone(mini) as unknown as Board;
    b.size.z = 12;
    b.headers[0].face = 'bottom';
    xs.forEach((x, i) =>
      b.headers.push({
        id: `b${i}`, label: `B${i}`, title: 'One pad', axis: 'x', origin: { x, z: i < 2 ? 0.5 : -0.5 }, pitch: 2.54, step: 1,
        style: 'holes', pins: [{ id: `b${i}-1`, name: 'P', category: 'digital', src: ['guide'] }],
      }),
    );
    return b;
  }

  it('go above the mark, else below, else inside at its top, else inside at its bottom: the first place clear of pads', () => {
    // J1's mark runs from -3.94 to 3.94 along the board. A pad at -5 sits where the label would go above it,
    // one at 5 below it, and pads at -3.3 and 3.3 inside it at its top and its bottom.
    const steps = [[], [-5], [-5, 5], [-5, 5, -3.3]].map((xs) => layoutPoster(blocked(xs)));
    expect(steps.map((p) => p.marks.map((m) => m.headerId))).toEqual([['j1'], ['j1'], ['j1'], ['j1']]);
    expect(steps.map((p) => where(p.marks[0]))).toEqual(['above', 'below', 'inside at the top', 'inside at the bottom']);
    for (const p of steps) {
      expect(p.marks[0].labelLines).toEqual(['J1 (underside)']);
      expectLabelsClear(p);
      expectLabelsOnBoard(p);
      expect(drawingIssues(p)).toEqual([]);
    }
  });

  it('keep the first place when none is clear, and the drawing check names the header', () => {
    const p = layoutPoster(blocked([-5, 5, -3.3, 3.3]));
    expect(where(p.marks[0])).toBe('above');
    expect(p.marks[0].labelLines).toEqual(['J1 (underside)']);
    expect(drawingIssues(p)).toEqual(["flat drawing: label of j1 covers pins; shorten the header's label"]);
  });

  it('measure a capital or digit at 0.68 em and any other character at 0.6 em', () => {
    const w = (labelLines: string[]) => markLabelBox({ labelLines, labelX: 0, labelY: 0 }).w;
    expect(w(['VUSB'])).toBeCloseTo(4 * 0.68 * POSTER.markLabelSize, 9);
    expect(w(['Pads 24-33'])).toBeCloseTo((5 * 0.68 + 5 * 0.6) * POSTER.markLabelSize, 9);
    expect(w(['Pads 24-33', '(underside)'])).toBeCloseTo(11 * 0.6 * POSTER.markLabelSize, 9);
  });

  it('keep 0.2 mm clear of a careful pad’s ring, which reaches 0.25 mm outside the pad', () => {
    // The label above J1's mark spans -5.44 to -4.24 along the board. A pad at -6.4 ends at -5.6, clear of it, but
    // its ring reaches -5.35 and the gap -5.15, so the label goes below. A pad at -6.75: ring and gap end at -5.5.
    expect(where(layoutPoster(blocked([-6.4])).marks[0])).toBe('below');
    expect(where(layoutPoster(blocked([-6.75])).marks[0])).toBe('above');
  });

  it('prefer, among the places that fit, one clear of parts', () => {
    const b = blocked([]);
    const chip = (x: number, w: number) => ({ kind: 'chip' as const, x, z: 0, w, d: 4, h: 1 });
    // A part just above J1's mark: the label goes below it, where nothing is drawn.
    b.parts[0].shapes = [chip(-6, 4)];
    expect(where(layoutPoster(b).marks[0])).toBe('below');
    // One part under every place: the first place that fits wins, above.
    b.parts[0].shapes = [chip(0, 16)];
    expect(where(layoutPoster(b).marks[0])).toBe('above');
  });
});
