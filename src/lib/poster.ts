import type { Board, Category, Header, Part, Pin, ShapeKind, WarningLevel } from '../schema/board';
import { pinPosition } from './pins';

// Millimetres. numW: the pin-number column beside a callout pill. titleH: a callout's title line.
// titleSize: the title's font size; its width is estimated at 0.6 em per character.
// calloutGap: the space above each callout. markPad: how far a mark reaches outside its pads.
export const POSTER = {
  pillW: 5.9, pillH: 2.1, gap: 0.6, margin: 0.8, padR: 0.8,
  numW: 5, titleH: 3, titleSize: 1.5, calloutGap: 3, markPad: 0.6,
} as const;

/** w, h: 2 * padR, longer along the header for a span (span * pitch), narrower where the pitch is under 2.29 mm. */
export interface PosterPad { pinId: string; cx: number; cy: number; w: number; h: number; category: Category; warning?: WarningLevel }
/** `no`: the pin's position number on its header, from 1. */
export interface PosterPill { pinId: string; x: number; y: number; w: number; h: number; side: 'left' | 'right'; name: string; category: Category; warning?: WarningLevel; no: number }
/** w, h already swapped for rot 90 and 270. */
export interface PosterPart { partId: string; kind: ShapeKind; x: number; y: number; w: number; h: number; label?: string }
/** Outline around a called-out header on the board. */
export interface PosterMark { headerId: string; label: string; x: number; y: number; w: number; h: number }
/**
 * A strip under the board: a title line, then one line per pin (one row) or per pair (two rows).
 * A pill's number goes in the `numW` column on its inner side: left of a 'right' pill, right of a 'left' pill.
 */
export interface PosterCallout { headerId: string; title: string; x: number; y: number; w: number; h: number; twoRows: boolean; pills: PosterPill[] }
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
interface Rect { x: number; y: number; w: number; h: number }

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
  const padsOf = board.headers.map((h) => (onTop(h.face) ? h.pins.map((pin, i) => layoutPad(h, pin, i)) : []));
  const pads = padsOf.flat();
  const parts = board.parts.flatMap(layoutParts);
  const holes = (board.holes ?? []).map((h): PosterHole => ({ cx: -h.z, cy: h.x, r: h.d / 2 }));
  const marks = board.headers.flatMap((h, i) => (aligned[i] || padsOf[i].length === 0 ? [] : [layoutMark(h, padsOf[i])]));
  const { box, outline } = layoutOutline(board);

  // Everything drawn on the board; the pill columns sit outside it.
  const onBoard = bounds([box, ...pads.map(padRect), ...parts, ...marks, ...holes.map(holeRect)]);
  const pills = board.headers.flatMap((h, i) => (aligned[i] ? layoutAlignedPills(h, padsOf[i], onBoard) : []));
  const hasColumn = (side: Side) => board.headers.some((h, i) => aligned[i] && (h.origin.z > 0) === (side === 'left'));
  const left = onBoard.x - (hasColumn('left') ? col : 0);
  const right = onBoard.x + onBoard.w + (hasColumn('right') ? col : 0);
  const upper = bounds([onBoard, ...pills]);

  const loose = board.headers.flatMap((h, i) => (aligned[i] ? [] : [layoutCallout(h)]));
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
    marks: marks.map((m) => move(m, ox, oy)),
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

function layoutMark(header: Header, pads: PosterPad[]): PosterMark {
  const { x, y, w, h } = bounds(pads.map(padRect));
  const m = POSTER.markPad;
  return { headerId: header.id, label: header.label, x: x - m, y: y - m, w: w + 2 * m, h: h + 2 * m };
}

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
  return header.pins.map((pin, i) => layoutPill(pin, i, x, pads[i].cy - pillH / 2, side));
}

/** A callout at (0, 0): title line, then the pills line by line. */
function layoutCallout(header: Header): PosterCallout {
  const { pillW, pillH, gap, numW, titleH, titleSize } = POSTER;
  const twoRows = header.rows === 2;
  const title = `${header.label}: ${header.title}${header.face === 'bottom' ? ' (underside)' : ''}`;
  const lineY = (line: number) => titleH + line * (pillH + gap);
  const pills = header.pins.map((pin, i) => {
    if (!twoRows) return layoutPill(pin, i, numW, lineY(i), 'right');
    const { row, along } = pinPosition(header, i); // zigzag or by-row: the two pins at one step share a line
    return row === 0 ? layoutPill(pin, i, 0, lineY(along), 'left') : layoutPill(pin, i, pillW + 2 * numW, lineY(along), 'right');
  });
  const lines = twoRows ? Math.ceil(header.pins.length / 2) : header.pins.length;
  const content = twoRows ? 2 * (pillW + numW) : numW + pillW;
  const w = Math.max(content, 0.6 * titleSize * title.length);
  const h = titleH + lines * pillH + Math.max(0, lines - 1) * gap;
  return { headerId: header.id, title, x: 0, y: 0, w, h, twoRows, pills };
}

function layoutPill(pin: Pin, i: number, x: number, y: number, side: Side): PosterPill {
  const { pillW, pillH } = POSTER;
  return { pinId: pin.id, x, y, w: pillW, h: pillH, side, name: pin.name, category: pin.category, ...warning(pin), no: i + 1 };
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
