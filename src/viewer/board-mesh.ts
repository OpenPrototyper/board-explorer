import * as THREE from 'three';
import type { VHeader, ViewerModel } from '../lib/viewer-model';
import { roundedRect } from './geometry';
import { across, along, drillRadius, edgeContact, labelClearance, labelSide, padRadius, padsOn } from './headers';
import type { Materials } from './materials';
import { clamp } from './shapes/common';

/*
 * The bare board: its outline extruded from y = -t to y = 0 with the mounting holes cut through, and a printed
 * texture on each face (solder mask, a pad for every pin on that face, and the pins' printed names).
 *
 * Which way up the underside reads. Task 2's placement turns an underside part half a turn about x, so its printed
 * top reads correctly to someone looking up at the board with +x to their right and +z at the top of their view
 * (from below the board's +z edge, as if the board had been tipped toward them over that edge). The underside
 * texture is drawn for that same view: canvas x runs along +x and canvas y down along -z, which is the top texture
 * with z turned over. Part labels and underside print therefore read the same way up in one view from below.
 */

export type Side = 'top' | 'bottom';

/** Face textures are drawn at about this many pixels per millimetre... */
const PX_PER_MM = 24;
/** ...and never more than this many pixels along either side. */
const MAX_PX = 4096;
/** Curve divisions for rounded corners (each quarter turn takes twice this many steps). */
const CORNER_STEPS = 6;
const HOLE_STEPS = 24;
/** Pin names: the site's pin-name face. */
const FACE_FONT = "'Atkinson Hyperlegible Mono Variable', Consolas, monospace";
const faceFont = (px: number) => `600 ${px}px ${FACE_FONT}`;
/** The mono face's advance, in ems: every character is this wide, so names are measured without a canvas. */
const ADVANCE = 0.6;
/** What a drilled hole looks like, printed. */
const DRILL = '#0B0C0E';
/** Gap between a name and its pad or body, and the least gap between neighbouring names, mm. */
const GAP = 0.3;
const SPACE = 0.1;
/** Names stay this far inside the board's edge. */
const MARGIN = 0.3;

/** `pts` without repeated points, wound counter-clockwise, or clockwise for a hole. */
function wound(pts: THREE.Vector2[], clockwise: boolean): THREE.Vector2[] {
  const out = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]!) > 1e-7);
  while (out.length > 1 && out[out.length - 1]!.distanceTo(out[0]!) <= 1e-7) out.pop();
  return THREE.ShapeUtils.isClockWise(out) === clockwise ? out : out.reverse();
}

/**
 * The board's outline in its own plane, x along the shape's x and z along its y, mounting holes as hole paths.
 * Outline counter-clockwise and holes clockwise, the winding ExtrudeGeometry corrects for.
 */
export function outlineShape(model: ViewerModel): THREE.Shape {
  const o = model.outline;
  const outer = o.type === 'rounded-rect'
    ? roundedRect(model.size.x, model.size.z, o.radius).getPoints(CORNER_STEPS)
    : o.points.map(([x, z]) => new THREE.Vector2(x, z));
  const shape = new THREE.Shape(wound(outer, false));
  for (const h of model.holes) {
    const pts = Array.from({ length: HOLE_STEPS }, (_, i) => {
      const a = (i / HOLE_STEPS) * Math.PI * 2;
      return new THREE.Vector2(h.x + (h.d / 2) * Math.cos(a), h.z + (h.d / 2) * Math.sin(a));
    });
    shape.holes.push(new THREE.Path(wound(pts, true)));
  }
  return shape;
}

/** A pad printed on a face: round (`r`, with a drilled middle `drill` for through-hole pins) or a rectangle `sx` by `sz`. */
export interface FacePad { pinId: string; x: number; z: number; r?: number; drill?: number; sx?: number; sz?: number }
/**
 * A pin's printed name: the box it fills on the board (x0..x1, z0..z1), the end of it next to its pad (ax, az), the
 * axis it runs along and which way (`away`), and its size in mm.
 */
export interface FaceLabel {
  pinId: string; text: string; x0: number; x1: number; z0: number; z1: number;
  ax: number; az: number; run: 'x' | 'z'; away: 1 | -1; em: number;
}

interface Box { x0: number; x1: number; z0: number; z1: number }
const meets = (a: Box, b: Box, gap = 0) => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.z0 < b.z1 + gap && b.z0 < a.z1 + gap;
const around = (x: number, z: number, hx: number, hz: number): Box => ({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });

/**
 * What a face carries, in board millimetres: a pad for every pin on that face, and each pin's printed name (`printed`,
 * else `name`) beside its pad, on the side away from the nearer board edge (`labelSide`). A name that would run into a
 * pad, a mounting hole, a part standing on that face, another name or off the board, or end nearer another pad than
 * it starts from its own, is left out; one that would only end by another pad is tried on the pad's other side first,
 * and `endsByPad` lists those still left out. Pure, so it can be checked without a canvas.
 */
export function facePrint(model: ViewerModel, side: Side): { pads: FacePad[]; labels: FaceLabel[]; endsByPad: string[] } {
  const pads: FacePad[] = [];
  for (const h of model.headers) {
    if (!padsOn(h, side)) continue;
    for (const p of h.pins) {
      if (h.style === 'edge') {
        const e = edgeContact(model, h, p);
        pads.push({ pinId: p.id, x: e.x, z: e.z, sx: e.sx, sz: e.sz });
      } else if (h.style === 'smt-pad') pads.push({ pinId: p.id, x: p.x, z: p.z, r: padRadius(h) });
      else pads.push({ pinId: p.id, x: p.x, z: p.z, r: padRadius(h), drill: drillRadius(h) });
    }
  }
  const padBoxes = pads.map((p) => ({ pinId: p.pinId, ...(p.r !== undefined ? around(p.x, p.z, p.r, p.r) : around(p.x, p.z, p.sx! / 2, p.sz! / 2)) }));
  const blocked: Box[] = [
    ...padBoxes,
    ...model.holes.map((h) => around(h.x, h.z, h.d / 2, h.d / 2)),
    // A part covers the print under its footprint (w along x and d along z, swapped by a quarter turn).
    ...model.parts.flatMap((p) => p.shapes).filter((s) => s.face === side)
      .map((s) => (s.rot % 180 === 0 ? around(s.x, s.z, s.w / 2, s.d / 2) : around(s.x, s.z, s.d / 2, s.w / 2))),
  ];
  const board = around(0, 0, model.size.x / 2 - MARGIN, model.size.z / 2 - MARGIN);
  const labels: FaceLabel[] = [];
  /** Names left out only because, on either side, they would end by another pad. */
  const endsByPad: string[] = [];
  // The pads only this face has (its own surface-mount pads) are named first: a through-hole pin is named on the other
  // face too, so it gives way where both cannot fit.
  const only = (h: VHeader) => Number(!padsOn(h, side === 'top' ? 'bottom' : 'top'));
  const order = [...model.headers].sort((a, b) => only(b) - only(a));
  for (const h of order) {
    if (!padsOn(h, side)) continue;
    const em = clamp(0.42 * h.pitch, 0.5, 1.4);
    for (const p of h.pins) {
      const text = p.printed ?? p.name;
      if (!text) continue;
      const a = along(h, p);
      /** The name on one side of its pad, or why it cannot go there. */
      const tryAt = (away: 1 | -1): FaceLabel | 'clash' | 'ends-by-pad' => {
        const from = across(h, p) + away * (labelClearance(model, h, p) + GAP);
        const to = from + away * text.length * ADVANCE * em;
        const [c0, c1] = from < to ? [from, to] : [to, from];
        const box: Box = h.axis === 'x' ? { x0: a - em / 2, x1: a + em / 2, z0: c0, z1: c1 } : { x0: c0, x1: c1, z0: a - em / 2, z1: a + em / 2 };
        const inside = box.x0 >= board.x0 && box.x1 <= board.x1 && box.z0 >= board.z0 && box.z1 <= board.z1;
        if (!inside || blocked.some((b) => meets(box, b)) || labels.some((l) => meets(box, l, SPACE))) return 'clash';
        // Nor may it end nearer another pad than it starts from its own (GAP): it would read as that pad's name.
        const [e0, e1] = to > from ? [to, to + GAP] : [to - GAP, to];
        const end: Box = h.axis === 'x' ? { ...box, z0: e0, z1: e1 } : { ...box, x0: e0, x1: e1 };
        if (padBoxes.some((b) => b.pinId !== p.id && meets(end, b))) return 'ends-by-pad';
        const anchor = h.axis === 'x' ? { ax: a, az: from } : { ax: from, az: a };
        return { pinId: p.id, text, ...box, ...anchor, run: h.axis === 'x' ? 'z' : 'x', away, em };
      };
      // Its own side first (labelSide); where the name would end by another pad there, the other side.
      const side1 = labelSide(h, p);
      const first = tryAt(side1);
      const placed = first === 'ends-by-pad' ? tryAt(-side1 as 1 | -1) : first;
      if (typeof placed === 'object') labels.push(placed);
      else if (first === 'ends-by-pad') endsByPad.push(p.id);
    }
  }
  return { pads, labels, endsByPad };
}

/**
 * Draws one face at sx by sy pixels per mm. The top face maps board (x, z) to canvas ((x + W/2) sx, (z + H/2) sy), as
 * seen from above with -z at the top. The underside turns z over, (H/2 - z) sy, so it reads from below (see the note
 * at the top of this file). Names across an x-axis header run up the canvas; those across a z-axis header run along it.
 */
function drawFace(ctx: CanvasRenderingContext2D, model: ViewerModel, side: Side, print: ReturnType<typeof facePrint>, sx: number, sy: number) {
  const { x: W, z: H } = model.size;
  const X = (x: number) => (x + W / 2) * sx;
  const Y = side === 'top' ? (z: number) => (z + H / 2) * sy : (z: number) => (H / 2 - z) * sy;
  const dot = (x: number, z: number, r: number) => {
    ctx.beginPath();
    ctx.arc(X(x), Y(z), r * sx, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.fillStyle = model.appearance.mask;
  ctx.fillRect(0, 0, W * sx, H * sy);
  ctx.fillStyle = model.appearance.pad;
  for (const p of print.pads) {
    if (p.r !== undefined) dot(p.x, p.z, p.r);
    else ctx.fillRect(X(p.x - p.sx! / 2), Math.min(Y(p.z - p.sz! / 2), Y(p.z + p.sz! / 2)), p.sx! * sx, p.sz! * sy);
  }
  ctx.fillStyle = DRILL;
  for (const p of print.pads) if (p.drill !== undefined) dot(p.x, p.z, p.drill);
  ctx.fillStyle = model.appearance.silk;
  ctx.textBaseline = 'middle';
  for (const l of print.labels) {
    ctx.save();
    ctx.translate(X(l.ax), Y(l.az));
    ctx.font = faceFont(l.em * sx);
    let ahead: number;
    if (l.run === 'z') {
      // Turned a quarter turn anticlockwise, text runs up the canvas: toward -z on top, +z underneath.
      ctx.rotate(-Math.PI / 2);
      ahead = (side === 'top' ? -1 : 1) * l.away;
    } else ahead = l.away;
    // The name starts at its pad and runs away from it.
    ctx.textAlign = ahead > 0 ? 'left' : 'right';
    ctx.fillText(l.text, 0, 0);
    ctx.restore();
  }
}

/** A face's printed texture, or null where there is no canvas (Node, where the unit tests run). */
function faceTexture(model: ViewerModel, side: Side): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const { x: W, z: H } = model.size;
  const scale = Math.min(PX_PER_MM, MAX_PX / Math.max(W, H));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(W * scale));
  canvas.height = Math.max(1, Math.round(H * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const print = facePrint(model, side);
  const draw = () => drawFace(ctx, model, side, print, canvas.width / W, canvas.height / H);
  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  // Names drawn before the web font has loaded are drawn again once it has (handoff brief, gotcha 4).
  const fonts = document.fonts;
  if (fonts && !fonts.check(faceFont(16))) {
    fonts.load(faceFont(16)).then(() => { draw(); tex.needsUpdate = true; }, () => {});
  }
  return tex;
}

/**
 * Puts the body's top-face triangles first, then the bottom face's, then the sides', as material groups 0, 1 and 2,
 * and maps each face's texture onto it. Faces are told apart by their normals, so this does not depend on the order
 * ExtrudeGeometry writes them in.
 */
function splitFaces(geo: THREE.BufferGeometry, model: ViewerModel) {
  const { x: W, z: H } = model.size;
  const names = ['position', 'normal', 'uv'] as const;
  const src = names.map((n) => geo.getAttribute(n));
  const normal = geo.getAttribute('normal');
  const kinds: number[][] = [[], [], []];
  for (let i = 0; i < normal.count; i += 3) {
    const ny = normal.getY(i);
    kinds[ny > 0.5 ? 0 : ny < -0.5 ? 1 : 2]!.push(i);
  }
  const order = kinds.flat();
  names.forEach((n, k) => {
    const a = src[k]!;
    const out = new Float32Array(order.length * 3 * a.itemSize);
    order.forEach((first, j) => {
      for (let v = 0; v < 3; v++) for (let c = 0; c < a.itemSize; c++) out[(j * 3 + v) * a.itemSize + c] = a.getComponent(first + v, c);
    });
    geo.setAttribute(n, new THREE.BufferAttribute(out, a.itemSize));
  });
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  const caps = (kinds[0]!.length + kinds[1]!.length) * 3;
  for (let i = 0; i < caps; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // A canvas texture is flipped on upload: v = 1 is the canvas's top row.
    uv.setXY(i, (x + W / 2) / W, i < kinds[0]!.length * 3 ? (H / 2 - z) / H : (z + H / 2) / H);
  }
  geo.clearGroups();
  let start = 0;
  kinds.forEach((k, mat) => {
    geo.addGroup(start, k.length * 3, mat);
    start += k.length * 3;
  });
}

/**
 * The board: one mesh, its outline extruded from y = -t to y = 0 with the mounting holes cut through. In a browser
 * its top and bottom faces carry their printed textures (materials named "face", each owning its texture, so whoever
 * disposes of the board must free both); without a canvas the whole body is the solder mask.
 */
export function buildBoard(model: ViewerModel, m: Materials): THREE.Group {
  const g = new THREE.Group();
  g.name = 'board';
  const geo = new THREE.ExtrudeGeometry(outlineShape(model), { depth: model.size.t, bevelEnabled: false, curveSegments: CORNER_STEPS });
  // Extrusion runs along +z; a quarter turn about x sends it down, from y = 0 to y = -t, and the shape's y to +z.
  geo.rotateX(Math.PI / 2);
  const top = faceTexture(model, 'top');
  const bottom = top ? faceTexture(model, 'bottom') : null;
  let material: THREE.Material | THREE.Material[] = m.mask;
  if (top && bottom) {
    splitFaces(geo, model);
    const face = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ name: 'face', map, roughness: 0.55, metalness: 0 });
    material = [face(top), face(bottom), m.mask];
  }
  const body = new THREE.Mesh(geo, material);
  body.name = 'board-body';
  g.add(body);
  return g;
}
