import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Materials } from '../materials';

/*
 * Helpers every shape builder shares.
 */

export type Place = [number, number, number];

/** Marks, contacts and printed areas stand this far proud of the face they sit on, enough to never flicker. */
export const PROUD = 0.02;

export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A mesh of `geo` in `mat`, moved to (x, y, z) inside its builder's group. */
export function at(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  return mesh;
}

/** Copies of one small geometry at each place, merged into a single mesh (one draw call). */
export function many(make: () => THREE.BufferGeometry, places: Place[], mat: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(mergeGeometries(places.map(([x, y, z]) => make().translate(x, y, z))), mat);
}

/**
 * One gull-wing leg, as on SOIC and QFP packages, pointing along +x from a body's side at x = 0: it leaves the
 * body with its top at height `top`, bends down, and ends in a foot flat on the board at x = `reach`. It is
 * `wide` across (along z, centred) and `thick` thick. Turn it with rotateY for the other sides.
 */
export function gullLeg(reach: number, top: number, thick: number, wide: number): THREE.BufferGeometry {
  const t = Math.min(thick, top / 2);
  const out = reach * 0.22;
  const foot = reach * 0.58;
  const s = new THREE.Shape([
    [0, top], [out, top], [foot, t], [reach, t], [reach, 0], [foot - t * 0.6, 0], [out - t * 0.6, top - t], [0, top - t],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: wide, bevelEnabled: false }).translate(0, 0, -wide / 2);
}

/** A circle of radius r drawn as n points, centred at (0, cy) in the shape's own plane. */
export function circle(r: number, cy = 0, n = 20): THREE.Shape {
  return new THREE.Shape(range(n).map((i) => new THREE.Vector2(r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2))));
}

/** A flat disc of radius r facing up, its centre at (x, y, z). */
export function disc(r: number, mat: THREE.Material, x: number, y: number, z: number, segments = 16): THREE.Mesh {
  return at(new THREE.CircleGeometry(r, segments).rotateX(-Math.PI / 2), mat, x, y, z);
}

/** Text on printed labels: the site's text face, which the page loads. */
const LABEL_FONT = "'Atkinson Hyperlegible Next Variable', Verdana, sans-serif";
const labelFont = (px: number) => `600 ${px}px ${LABEL_FONT}`;
/** Label textures are drawn at about this many pixels per millimetre... */
const LABEL_PX_PER_MM = 24;
/** ...and never more than this many pixels along either side. */
const LABEL_MAX_PX = 1024;

/**
 * `text` (lines split on "\n") centred on a transparent canvas widthMm by heightMm, in `colour`, as large as
 * fits: the lines share most of the height, and the widest takes at most nine tenths of the width. Returns
 * null where there is no canvas (Node, where the unit tests run); callers then leave the label out.
 * Text drawn before the web font has loaded is drawn again once it has (handoff brief, gotcha 4).
 */
export function labelTexture(text: string, widthMm: number, heightMm: number, colour: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const scale = Math.min(LABEL_PX_PER_MM, LABEL_MAX_PX / Math.max(widthMm, heightMm));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(widthMm * scale));
  canvas.height = Math.max(1, Math.round(heightMm * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const lines = text.split('\n');
  const draw = () => {
    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);
    let px = (height * 0.8) / (lines.length * 1.15);
    ctx.font = labelFont(px);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (widest > width * 0.9) px *= (width * 0.9) / widest;
    ctx.font = labelFont(px);
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, width / 2, height / 2 + (i - (lines.length - 1) / 2) * px * 1.15));
  };
  draw();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const fonts = document.fonts;
  if (fonts && !fonts.check(labelFont(16), text)) {
    fonts.load(labelFont(16), text).then(() => { draw(); tex.needsUpdate = true; }, () => {});
  }
  return tex;
}

/** Ink for printing on metal: the colour key's dark label ink (global constraints). Silk white vanishes on metal. */
export const DARK_INK = '#0B1322';

/**
 * The ink a label is printed in, chosen by the surface under it: dark ink on metal (a can, a lid), where real
 * parts are laser-marked dark, and the board's silk colour on anything else (dark bodies, glass).
 */
export function inkFor(surface: THREE.MeshStandardMaterial, m: Materials): string {
  return surface.metalness >= 0.5 ? DARK_INK : `#${m.silk.color.getHexString()}`;
}

/**
 * Prints `label` flat on the top face of `surface` at height y, centred over an area w by d whose middle is at
 * x, in the ink that surface calls for (`inkFor`): a band as wide as the area and about a line of text deep for
 * each line. The text runs along +x, its top toward -z. Does nothing without a label or a canvas. The label's
 * material is its own (named "label") and owns its texture, so whoever disposes of the part must free both.
 */
export function printLabel(g: THREE.Group, label: string | undefined, surface: THREE.MeshStandardMaterial, w: number, d: number,
  y: number, m: Materials, x = 0) {
  if (!label) return;
  const lines = label.split('\n').length;
  const bw = w * 0.9;
  const bd = Math.min(d * 0.9, lines * Math.min(d * 0.32, 2.4));
  const map = labelTexture(label, bw, bd, inkFor(surface, m));
  if (!map) return;
  const mat = new THREE.MeshStandardMaterial({ name: 'label', map, transparent: true, depthWrite: false, roughness: 0.8, metalness: 0 });
  g.add(at(new THREE.PlaneGeometry(bw, bd).rotateX(-Math.PI / 2), mat, x, y + PROUD, 0));
}
