import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { SHAPE_KINDS, type ShapeKind } from '../../src/schema/board';
import { makeMaterials } from '../../src/viewer/materials';
import { BUILDERS } from '../../src/viewer/shapes';
import { DARK_INK, labelTexture } from '../../src/viewer/shapes/common';

/** Sockets: a shell with its opening on the +x face. */
export const SOCKET_KINDS = [
  'usb-micro', 'usb-mini', 'usb-b', 'usb-c', 'usb-a', 'usb-a-stack', 'barrel-jack', 'hdmi', 'hdmi-mini', 'hdmi-micro',
  'rj45', 'audio-jack', 'microsd', 'fpc', 'jst', 'ufl', 'sma', 'vga', 'jumper',
] as const satisfies readonly ShapeKind[];
/** Small passive parts. */
export const SMALL_KINDS = [
  'crystal', 'crystal-smd', 'capacitor-can', 'capacitor', 'inductor', 'diode', 'fuse', 'box',
] as const satisfies readonly ShapeKind[];
/** Chips and modules. */
export const CHIP_KINDS = [
  'chip', 'chip-leaded', 'chip-soic', 'chip-dip', 'chip-lid', 'module', 'can', 'antenna', 'regulator',
] as const satisfies readonly ShapeKind[];
/** Things you touch, see or hear. */
export const UI_KINDS = [
  'button', 'button-side', 'switch', 'led', 'led-rgb', 'display', 'seven-segment', 'speaker', 'microphone', 'camera', 'pad',
] as const satisfies readonly ShapeKind[];
/** Every kind with a real builder. */
export const DONE_KINDS: readonly ShapeKind[] = [...SOCKET_KINDS, ...SMALL_KINDS, ...CHIP_KINDS, ...UI_KINDS];

/** A plugged-from-the-front socket; `ufl` is plugged from above and `jumper` has no opening. */
const FRONT_OPENING = SOCKET_KINDS.filter((k) => k !== 'ufl' && k !== 'jumper');
/** Lie flat on the board face, whatever height they are given: exempt from the height check only. */
const FLAT: readonly ShapeKind[] = ['antenna', 'pad'];
/** Parts a board carries many of, held to the small-part budget. */
const SMALL_BUDGET: readonly ShapeKind[] = [...SMALL_KINDS, 'led', 'led-rgb', 'pad', 'button', 'button-side', 'switch', 'microphone'];
/** Everything else is held to the whole-part budget. */
const PART_BUDGET = DONE_KINDS.filter((k) => !SMALL_BUDGET.includes(k));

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

function expectFills(g: THREE.Group, s: { w: number; d: number; h: number }, kind: ShapeKind) {
  const b = new THREE.Box3().setFromObject(g);
  expect(b.min.y).toBeGreaterThanOrEqual(-1e-6);
  expect(b.max.x - b.min.x).toBeGreaterThan(s.w * 0.8);  expect(b.max.x - b.min.x).toBeLessThan(s.w * 1.2 + 0.5);
  expect(b.max.z - b.min.z).toBeGreaterThan(s.d * 0.8);  expect(b.max.z - b.min.z).toBeLessThan(s.d * 1.2 + 0.5);
  if (!FLAT.includes(kind)) expect(b.max.y).toBeGreaterThan(s.h * 0.8);
  expect(b.max.y).toBeLessThan(s.h * 1.2 + 0.5);
}

describe('shape builders', () => {
  it('has a real builder for every shape name', () => {
    expect(DONE_KINDS.slice().sort()).toEqual(SHAPE_KINDS.slice().sort());
    // No name falls back to another name's builder.
    expect(new Set(SHAPE_KINDS.map((k) => BUILDERS[k])).size).toBe(SHAPE_KINDS.length);
  });

  it.each(DONE_KINDS)('%s fills its box and faces +x', (kind) => {
    const g = BUILDERS[kind](SIZES, mats);
    const b = new THREE.Box3().setFromObject(g);
    expect(b.min.y).toBeGreaterThanOrEqual(-1e-6);
    expect(b.max.x - b.min.x).toBeGreaterThan(SIZES.w * 0.8);  expect(b.max.x - b.min.x).toBeLessThan(SIZES.w * 1.2 + 0.5);
    expect(b.max.z - b.min.z).toBeGreaterThan(SIZES.d * 0.8);  expect(b.max.z - b.min.z).toBeLessThan(SIZES.d * 1.2 + 0.5);
    if (!FLAT.includes(kind)) expect(b.max.y).toBeGreaterThan(SIZES.h * 0.8);
    expect(b.max.y).toBeLessThan(SIZES.h * 1.2 + 0.5);
    let meshes = 0; g.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes++; });
    expect(meshes).toBeGreaterThan(0);
  });

  it.each(DONE_KINDS)('%s has no fixed size: it fills a tiny box and a big one', (kind) => {
    for (const s of [{ w: 2.4, d: 1.6, h: 1.1 }, { w: 21, d: 16, h: 13.5 }]) expectFills(BUILDERS[kind](s, mats), s, kind);
  });

  it.each(FLAT)('%s lies flat on the board face whatever height it is given', (kind) => {
    for (const h of [0, 0.035, 4]) {
      const b = new THREE.Box3().setFromObject(BUILDERS[kind]({ ...SIZES, h }, mats));
      expect(b.min.y).toBeGreaterThanOrEqual(-1e-6);
      expect(b.max.y).toBeGreaterThan(0);
      expect(b.max.y).toBeLessThan(0.1);
    }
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

  it.each(PART_BUDGET)('%s stays under 2000 triangles', (kind) => {
    expect(triangles(BUILDERS[kind](SIZES, mats))).toBeLessThan(2000);
  });

  it.each(SMALL_BUDGET)('%s stays under 500 triangles', (kind) => {
    expect(triangles(BUILDERS[kind](SIZES, mats))).toBeLessThan(500);
  });

  it.each(['chip', 'chip-leaded', 'chip-soic', 'chip-lid'] as const)('%s keeps to the budget at a big size', (kind) => {
    // Legs and pads are counted from the size, so a big package must not grow past the budget.
    expect(triangles(BUILDERS[kind]({ w: 28, d: 28, h: 3 }, mats))).toBeLessThan(2000);
  });

  it.each(['led', 'led-rgb'] as const)('%s shows its light through the shared lens', (kind) => {
    expect(meshesOf(BUILDERS[kind](SIZES, mats)).some((mesh) => mesh.material === mats.lens)).toBe(true);
  });

  it.each(['display', 'camera'] as const)('%s has glass on top', (kind) => {
    const glass = meshesOf(BUILDERS[kind](SIZES, mats)).filter((mesh) => mesh.material === mats.glass);
    expect(glass.length).toBeGreaterThan(0);
    const top = Math.max(...glass.map((mesh) => new THREE.Box3().setFromObject(mesh).max.y));
    expect(top).toBeGreaterThan(SIZES.h * 0.9);
  });

  it('button-side has its cap on the +x face', () => {
    const g = BUILDERS['button-side'](SIZES, mats);
    g.updateMatrixWorld(true);
    const reach = (z: number) => {
      const ray = new THREE.Raycaster(new THREE.Vector3(50, SIZES.h / 2, z), new THREE.Vector3(-1, 0, 0));
      return ray.intersectObject(g, true)[0]!.point.x;
    };
    // The cap in the middle of the face stands out further than the body beside it.
    expect(reach(0)).toBeGreaterThan(reach(SIZES.d * 0.45) + SIZES.w * 0.05);
  });

  it('speaker has an open sound hole whose wall faces into it', () => {
    const g = BUILDERS.speaker(SIZES, mats);
    g.updateMatrixWorld(true);
    // Straight down the middle, the first thing met is the bottom of the hole, well below the top.
    const down = new THREE.Raycaster(new THREE.Vector3(0, 50, 0), new THREE.Vector3(0, -1, 0)).intersectObject(g, true)[0]!;
    expect(down.point.y).toBeLessThan(SIZES.h * 0.8);
    // From inside the hole, sideways: front-side raycasting only meets a wall that faces the ray.
    const side = new THREE.Raycaster(new THREE.Vector3(0, SIZES.h * 0.75, 0), new THREE.Vector3(1, 0, 0)).intersectObject(g, true)[0];
    expect(side).toBeDefined();
    expect(side!.point.x).toBeLessThan(SIZES.w * 0.2);
  });

  it.each([SIZES, { w: 25.5, d: 18, h: 0.8 }])('module carries its own printed antenna on the +x quarter of its top (%o)', (s) => {
    const parts = meshesOf(BUILDERS.module(s, mats)).map((mesh) => ({ mesh, b: new THREE.Box3().setFromObject(mesh) }));
    const onTop = parts.filter(({ b }) => b.min.y >= s.h - 1e-6);
    expect(onTop).toHaveLength(1);
    const antenna = onTop[0]!.b;
    expect(antenna.max.y - antenna.min.y).toBeLessThan(0.05);
    expect(antenna.min.x).toBeGreaterThan(s.w / 2 - s.w * 0.3);
    expect(antenna.max.x).toBeLessThanOrEqual(s.w / 2);
    expect(antenna.max.z - antenna.min.z).toBeGreaterThan(s.d * 0.6);
    // The castellated pads stay off the antenna end, which the can leaves uncovered.
    const pads = parts.filter(({ mesh, b }) => mesh.material === mats.padGold && b.min.y < s.h - 1e-6);
    expect(pads.length).toBeGreaterThan(0);
    for (const { b } of pads) expect(b.max.x).toBeLessThan(s.w / 4);
  });

  it('seven-segment draws as many digits as `digits` says, else as many as its size holds', () => {
    // Eight boxes a digit (seven segments and a point), 12 triangles a box, merged into the last mesh.
    const digitsOf = (s: { w: number; d: number; h: number; digits?: number }) => {
      const geo = meshesOf(BUILDERS['seven-segment'](s, mats)).at(-1)!.geometry;
      return (geo.index ? geo.index.count : geo.getAttribute('position').count) / 3 / (8 * 12);
    };
    // The Basys 3's display (boards/basys-3): four digits, which its size alone would count as five.
    const basys = { w: 32.84, d: 10.19, h: 7 };
    expect(digitsOf(basys)).toBe(5);
    expect(digitsOf({ ...basys, digits: 4 })).toBe(4);
    expect(digitsOf({ ...basys, digits: 1 })).toBe(1);
  });

  it('antenna takes a tap anywhere in its outline, between its traces too', () => {
    const s = { w: 6, d: 4, h: 0.03 };
    const g = BUILDERS.antenna(s, mats);
    g.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) {
      const x = (i / 10 - 0.5) * s.w;
      const z = (j / 10 - 0.5) * s.d;
      ray.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
      expect(ray.intersectObject(g, true).length, `at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(0);
    }
  });

  it('switch has a slot along x for its slider', () => {
    const g = BUILDERS.switch(SIZES, mats);
    const top = meshesOf(g).map((mesh) => new THREE.Box3().setFromObject(mesh)).sort((a, b) => b.max.y - a.max.y)[0]!;
    // The slider is the highest thing, and it sits off-centre along x: it has somewhere to move to.
    expect(Math.abs(top.min.x + top.max.x) / 2).toBeGreaterThan(SIZES.w * 0.05);
    expect(Math.abs(top.min.z + top.max.z) / 2).toBeLessThan(1e-6);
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

/** Just enough of a browser canvas for the label helper to draw on. */
function fakeDocument() {
  const drawn: string[] = [];
  const inks: string[] = [];
  const ctx = {
    font: '', fillStyle: '', textAlign: '', textBaseline: '',
    clearRect() {}, save() {}, restore() {}, translate() {},
    fillText(t: string) { drawn.push(t); inks.push(this.fillStyle); },
    measureText(t: string) { return { width: t.length * (Number(/(\d+(\.\d+)?)px/.exec(this.font)?.[1]) || 10) * 0.6 }; },
  };
  return { drawn, inks, document: { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) } };
}

/** Kinds that print their `label` on a flat top. */
const LABELLED = [
  'chip', 'chip-leaded', 'chip-soic', 'chip-dip', 'chip-lid', 'module', 'can', 'regulator', 'display', 'box',
] as const satisfies readonly ShapeKind[];
/** Kinds whose label lies on metal, and so is printed in dark ink rather than the silk colour. */
const ON_METAL: readonly ShapeKind[] = ['can', 'chip-lid'];

describe('printed labels', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('labelTexture gives null where there is no canvas, as in Node', () => {
    expect(labelTexture('ESP32', 10, 4, '#FFFFFF')).toBeNull();
  });

  it.each(LABELLED)('%s builds without its label where there is no canvas', (kind) => {
    const plain = meshesOf(BUILDERS[kind](SIZES, mats)).length;
    expect(meshesOf(BUILDERS[kind]({ ...SIZES, label: 'ESP32' }, mats))).toHaveLength(plain);
  });

  it('labelTexture draws the text in sRGB at about 24 px per mm, never over 1024 px', () => {
    const fake = fakeDocument();
    vi.stubGlobal('document', fake.document);
    const tex = labelTexture('ESP32', 10, 4, '#FFFFFF')!;
    expect(tex).toBeInstanceOf(THREE.CanvasTexture);
    expect(tex.colorSpace).toBe(THREE.SRGBColorSpace);
    expect([tex.image.width, tex.image.height]).toEqual([240, 96]);
    expect(fake.drawn).toEqual(['ESP32']);
    const big = labelTexture('X', 80, 20, '#FFFFFF')!;
    expect([big.image.width, big.image.height]).toEqual([1024, 256]);
  });

  it.each(LABELLED)('%s prints its label flat on its top where there is a canvas', (kind) => {
    vi.stubGlobal('document', fakeDocument().document);
    const plain = meshesOf(BUILDERS[kind](SIZES, mats));
    const g = BUILDERS[kind]({ ...SIZES, label: 'ESP32' }, mats);
    const labels = meshesOf(g).filter((mesh) => (mesh.material as THREE.MeshStandardMaterial).map instanceof THREE.CanvasTexture);
    expect(meshesOf(g)).toHaveLength(plain.length + 1);
    expect(labels).toHaveLength(1);
    const b = new THREE.Box3().setFromObject(labels[0]!);
    expect(b.max.y - b.min.y).toBeLessThan(1e-6);
    expect(b.min.y).toBeGreaterThan(SIZES.h * 0.75);
    expect(b.max.y).toBeCloseTo(new THREE.Box3().setFromObject(g).max.y, 1);
    expect(b.max.x).toBeLessThanOrEqual(SIZES.w / 2);
    expect(b.max.z).toBeLessThanOrEqual(SIZES.d / 2);
    // Its material is the label's own, named so the viewer can dispose of it and its texture.
    expect((labels[0]!.material as THREE.Material).name).toBe('label');
  });

  it.each(LABELLED)('%s prints in dark ink on metal and in the silk colour on anything else', (kind) => {
    const fake = fakeDocument();
    vi.stubGlobal('document', fake.document);
    BUILDERS[kind]({ ...SIZES, label: 'ESP32' }, mats);
    expect(fake.inks).toEqual([ON_METAL.includes(kind) ? DARK_INK : `#${mats.silk.color.getHexString()}`]);
  });
});
