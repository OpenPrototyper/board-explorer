import { describe, expect, it } from 'vitest';
import type { Poster, PosterPill } from '../../src/lib/poster';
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
    const c = { headerId: 'j1', title: 't', x: 50, y: 50, w: 20, h: 20, twoRows: false, pills: [pill('c', 52, 52)] };
    const out = drawingIssues(poster({ pills: [pill('a', 0, 0), pill('b', 5, 2), pill('d', 50, 50)], callouts: [c] }));
    expect(out).toContain('flat drawing: pills of "a" and "b" overlap');
    expect(out).toContain('flat drawing: pills of "d" and "c" overlap');
  });
  it('reports a pill, callout or mark outside the drawing', () => {
    const c = { headerId: 'j1', title: 't', x: 90, y: 10, w: 20, h: 5, twoRows: false, pills: [] };
    const m = { headerId: 'j2', label: 'l', x: -1, y: 0, w: 2, h: 2 };
    const out = drawingIssues(poster({ pills: [pill('a', 95, 0)], callouts: [c], marks: [m] }));
    expect(out).toEqual([
      'flat drawing: "pill a" lies outside the drawing',
      'flat drawing: "callout j1" lies outside the drawing',
      'flat drawing: "mark j2" lies outside the drawing',
    ]);
  });
});
