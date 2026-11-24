import * as THREE from 'three';
import type { ShapeKind } from '../../schema/board';
import { box, cylinder, slab } from '../geometry';
import type { Materials } from '../materials';
import type { Builder } from './index';

/*
 * Small passive parts. A recognisable body is enough: no legs. Each is a few hundred triangles at most, since
 * a board carries dozens of them. Corners are drawn coarsely (slab segments 2) for the same reason.
 */

type Size = Parameters<Builder>[0];

const SEG = 2;
/** Marks printed or pressed into a top face stand this far proud of it, enough to never flicker. */
const PROUD = 0.02;

function at(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  return mesh;
}

/** A flat disc on a top face at height y, facing up. */
function topDisc(r: number, mat: THREE.Material, y: number, start = 0, length = Math.PI * 2): THREE.Mesh {
  return at(new THREE.CircleGeometry(r, 16, start, length).rotateX(-Math.PI / 2), mat, 0, y + PROUD, 0);
}

/**
 * A two-ended chip part: a body between two tinned end caps along its longer side, the caps standing a little
 * proud of the body as real terminations do. `mark` adds a printed band across the middle of the top.
 */
function endCapped({ w, d, h }: Size, body: THREE.Material, m: Materials, mark?: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const alongZ = d > w;
  const long = alongZ ? d : w;
  const across = alongZ ? w : d;
  const cap = long * 0.2;
  const piece = (len: number, wide: number, tall: number, mat: THREE.Material, offset: number, y = 0) =>
    at(alongZ ? box(wide, len, tall) : box(len, wide, tall), mat, alongZ ? 0 : offset, y, alongZ ? offset : 0);
  g.add(piece(long - cap, across * 0.94, h * 0.94, body, 0));
  for (const side of [-1, 1]) g.add(piece(cap, across, h, m.padTin, side * (long - cap) / 2));
  if (mark) g.add(piece(long * 0.12, across * 0.6, PROUD, mark, 0, h * 0.94));
  return g;
}

/** HC-49 style crystal: an oval metal can on a thin dark seat. */
const crystal: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const r = Math.min(w, d) / 2;
  const seat = Math.min(h * 0.08, 0.4);
  g.add(at(slab(w, d, seat, r, 0, SEG), m.plasticBlack));
  g.add(at(slab(w * 0.97, d * 0.94, h - seat, r, Math.min(w, d) * 0.08, SEG), m.metal, 0, seat, 0));
  return g;
};

/** Surface-mount crystal: a ceramic package under a metal lid. */
const crystalSmd: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const base = h * 0.65;
  g.add(at(slab(w, d, base, min * 0.06, 0, SEG), m.plasticWhite));
  g.add(at(slab(w * 0.9, d * 0.86, h - base, min * 0.1, min * 0.03, SEG), m.metal, 0, base, 0));
  return g;
};

/** Upright electrolytic: an aluminium can on a square plastic seat, a dark quarter marking the minus side (-x). */
const capacitorCan: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const seat = h * 0.12;
  const r = (Math.min(w, d) / 2) * 0.96;
  g.add(at(box(w, d, seat), m.plasticBlack));
  g.add(at(cylinder(r, h - seat), m.metal, 0, seat, 0));
  g.add(topDisc(r * 0.97, m.plasticBlack, h, Math.PI * 0.75, Math.PI * 0.5));
  // The pressed vent cross.
  for (const turn of [0, Math.PI / 2]) {
    const groove = at(box(r * 1.1, r * 0.08, PROUD * 2), m.metalDark, 0, h, 0);
    groove.rotation.y = turn + Math.PI / 4;
    g.add(groove);
  }
  return g;
};

/** Ceramic chip capacitor: a grey-tan body between tinned ends. */
const capacitor: Builder = (s, m) => endCapped(s, m.chipMark, m);

/** Power inductor: a dark ferrite block, its round core showing on top, tinned feet at both ends. */
const inductor: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  g.add(at(slab(w * 0.92, d * 0.92, h, min * 0.12, min * 0.05, SEG), m.chipBody));
  for (const side of [-1, 1]) g.add(at(box(w * 0.14, d * 0.7, h * 0.3), m.padTin, side * w * 0.43));
  g.add(topDisc(min * 0.34, m.metalDark, h));
  return g;
};

/** Diode: a black body with tinned ends; the light cathode band is at the front, +x. */
const diode: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d);
  const body = w * 0.68;
  g.add(at(slab(body, d, h, min * 0.06, min * 0.04, SEG), m.plasticBlack));
  for (const side of [-1, 1]) g.add(at(box(w * 0.2, d * 0.55, h * 0.28), m.padTin, side * w * 0.4));
  g.add(at(box(body * 0.16, d * 0.96, PROUD), m.chipMark, body * 0.34, h, 0));
  return g;
};

/** Chip fuse: a white body between tinned ends, with a dark printed mark. */
const fuse: Builder = (s, m) => endCapped(s, m.plasticWhite, m, m.plasticBlack);

/** A plain dark block, for anything the library does not cover. */
const plainBox: Builder = ({ w, d, h }, m) => {
  const g = new THREE.Group();
  const min = Math.min(w, d, h);
  g.add(at(slab(w, d, h, min * 0.08, min * 0.04, SEG), m.chipBody));
  return g;
};

export const SMALL = {
  crystal,
  'crystal-smd': crystalSmd,
  'capacitor-can': capacitorCan,
  capacitor,
  inductor,
  diode,
  fuse,
  box: plainBox,
} satisfies Partial<Record<ShapeKind, Builder>>;
