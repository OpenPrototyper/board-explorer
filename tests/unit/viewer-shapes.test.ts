import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import type { ShapeKind } from '../../src/schema/board';
import { makeMaterials } from '../../src/viewer/materials';
import { BUILDERS } from '../../src/viewer/shapes';

/** Sockets: a shell with its opening on the +x face. */
export const SOCKET_KINDS = [
  'usb-micro', 'usb-mini', 'usb-b', 'usb-c', 'usb-a', 'usb-a-stack', 'barrel-jack', 'hdmi', 'hdmi-mini', 'hdmi-micro',
  'rj45', 'audio-jack', 'microsd', 'fpc', 'jst', 'ufl', 'sma', 'vga', 'jumper',
] as const satisfies readonly ShapeKind[];
/** Small passive parts. */
export const SMALL_KINDS = [
  'crystal', 'crystal-smd', 'capacitor-can', 'capacitor', 'inductor', 'diode', 'fuse', 'box',
] as const satisfies readonly ShapeKind[];
/** Every kind with a real builder so far; task 4 makes this equal to SHAPE_KINDS. */
export const DONE_KINDS: readonly ShapeKind[] = [...SOCKET_KINDS, ...SMALL_KINDS];

/** A plugged-from-the-front socket; `ufl` is plugged from above and `jumper` has no opening. */
const FRONT_OPENING = SOCKET_KINDS.filter((k) => k !== 'ufl' && k !== 'jumper');

const mats = makeMaterials(
  { mask: '#1B2333', silk: '#FFFFFF', pad: '#C3CBD8' },
  { stage: '#16233B', text: '#E9EDF5', highlight: '#F4EFB6' },
);

const SIZES = { w: 7, d: 9, h: 4 };

function meshesOf(g: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh); });
  return out;
}

function triangles(g: THREE.Object3D): number {
  return meshesOf(g).reduce((n, mesh) => {
    const geo = mesh.geometry;
    return n + (geo.index ? geo.index.count : geo.getAttribute('position').count) / 3;
  }, 0);
}

function expectFills(g: THREE.Group, s: { w: number; d: number; h: number }) {
  const b = new THREE.Box3().setFromObject(g);
  expect(b.min.y).toBeGreaterThanOrEqual(-1e-6);
  expect(b.max.x - b.min.x).toBeGreaterThan(s.w * 0.8);  expect(b.max.x - b.min.x).toBeLessThan(s.w * 1.2 + 0.5);
  expect(b.max.z - b.min.z).toBeGreaterThan(s.d * 0.8);  expect(b.max.z - b.min.z).toBeLessThan(s.d * 1.2 + 0.5);
  expect(b.max.y).toBeGreaterThan(s.h * 0.8);            expect(b.max.y).toBeLessThan(s.h * 1.2 + 0.5);
}

describe('shape builders', () => {
  it.each(DONE_KINDS)('%s fills its box and faces +x', (kind) => {
    const g = BUILDERS[kind](SIZES, mats);
    const b = new THREE.Box3().setFromObject(g);
    expect(b.min.y).toBeGreaterThanOrEqual(-1e-6);
    expect(b.max.x - b.min.x).toBeGreaterThan(SIZES.w * 0.8);  expect(b.max.x - b.min.x).toBeLessThan(SIZES.w * 1.2 + 0.5);
    expect(b.max.z - b.min.z).toBeGreaterThan(SIZES.d * 0.8);  expect(b.max.z - b.min.z).toBeLessThan(SIZES.d * 1.2 + 0.5);
    expect(b.max.y).toBeGreaterThan(SIZES.h * 0.8);            expect(b.max.y).toBeLessThan(SIZES.h * 1.2 + 0.5);
    let meshes = 0; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes++; });
    expect(meshes).toBeGreaterThan(0);
  });

  it.each(DONE_KINDS)('%s has no fixed size: it fills a tiny box and a big one', (kind) => {
    for (const s of [{ w: 2.4, d: 1.6, h: 1.1 }, { w: 21, d: 16, h: 13.5 }]) expectFills(BUILDERS[kind](s, mats), s);
  });

  it.each(DONE_KINDS)('%s is centred on its footprint', (kind) => {
    const b = new THREE.Box3().setFromObject(BUILDERS[kind](SIZES, mats));
    expect(Math.abs(b.min.x + b.max.x) / 2).toBeLessThan(SIZES.w * 0.1);
    expect(Math.abs(b.min.z + b.max.z) / 2).toBeLessThan(SIZES.d * 0.1);
  });

  it.each(DONE_KINDS)('%s uses only the shared materials', (kind) => {
    const shared = new Set<unknown>(Object.values(mats));
    for (const mesh of meshesOf(BUILDERS[kind](SIZES, mats))) {
      for (const mat of ([] as THREE.Material[]).concat(mesh.material)) expect(shared.has(mat)).toBe(true);
    }
  });

  it.each(SOCKET_KINDS)('%s stays under 2000 triangles', (kind) => {
    expect(triangles(BUILDERS[kind](SIZES, mats))).toBeLessThan(2000);
  });

  it.each(SMALL_KINDS)('%s stays under 500 triangles', (kind) => {
    expect(triangles(BUILDERS[kind](SIZES, mats))).toBeLessThan(500);
  });

  /*
   * Rays along x through the middle of the face. The shared materials draw front faces only, and the raycaster
   * skips back faces the same way, so a ray that finds nothing is a line of sight straight through the part.
   */
  it.each(FRONT_OPENING)('%s cannot be seen through, and its opening is on the +x face', (kind) => {
    const g = BUILDERS[kind](SIZES, mats);
    g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g);
    const ray = new THREE.Raycaster();
    /** How far in from the face it starts at a ray along x first meets the part. */
    const depth = (y: number, z: number, from: 1 | -1) => {
      ray.set(new THREE.Vector3(from * 50, y, z), new THREE.Vector3(-from, 0, 0));
      const hit = ray.intersectObject(g, true)[0];
      expect(hit, `ray from ${from > 0 ? 'the front' : 'the back'} at y ${y.toFixed(2)}, z ${z.toFixed(2)}`).toBeDefined();
      return from > 0 ? b.max.x - hit!.point.x : hit!.point.x - b.min.x;
    };
    let deepest = { front: 0, back: 0 };
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
      const y = SIZES.h * (0.2 + 0.06 * i);
      const z = SIZES.d * (-0.3 + 0.06 * j);
      const front = depth(y, z, 1);
      const back = depth(y, z, -1);
      if (front > deepest.front) deepest = { front, back };
    }
    // Somewhere the front goes deep into the part, and right behind that spot the back is closed.
    expect(deepest.front).toBeGreaterThan(SIZES.w * 0.15);
    expect(deepest.back).toBeLessThan(SIZES.w * 0.15);
  });
});
