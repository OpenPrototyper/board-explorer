import type { Board, Category, Header, Part, Pin, ShapeKind, WarningLevel } from '../schema/board';
import { pinNumber, pinPosition } from './pins';

// Millimetres. numW: the pin-number column beside a callout pill. titleH: a callout's title line.
// titleSize: the title's font size; its width is estimated at 0.6 em per character. titleLineH: each further
// title line, when a long title wraps. calloutGap: the space above each callout. markPad: how far a mark
// reaches outside its pads; markLabelSize and markLabelLineH: its label's font size and line height.
// nameMin: the smallest pin-name text a pill may shrink to and still be read. padRing: how far a careful pad's
// ring reaches outside the pad (half its 0.5 mm stroke, .poster .pad.w-careful in base.css); labelClear: the
// space a mark label keeps beyond that.
export const POSTER = {
  pillW: 5.9, pillH: 2.1, gap: 0.6, margin: 0.8, padR: 0.8,
  numW: 5, titleH: 3, titleSize: 1.5, titleLineH: 1.8, calloutGap: 3,
  markPad: 0.6, markLabelSize: 1.2, markLabelLineH: 1.45, nameMin: 0.9,
  padRing: 0.25, labelClear: 0.2,
} as const;

/** A pin name's font size in a pill `w` wide: about 0.6 em per character, shrunk from 1.45 mm only if it would not fit. */
export const pillNameSize = (name: string, w: number): number =>
  Math.min(1.45, (w - 0.9) / (0.6 * Math.max(name.length, 1)));

/** w, h: 2 * padR, longer along the header for a span (span * pitch), narrower where the pitch is under 2.29 mm. */
export interface PosterPad { pinId: string; cx: number; cy: number; w: number; h: number; category: Category; warning?: WarningLevel }
/** `no`: the pin's number on its header, from the header's `firstNumber` (1 unless it says otherwise). */
export interface PosterPill { pinId: string; x: number; y: number; w: number; h: number; side: 'left' | 'right'; name: string; category: Category; warning?: WarningLevel; no: number }
/** w, h already swapped for rot 90 and 270. */
export interface PosterPart { partId: string; kind: ShapeKind; x: number; y: number; w: number; h: number; label?: string }
/**
 * Outline around a called-out header on the board, where its pads are. `underside`: the pads are on the
 * bottom face, so the drawing shows only this outline (dashed apart) and the label says "underside".
 * The label, like silkscreen, goes at the first of these places where it stays on the board and covers no pad
 * (nor a pad's keep-out, padKeepOut) and no other mark's label: just above the mark, just below it, inside it at
 * its top, inside it at its bottom. It is wrapped into `labelLines` no wider than the board, and narrower only
 * when no place fits that way. In each place it starts at the mark's left edge, else is centred on the mark,
 * else ends at its right edge (inside: a little in from the edges), else slides just clear of what is in its way
 * while still spanning part of the mark; always moved sideways to stay on the board. Of
 * the places that fit, the first clear of parts wins; else the first. Labels may cross parts: the drawing gives
 * the text a halo in the board's colour. When no place fits it keeps the first, and the drawing check names it.
 * (labelX, labelY): the start of its first line's baseline; markLabelBox gives the box it fills.
 */
export interface PosterMark {
  headerId: string; label: string; underside: boolean; x: number; y: number; w: number; h: number;
  labelLines: string[]; labelX: number; labelY: number;
}
/**
 * A strip under the board: a title line (or more, when `title` is too wide for the drawing and wraps into
 * `titleLines`), then one line per pin (one row) or per pair (two rows).
 * A pill's number goes in the `numW` column on its inner side: left of a 'right' pill, right of a 'left' pill.
 */
export interface PosterCallout {
  headerId: string; title: string; titleLines: string[]; x: number; y: number; w: number; h: number; twoRows: boolean; pills: PosterPill[];
}
export interface PosterHole { cx: number; cy: number; r: number }
export interface Poster {
  width: number;
  height: number;
  board: { x: number; y: number; w: number; h: number; r: number };
  outline?: [number, number][];
  holes: PosterHole[];
  pads: PosterPad[];
  pills: PosterPill[];
  parts: PosterPart[];
  marks: PosterMark[];
  callouts: PosterCallout[];
}

type Side = PosterPill['side'];
export interface Rect { x: number; y: number; w: number; h: number }

const EPS = 1e-9;
const onTop = (face: 'top' | 'bottom' | undefined) => face !== 'bottom';

/**
 * A header whose pills sit beside the board, in line with its pads: one row along x on the top face,
 * no spans, a pitch roomy enough for a pill, off the centre line, and no other top-face pad between it
 * and the board's edge on its side within its own x extent.
 */
export function isAligned(board: Board, header: Header): boolean {
  if ((header.rows ?? 1) !== 1 || header.axis !== 'x' || !onTop(header.face)) return false;
  if (header.pins.some((p) => (p.span ?? 1) > 1)) return false;
  if (header.pitch < POSTER.pillH + 0.3 || header.origin.z === 0) return false;
  const xs = header.pins.map((_, i) => pinPosition(header, i).x);
  const lo = Math.min(...xs) - EPS;
  const hi = Math.max(...xs) + EPS;
  const outward = Math.sign(header.origin.z);
  return !board.headers.some(
    (other) =>
      other !== header &&
      onTop(other.face) &&
      other.pins.some((_, i) => {
        const { x, z } = pinPosition(other, i);
        return x >= lo && x <= hi && (z - header.origin.z) * outward > EPS;
      }),
  );
}

/**
 * Flat pinout: poster x is -z and poster y is x, so the -x end is at the top and +z on the left.
 * Laid out around the board centre, then shifted so the content starts at (0, 0). Millimetres, unrounded.
 */
export function layoutPoster(board: Board): Poster {
  const { pillW, gap, margin, calloutGap } = POSTER;
  const col = pillW + gap;
  const aligned = board.headers.map((h) => isAligned(board, h));
  // Where every pad is, whatever the face; only the top face's pads are drawn, the underside's are outlined.
  const padsOf = board.headers.map((h) => h.pins.map((pin, i) => layoutPad(h, pin, i)));
  const pads = padsOf.filter((_, i) => onTop(board.headers[i].face)).flat();
  const parts = board.parts.flatMap(layoutParts);
  const holes = (board.holes ?? []).map((h): PosterHole => ({ cx: -h.z, cy: h.x, r: h.d / 2 }));
  const { box, outline } = layoutOutline(board);
  const unplaced = board.headers.flatMap((h, i) => (aligned[i] ? [] : [layoutMark(h, padsOf[i])]));
  const marks = placeLabels(unplaced, pads.map(padKeepOut), parts, box);

  // Everything drawn on the board; the pill columns sit outside it.
  const onBoard = bounds([box, ...pads.map(padRect), ...parts, ...marks, ...holes.map(holeRect)]);
  const pills = board.headers.flatMap((h, i) => (aligned[i] ? layoutAlignedPills(h, padsOf[i], onBoard) : []));
  const hasColumn = (side: Side) => board.headers.some((h, i) => aligned[i] && (h.origin.z > 0) === (side === 'left'));
  const left = onBoard.x - (hasColumn('left') ? col : 0);
  const right = onBoard.x + onBoard.w + (hasColumn('right') ? col : 0);
  const upper = bounds([onBoard, ...pills]);

  // A callout title wraps rather than widen the drawing: a line may be as wide as the board area, or as the
  // widest callout's pills where those are wider, so only the pills ever set the width.
  const calledOut = board.headers.filter((_, i) => !aligned[i]);
  const room = Math.max(right - left - 2 * margin, ...calledOut.map(calloutContentW));
  const loose = calledOut.map((h) => layoutCallout(h, room));
  const widest = loose.length === 0 ? 0 : Math.max(...loose.map((c) => c.w)) + 2 * margin;
  const width = Math.max(right - left, widest);

  // Shift to the origin, the board area centred over the callouts when they are wider.
  const ox = (width - (right - left)) / 2 - left;
  const oy = margin - upper.y;
  let bottom = upper.y + upper.h + oy;
  const callouts = loose.map((c) => {
    const placed = moveCallout(c, (width - c.w) / 2, bottom + calloutGap);
    bottom = placed.y + placed.h;
    return placed;
  });

  return {
    width,
    height: bottom + margin,
    board: move(box, ox, oy),
    ...(outline && { outline: outline.map(([x, y]): [number, number] => [x + ox, y + oy]) }),
    holes: holes.map((h) => ({ ...h, cx: h.cx + ox, cy: h.cy + oy })),
    pads: pads.map((p) => ({ ...p, cx: p.cx + ox, cy: p.cy + oy })),
    pills: pills.map((p) => move(p, ox, oy)),
    parts: parts.map((p) => move(p, ox, oy)),
    marks: marks.map((m) => ({ ...move(m, ox, oy), labelX: m.labelX + ox, labelY: m.labelY + oy })),
    callouts,
  };
}

// A pad is 2 * padR across, shrunk on a fine pitch so neighbours never touch (1.27 mm: 0.889 mm).
const padSize = (room: number) => Math.min(2 * POSTER.padR, 0.7 * room);

function layoutPad(header: Header, pin: Pin, i: number): PosterPad {
  const { x, z } = pinPosition(header, i);
  const across = header.rows === 2 ? padSize(header.rowPitch ?? header.pitch) : 2 * POSTER.padR;
  const span = pin.span ?? 1;
  const along = span > 1 ? span * header.pitch : padSize(header.pitch);
  const [w, h] = header.axis === 'x' ? [across, along] : [along, across];
  return { pinId: pin.id, cx: -z, cy: x, w, h, category: pin.category, ...warning(pin) };
}

function layoutParts(part: Part): PosterPart[] {
  return (part.shapes ?? []).filter((s) => onTop(s.face)).map((s) => {
    const quarter = ((((s.rot ?? 0) % 180) + 180) % 180) === 90;
    const w = quarter ? s.w : s.d; // poster x runs along z
    const h = quarter ? s.d : s.w;
    const rect: PosterPart = { partId: part.id, kind: s.kind, x: -s.z - w / 2, y: s.x - h / 2, w, h };
    if (s.label !== undefined) rect.label = s.label;
    return rect;
  });
}

type Unplaced = Omit<PosterMark, 'labelLines' | 'labelX' | 'labelY'>;

function layoutMark(header: Header, pads: PosterPad[]): Unplaced {
  const m = POSTER.markPad;
  const r = bounds(pads.map(padRect));
  const underside = !onTop(header.face);
  const label = underside ? `${header.label} (underside)` : header.label;
  return { headerId: header.id, label, underside, x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m };
}

/**
 * A mark label line's estimated width: 0.68 em for a capital or a digit, which run wider in the bold label face
 * ("VUSB" measures 3.08 mm at 1.2 mm), and 0.6 em for any other character.
 */
const labelW = (s: string): number =>
  POSTER.markLabelSize * [...s].reduce((w, c) => w + (/[A-Z0-9]/.test(c) ? 0.68 : 0.6), 0);

/** The box a mark label fills: its widest line across, each line markLabelSize tall from 0.75 em above its baseline. */
export function markLabelBox(m: Pick<PosterMark, 'labelLines' | 'labelX' | 'labelY'>): Rect {
  const { markLabelSize: size, markLabelLineH: lineH } = POSTER;
  return { x: m.labelX, y: m.labelY - 0.75 * size, w: Math.max(...m.labelLines.map(labelW)), h: size + (m.labelLines.length - 1) * lineH };
}

/** What a mark label keeps clear of round a pad: the pad, a careful pad's ring, and labelClear beyond. */
export function padKeepOut(p: PosterPad): Rect {
  const k = POSTER.padRing + POSTER.labelClear;
  return { x: p.cx - p.w / 2 - k, y: p.cy - p.h / 2 - k, w: p.w + 2 * k, h: p.h + 2 * k };
}

/** Labels in board order, each clear of the pads' keep-outs and of the labels placed before it. */
function placeLabels(marks: Unplaced[], keepOuts: Rect[], parts: Rect[], board: Rect): PosterMark[] {
  const taken: Rect[] = [];
  return marks.map((mark) => {
    const placed = placeLabel(mark, [...keepOuts, ...taken], parts, board);
    taken.push(markLabelBox(placed));
    return placed;
  });
}

// Between a label and its mark's outline, outside it or inside it.
const LABEL_GAP = 0.3;

/**
 * For the widest wrapping that fits anywhere: of its places that stay on the board and cover nothing in `avoid`
 * (rows above, below, inside at the top, inside at the bottom; in each, three positions across and then the slid
 * ones), the first that crosses no part, else the first. None fits: the first place of the first wrapping.
 */
function placeLabel(mark: Unplaced, avoid: Rect[], parts: Rect[], board: Rect): PosterMark {
  const g = LABEL_GAP;
  const fits = (m: PosterMark) => {
    const r = markLabelBox(m);
    return within(r, board) && !avoid.some((a) => overlap(r, a));
  };
  const clearOfParts = (m: PosterMark) => !parts.some((p) => overlap(markLabelBox(m), p));
  let first: PosterMark | undefined;
  for (const labelLines of wrappings(mark.label, board.w)) {
    const places: PosterMark[] = [];
    const { w, h } = markLabelBox({ labelLines, labelX: 0, labelY: 0 });
    const onBoard = (x: number) => Math.max(board.x, Math.min(x, board.x + board.w - w));
    // From the mark's left edge, centred on it, or to its right edge; inside the mark, `inset` in from its edges.
    // Else slid just clear of something in its row, as long as it still spans part of the mark: nearest the centre first.
    const across = (inset: number, top: number) => {
      const centre = mark.x + (mark.w - w) / 2;
      const slid = avoid
        .filter((a) => a.y < top + h && top < a.y + a.h)
        .flatMap((a) => [a.x - w, a.x + a.w])
        .filter((x) => x < mark.x + mark.w && x + w > mark.x)
        .sort((p, q) => Math.abs(p - centre) - Math.abs(q - centre));
      return [mark.x + inset, centre, mark.x + mark.w - inset - w, ...slid].map(onBoard);
    };
    const rows: [number, number][] = [
      [0, mark.y - g - h], // above
      [0, mark.y + mark.h + g], // below
      [g, mark.y + g], // inside at the top
      [g, mark.y + mark.h - g - h], // inside at the bottom
    ];
    for (const [inset, top] of rows)
      for (const labelX of across(inset, top)) places.push({ ...mark, labelLines, labelX, labelY: top + 0.75 * POSTER.markLabelSize });
    first ??= places[0];
    const fitting = places.filter(fits);
    if (fitting.length > 0) return fitting.find(clearOfParts) ?? fitting[0];
  }
  return first!;
}

/** Each way to wrap `text` that makes it narrower, from the widest (no wider than `room`) down. */
function wrappings(text: string, room: number): string[][] {
  const out = [wrap(text, room, labelW)];
  for (;;) {
    const widest = Math.max(...out[out.length - 1].map(labelW));
    const next = wrap(text, widest - 2 * EPS, labelW);
    if (Math.max(...next.map(labelW)) >= widest - EPS) return out; // a single word is the widest line
    out.push(next);
  }
}

const within = (r: Rect, o: Rect): boolean =>
  r.x >= o.x - EPS && r.y >= o.y - EPS && r.x + r.w <= o.x + o.w + EPS && r.y + r.h <= o.y + o.h + EPS;
const overlap = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w - EPS && b.x < a.x + a.w - EPS && a.y < b.y + b.h - EPS && b.y < a.y + a.h - EPS;

function layoutOutline(board: Board): { box: Poster['board']; outline?: [number, number][] } {
  if (board.outline.type === 'polygon') {
    const outline = board.outline.points.map(([x, z]): [number, number] => [-z, x]);
    return { box: { ...bounds(outline.map(([x, y]) => ({ x, y, w: 0, h: 0 }))), r: 0 }, outline };
  }
  const { x: long, z: wide } = board.size;
  return { box: { x: -wide / 2, y: -long / 2, w: wide, h: long, r: board.outline.radius } };
}

/** Pills beside the board, each centred on its pad. */
function layoutAlignedPills(header: Header, pads: PosterPad[], onBoard: Rect): PosterPill[] {
  const { pillW, pillH, gap } = POSTER;
  const side: Side = header.origin.z > 0 ? 'left' : 'right';
  const x = side === 'left' ? onBoard.x - gap - pillW : onBoard.x + onBoard.w + gap;
  return header.pins.map((pin, i) => layoutPill(pin, pinNumber(header, i), x, pads[i].cy - pillH / 2, side));
}

/** How wide a callout's pills and their number columns are. */
const calloutContentW = (header: Header): number =>
  header.rows === 2 ? 2 * (POSTER.pillW + POSTER.numW) : POSTER.numW + POSTER.pillW;

/** A title's estimated width: 0.6 em per character. */
const titleW = (text: string): number => 0.6 * POSTER.titleSize * text.length;

/** Words into lines no wider than `room` by `widthOf`; a word wider than that keeps a line to itself. */
function wrap(text: string, room: number, widthOf: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && widthOf(`${last} ${word}`) <= room + EPS) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** A callout at (0, 0): its title in lines no wider than `room`, then the pills line by line. */
function layoutCallout(header: Header, room: number): PosterCallout {
  const { pillW, pillH, gap, numW, titleH, titleLineH } = POSTER;
  const twoRows = header.rows === 2;
  const title = `${header.label}: ${header.title}${header.face === 'bottom' ? ' (underside)' : ''}`;
  const titleLines = wrap(title, room, titleW);
  const top = titleH + (titleLines.length - 1) * titleLineH; // each further title line's height is reserved
  const lineY = (line: number) => top + line * (pillH + gap);
  const pills = header.pins.map((pin, i) => {
    const no = pinNumber(header, i);
    if (!twoRows) return layoutPill(pin, no, numW, lineY(i), 'right');
    const { row, along } = pinPosition(header, i); // zigzag or by-row: the two pins at one step share a line
    return row === 0 ? layoutPill(pin, no, 0, lineY(along), 'left') : layoutPill(pin, no, pillW + 2 * numW, lineY(along), 'right');
  });
  const lines = twoRows ? Math.ceil(header.pins.length / 2) : header.pins.length;
  const w = Math.max(calloutContentW(header), ...titleLines.map(titleW));
  const h = top + lines * pillH + Math.max(0, lines - 1) * gap;
  return { headerId: header.id, title, titleLines, x: 0, y: 0, w, h, twoRows, pills };
}

function layoutPill(pin: Pin, no: number, x: number, y: number, side: Side): PosterPill {
  const { pillW, pillH } = POSTER;
  return { pinId: pin.id, x, y, w: pillW, h: pillH, side, name: pin.name, category: pin.category, ...warning(pin), no };
}

const warning = (pin: Pin): { warning?: WarningLevel } => (pin.warning ? { warning: pin.warning.level } : {});

const padRect = (p: PosterPad): Rect => ({ x: p.cx - p.w / 2, y: p.cy - p.h / 2, w: p.w, h: p.h });
const holeRect = (h: PosterHole): Rect => ({ x: h.cx - h.r, y: h.cy - h.r, w: 2 * h.r, h: 2 * h.r });

function bounds(rects: Rect[]): Rect {
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  return { x, y, w: Math.max(...rects.map((r) => r.x + r.w)) - x, h: Math.max(...rects.map((r) => r.y + r.h)) - y };
}

function move<T extends Rect>(r: T, dx: number, dy: number): T {
  return { ...r, x: r.x + dx, y: r.y + dy };
}

function moveCallout(c: PosterCallout, dx: number, dy: number): PosterCallout {
  return { ...move(c, dx, dy), pills: c.pills.map((p) => move(p, dx, dy)) };
}
