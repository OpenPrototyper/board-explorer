import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ShapeKind } from '../../schema/board';
import { box, cylinder, roundedRect, slab, tube } from '../geometry';
import { at, circle, clamp, disc, many, type Place, printLabel, PROUD, range } from './common';
import type { Builder } from './index';

/*
 * Things a beginner touches, sees or hears. Where a part has a front it faces +x: the side button's cap, the
 * way a slide switch's slider moves. Lenses use the shared clear `lens` material and are single convex
 * pieces, so a transparent lens never draws over itself.
 */

const SEG = 2;

/** The same surface facing the other way: each triangle's winding reversed and every normal turned round. */
function insideOut(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const index = geo.index!;
  for (let i = 0; i < index.count; i += 3) {
    const b = index.getX(i + 1);
    index.setX(i + 1, index.getX(i + 2));
    index.setX(i + 2, b);
  }
  const normal = geo.getAttribute('normal');
  for (let i = 0; i < normal.count; i++) normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
  return geo;
}

/** Tactile button: a black body, a metal plate on top, a round black cap, tinned legs at its ends (±x). */
const button: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const bw = w * 0.8;
  const hb = h * 0.55;
  const plate = Math.min(h * 0.06, 0.2);
  g.add(at(slab(bw, d, hb, Math.min(bw, d) * 0.04, 0, SEG), m.plasticBlack));
  g.add(at(box(bw * 0.98, d * 0.98, plate), m.metal, 0, hb));
  const legs = [-1, 1].flatMap((sx) => [-1, 1].map((sz): Place => [sx * (w / 2 - w * 0.06), 0, sz * d * 0.3]));
  g.add(many(() => box(w * 0.12, Math.min(w, d) * 0.14, h * 0.15), legs, m.padTin));
  g.add(at(cylinder(Math.min(bw, d) * 0.3, h - hb - plate), m.plasticBlack, 0, hb + plate));
  return g;
};

/** Side-pressed button: a body in a metal shell, its black cap standing out of the +x face. */
const buttonSide: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const cap = w * 0.28;
  const bw = w - cap;
  const bx = -w / 2 + bw / 2;
  g.add(at(box(bw, d, h * 0.3), m.plasticBlack, bx));
  g.add(at(slab(bw, d, h * 0.7, Math.min(bw, d) * 0.03, Math.min(h * 0.05, 0.06), SEG), m.metal, bx, h * 0.3));
  const ch = h * 0.45;
  const cd = d * 0.4;
  const len = cap * 1.2;
  g.add(at(slab(len, cd, ch, Math.min(cd, len) * 0.25, 0, SEG), m.plasticBlack, w / 2 - len / 2, (h - ch) / 2));
  return g;
};

/** Slide switch: a metal body with a dark slot along x on top, the black slider standing in it at its -x end. */
const slideSwitch: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const hb = h * 0.62;
  g.add(at(slab(w, d, hb, min * 0.04, Math.min(hb * 0.1, 0.06), SEG), m.metal));
  const slot = w * 0.56;
  const sd = d * 0.34;
  g.add(at(box(slot, sd, PROUD), m.plasticBlack, 0, hb));
  const knob = slot * 0.4;
  g.add(at(slab(knob, sd * 0.8, h - hb, Math.min(knob, sd) * 0.1, 0, SEG), m.chipBody, -(slot - knob) / 2, hb));
  return g;
};

/** Surface-mount LED: a white base between tinned ends along its longer side, under a clear lens with the die in it. */
const led: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const alongZ = d > w;
  const long = alongZ ? d : w;
  const across = alongZ ? w : d;
  const cap = long * 0.16;
  const base = h * 0.45;
  const piece = (len: number, wide: number) => (alongZ ? [wide, len] : [len, wide]) as [number, number];
  const along = (offset: number) => (alongZ ? [0, offset] : [offset, 0]) as [number, number];
  const [bx, bz] = piece(long - 2 * cap, across);
  g.add(at(box(bx, bz, base), m.plasticWhite));
  for (const s of [-1, 1]) {
    const [cx, cz] = piece(cap, across);
    const [ox, oz] = along((s * (long - cap)) / 2);
    g.add(at(box(cx, cz, base), m.padTin, ox, 0, oz));
  }
  const die = Math.min(across, long) * 0.22;
  g.add(at(box(die, die, PROUD * 2), m.chipBody, 0, base));
  const [lx, lz] = piece(long - 2 * cap, across * 0.94);
  g.add(at(slab(lx, lz, h - base, Math.min(lx, lz) * 0.2, Math.min(lx, lz, h - base) * 0.2, SEG), m.lens, 0, base));
  return g;
};

/**
 * Addressable RGB LED (WS2812 and the like): a white square with a round window in its top, the gold lead frame at
 * the bottom of the window and the three dies under a clear drop of lens in its middle. The lens is pale, so it
 * covers only the middle: over the whole window it would hide the gold and the window would not read.
 */
const ledRgb: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const r = min * 0.36;
  const floor = h * 0.4;
  // `tube` runs along x; a quarter turn about z stands it up, its outline's x along -z and y along -x.
  g.add(at(tube(roundedRect(d, w, min * 0.06), circle(r), h).rotateZ(Math.PI / 2), m.plasticWhite, 0, h / 2));
  g.add(disc(r, m.padGold, 0, floor, 0, 20));
  const die = r * 0.2;
  g.add(many(() => box(die, die, PROUD * 2), range(3).map((i): Place => [(i - 1) * die * 1.6, floor, 0]), m.chipBody));
  // The drop: a low dome, open underneath where it sits on the floor.
  const lens = r * 0.6;
  const dome = new THREE.SphereGeometry(1, 16, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(lens, (h - floor) * 0.5, lens);
  g.add(at(dome, m.lens, 0, floor));
  return g;
};

/** Display: a dark glass panel on a thin metal frame; its label, if it has one, drawn on the glass. */
const display: Builder = ({ w, d, h, label }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const hf = h * 0.4;
  const e = min * 0.03;
  g.add(at(slab(w, d, hf, min * 0.02, 0, SEG), m.metalDark));
  g.add(at(slab(w - 2 * e, d - 2 * e, h - hf, min * 0.01, Math.min((h - hf) * 0.2, 0.05), SEG), m.glass, 0, hf));
  printLabel(g, label, m.glass, w - 2 * e, d - 2 * e, h, m);
  return g;
};

/**
 * Seven-segment display: a white block with a black face and a row of digits along x, each seven segments and a
 * point in pale diffuser, the digits' tops toward -z. The number of digits is `digits`, else follows from the size.
 */
const sevenSegment: Builder = ({ w, d, h, digits }, m) => {
  const g = new THREE.Group();
  const face = Math.min(h * 0.1, 0.4);
  g.add(at(box(w, d, h - face), m.plasticWhite));
  g.add(at(box(w, d, face), m.plasticBlack, 0, h - face));
  // A digit steps along about 0.6 of the block's depth (0.36 in four-digit: 30 by 14; 0.56 in: 12.6 by 19 a digit).
  const n = digits ?? clamp(Math.round(w / (d * 0.6)), 1, 8);
  const cell = (w * 0.92) / n;
  const gh = d * 0.62;
  const gw = Math.min(cell * 0.6, gh * 0.55);
  const st = gh * 0.1;
  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const cx = (i - (n - 1) / 2) * cell - st;
    const across = (z: number) => box(gw - 2.4 * st, st, PROUD).translate(cx, h, z);
    const down = (x: number, z: number) => box(st, gh / 2 - 1.4 * st, PROUD).translate(cx + x, h, z);
    geos.push(across(-gh / 2 + st / 2), across(0), across(gh / 2 - st / 2));
    for (const x of [-1, 1]) for (const z of [-1, 1]) geos.push(down(x * (gw / 2 - st / 2), (z * gh) / 4));
    geos.push(box(st, st, PROUD).translate(cx + gw / 2 + st, h, gh / 2 - st / 2));
  }
  g.add(new THREE.Mesh(mergeGeometries(geos), m.plasticWhite));
  return g;
};

/**
 * Speaker or buzzer: a low black cylinder (oval when w and d differ) with a sound hole in the middle of its top,
 * metal at the bottom of the hole. Drawn for a unit radius, then stretched to w by d. The pieces are separate so
 * the hole's rim stays a sharp edge; the hole's wall is a cylinder turned inside out, so it faces inward.
 */
const speaker: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const hole = 0.25;
  const floor = h * 0.5;
  const oval = (geo: THREE.BufferGeometry) => geo.scale(w / 2, 1, d / 2);
  g.add(at(oval(new THREE.CylinderGeometry(1, 1, h, 24, 1, true).translate(0, h / 2, 0)), m.plasticBlack));
  g.add(at(oval(new THREE.RingGeometry(hole, 1, 24).rotateX(-Math.PI / 2)), m.plasticBlack, 0, h));
  g.add(at(oval(insideOut(new THREE.CylinderGeometry(hole, hole, h - floor, 16, 1, true)).translate(0, (h + floor) / 2, 0)), m.plasticBlack));
  g.add(at(oval(new THREE.CircleGeometry(hole, 16).rotateX(-Math.PI / 2)), m.metalDark, 0, floor));
  return g;
};

/** MEMS microphone: a small metal can on a dark base, its sound port a dark dot in the middle of the lid. */
const microphone: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const hs = h * 0.25;
  g.add(at(box(w, d, hs), m.chipBody));
  g.add(at(slab(w * 0.94, d * 0.94, h - hs, min * 0.12, Math.min((h - hs) * 0.1, 0.05), SEG), m.metal, 0, hs));
  g.add(disc(min * 0.1, m.plasticBlack, 0, h + PROUD, 0, 12));
  return g;
};

/** Camera module: a square black base, a round lens barrel standing up from it, the glass lens on top. */
const camera: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const hb = h * 0.3;
  g.add(at(slab(w, d, hb, min * 0.04, 0, SEG), m.plasticBlack));
  const r = min * 0.38;
  g.add(at(cylinder(r, h - hb), m.chipBody, 0, hb));
  g.add(at(new THREE.RingGeometry(r * 0.62, r * 0.74, 24).rotateX(-Math.PI / 2), m.metalDark, 0, h + PROUD));
  g.add(disc(r * 0.62, m.glass, 0, h + PROUD, 0, 24));
  return g;
};

/** Bare touch or test pad: a flat patch of the board's pad finish, round or a stadium, flat whatever h it is given. */
const pad: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  g.add(at(slab(w, d, clamp(h, 0.02, 0.035), Math.min(w, d) / 2, 0, 4), m.pad));
  return g;
};

export const UI = {
  button,
  'button-side': buttonSide,
  switch: slideSwitch,
  led,
  'led-rgb': ledRgb,
  display,
  'seven-segment': sevenSegment,
  speaker,
  microphone,
  camera,
  pad,
} satisfies Partial<Record<ShapeKind, Builder>>;
