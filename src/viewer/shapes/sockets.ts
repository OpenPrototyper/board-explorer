import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { ShapeKind } from '../../schema/board';
import { box, roundedRect, slab, tube } from '../geometry';
import type { Materials } from '../materials';
import { at, PROUD } from './common';
import type { Builder } from './index';

/*
 * Sockets. Each is a shell with its opening on the +x face, a dark plug filling the back of the opening so
 * the inside reads dark and nothing shows through (handoff brief, gotcha 5), and whatever sits in the
 * opening (a tongue with gold contacts, a pin). The shell fills the w by d by h box it is given; the opening
 * keeps the proportions of the real socket inside it, so a size that is a little off still looks right.
 *
 * Cross-sections are drawn as seen from in front of the opening, as `tube` takes them: the outline's x runs
 * along -z and its y is the height above the board. Every outline here is symmetric about x = 0.
 */

type Pt = [number, number];
type Place = [number, number, number];

/** Thickness of the dark liner inside a shell. */
const LINER = 0.04;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
/** Sheet-metal wall of a shell whose opening is about d by h. */
const wall = (d: number, h: number) => clamp(0.09 * Math.min(d, h), 0.15, 0.4);
/**
 * What is left inside walls of thickness t across `size`. The wall has a fixed minimum, so on a shell under
 * half a millimetre it would leave nothing; the opening then keeps at least 0.3 of the size instead.
 */
const within = (size: number, t: number) => Math.max(size - 2 * t, size * 0.3);

/** Copies of one small geometry at each place, merged into a single mesh (one draw call). */
function many(make: () => THREE.BufferGeometry, places: Place[], mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(mergeGeometries(places.map(([x, y, z]) => make().translate(x, y, z))), mat);
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function outline(pts: Pt[]): THREE.Shape {
  return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
}

/** A rounded rectangle wd wide and ht high, centred at height cy; each corner takes 2 × `seg` steps. */
function rounded(wd: number, ht: number, r: number, cy: number, seg = 3): THREE.Shape {
  return outline(roundedRect(wd, ht, r).getPoints(seg).map((p) => [p.x, p.y + cy]));
}

/**
 * The outline `s` drawn e smaller on every side, by scaling it about the middle of its bounds. Exact for
 * rectangles and close enough for the openings here, which are all star-shaped about that middle.
 */
function inset(s: THREE.Shape, e: number): THREE.Shape {
  const pts = s.getPoints();
  const b = new THREE.Box2().setFromPoints(pts);
  const c = b.getCenter(new THREE.Vector2());
  const half = b.getSize(new THREE.Vector2()).multiplyScalar(0.5);
  const k = Math.min(e, half.x * 0.25, half.y * 0.25);
  return outline(pts.map((p) => [c.x + ((p.x - c.x) * (half.x - k)) / half.x, c.y + ((p.y - c.y) * (half.y - k)) / half.y]));
}

function circle(r: number, cy: number, n = 20): THREE.Shape {
  return outline(range(n).map((i) => [r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)]));
}

/**
 * A symmetric outline wd wide and ht high, its bottom at y0. `right` runs down its right side from top to
 * bottom, as (fraction of the half width, fraction of the height); the left side mirrors it.
 */
function profile(wd: number, ht: number, y0: number, right: Pt[]): THREE.Shape {
  const pts = right.map(([fx, fy]): Pt => [(fx * wd) / 2, y0 + fy * ht]);
  return outline([...pts, ...pts.slice().reverse().map(([x, y]): Pt => [-x, y])]);
}

/** Right-side profiles of the openings whose corners are cut rather than rounded. */
const MICRO_USB: Pt[] = [[1, 1], [1, 0.45], [0.84, 0]];
const MINI_USB: Pt[] = [[1, 1], [1, 0.55], [0.72, 0]];
const USB_B: Pt[] = [[0.78, 1], [1, 0.8], [1, 0]];
const HDMI_A: Pt[] = [[1, 1], [1, 0.342], [0.827, 0.108], [0.72, 0]];
const HDMI_C: Pt[] = [[1, 1], [1, 0.5], [0.8, 0]];
const HDMI_D: Pt[] = [[1, 1], [1, 0.45], [0.76, 0]];
const D_SUB: Pt[] = [[1, 1], [0.82, 0]];

/** A solid of outline `s` along x, from x0 to x1. */
function prism(s: THREE.Shape, x0: number, x1: number): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false, curveSegments: 6 });
  return geo.rotateY(Math.PI / 2).translate(x0, 0, 0);
}

/**
 * A shell from x0 to x1: `outer` with `hole` through it, open at the front (+x), its back `fill` of the hole
 * filled by a dark plug. Without shadows a shell's inner walls would light up like its outside, so a thin dark
 * liner covers them from the plug to just behind the mouth, leaving a lip of the shell's own material.
 * Returns the x of the plug's front face, where the opening's contents start.
 */
function shell(g: THREE.Group, outer: THREE.Shape, hole: THREE.Shape, mat: THREE.Material, dark: THREE.Material,
  x0: number, x1: number, fill: number): number {
  const len = x1 - x0;
  g.add(at(tube(outer, hole, len), mat, x0 + len / 2));
  const front = x0 + len * fill;
  g.add(at(prism(hole, x0, front), dark));
  const mouth = x1 - Math.min(len * 0.08, 0.6);
  if (mat !== dark && mouth > front) g.add(at(tube(hole, inset(hole, LINER), mouth - front), dark, (front + mouth) / 2));
  return front;
}

/**
 * A flat tongue in an opening, wide across and thick high, centred at height cy, from x0 to x1, with a row of
 * gold contacts through it that show on both faces and stop short of its tip.
 */
function tongue(g: THREE.Group, m: Materials, mat: THREE.Material, x0: number, x1: number, wide: number, thick: number,
  cy: number, contacts: number) {
  const len = x1 - x0;
  g.add(at(box(len, wide, thick), mat, x0 + len / 2, cy - thick / 2));
  const pitch = (wide * 0.9) / contacts;
  const strip = len * 0.6;
  const x = x1 - len * 0.08 - strip / 2;
  g.add(many(() => box(strip, pitch * 0.55, thick + 2 * PROUD),
    range(contacts).map((i): Place => [x, cy - thick / 2 - PROUD, (i + 0.5) * pitch - wide * 0.45]), m.padGold));
}

/** A thin dark slot or window lying on a top face at height y. */
function topMark(g: THREE.Group, mat: THREE.Material, w: number, d: number, x: number, y: number, z: number) {
  g.add(at(box(w, d, PROUD), mat, x, y, z));
}

/** USB-C: a stadium-shaped metal shell, the slot about 0.3 of its width high, a thin tongue with 12 contacts. */
const usbC: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const t = wall(d, h);
  const ow = within(d, t);
  const oh = Math.min(within(h, t), d * 0.3);
  const cy = h / 2;
  const back = shell(g, rounded(d, h, Math.min(h / 2, oh / 2 + t), cy), rounded(ow, oh, oh / 2, cy), m.metal, m.plasticBlack, -w / 2, w / 2, 0.45);
  tongue(g, m, m.plasticBlack, back, w / 2 - w * 0.12, ow - oh * 0.6, oh * 0.27, cy, 12);
  return g;
};

/** Micro-USB: a flat shell, the slot's bottom corners cut, the tongue hanging near the top. */
const usbMicro: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const t = wall(d, h);
  const ow = within(d, t);
  const oh = Math.min(within(h, t), ow * 0.27);
  const y0 = (h - oh) / 2;
  const back = shell(g, profile(d, h, 0, MICRO_USB), profile(ow, oh, y0, MICRO_USB), m.metal, m.plasticBlack, -w / 2, w / 2, 0.5);
  const thick = oh * 0.22;
  tongue(g, m, m.plasticBlack, back, w / 2 - w * 0.1, ow * 0.7, thick, y0 + oh * 0.8 - thick / 2, 5);
  return g;
};

/** Mini-USB: taller than micro, its bottom corners cut deeper, a thick tongue in the middle. */
const usbMini: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const t = wall(d, h);
  const ow = within(d, t);
  const oh = Math.min(within(h, t), ow * 0.42);
  const y0 = (h - oh) / 2;
  const back = shell(g, profile(d, h, 0, MINI_USB), profile(ow, oh, y0, MINI_USB), m.metal, m.plasticBlack, -w / 2, w / 2, 0.5);
  tongue(g, m, m.plasticBlack, back, w / 2 - w * 0.1, ow * 0.5, oh * 0.35, y0 + oh * 0.55, 5);
  return g;
};

/** USB-B: a square metal shell, a near-square opening with its top corners cut, a white tongue in the middle. */
const usbB: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const oh = Math.min(h * 0.72, d * 0.72 * 0.92);
  const ow = Math.min(d * 0.72, oh / 0.92);
  const y0 = (h - oh) / 2;
  const back = shell(g, rounded(d, h, Math.min(d, h) * 0.05, h / 2), profile(ow, oh, y0, USB_B), m.metal, m.plasticBlack, -w / 2, w / 2, 0.5);
  tongue(g, m, m.plasticWhite, back, w / 2 - w * 0.12, ow * 0.6, oh * 0.34, h / 2, 4);
  return g;
};

/** One USB-A port of height ph, its bottom at y0: a wide flat slot with a white tongue in its upper half. */
function usbAPort(g: THREE.Group, m: Materials, w: number, d: number, y0: number, ph: number) {
  const t = wall(d, ph);
  const ow = within(d, t);
  const oh = Math.min(within(ph, t), ow * 0.41);
  const cy = y0 + ph / 2;
  const back = shell(g, rounded(d, ph, t, cy), rounded(ow, oh, t * 0.5, cy), m.metal, m.plasticBlack, -w / 2, w / 2, 0.4);
  tongue(g, m, m.plasticWhite, back, w / 2 - w * 0.08, ow * 0.86, oh * 0.34, cy + oh * 0.22, 4);
}

/** The two latch springs pressed into the top of a USB-A shell. */
function usbALatches(g: THREE.Group, m: Materials, w: number, d: number, top: number) {
  for (const side of [-1, 1]) topMark(g, m.metalDark, w * 0.14, d * 0.1, w * 0.25, top, side * d * 0.25);
}

const usbA: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  usbAPort(g, m, w, d, 0, h);
  usbALatches(g, m, w, d, h);
  return g;
};

/** Two USB-A ports, one above the other, in one shell. */
const usbAStack: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  usbAPort(g, m, w, d, 0, h / 2);
  usbAPort(g, m, w, d, h / 2, h / 2);
  usbALatches(g, m, w, d, h);
  return g;
};

/** Barrel jack: a black block with a round hole a little above its middle and a metal pin in the hole. */
const barrelJack: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(d, h);
  const r = min * 0.32;
  const cy = clamp(h * 0.55, r + min * 0.12, h - r - min * 0.12);
  const back = shell(g, rounded(d, h, min * 0.04, h / 2), circle(r, cy, 24), m.plasticBlack, m.plasticBlack, -w / 2, w / 2, 0.25);
  const tip = w / 2 - w * 0.1;
  const pin = r * 0.3;
  g.add(at(new THREE.CylinderGeometry(pin, pin, tip - back, 12).rotateZ(Math.PI / 2), m.metal, (back + tip) / 2, cy));
  return g;
};

/** An HDMI-family socket: a metal shell of the given profile, a dark tongue with contacts a little above centre. */
function hdmiLike(shape: Pt[], ratio: number, thickness: number, slots: boolean): Builder {
  return ({ w, d, h }, m) => {
    const g = new THREE.Group();
    const t = wall(d, h);
    const ow = within(d, t);
    const oh = Math.min(within(h, t), ow * ratio);
    const y0 = (h - oh) / 2;
    const back = shell(g, profile(d, h, 0, shape), profile(ow, oh, y0, shape), m.metal, m.plasticBlack, -w / 2, w / 2, 0.4);
    tongue(g, m, m.plasticBlack, back, w / 2 - w * 0.1, ow * 0.76, oh * thickness, y0 + oh * 0.56, 10);
    if (slots) for (const side of [-1, 1]) topMark(g, m.plasticBlack, w * 0.3, d * 0.04, w * 0.1, h, side * d * 0.24);
    return g;
  };
}

/** RJ45: a tall metal box, a wide opening with the latch notch below it, contact wires along its roof. */
const rj45: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const ow = d * 0.72;
  const oh = h * 0.52;
  const yb = h * 0.24;
  const nw = ow * 0.4;
  const nh = h * 0.12;
  const hole = outline([
    [-ow / 2, yb], [-nw / 2, yb], [-nw / 2, yb - nh], [nw / 2, yb - nh], [nw / 2, yb], [ow / 2, yb], [ow / 2, yb + oh], [-ow / 2, yb + oh],
  ]);
  const back = shell(g, rounded(d, h, Math.min(d, h) * 0.03, h / 2), hole, m.metal, m.plasticBlack, -w / 2, w / 2, 0.3);
  const len = w * 0.35;
  const pitch = (ow * 0.7) / 8;
  const thick = Math.min(oh * 0.04, pitch * 0.4);
  g.add(many(() => box(len, pitch * 0.4, thick),
    range(8).map((i): Place => [back + len / 2, yb + oh - thick - PROUD, (i + 0.5) * pitch - ow * 0.35]), m.padGold));
  return g;
};

/** 3.5 mm audio jack: a black block with a round collar at its front and a hole through the collar. */
const audioJack: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(d, h);
  const cy = h / 2;
  const outer = (min / 2) * 0.92;
  const r = outer * 0.62;
  const collar = clamp(w * 0.18, 0.4, 2.5);
  const neck = w / 2 - collar;
  shell(g, rounded(d, h, min * 0.05, cy), circle(r, cy), m.plasticBlack, m.plasticBlack, -w / 2, neck, 0.4);
  g.add(at(tube(circle(outer, cy), circle(r, cy), collar), m.plasticBlack, neck + collar / 2));
  return g;
};

/** microSD socket: a flat metal shell with a thin card slot in its front and a pressed panel on its lid. */
const microsd: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const oh = h * 0.42;
  shell(g, rounded(d, h, Math.min(d, h) * 0.08, h / 2), rounded(d * 0.84, oh, oh * 0.2, h * 0.45), m.metal, m.plasticBlack, -w / 2, w / 2, 0.55);
  topMark(g, m.metalDark, w * 0.5, d * 0.6, -w * 0.1, h, 0);
  return g;
};

/**
 * Flat-cable (FPC) connector: a cream body with the cable slot in its front, the dark latch along its front top,
 * a row of solder tails at the back and a tinned tab at each end.
 */
const fpc: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const tab = clamp(d * 0.06, 0.25, 1.2);
  const tail = clamp(w * 0.12, 0.2, 1.2);
  const bd = d - 2 * tab;
  const bh = h * 0.78;
  const oh = bh * 0.3;
  shell(g, rounded(bd, bh, Math.min(bd, bh) * 0.05, bh / 2), rounded(bd * 0.88, oh, oh * 0.2, bh * 0.45), m.plasticWhite, m.plasticBlack,
    -w / 2 + tail, w / 2, 0.45);
  g.add(at(slab(w * 0.36, bd * 0.98, h - bh, Math.min(w, h) * 0.04, 0, 2), m.chipBody, w / 2 - w * 0.18, bh));
  const n = clamp(Math.round(bd / 0.5), 4, 40);
  const pitch = bd / n;
  g.add(many(() => box(tail, pitch * 0.5, h * 0.08), range(n).map((i): Place => [-w / 2 + tail / 2, 0, (i + 0.5) * pitch - bd / 2]), m.padTin));
  for (const side of [-1, 1]) g.add(at(box(w * 0.4, tab, bh * 0.5), m.padTin, -w * 0.05, 0, side * (d / 2 - tab / 2)));
  return g;
};

/** Small shrouded wire socket (JST and the like): a cream housing open at the front, its pins inside. */
const jst: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(d, h);
  const t = clamp(min * 0.12, 0.15, 0.6);
  const ow = within(d, t);
  const oh = h * 0.62;
  const cy = h * 0.5;
  const back = shell(g, rounded(d, h, min * 0.05, h / 2), rounded(ow, oh, oh * 0.08, cy), m.plasticWhite, m.plasticBlack, -w / 2, w / 2, 0.35);
  const n = clamp(Math.round(ow / 2), 2, 8);
  const pitch = ow / n;
  const pin = Math.min(0.64, pitch * 0.3, oh * 0.3);
  const tip = w / 2 - w * 0.2;
  g.add(many(() => box(tip - back, pin, pin), range(n).map((i): Place => [(back + tip) / 2, cy - pin / 2, (i + 0.5) * pitch - ow / 2]), m.padTin));
  return g;
};

/** u.FL: a tiny square base with a round metal ring on top, a centre pin in it. It plugs from above. */
const ufl: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const base = h * 0.32;
  const ring = min * 0.42;
  const bore = ring * 0.78;
  const floor = base + (h - base) * 0.3;
  g.add(at(slab(w, d, base, min * 0.06, 0, 2), m.plasticWhite));
  g.add(at(tube(circle(ring, 0), circle(bore, 0), h - base).rotateZ(Math.PI / 2), m.metal, 0, base + (h - base) / 2));
  g.add(at(new THREE.CircleGeometry(bore, 20).rotateX(-Math.PI / 2), m.plasticWhite, 0, floor));
  const pin = ring * 0.16;
  g.add(at(new THREE.CylinderGeometry(pin, pin, h * 0.88 - floor, 10), m.metal, 0, (floor + h * 0.88) / 2));
  return g;
};

/** Edge-mount SMA: a gold block with a threaded barrel along +x, a white insulator and a pin in its bore. */
const sma: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(d, h);
  const body = w * 0.36;
  const len = w - body;
  const r = (min / 2) * 0.84;
  const bore = r * 0.55;
  const depth = len * 0.4;
  g.add(at(slab(body, d, h, min * 0.04, min * 0.03, 2), m.padGold, -w / 2 + body / 2));
  // The barrel's outline, turned about its axis: up the threads, in across the front, down the bore.
  const threads = 6;
  const pitch = (len * 0.9) / threads;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= threads * 2; i++) pts.push(new THREE.Vector2(i % 2 ? r : r * 0.88, (i * pitch) / 2));
  pts.push(new THREE.Vector2(r * 0.9, len), new THREE.Vector2(bore, len), new THREE.Vector2(bore, len - depth));
  const barrel = new THREE.LatheGeometry(pts, 16).rotateZ(-Math.PI / 2);
  const x0 = -w / 2 + body;
  g.add(at(barrel, m.padGold, x0, h / 2));
  const floor = x0 + len - depth;
  g.add(at(new THREE.CircleGeometry(bore, 16).rotateY(Math.PI / 2), m.plasticWhite, floor + PROUD, h / 2));
  const pin = bore * 0.3;
  g.add(at(new THREE.CylinderGeometry(pin, pin, depth * 0.5, 10).rotateZ(Math.PI / 2), m.padGold, floor + depth * 0.25, h / 2));
  return g;
};

/**
 * VGA (DE-15): a dark body behind a metal flange plate, a D-shaped metal shell standing out of the plate with
 * fifteen contact holes in three rows, and a hex screw post either side.
 */
const vga: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const plate = clamp(w * 0.06, 0.2, 1);
  const reach = clamp(w * 0.32, 0.6, 6.5);
  const face = w / 2 - reach;
  const cy = h / 2;
  g.add(at(slab(face - plate + w / 2, d * 0.8, h * 0.86, Math.min(d, h) * 0.04, 0, 2), m.plasticBlack, (-w / 2 + face - plate) / 2));
  g.add(at(box(plate, d, h), m.metal, face - plate / 2));
  const sh = Math.min(h * 0.66, d * 0.3);
  const tw = Math.min(d * 0.55, sh * 2.1);
  const t = wall(tw, sh);
  const iw = within(tw, t);
  const ih = within(sh, t);
  const insert = shell(g, profile(tw, sh, cy - sh / 2, D_SUB), profile(iw, ih, cy - ih / 2, D_SUB), m.metal, m.plasticBlack, face, w / 2, 0.6);
  // Three rows of five; the middle row sits half a step to one side, as on the real face.
  const q = (iw * 0.72) / 4.5;
  const holes = [[0.27, 0], [0, -0.5], [-0.27, 0]].flatMap(([fy, shift]) => range(5).map((i): Place =>
    [insert + PROUD, cy + fy * ih, (i - 2 + shift) * q]));
  g.add(many(() => new THREE.CircleGeometry(q * 0.22, 8).rotateY(Math.PI / 2), holes, m.metalDark));
  const post = Math.min(h * 0.2, d * 0.07);
  const postLen = reach * 0.8;
  for (const side of [-1, 1]) {
    const z = side * (d / 2 - post - d * 0.05);
    g.add(at(new THREE.CylinderGeometry(post, post, postLen, 6).rotateZ(Math.PI / 2), m.metal, face + postLen / 2, cy, z));
    g.add(at(new THREE.CircleGeometry(post * 0.45, 8).rotateY(Math.PI / 2), m.plasticBlack, face + postLen + PROUD, cy, z));
  }
  return g;
};

/** Jumper: a black base, two gold pins showing in the gap above it, and a shunt over them with a grip on top. */
const jumper: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const alongZ = d >= w;
  const long = alongZ ? d : w;
  const across = alongZ ? w : d;
  const base = h * 0.26;
  const gap = h * 0.4;
  const top = h * 0.93;
  const pin = across * 0.26;
  g.add(at(box(w, d, base), m.plasticBlack));
  g.add(many(() => box(pin, pin, h * 0.9), [-1, 1].map((s): Place => (alongZ ? [0, 0, (s * long) / 4] : [(s * long) / 4, 0, 0])), m.padGold));
  g.add(at(slab(w * 0.98, d * 0.98, top - gap, Math.min(w, d) * 0.08, 0, 2), m.chipBody, 0, gap));
  g.add(at(alongZ ? box(across * 0.3, long * 0.8, h - top) : box(long * 0.8, across * 0.3, h - top), m.chipBody, 0, top));
  return g;
};

export const SOCKETS = {
  'usb-micro': usbMicro,
  'usb-mini': usbMini,
  'usb-b': usbB,
  'usb-c': usbC,
  'usb-a': usbA,
  'usb-a-stack': usbAStack,
  'barrel-jack': barrelJack,
  hdmi: hdmiLike(HDMI_A, 0.34, 0.19, true),
  'hdmi-mini': hdmiLike(HDMI_C, 0.24, 0.25, false),
  'hdmi-micro': hdmiLike(HDMI_D, 0.42, 0.22, false),
  rj45,
  'audio-jack': audioJack,
  microsd,
  fpc,
  jst,
  ufl,
  sma,
  vga,
  jumper,
} satisfies Partial<Record<ShapeKind, Builder>>;
