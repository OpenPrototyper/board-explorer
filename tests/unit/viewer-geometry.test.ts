import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { KEY } from '../../src/lib/key';
import type { VShape } from '../../src/lib/viewer-model';
import { box, cylinder, roundedRect, slab, tube } from '../../src/viewer/geometry';
import { makeMaterials } from '../../src/viewer/materials';
import { placeShape } from '../../src/viewer/place';

type V3 = [number, number, number];

function expectVec(v: THREE.Vector3, want: V3) {
  expect(v.x).toBeCloseTo(want[0], 6);
  expect(v.y).toBeCloseTo(want[1], 6);
  expect(v.z).toBeCloseTo(want[2], 6);
}

function expectBounds(g: THREE.BufferGeometry, min: V3, max: V3) {
  g.computeBoundingBox();
  expectVec(g.boundingBox!.min, min);
  expectVec(g.boundingBox!.max, max);
}

describe('geometry helpers', () => {
  it('slab stands on y = 0, centred on its footprint', () => {
    expectBounds(slab(4, 2, 3), [-2, 0, -1], [2, 3, 1]);
  });

  it('a rounded, bevelled slab keeps the same outside size', () => {
    expectBounds(slab(4, 2, 3, 0.5, 0.2), [-2, 0, -1], [2, 3, 1]);
  });

  it('a coarser slab keeps the same outside size with fewer triangles', () => {
    const fine = slab(4, 2, 3, 0.5, 0.2);
    const coarse = slab(4, 2, 3, 0.5, 0.2, 2);
    expectBounds(coarse, [-2, 0, -1], [2, 3, 1]);
    expect(coarse.getAttribute('position').count).toBeLessThan(fine.getAttribute('position').count / 2);
  });

  it('box stands on y = 0, centred on its footprint', () => {
    expectBounds(box(4, 2, 3), [-2, 0, -1], [2, 3, 1]);
  });

  it('cylinder stands on y = 0 with its axis up', () => {
    expectBounds(cylinder(1, 2), [-1, 0, -1], [1, 2, 1]);
  });

  it('roundedRect is centred and clamps a radius too big for it', () => {
    for (const r of [0, 0.5, 10]) {
      const pts = roundedRect(4, 2, r).getPoints();
      expect(pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
      const b = new THREE.Box2().setFromPoints(pts);
      expect(b.min.x).toBeCloseTo(-2, 6);
      expect(b.max.x).toBeCloseTo(2, 6);
      expect(b.min.y).toBeCloseTo(-1, 6);
      expect(b.max.y).toBeCloseTo(1, 6);
    }
  });

  it('tube runs along x, keeps the shape\'s y, and leaves its outer shape untouched', () => {
    const outer = roundedRect(9, 3, 1);
    const g = tube(outer, roundedRect(8.4, 2.4, 0.8), 7);
    expectBounds(g, [-3.5, -1.5, -4.5], [3.5, 1.5, 4.5]);
    expect(outer.holes).toHaveLength(0);
  });

  it('tube cross-section is drawn as seen from in front: the shape\'s x runs along -z', () => {
    const rect = (x0: number, y0: number, x1: number, y1: number) => new THREE.Shape([0, 1, 2, 3].map((i) =>
      new THREE.Vector2(i === 1 || i === 2 ? x1 : x0, i >= 2 ? y1 : y0)));
    expectBounds(tube(rect(0, 0, 2, 1), rect(0.5, 0.25, 1.5, 0.75), 4), [-2, 0, -2], [2, 1, 0]);
  });

  it('tube gives the same solid whichever way the caller winds its outer and hole', () => {
    /** Signed volume of a closed mesh: positive when every face points outward. */
    const signedVolume = (g: THREE.BufferGeometry) => {
      const p = g.getAttribute('position');
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      const tri = (i: number, j: number, k: number) => {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, j); c.fromBufferAttribute(p, k);
        return a.dot(b.clone().cross(c)) / 6;
      };
      let v = 0;
      const idx = g.getIndex();
      if (idx) for (let i = 0; i < idx.count; i += 3) v += tri(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
      else for (let i = 0; i < p.count; i += 3) v += tri(i, i + 1, i + 2);
      return v;
    };
    const wound = (s: THREE.Shape, clockwise: boolean) => {
      const pts = s.getPoints(6);
      if (THREE.ShapeUtils.isClockWise(pts) !== clockwise) pts.reverse();
      return new THREE.Shape(pts);
    };
    for (const r of [0, 0.6]) {
      const ccwOuter = roundedRect(9, 3, r);
      const ccwHole = roundedRect(8, 2, r);
      const want = signedVolume(tube(ccwOuter, wound(ccwHole, true), 7));
      if (r === 0) expect(want).toBeCloseTo((9 * 3 - 8 * 2) * 7, 6);
      for (const outerCw of [false, true]) for (const holeCw of [false, true]) {
        const outer = wound(ccwOuter, outerCw);
        const hole = wound(ccwHole, holeCw);
        const before = outer.getPoints(6).map((q) => q.toArray());
        expect(signedVolume(tube(outer, hole, 7))).toBeCloseTo(want, 6);
        expect(outer.getPoints(6).map((q) => q.toArray())).toEqual(before);
        expect(outer.holes).toHaveLength(0);
      }
    }
  });
});

describe('placeShape', () => {
  const T = 1.6;
  const FRONT: Record<VShape['rot'], V3> = { 0: [1, 0, 0], 90: [0, 0, 1], 180: [-1, 0, 0], 270: [0, 0, -1] };
  const CASES = (['top', 'bottom'] as const).flatMap((face) => ([0, 90, 180, 270] as const).map((rot) => ({ face, rot })));

  /** A builder's group: a 4 x 2 x 3 block with a marker child at its front, local (1, 0, 0). */
  function place(face: VShape['face'], rot: VShape['rot']) {
    const s: VShape = Object.freeze({ kind: 'box', x: 5, z: -3, w: 4, d: 2, h: 3, rot, face });
    const part = new THREE.Group();
    part.add(new THREE.Mesh(box(s.w, s.d, s.h)));
    const front = new THREE.Object3D();
    front.position.set(1, 0, 0);
    part.add(front);
    const holder = placeShape(part, s, T);
    holder.updateMatrixWorld(true);
    return { s, part, front, holder };
  }
  const worldPos = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
  const worldDir = (o: THREE.Object3D, local: V3) => new THREE.Vector3(...local).transformDirection(o.matrixWorld);

  it.each(CASES)('$face face, rot $rot: the front points the way rot says', ({ face, rot }) => {
    const { front, holder } = place(face, rot);
    expectVec(worldPos(front).sub(worldPos(holder)), FRONT[rot]);
  });

  it.each(CASES)('$face face, rot $rot: stands on the board or hangs below it, at its own x and z', ({ face, rot }) => {
    const { s, part, holder } = place(face, rot);
    const bottom = face === 'bottom';
    expect(holder.children).toContain(part);
    expectVec(worldPos(holder), [s.x, bottom ? -T : 0, s.z]);
    expectVec(worldDir(part, [0, 1, 0]), [0, bottom ? -1 : 1, 0]);
    const b = new THREE.Box3().setFromObject(holder);
    const turned = rot === 90 || rot === 270;
    expectVec(b.min, [s.x - (turned ? s.d : s.w) / 2, bottom ? -T - s.h : 0, s.z - (turned ? s.w : s.d) / 2]);
    expectVec(b.max, [s.x + (turned ? s.d : s.w) / 2, bottom ? -T : s.h, s.z + (turned ? s.w : s.d) / 2]);
  });

  it.each(CASES)('$face face, rot $rot: a marking on its top reads unmirrored from the side it faces', ({ face, rot }) => {
    const { part } = place(face, rot);
    // A canvas texture laid on the top face reads with its right along local +x and its up along local -z.
    // Text reads unmirrored to a viewer on the side that right x up points to: above for top, below for bottom.
    const right = worldDir(part, [1, 0, 0]);
    const up = worldDir(part, [0, 0, -1]);
    expectVec(right.clone().cross(up), [0, face === 'bottom' ? -1 : 1, 0]);
    expect(part.matrixWorld.determinant()).toBeCloseTo(1, 6);
  });
});

describe('makeMaterials', () => {
  const appearance = { mask: '#1B2333', silk: '#FFFFFF', pad: '#C3CBD8' };
  const theme = { stage: '#16233B', text: '#E9EDF5', highlight: '#F4EFB6' };

  it('takes the board and theme colours as sRGB', () => {
    const m = makeMaterials(appearance, theme);
    expect(m.mask.color.getHexString()).toBe('1b2333');
    expect(m.silk.color.getHexString()).toBe('ffffff');
    expect(m.pad.color.getHexString()).toBe('c3cbd8');
    expect(m.highlight.color.getHexString()).toBe('f4efb6');
  });

  it('gives each colour-key entry its exact colour, cached per category and warning', () => {
    const m = makeMaterials(appearance, theme);
    for (const k of KEY) {
      expect(m.keyColour(k.id).color.getHexString()).toBe(k.color.slice(1).toLowerCase());
      expect(m.keyColour(k.id, 'careful').color.getHexString()).toBe(k.color.slice(1).toLowerCase());
    }
    expect(m.keyColour('power')).toBe(m.keyColour('power'));
    expect(m.keyColour('power', 'careful')).toBe(m.keyColour('power', 'careful'));
    expect(m.keyColour('power', 'careful')).not.toBe(m.keyColour('power'));
    // A Do not use pin's dashed ring is drawn in the silk colour, as on the flat pinout.
    expect(m.keyColour('digital', 'do-not-use').color.getHexString()).toBe('ffffff');
  });

  it('gives control and nc the same light neutral, outside the key', () => {
    const m = makeMaterials(appearance, theme);
    const plain = m.keyColour('control').color.getHexString();
    expect(m.keyColour('nc').color.getHexString()).toBe(plain);
    expect(KEY.map((k) => k.color.slice(1).toLowerCase())).not.toContain(plain);
    expect(m.keyColour('control').color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace).l).toBeGreaterThan(0.8);
  });
});
