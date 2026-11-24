import type { Poster } from '../../src/lib/poster';

const EPS = 1e-9;
type R = { x: number; y: number; w: number; h: number };
const inside = (r: R, W: number, H: number) => r.x >= -EPS && r.y >= -EPS && r.x + r.w <= W + EPS && r.y + r.h <= H + EPS;
const overlap = (a: R, b: R) => a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;

/** Problems in the flat drawing: anything outside [0, width] x [0, height], and overlapping pills. */
export function drawingIssues(poster: Poster): string[] {
  const out: string[] = [];
  const { width: W, height: H } = poster;
  const pills = [...poster.pills, ...poster.callouts.flatMap((c) => c.pills)];
  const check = (what: string, r: R) => {
    if (!inside(r, W, H)) out.push(`flat drawing: "${what}" lies outside the drawing`);
  };
  pills.forEach((p) => check(`pill ${p.pinId}`, p));
  poster.callouts.forEach((c) => check(`callout ${c.headerId}`, c));
  poster.marks.forEach((m) => check(`mark ${m.headerId}`, m));
  for (let i = 0; i < pills.length; i++)
    for (let j = i + 1; j < pills.length; j++)
      if (overlap(pills[i], pills[j])) out.push(`flat drawing: pills of "${pills[i].pinId}" and "${pills[j].pinId}" overlap`);
  return out;
}
