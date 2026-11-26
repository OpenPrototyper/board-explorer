import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { VHeader, VPin, ViewerModel } from '../lib/viewer-model';
import type { HeaderStyle } from '../schema/board';
import { slab } from './geometry';
import type { Materials } from './materials';
import { PROUD, clamp } from './shapes/common';

/*
 * Every header in every style, with one colour marker and one invisible pick target per pin.
 *
 * Heights are worked out from the header's own face, outward: 0 is the face, positive is away from the board, and
 * -t is the far face. A header on the bottom face is the same header turned over (`world`), so every style also
 * works on the underside. Each header's body is a handful of merged meshes (strip, pins, ...), never one per pin.
 */

/** A male header's plastic strip, mm tall. */
const STRIP_H = 2.5;
/** How far a male pin stands beyond its strip (or below the board, for male-down). */
const PIN_OUT = 6;
/** A female socket's height, and a side socket's length toward the edge. */
const SOCKET_H = 8.5;
/** How far a side socket's front stands past the board's edge. */
const SIDE_OVERHANG = 0.8;
/** How deep a socket's holes go before their contact. */
const HOLE_DEPTH = 3;
/** How far a soldered pin's end pokes out of the far face. */
const STUB = 1;
/** Copper and plating thickness on a face. */
const FLAT = 0.035;
/** The smallest pick target, across, mm. */
const TARGET_MIN = 2.2;

/** Styles whose pins go through the board, and so have a pad on both faces. */
const THROUGH: ReadonlySet<HeaderStyle> = new Set([
  'male-down', 'male-up', 'male-both', 'female-up', 'female-side', 'male-side', 'castellated', 'holes',
]);
/** Styles with a plastic body across the row. */
const BODIED: ReadonlySet<HeaderStyle> = new Set(['male-down', 'male-up', 'male-both', 'female-up', 'female-side']);

/** Whether a header's pins have a pad printed on this face: through-hole styles on both, flat styles on their own, a socket on neither. */
export function padsOn(h: VHeader, side: 'top' | 'bottom'): boolean {
  if (h.style === 'socket') return false;
  return THROUGH.has(h.style) || h.face === side;
}

/** The smaller of a header's spacings. Pads and markers are sized from it, so neighbours never touch. */
const spacing = (h: VHeader) => (h.rows === 2 ? Math.min(h.pitch, h.rowPitch) : h.pitch);
export const padRadius = (h: VHeader) => 0.34 * spacing(h);
export const drillRadius = (h: VHeader) => 0.2 * spacing(h);
/**
 * A marker's outer radius, R: 0.45 of the spacing leaves a gap of a tenth of it between neighbours. Within it, the
 * colour ring runs from 0.43 R (just inside the drill's edge, 0.44 R) to 0.8 R and so hides the printed pad entirely:
 * a gold pad must not peep out as a thin yellow ring that reads as Careful. Careful's yellow ring and Do not use's
 * dashes lie outside the pad, from 0.8 R or more to R, on the solder mask.
 */
export const markerRadius = (h: VHeader) => 0.45 * spacing(h);
const RING = { r: 0.615, w: 0.37 };
const CAREFUL = { r: 0.92, w: 0.16 };
const DASHED = { r: 0.9, w: 0.2 };
/** The hover and selection ring: just outside the marker (0.96 R to 1.2 R), short of the neighbour's (from 1.22 R). */
const HIGHLIGHT = { r: 1.08, w: 0.24 };
/** Standard 0.64 mm square pins, thinner on finer pitches. */
const pinSide = (h: VHeader) => Math.min(0.64, 0.3 * h.pitch);
/** Half a strip's or socket's width across one row. */
const halfRow = (h: VHeader) => 0.49 * h.pitch;
/** A socket hole's side: its corners stay inside the marker's ring (half its diagonal is under 0.43 R). */
const holeSide = (h: VHeader) => 0.26 * spacing(h);

/** A pin's coordinate along its header's axis, and across it. */
export const along = (h: VHeader, p: { x: number; z: number }) => (h.axis === 'x' ? p.x : p.z);
export const across = (h: VHeader, p: { x: number; z: number }) => (h.axis === 'x' ? p.z : p.x);
/** The board point at `a` along and `c` across a header. */
const point = (h: VHeader, a: number, c: number) => (h.axis === 'x' ? { x: a, z: c } : { x: c, z: a });
/** Sizes along x and z of something `a` long along a header and `c` wide across it. */
const sizes = (h: VHeader, a: number, c: number) => (h.axis === 'x' ? { sx: a, sz: c } : { sx: c, sz: a });

/**
 * Which way across a header the nearer board edge lies, +1 or -1, judged from the header's middle so the whole
 * header agrees. Edges are taken from the board's size (the outline's bounding box).
 */
export function outward(h: VHeader): 1 | -1 {
  const mid = h.pins.reduce((s, p) => s + across(h, p), 0) / Math.max(h.pins.length, 1);
  return mid >= 0 ? 1 : -1;
}

/** Where the nearer edge across a header lies, as a coordinate across it. */
const edgeAcross = (model: ViewerModel, h: VHeader) => (outward(h) * (h.axis === 'x' ? model.size.z : model.size.x)) / 2;

/**
 * An edge contact: as long as its span, less a quarter pitch of gap, reaching from the board edge in past its pin by as much
 * again, so it is centred on a pin that sits inside the edge. Its middle and its size on the board.
 */
export function edgeContact(model: ViewerModel, h: VHeader, p: VPin): { x: number; z: number; sx: number; sz: number } {
  const s = outward(h);
  const edge = edgeAcross(model, h);
  const depth = clamp(2 * Math.abs(edge - across(h, p)), 1.5, 8);
  return { ...point(h, along(h, p), edge - (s * depth) / 2), ...sizes(h, (p.span - 0.25) * h.pitch, depth) };
}

/** How far across the header, from the pin's middle, its printed name must start to clear the pad and any body. */
export function labelClearance(model: ViewerModel, h: VHeader, p: VPin): number {
  let c = Math.max(padRadius(h), BODIED.has(h.style) ? halfRow(h) : 0);
  if (h.style === 'edge') {
    const e = edgeContact(model, h, p);
    c = Math.max(c, Math.abs(across(h, e) - across(h, p)) + (h.axis === 'x' ? e.sz : e.sx) / 2);
  }
  return c;
}

/**
 * Which way across the header a pin's printed name runs, +1 or -1: away from the nearer edge, or, on a two-row
 * header, away from the other row, so no name is printed between the rows.
 */
export function labelSide(h: VHeader, p: VPin): 1 | -1 {
  if (h.rows === 2) {
    const other = h.pins.find((q) => q.row !== p.row);
    if (other && across(h, other) !== across(h, p)) return across(h, p) > across(h, other) ? 1 : -1;
  }
  return outward(h) > 0 ? -1 : 1;
}

/* ---------- geometry pieces ---------- */

interface Ctx { model: ViewerModel; h: VHeader; m: Materials; t: number }

/** World y of a height measured outward from the header's face. */
const world = (c: Ctx, height: number) => (c.h.face === 'bottom' ? -c.t - height : height);
/** World y range of a span of heights measured outward from the header's face. */
function span(c: Ctx, lo: number, hi: number): [number, number] {
  const a = world(c, lo);
  const b = world(c, hi);
  return a < b ? [a, b] : [b, a];
}

/** Non-indexed copies of geometries, merged: mixed index styles cannot be merged otherwise. */
function merged(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  return mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)));
}

/** A square pin of side `s` standing from y0 to y1 at (x, z), its ends chamfered, flat-shaded. */
function squarePin(s: number, y0: number, y1: number, x: number, z: number): THREE.BufferGeometry {
  const c = Math.min(s * 0.25, (y1 - y0) / 4);
  const r = s / Math.SQRT2;
  const tip = (s - 2 * c) / Math.SQRT2;
  const profile = [[0, y0], [tip, y0], [r, y0 + c], [r, y1 - c], [tip, y1], [0, y1]].map(([px, py]) => new THREE.Vector2(px, py));
  // Four segments starting at 45 degrees put the corners on the diagonals: a square, sides along x and z.
  const geo = new THREE.LatheGeometry(profile, 4, Math.PI / 4).toNonIndexed();
  geo.computeVertexNormals();
  return geo.translate(x, 0, z);
}

/** A plain block centred on (x, z), from y0 to y1. */
const block = (sx: number, sz: number, y0: number, y1: number, x: number, z: number) =>
  new THREE.BoxGeometry(sx, y1 - y0, sz).translate(x, (y0 + y1) / 2, z);

/** The rectangle from (x0, y0) to (x1, y1), counter-clockwise, or clockwise for a hole. */
function rect(x0: number, y0: number, x1: number, y1: number, clockwise = false): THREE.Vector2[] {
  const pts = [new THREE.Vector2(x0, y0), new THREE.Vector2(x1, y0), new THREE.Vector2(x1, y1), new THREE.Vector2(x0, y1)];
  return clockwise ? pts.reverse() : pts;
}

/** A flat outline with square holes, extruded `depth` along +z of its own plane. */
function holed(outer: THREE.Vector2[], holes: THREE.Vector2[][], depth: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outer);
  for (const hole of holes) shape.holes.push(new THREE.Path(hole));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

/** The extent of a header's pins: along its axis (counting spans) and across it. */
function extent(h: VHeader) {
  const a0 = Math.min(...h.pins.map((p) => along(h, p) - (p.span * h.pitch) / 2));
  const a1 = Math.max(...h.pins.map((p) => along(h, p) + (p.span * h.pitch) / 2));
  const c0 = Math.min(...h.pins.map((p) => across(h, p)));
  const c1 = Math.max(...h.pins.map((p) => across(h, p)));
  return { a0, a1, c0, c1, ...point(h, (a0 + a1) / 2, (c0 + c1) / 2) };
}

/**
 * What a style draws for one header: its meshes, the height of the surface its markers sit on, the height pop-ups
 * are anchored at, and the heights its pins reach (for the pick targets). Heights are from the header's face.
 */
interface Body { meshes: THREE.Mesh[]; surface: number; tip: number; lo: number; hi: number }

function male(c: Ctx): Body {
  const { h, t, m } = c;
  const e = extent(h);
  const down = h.style === 'male-down';
  const [y0, y1] = span(c, down ? -t - STRIP_H : 0, down ? -t : STRIP_H);
  const { sx, sz } = sizes(h, e.a1 - e.a0 - 0.04, e.c1 - e.c0 + 2 * halfRow(h));
  const strip = slab(sx, sz, y1 - y0, 0, 0.15, 1).translate(e.x, y0, e.z);
  const [lo, hi] = down ? [-t - STRIP_H - PIN_OUT, STUB] : h.style === 'male-up' ? [-t - STUB, STRIP_H + PIN_OUT] : [-t - PIN_OUT, STRIP_H + PIN_OUT];
  const [p0, p1] = span(c, lo, hi);
  const pins = merged(h.pins.map((p) => squarePin(pinSide(h), p0, p1, p.x, p.z)));
  return { meshes: [new THREE.Mesh(strip, m.plasticBlack), new THREE.Mesh(pins, m.padTin)], surface: down ? 0 : STRIP_H, tip: hi, lo, hi };
}

/** Pin tails poking out of the far face, and a contact at the bottom of each socket hole. */
function tails(c: Ctx): THREE.BufferGeometry[] {
  const [y0, y1] = span(c, -c.t - STUB, 0);
  return c.h.pins.map((p) => squarePin(pinSide(c.h), y0, y1, p.x, p.z));
}

function femaleUp(c: Ctx): Body {
  const { h, m } = c;
  const e = extent(h);
  const half = halfRow(h);
  const { sx, sz } = sizes(h, e.a1 - e.a0 - 0.04, e.c1 - e.c0 + 2 * half);
  const floor = SOCKET_H - HOLE_DEPTH;
  const [s0, s1] = span(c, 0, floor);
  const [h0, h1] = span(c, floor, SOCKET_H);
  const hs = holeSide(h);
  // The holed top is drawn in the board's x-z plane and extruded; a quarter turn about x stands it up.
  const top = holed(
    rect(e.x - sx / 2, e.z - sz / 2, e.x + sx / 2, e.z + sz / 2),
    h.pins.map((p) => rect(p.x - hs / 2, p.z - hs / 2, p.x + hs / 2, p.z + hs / 2, true)),
    h1 - h0,
  ).rotateX(Math.PI / 2).translate(0, h1, 0);
  const body = merged([block(sx, sz, s0, s1, e.x, e.z), top]);
  const [k0, k1] = span(c, floor, floor + 0.25);
  const contacts = h.pins.map((p) => block(hs * 0.7, hs * 0.7, k0, k1, p.x, p.z));
  return {
    meshes: [new THREE.Mesh(body, m.plasticBlack), new THREE.Mesh(merged([...contacts, ...tails(c)]), m.padTin)],
    surface: SOCKET_H, tip: SOCKET_H, lo: -c.t - STUB, hi: SOCKET_H,
  };
}

/**
 * The frame of a header lying on the board and facing its nearer edge: x along the header, +z toward the edge.
 * `turn` takes it into place about y (a turn, never a mirror); `local` holds the pins in it, `u0` to `u1` their
 * extent along it; `level` counts a pin's row from the edge, 0 nearest; `tall` is a body's height over all rows.
 */
function sideFrame(h: VHeader) {
  const s = outward(h);
  const turn = new THREE.Matrix4().makeRotationY(h.axis === 'x' ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2);
  const back = turn.clone().invert();
  const local = h.pins.map((p) => new THREE.Vector3(p.x, 0, p.z).applyMatrix4(back));
  const u0 = Math.min(...local.map((v, i) => v.x - (h.pins[i]!.span * h.pitch) / 2)) + 0.02;
  const u1 = Math.max(...local.map((v, i) => v.x + (h.pins[i]!.span * h.pitch) / 2)) - 0.02;
  const rows = [...new Set(local.map((v) => Math.round(v.z * 1e4) / 1e4))].sort((a, b) => b - a);
  const level = (v: THREE.Vector3) => rows.indexOf(Math.round(v.z * 1e4) / 1e4);
  const tall = (rows.length - 1) * h.rowPitch + 2 * halfRow(h);
  return { turn, local, u0, u1, level, tall };
}

/**
 * A socket lying on the board, its holes facing the nearer edge, drawn in its `sideFrame`. It runs from just behind
 * its pins at least SOCKET_H toward the edge, and on past the edge by SIDE_OVERHANG, as the real part does, so a plug
 * goes in from beside the board.
 */
function femaleSide(c: Ctx): Body {
  const { h, m } = c;
  const { turn, local, u0, u1, level, tall } = sideFrame(h);
  const half = halfRow(h);
  const vBack = Math.min(...local.map((v) => v.z)) - half;
  // The frame's +z runs toward the nearer edge, which lies at half the board's size across the header.
  const vFront = Math.max(vBack + SOCKET_H, Math.abs(edgeAcross(c.model, h)) + SIDE_OVERHANG);
  const [y0, y1] = span(c, 0, tall);
  const hs = holeSide(h);
  // The row nearer the edge sits lower in the socket.
  const holeY = (v: THREE.Vector3) => world(c, half + level(v) * h.rowPitch);
  const front = holed(
    rect(u0, y0, u1, y1),
    local.map((v) => rect(v.x - hs / 2, holeY(v) - hs / 2, v.x + hs / 2, holeY(v) + hs / 2, true)),
    HOLE_DEPTH,
  ).translate(0, 0, vFront - HOLE_DEPTH);
  const rear = block(u1 - u0, vFront - HOLE_DEPTH - vBack, y0, y1, (u0 + u1) / 2, (vBack + vFront - HOLE_DEPTH) / 2);
  const body = merged([rear, front]).applyMatrix4(turn);
  const contacts = local.map((v) => new THREE.BoxGeometry(hs * 0.7, hs * 0.7, 0.3).translate(v.x, holeY(v), vFront - HOLE_DEPTH + 0.15).applyMatrix4(turn));
  return {
    meshes: [new THREE.Mesh(body, m.plasticBlack), new THREE.Mesh(merged([...contacts, ...tails(c)]), m.padTin)],
    surface: tall, tip: tall, lo: -c.t - STUB, hi: tall,
  };
}

/**
 * Right-angle male pins, drawn in the `sideFrame`: each rises through the board from its hole, bends toward the
 * nearer edge (the row nearer the edge bends lower) and runs through a plastic strip lying on the board just in front
 * of the pins, then on past it, past the edge. The markers sit on the board face round each pin's riser.
 */
function maleSide(c: Ctx): Body {
  const { h, m, t } = c;
  const { turn, local, u0, u1, level, tall } = sideFrame(h);
  const half = halfRow(h);
  const side = pinSide(h);
  const z0 = Math.max(...local.map((v) => v.z)) + half;
  const z1 = z0 + STRIP_H;
  const [y0, y1] = span(c, 0, tall);
  const strip = block(u1 - u0, z1 - z0, y0, y1, (u0 + u1) / 2, (z0 + z1) / 2).applyMatrix4(turn);
  const bend = (v: THREE.Vector3) => half + level(v) * h.rowPitch;
  const legs = local.flatMap((v) => {
    const [r0, r1] = span(c, -t - STUB, bend(v) + side / 2);
    const run = z1 + PIN_OUT - (v.z - side / 2);
    // A pin stood on y = 0 and laid down along +z by a quarter turn about x.
    const lying = squarePin(side, 0, run, 0, 0).rotateX(Math.PI / 2).translate(v.x, world(c, bend(v)), v.z - side / 2);
    return [squarePin(side, r0, r1, v.x, v.z), lying].map((g) => g.applyMatrix4(turn));
  });
  const tip = Math.max(...local.map(bend)) + side / 2;
  return {
    meshes: [new THREE.Mesh(strip, m.plasticBlack), new THREE.Mesh(merged(legs), m.padTin)],
    surface: 0, tip, lo: -t - STUB, hi: tip,
  };
}

function castellated(c: Ctx): Body {
  const { model, h, t, m } = c;
  const s = outward(h);
  const edge = edgeAcross(model, h);
  const pr = padRadius(h);
  const dr = drillRadius(h);
  const plated: THREE.BufferGeometry[] = [];
  const holes: THREE.BufferGeometry[] = [];
  const [top0, top1] = span(c, 0, FLAT);
  const [bot0, bot1] = span(c, -t - FLAT, -t);
  const [all0, all1] = span(c, -t - FLAT, FLAT);
  const [mark0, mark1] = span(c, -t - FLAT - PROUD, FLAT + PROUD);
  // The half-hole's open half faces the edge; CylinderGeometry measures its angle from +z toward +x.
  const inward = point(h, 0, -s);
  const start = Math.atan2(inward.x, inward.z) - Math.PI / 2;
  for (const p of h.pins) {
    const a = along(h, p);
    const inner = across(h, p) - s * pr;
    const len = Math.max(Math.abs(edge - inner), pr);
    const mid = point(h, a, edge - (s * len) / 2);
    const { sx, sz } = sizes(h, 2 * pr, len);
    plated.push(block(sx, sz, top0, top1, mid.x, mid.z), block(sx, sz, bot0, bot1, mid.x, mid.z));
    // The plated wall of the half-hole, on the board's edge.
    const wall = point(h, a, edge + s * 0.015);
    const w = sizes(h, 2.2 * dr, 0.03);
    plated.push(block(w.sx, w.sz, all0, all1, wall.x, wall.z));
    const at = point(h, a, edge);
    holes.push(new THREE.CylinderGeometry(dr, dr, mark1 - mark0, 12, 1, false, start, Math.PI).translate(at.x, (mark0 + mark1) / 2, at.z));
    // A pin inside the edge, as the Pico's, is also a drilled hole for a header: dark under its marker's middle, as
    // a through-hole pin's, never a gold dot there.
    if (Math.abs(edge - across(h, p)) > dr) {
      holes.push(new THREE.CylinderGeometry(dr * 0.98, dr * 0.98, mark1 - mark0, 12).translate(p.x, (mark0 + mark1) / 2, p.z));
    }
  }
  return {
    meshes: [new THREE.Mesh(merged(plated), m.pad), new THREE.Mesh(merged(holes), m.plasticBlack)],
    surface: FLAT + PROUD, tip: FLAT + PROUD, lo: -t - FLAT, hi: FLAT,
  };
}

function holes(c: Ctx): Body {
  const { h, t, m } = c;
  const pr = padRadius(h);
  const dr = drillRadius(h);
  const rings: THREE.BufferGeometry[] = [];
  const cores: THREE.BufferGeometry[] = [];
  const [c0, c1] = span(c, -t - FLAT, FLAT);
  for (const p of h.pins) {
    rings.push(new THREE.RingGeometry(dr, pr, 16).rotateX(-Math.PI / 2).translate(p.x, c1, p.z));
    rings.push(new THREE.RingGeometry(dr, pr, 16).rotateX(Math.PI / 2).translate(p.x, c0, p.z));
    cores.push(new THREE.CylinderGeometry(dr * 0.98, dr * 0.98, c1 - c0, 12).translate(p.x, (c0 + c1) / 2, p.z));
  }
  return {
    meshes: [new THREE.Mesh(merged(rings), m.pad), new THREE.Mesh(merged(cores), m.plasticBlack)],
    surface: FLAT, tip: FLAT, lo: -t - FLAT, hi: FLAT,
  };
}

function edgeContacts(c: Ctx): Body {
  const [y0, y1] = span(c, 0, FLAT);
  const gold = c.h.pins.map((p) => {
    const e = edgeContact(c.model, c.h, p);
    return block(e.sx, e.sz, y0, y1, e.x, e.z);
  });
  return { meshes: [new THREE.Mesh(merged(gold), c.m.padGold)], surface: FLAT, tip: FLAT, lo: 0, hi: FLAT };
}

function smtPads(c: Ctx): Body {
  const [y0, y1] = span(c, 0, FLAT);
  const r = padRadius(c.h);
  const pads = c.h.pins.map((p) => new THREE.CylinderGeometry(r, r, y1 - y0, 20).translate(p.x, (y0 + y1) / 2, p.z));
  return { meshes: [new THREE.Mesh(merged(pads), c.m.padTin)], surface: FLAT, tip: FLAT, lo: 0, hi: FLAT };
}

/** A socket style draws nothing: the part's own shape is the connector. Its markers sit on the board face. */
const socket = (): Body => ({ meshes: [], surface: 0, tip: 0, lo: 0, hi: 0 });

const STYLES: Record<HeaderStyle, (c: Ctx) => Body> = {
  'male-down': male, 'male-up': male, 'male-both': male, 'female-up': femaleUp, 'female-side': femaleSide,
  'male-side': maleSide, castellated, holes, edge: edgeContacts, 'smt-pad': smtPads, socket,
};

/* ---------- markers ---------- */

/**
 * The centre line of a marker's band: a circle of radius r, or for a pin with a span a stadium whose straight sides
 * are `len` long along x. Each point carries its outward normal.
 */
function loop(r: number, len: number): { x: number; z: number; nx: number; nz: number }[] {
  const ARC = 16;
  const out: { x: number; z: number; nx: number; nz: number }[] = [];
  const arc = (cx: number, from: number, skipEnds: boolean) => {
    for (let i = skipEnds ? 1 : 0; i <= (skipEnds ? ARC - 1 : ARC); i++) {
      const a = from + (Math.PI * i) / ARC;
      out.push({ x: cx + r * Math.cos(a), z: r * Math.sin(a), nx: Math.cos(a), nz: Math.sin(a) });
    }
  };
  const round = len < 1e-9;
  // Straight sides get points about as far apart as the arcs', so dashes stay even.
  const steps = round ? 0 : Math.max(1, Math.round(len / ((Math.PI * r) / ARC)));
  const side = (z: number, from: number, dir: number) => {
    for (let i = 1; i < steps; i++) out.push({ x: from + (dir * len * i) / steps, z, nx: 0, nz: Math.sign(z) });
  };
  arc(len / 2, -Math.PI / 2, false);
  side(r, len / 2, -1);
  arc(-len / 2, Math.PI / 2, round);
  side(-r, -len / 2, 1);
  return out;
}

/** A flat band `w` wide along a loop, facing up; `dashed` keeps every other run of it, as a dashed outline. */
function band(r: number, w: number, len: number, dashed: boolean): THREE.BufferGeometry {
  const pts = loop(r, len);
  const n = pts.length;
  const pos: number[] = [];
  for (const p of pts) pos.push(p.x - (p.nx * w) / 2, 0, p.z - (p.nz * w) / 2, p.x + (p.nx * w) / 2, 0, p.z + (p.nz * w) / 2);
  // About eight dashes round a single pin's ring, more round a longer loop.
  const dashes = Math.max(8, Math.round((8 * (2 * Math.PI * r + 2 * len)) / (2 * Math.PI * r)));
  const index: number[] = [];
  for (let i = 0; i < n; i++) {
    if (dashed && Math.floor((i * 2 * dashes) / n) % 2 === 1) continue;
    const j = (i + 1) % n;
    // Inner, outer of this point and the next; wound to face +y.
    index.push(2 * i, 2 * j, 2 * i + 1, 2 * i + 1, 2 * j, 2 * j + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(pts.flatMap(() => [0, 1, 0, 0, 1, 0]), 3));
  geo.setIndex(index);
  return geo;
}

/* ---------- the headers ---------- */

export interface PinView {
  /** The flat ring in the pin's colour-key material; a Careful pin's yellow ring is its child. */
  marker: THREE.Mesh;
  /** The invisible box a pointer or tap hits, `userData.pinId` set. */
  target: THREE.Object3D;
  /** A ring in the highlight colour just outside the marker, a hair above it; hidden until the pin is pointed at or lit. */
  ring: THREE.Mesh;
  /** Where the pin's pop-up is anchored: its tip, or the top of what it stands on, on its marker's side. */
  top: THREE.Vector3;
}

/**
 * Every header of the board: `group` holds one group per header (`header:<id>`, its body only), then all markers and
 * highlight rings (`markers`) and all pick targets (`targets`). `pins` maps each pin id to its marker, target, ring and
 * pop-up anchor.
 */
export function buildHeaders(model: ViewerModel, m: Materials): { group: THREE.Group; pins: Map<string, PinView> } {
  const group = new THREE.Group();
  group.name = 'headers';
  const markers = new THREE.Group();
  markers.name = 'markers';
  const targets = new THREE.Group();
  targets.name = 'targets';
  const pins = new Map<string, PinView>();
  const t = model.size.t;
  // Markers and targets of the same size share one geometry.
  const shared = new Map<string, THREE.BufferGeometry>();
  const once = (key: string, make: () => THREE.BufferGeometry) => {
    let g = shared.get(key);
    if (!g) shared.set(key, (g = make()));
    return g;
  };

  for (const h of model.headers) {
    if (h.pins.length === 0) continue;
    const c: Ctx = { model, h, m, t };
    const body = STYLES[h.style](c);
    const own = new THREE.Group();
    own.name = `header:${h.id}`;
    own.userData.headerId = h.id;
    for (const mesh of body.meshes) own.add(mesh);
    group.add(own);

    const R = markerRadius(h);
    const bottom = h.face === 'bottom';
    const markY = world(c, body.surface + PROUD);
    const [lo, hi] = span(c, Math.min(body.lo, body.surface + PROUD - 0.6), Math.max(body.hi, body.surface + PROUD + 0.6));
    for (const p of h.pins) {
      const len = (p.span - 1) * h.pitch;
      const key = `${R}:${len}`;
      const dashed = p.warning === 'do-not-use';
      const marker = new THREE.Mesh(
        dashed
          ? once(`dash:${key}`, () => band(DASHED.r * R, DASHED.w * R, len, true))
          : once(`ring:${key}`, () => band(RING.r * R, RING.w * R, len, false)),
        m.keyColour(p.category, p.warning),
      );
      if (p.warning === 'careful') {
        marker.add(new THREE.Mesh(once(`careful:${key}`, () => band(CAREFUL.r * R, CAREFUL.w * R, len, false)), m.careful));
      }
      marker.name = `marker:${p.id}`;
      marker.userData.pinId = p.id;
      marker.position.set(p.x, markY, p.z);
      // A stadium lies along its header; an underside marker is turned over to face down.
      marker.rotation.set(bottom ? Math.PI : 0, h.axis === 'z' ? Math.PI / 2 : 0, 0);
      markers.add(marker);

      const ring = new THREE.Mesh(once(`highlight:${key}`, () => band(HIGHLIGHT.r * R, HIGHLIGHT.w * R, len, false)), m.highlight);
      ring.name = `ring:${p.id}`;
      ring.visible = false;
      ring.position.set(p.x, world(c, body.surface + 2 * PROUD), p.z);
      ring.rotation.copy(marker.rotation);
      markers.add(ring);

      const a = p.span > 1 ? p.span * h.pitch : Math.max(h.pitch, Math.min(TARGET_MIN, 2 * h.pitch));
      let w = h.rows === 2 ? Math.max(h.rowPitch, Math.min(TARGET_MIN, 2 * h.rowPitch)) : Math.max(TARGET_MIN, h.pitch);
      if (h.style === 'edge') {
        const e = edgeContact(model, h, p);
        w = Math.max(w, h.axis === 'x' ? e.sz : e.sx);
      }
      const { sx, sz } = sizes(h, a, w);
      const target = new THREE.Mesh(once(`target:${sx}:${sz}:${hi - lo}`, () => new THREE.BoxGeometry(sx, hi - lo, sz)), m.pick);
      target.name = `target:${p.id}`;
      target.userData.pinId = p.id;
      target.position.set(p.x, (lo + hi) / 2, p.z);
      targets.add(target);

      pins.set(p.id, { marker, target, ring, top: new THREE.Vector3(p.x, world(c, Math.max(body.tip, body.surface + PROUD)), p.z) });
    }
  }
  group.add(markers, targets);
  return { group, pins };
}
