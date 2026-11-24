import type { Board, Category, WarningLevel } from '../schema/board';

export const POSTER = { pillW: 5.9, pillH: 2.1, gap: 0.6, margin: 0.8, padR: 0.8 } as const; // millimetres

export interface PosterPad { pinId: string; cx: number; cy: number; category: Category; warning?: WarningLevel }
export interface PosterPill { pinId: string; x: number; y: number; w: number; h: number; side: 'left' | 'right'; name: string; category: Category; warning?: WarningLevel }
export interface PosterPart { partId: string; kind: string; x: number; y: number; w: number; h: number; label?: string }
export interface Poster {
  width: number;
  height: number;
  board: { x: number; y: number; w: number; h: number; r: number };
  pads: PosterPad[];
  pills: PosterPill[];
  parts: PosterPart[];
}

/** Flat pinout: poster x is -z, poster y is x, then shifted so the content starts at (0, 0). Millimetres, unrounded. */
export function layoutPoster(board: Board): Poster {
  for (const h of board.headers) {
    if (h.axis !== 'x') throw new Error('layoutPoster supports headers along x only');
    if (h.origin.z === 0) throw new Error('layoutPoster needs each header on one side of the board');
  }
  const { pillW, pillH, gap, margin } = POSTER;
  const col = pillW + gap;
  const bw = board.size.z;
  const bh = board.size.x;
  const r = board.outline.type === 'rounded-rect' ? board.outline.radius : 0;
  const dx = col + bw / 2; // board centre at poster x = dx
  const boardBox = { x: col, y: 0, w: bw, h: bh, r };

  const pads: PosterPad[] = [];
  const pills: PosterPill[] = [];
  let top = -bh / 2;
  let bottom = bh / 2;
  const reach = (y: number, h: number) => { top = Math.min(top, y); bottom = Math.max(bottom, y + h); };

  for (const header of board.headers) {
    const side = header.origin.z > 0 ? 'left' : 'right';
    header.pins.forEach((pin, i) => {
      const cx = dx - header.origin.z;
      const cy = header.origin.x + i * header.pitch * header.step;
      const pad: PosterPad = { pinId: pin.id, cx, cy, category: pin.category };
      const pill: PosterPill = {
        pinId: pin.id,
        x: side === 'left' ? 0 : col + bw + gap,
        y: cy - pillH / 2,
        w: pillW,
        h: pillH,
        side,
        name: pin.name,
        category: pin.category,
      };
      if (pin.warning) { pad.warning = pin.warning.level; pill.warning = pin.warning.level; }
      pads.push(pad);
      pills.push(pill);
      reach(pill.y, pillH);
    });
  }

  const parts: PosterPart[] = [];
  for (const part of board.parts) {
    for (const s of part.shapes ?? []) {
      const rect: PosterPart = { partId: part.id, kind: s.kind, x: dx - s.z - s.d / 2, y: s.x - s.w / 2, w: s.d, h: s.w };
      if (s.label !== undefined) rect.label = s.label;
      parts.push(rect);
      reach(rect.y, rect.h);
    }
  }

  const shift = margin - top;
  for (const o of [...pads.map((p) => ({ p, k: 'cy' as const })), ...pills.map((p) => ({ p, k: 'y' as const })), ...parts.map((p) => ({ p, k: 'y' as const }))]) {
    (o.p as unknown as Record<string, number>)[o.k] += shift;
  }
  boardBox.y = -bh / 2 + shift;
  return { width: bw + 2 * col, height: bottom - top + 2 * margin, board: boardBox, pads, pills, parts };
}
