import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ShapeKind } from '../../schema/board';
import { box, slab } from '../geometry';
import type { Materials } from '../materials';
import { at, clamp, disc, gullLeg, many, type Place, printLabel, PROUD, range } from './common';
import type { Builder } from './index';

/*
 * Chips and modules. A package is a dark body with whatever legs or pads show at its edges, pin 1 marked at its
 * -x, +z corner (bottom left as its printing reads: the text runs along +x, its top toward -z), and its label
 * printed on top. Legs and pads are counted from the size at their usual pitch and capped, so a big package
 * keeps to the budget. Rows of legs on two-sided packages run along x, the legs pointing to +z and -z.
 */

const SEG = 2;

/** Pin 1's dot on a top face at height y, in the -x, +z corner of an area w by d whose middle is at x. */
function pinOne(g: THREE.Group, m: Materials, w: number, d: number, y: number, x = 0) {
  const min = Math.min(w, d);
  const r = clamp(min * 0.05, 0.08, 0.5);
  const inset = r + min * 0.08;
  g.add(disc(r, m.chipMark, x - w / 2 + inset, y + PROUD, d / 2 - inset, 12));
}

/** Leg geometry already turned and moved, merged into one mesh. */
function legs(geos: THREE.BufferGeometry[], mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(mergeGeometries(geos), mat);
}

/** Where n legs `step` apart sit along a row centred on 0. */
const row = (n: number, step: number) => range(n).map((i) => (i - (n - 1) / 2) * step);

/** Turning a +x leg about y to point along +z or -z. */
const TO_PLUS_Z = -Math.PI / 2;
const TO_MINUS_Z = Math.PI / 2;

/** Flat package (QFN, DFN, BGA and the like): a dark body with the tinned ends of its pads under every edge. */
const chip: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const body = m.chipBody;
  g.add(at(slab(w, d, h, min * 0.03, Math.min(h * 0.1, 0.05), SEG), body));
  // Each pad is a thin tinned strip on the side face, standing a hair proud of it, about 0.5 mm apart.
  const ph = Math.min(h * 0.25, 0.2);
  const t = 0.08;
  const out = (half: number) => half - t / 2 + PROUD;
  const pads: THREE.BufferGeometry[] = [];
  const count = (len: number) => clamp(Math.round((len * 0.8) / 0.5), 1, 16);
  const pitchX = (w * 0.8) / count(w);
  const pitchZ = (d * 0.8) / count(d);
  for (const s of [-1, 1]) {
    for (const x of row(count(w), pitchX)) pads.push(box(pitchX * 0.55, t, ph).translate(x, 0, s * out(d / 2)));
    for (const z of row(count(d), pitchZ)) pads.push(box(t, pitchZ * 0.55, ph).translate(s * out(w / 2), 0, z));
  }
  g.add(legs(pads, m.padTin));
  pinOne(g, m, w, d, h);
  printLabel(g, label, body, w, d, h, m);
  return g;
};

/** Quad flat package (QFP, TQFP): a body raised a little off the board, gull-wing legs on all four sides. */
const chipLeaded: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const reach = Math.min(clamp(min * 0.12, 0.3, 1), min * 0.3);
  const bw = w - 2 * reach;
  const bd = d - 2 * reach;
  const y0 = h * 0.08;
  const body = m.chipBody;
  g.add(at(slab(bw, bd, h - y0, min * 0.02, Math.min(h * 0.08, 0.05), SEG), body, 0, y0));
  const top = y0 + (h - y0) * 0.45;
  const thick = Math.min(0.15, h * 0.1);
  const geos: THREE.BufferGeometry[] = [];
  const side = (len: number, place: (p: number, leg: THREE.BufferGeometry) => THREE.BufferGeometry) => {
    const n = clamp(Math.round((len * 0.82) / 0.65), 2, 12);
    const pitch = (len * 0.82) / n;
    for (const p of row(n, pitch)) geos.push(place(p, gullLeg(reach, top, thick, Math.min(pitch * 0.5, 0.35))));
  };
  side(bd, (p, leg) => leg.translate(bw / 2, 0, p));
  side(bd, (p, leg) => leg.rotateY(Math.PI).translate(-bw / 2, 0, p));
  side(bw, (p, leg) => leg.rotateY(TO_PLUS_Z).translate(p, 0, bd / 2));
  side(bw, (p, leg) => leg.rotateY(TO_MINUS_Z).translate(p, 0, -bd / 2));
  g.add(legs(geos, m.padTin));
  pinOne(g, m, bw, bd, h);
  printLabel(g, label, body, bw, bd, h, m);
  return g;
};

/**
 * Small outline package: a body with gull-wing legs along its two long sides, toward +z and -z, at 1.27 mm.
 * Under 4 mm long it is a SOT-23 at 0.95 mm: three legs (two toward +z, one toward -z) when it is narrower
 * than 0.9 of its length, five (three and two) when wider. Pin 1 is the -x leg of the +z row.
 */
const chipSoic: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const reach = Math.min(clamp(d * 0.18, 0.25, 1.05), d * 0.3);
  const bd = d - 2 * reach;
  const y0 = h * 0.1;
  const body = m.chipBody;
  g.add(at(slab(w, bd, h - y0, Math.min(w, bd) * 0.03, Math.min(h * 0.08, 0.05), SEG), body, 0, y0));
  const sot = w < 4;
  const pitch = sot ? 0.95 : 1.27;
  const wide = Math.min(0.42, pitch * 0.45);
  const n = sot ? 3 : clamp(Math.round(w / pitch), 1, 25);
  const step = Math.min(pitch, (w - wide * 1.6) / Math.max(n - 1, 1));
  const all = row(n, step);
  const outer = [all[0]!, all[n - 1]!];
  const middle = [all[1]!];
  const [plusZ, minusZ] = !sot ? [all, all] : d < w * 0.9 ? [outer, middle] : [all, outer];
  const top = y0 + (h - y0) * 0.45;
  const thick = Math.min(0.15, h * 0.1);
  g.add(legs([
    ...plusZ.map((x) => gullLeg(reach, top, thick, wide).rotateY(TO_PLUS_Z).translate(x, 0, bd / 2)),
    ...minusZ.map((x) => gullLeg(reach, top, thick, wide).rotateY(TO_MINUS_Z).translate(x, 0, -bd / 2)),
  ], m.padTin));
  if (!sot) pinOne(g, m, w, bd, h);
  printLabel(g, label, body, w, bd, h, m);
  return g;
};

/**
 * Through-hole chip in a socket: a black socket on the board, the chip above it with a row of legs at 2.54 mm
 * down each long side (toward +z and -z) into the socket, and the notch at its -x end.
 */
const chipDip: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const hs = h * 0.3;
  const yb = h * 0.4;
  const bw = w * 0.96;
  const bd = d * 0.62;
  const body = m.chipBody;
  g.add(at(slab(w, d, hs, min * 0.02, Math.min(hs * 0.1, 0.1), SEG), m.plasticBlack));
  g.add(at(slab(bw, bd, h - yb, min * 0.02, Math.min(h * 0.05, 0.1), SEG), body, 0, yb));
  const n = Math.max(2, Math.round(w / 2.54));
  const step = Math.min(2.54, (bw * 0.9) / (n - 1));
  const lw = Math.min(0.5, step * 0.4);
  const lt = Math.min(0.25, d * 0.04);
  const legTop = yb + (h - yb) * 0.45;
  const places = [-1, 1].flatMap((s) => row(n, step).map((x): Place => [x, hs, s * (bd / 2 + lt / 2)]));
  g.add(many(() => box(lw, lt, legTop - hs), places, m.padTin));
  // Where each leg enters the socket.
  g.add(many(() => box(lw * 1.8, lt * 2.4, PROUD), places, m.metalDark));
  const notch = Math.min(bd * 0.16, 1.2);
  g.add(at(new THREE.CircleGeometry(notch, 8, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), m.chipMark, -bw / 2, h + PROUD, 0));
  printLabel(g, label, body, bw, bd, h, m);
  return g;
};

/** Chip with a metal lid (a processor's heat spreader): a dark substrate, a lid with a flange, a gold pin-1 mark. */
const chipLid: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const hs = h * 0.32;
  g.add(at(slab(w, d, hs, min * 0.02, 0, SEG), m.chipBody));
  const e = min * 0.08;
  const e2 = min * 0.14;
  const lid = m.metal;
  g.add(at(slab(w - 2 * e, d - 2 * e, (h - hs) * 0.3, min * 0.03, 0, SEG), lid, 0, hs));
  g.add(at(slab(w - 2 * e2, d - 2 * e2, h - hs, min * 0.04, Math.min((h - hs) * 0.1, 0.08), SEG), lid, 0, hs));
  // A gold triangle in the substrate's pin-1 corner. The shape's y becomes -z when it is laid flat.
  const s = e * 0.85;
  const x0 = -w / 2 + e * 0.1;
  const z0 = d / 2 - e * 0.1;
  const tri = new THREE.Shape([new THREE.Vector2(x0, -z0), new THREE.Vector2(x0 + s, -z0), new THREE.Vector2(x0, -z0 + s)]);
  g.add(at(new THREE.ShapeGeometry(tri).rotateX(-Math.PI / 2), m.padGold, 0, hs + PROUD));
  printLabel(g, label, lid, w - 2 * e2, d - 2 * e2, h, m);
  return g;
};

/**
 * A printed antenna's meander, t thick, filling nine tenths of an area w by d centred on the origin and standing
 * on y = 0: runs along z stepping along x, each joined to the next at alternate ends.
 */
function meander(w: number, d: number, t: number): THREE.BufferGeometry {
  const lw = clamp(Math.min(w, d) * 0.06, 0.15, 0.6);
  const runs = clamp(2 * Math.round(w / (lw * 6)), 2, 16);
  const x0 = -w * 0.45 + lw / 2;
  const step = (w * 0.9 - lw) / (runs - 1);
  const len = d * 0.9;
  return mergeGeometries([
    ...range(runs).map((i) => box(lw, len, t).translate(x0 + i * step, 0, 0)),
    ...range(runs - 1).map((i) => box(step + lw, lw, t).translate(x0 + (i + 0.5) * step, 0, (i % 2 ? -1 : 1) * (len / 2 - lw / 2))),
  ]);
}

/** Share of a radio module's length, at its +x end, taken by its own printed antenna. */
const MODULE_ANTENNA = 0.25;

/**
 * A radio module's own small board (ESP32-WROOM and the like), in its dark colour. Data turns it with `rot` so
 * its antenna end is +x. That last quarter of its length carries the module's own printed antenna, a gold
 * meander on its top face; the rest has castellated gold pads 1.27 mm apart down both sides (±z) and across the
 * -x end. Its metal can is a second shape (`can`) over the -x three quarters, so the antenna stays in view.
 */
const radioModule: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const body = m.chipBody;
  g.add(at(slab(w, d, h, Math.min(w, d) * 0.02, 0, SEG), body));
  const aw = w * MODULE_ANTENNA;
  const rest = w - aw;
  const cx = -w / 2 + rest / 2;
  const pw = 1.27 * 0.55;
  const pd = Math.min(0.9, d * 0.12, rest * 0.12);
  const along = clamp(Math.floor((rest * 0.88) / 1.27), 1, 40);
  const across = clamp(Math.floor((d * 0.7) / 1.27), 1, 40);
  const sides = [-1, 1].flatMap((s) => row(along, 1.27).map((x): Place => [cx + x, 0, s * (d / 2 - pd / 2 + PROUD)]));
  const end = row(across, 1.27).map((z): Place => [-w / 2 + pd / 2 - PROUD, 0, z]);
  g.add(many(() => box(pw, pd, h + PROUD), sides, m.padGold));
  g.add(many(() => box(pd, pw, h + PROUD), end, m.padGold));
  g.add(at(meander(aw * 0.92, d * 0.9, 0.035), m.padGold, w / 2 - aw / 2, h));
  printLabel(g, label, body, rest, d, h, m, cx);
  return g;
};

/** Metal shield can over a radio or a power stage, its label printed on the lid. */
const can: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const shield = m.metal;
  g.add(at(slab(w, d, h, min * 0.03, Math.min(h * 0.15, 0.08), SEG), shield));
  // The seam where the lid's skirt meets the frame, a little above the board.
  const seam = Math.min(h * 0.25, 0.5);
  const t = Math.min(h * 0.04, 0.08);
  g.add(at(box(w + 2 * PROUD, d + 2 * PROUD, t), m.metalDark, 0, seam));
  printLabel(g, label, shield, w, d, h, m);
  return g;
};

/**
 * Antenna printed on the main board: a meander of flat copper lying on the board face in the board's pad
 * finish. It has no height to speak of, whatever h it is given. (A radio module's own antenna is part of
 * `module`, since a shape has no height to stand on another.) An invisible sheet over its whole outline takes a tap
 * between the traces too, so the antenna is picked anywhere a person points at it.
 */
const antenna: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const top = clamp(h, 0.02, 0.035);
  g.add(new THREE.Mesh(meander(w, d, top), m.pad));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(0, top, 0), m.pick);
  sheet.visible = false; // the raycaster still hits it; drawn, it would cost a draw call for nothing
  g.add(sheet);
  return g;
};

/**
 * Power regulator in a tabbed package (SOT-223, DPAK): a body, three gull-wing legs at its front (+x) and a wide
 * tab at its back (-x).
 */
const regulator: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const front = w * 0.24;
  const back = w * 0.2;
  const bw = w - front - back;
  const cx = (back - front) / 2;
  const y0 = h * 0.1;
  const body = m.chipBody;
  g.add(at(slab(bw, d, h - y0, Math.min(bw, d) * 0.03, Math.min(h * 0.08, 0.06), SEG), body, cx, y0));
  const top = y0 + (h - y0) * 0.35;
  const thick = Math.min(0.25, h * 0.1);
  g.add(legs([
    ...row(3, d * 0.33).map((z) => gullLeg(front, top, thick, Math.min(d * 0.12, 0.9)).translate(cx + bw / 2, 0, z)),
    gullLeg(back, top, thick, d * 0.5).rotateY(Math.PI).translate(cx - bw / 2, 0, 0),
  ], m.padTin));
  printLabel(g, label, body, bw, d, h, m, cx);
  return g;
};

export const CHIPS = {
  chip,
  'chip-leaded': chipLeaded,
  'chip-soic': chipSoic,
  'chip-dip': chipDip,
  'chip-lid': chipLid,
  module: radioModule,
  can,
  antenna,
  regulator,
} satisfies Partial<Record<ShapeKind, Builder>>;
