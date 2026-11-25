import { POSTER, markLabelBox, padKeepOut, pillNameSize, type Poster } from '../../src/lib/poster';

const EPS = 1e-9;
type R = { x: number; y: number; w: number; h: number };
const within = (r: R, o: R) => r.x >= o.x - EPS && r.y >= o.y - EPS && r.x + r.w <= o.x + o.w + EPS && r.y + r.h <= o.y + o.h + EPS;
const overlap = (a: R, b: R) => a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;

/**
 * Problems in the flat drawing: anything outside [0, width] x [0, height], overlapping pills, a pin name
 * so long that its pill would shrink its text below POSTER.nameMin, and a mark label (measured as the layout
 * measures it) that covers a pad or its keep-out, leaves the board or overlaps another mark's label.
 */
export function drawingIssues(poster: Poster): string[] {
  const out: string[] = [];
  const drawing = { x: 0, y: 0, w: poster.width, h: poster.height };
  const pills = [...poster.pills, ...poster.callouts.flatMap((c) => c.pills)];
  const check = (what: string, r: R) => {
    if (!within(r, drawing)) out.push(`flat drawing: "${what}" lies outside the drawing`);
  };
  pills.forEach((p) => check(`pill ${p.pinId}`, p));
  pills.forEach((p) => {
    const size = pillNameSize(p.name, p.w);
    if (size < POSTER.nameMin)
      out.push(`flat drawing: the name of pin "${p.pinId}" ("${p.name}") is too long for its pill: its text would be ${size.toFixed(2)} mm, under ${POSTER.nameMin} mm`);
  });
  poster.callouts.forEach((c) => check(`callout ${c.headerId}`, c));
  poster.marks.forEach((m) => check(`mark ${m.headerId}`, m));
  for (let i = 0; i < pills.length; i++)
    for (let j = i + 1; j < pills.length; j++)
      if (overlap(pills[i], pills[j])) out.push(`flat drawing: pills of "${pills[i].pinId}" and "${pills[j].pinId}" overlap`);

  // A label is measured as the layout measures it, and must keep clear of a pad's ring and a gap beyond.
  const pads = poster.pads.map(padKeepOut);
  const labels = poster.marks.map(markLabelBox);
  poster.marks.forEach((m, i) => {
    if (pads.some((p) => overlap(labels[i], p))) out.push(`flat drawing: label of ${m.headerId} covers pins; shorten the header's label`);
    if (!within(labels[i], poster.board)) out.push(`flat drawing: label of ${m.headerId} runs off the board; shorten the header's label`);
    for (let j = i + 1; j < labels.length; j++)
      if (overlap(labels[i], labels[j]))
        out.push(`flat drawing: labels of ${m.headerId} and ${poster.marks[j].headerId} overlap; shorten one of the two labels`);
  });
  return out;
}
