import { describe, expect, it } from 'vitest';
import { POSTER, pillNameSize, type Poster, type PosterPill } from '../../src/lib/poster';
import { drawingIssues } from './drawing-issues';

const pill = (pinId: string, x: number, y: number): PosterPill =>
  ({ pinId, x, y, w: 10, h: 4, side: 'left', name: pinId, category: 'digital', no: 1 }) as PosterPill;
const poster = (over: Partial<Poster>): Poster =>
  ({ width: 100, height: 100, board: { x: 0, y: 0, w: 1, h: 1, r: 0 }, holes: [], pads: [], pills: [], parts: [], marks: [], callouts: [], ...over }) as Poster;

describe('drawingIssues', () => {
  it('is empty for a clean poster, touching pills and edges included', () => {
    expect(drawingIssues(poster({ pills: [pill('a', 0, 0), pill('b', 10, 0), pill('c', 90, 96)] }))).toEqual([]);
  });
  it('reports overlapping pills, also across a callout', () => {
    const c = { headerId: 'j1', title: 't', titleLines: ['t'], x: 50, y: 50, w: 20, h: 20, twoRows: false, pills: [pill('c', 52, 52)] };
    const out = drawingIssues(poster({ pills: [pill('a', 0, 0), pill('b', 5, 2), pill('d', 50, 50)], callouts: [c] }));
    expect(out).toContain('flat drawing: pills of "a" and "b" overlap');
    expect(out).toContain('flat drawing: pills of "d" and "c" overlap');
  });
  it('reports a pin name whose text would be under 0.9 mm, naming the pin', () => {
    const named = (pinId: string, name: string, y: number) => ({ ...pill(pinId, 0, y), w: POSTER.pillW, name });
    const c = { headerId: 'j1', title: 't', titleLines: ['t'], x: 50, y: 50, w: 20, h: 20, twoRows: false, pills: [named('io0', 'GPIO0/BOOT/ADC2_CH1/TOUCH1', 60)] };
    const out = drawingIssues(poster({ pills: [named('a', 'ADC1_CH10', 0), named('b', 'ADC1_CH10X', 10)], callouts: [c] }));
    expect(out).toEqual([
      'flat drawing: the name of pin "b" ("ADC1_CH10X") is too long for its pill: its text would be 0.83 mm, under 0.9 mm',
      'flat drawing: the name of pin "io0" ("GPIO0/BOOT/ADC2_CH1/TOUCH1") is too long for its pill: its text would be 0.32 mm, under 0.9 mm',
    ]);
    expect(pillNameSize('ADC1_CH10', POSTER.pillW)).toBeCloseTo(0.926, 3);
    expect(pillNameSize('IO34', POSTER.pillW)).toBe(1.45);
  });
  it('reports a pill, callout or mark outside the drawing', () => {
    const c = { headerId: 'j1', title: 't', titleLines: ['t'], x: 90, y: 10, w: 20, h: 5, twoRows: false, pills: [] };
    const m = { headerId: 'j2', label: 'l', underside: false, x: -1, y: 0, w: 2, h: 2, labelLines: ['l'], labelX: 0, labelY: 3 };
    const out = drawingIssues(poster({ pills: [pill('a', 95, 0)], callouts: [c], marks: [m] }));
    expect(out).toEqual([
      'flat drawing: "pill a" lies outside the drawing',
      'flat drawing: "callout j1" lies outside the drawing',
      'flat drawing: "mark j2" lies outside the drawing',
    ]);
  });
});
