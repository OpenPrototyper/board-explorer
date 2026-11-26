import type { Board, Category, HeaderStyle, ShapeKind, WarningLevel } from '../schema/board';
import { pinNumber, pinPosition } from './pins';

export interface VPin { id: string; headerId: string; no: number; x: number; z: number; row: 0 | 1; span: number; name: string; printed?: string; category: Category; warning?: WarningLevel }
export interface VHeader { id: string; label: string; axis: 'x' | 'z'; style: HeaderStyle; face: 'top' | 'bottom'; rows: 1 | 2; pitch: number; rowPitch: number; pins: VPin[] }
export interface VShape { kind: ShapeKind; x: number; z: number; w: number; d: number; h: number; rot: 0 | 90 | 180 | 270; face: 'top' | 'bottom'; label?: string; digits?: number }
export interface VPart { id: string; name: string; shapes: VShape[]; pins: string[] }
export interface ViewerModel {
  id: string; name: string;
  size: { x: number; z: number; t: number };
  outline: { type: 'rounded-rect'; radius: number } | { type: 'polygon'; points: [number, number][] };
  holes: { x: number; z: number; d: number }[];
  appearance: { mask: string; silk: string; pad: string };
  headers: VHeader[]; parts: VPart[];
}

function turn(rot: number | undefined): 0 | 90 | 180 | 270 {
  const r = rot ?? 0;
  if (!Number.isInteger(r / 90)) throw new Error('rot must be a multiple of 90');
  return ((((r / 90) % 4) + 4) % 4 * 90) as 0 | 90 | 180 | 270;
}

/**
 * Whether the board has anything of its own on the bottom face, a header's pads or a part, so the stage offers the
 * Underside view. Pins that only pass through the board do not count: from below they are the top's pins again.
 */
export function hasUnderside(model: ViewerModel): boolean {
  return model.headers.some((h) => h.face === 'bottom') || model.parts.some((p) => p.shapes.some((s) => s.face === 'bottom'));
}

/** Everything the 3D viewer needs, with pins placed and no rich text; safe to embed as JSON. */
export function viewerModel(board: Board): ViewerModel {
  return {
    id: board.id,
    name: board.name,
    size: { ...board.size },
    outline: structuredClone(board.outline),
    holes: (board.holes ?? []).map((h) => ({ ...h })),
    appearance: { ...board.appearance },
    headers: board.headers.map((h) => ({
      id: h.id,
      label: h.label,
      axis: h.axis,
      style: h.style,
      face: h.face ?? 'top',
      rows: h.rows ?? 1,
      pitch: h.pitch,
      rowPitch: h.rowPitch ?? h.pitch,
      pins: h.pins.map((p, i) => {
        const { x, z, row } = pinPosition(h, i);
        const v: VPin = { id: p.id, headerId: h.id, no: pinNumber(h, i), x, z, row, span: p.span ?? 1, name: p.name, category: p.category };
        if (p.printed !== undefined) v.printed = p.printed;
        if (p.warning) v.warning = p.warning.level;
        return v;
      }),
    })),
    parts: board.parts.map((p) => ({
      id: p.id,
      name: p.name,
      pins: [...(p.pins ?? [])],
      shapes: (p.shapes ?? []).map((s) => {
        const v: VShape = { kind: s.kind, x: s.x, z: s.z, w: s.w, d: s.d, h: s.h, rot: turn(s.rot), face: s.face ?? 'top' };
        if (s.label !== undefined) v.label = s.label;
        if (s.digits !== undefined) v.digits = s.digits;
        return v;
      }),
    })),
  };
}
