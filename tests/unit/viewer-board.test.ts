import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { boardSchema, HEADER_STYLES, SHAPE_KINDS, type HeaderStyle } from '../../src/schema/board';
import { validateBoard } from '../../src/schema/validate';
import { viewerModel, type VHeader, type ViewerModel } from '../../src/lib/viewer-model';
import { makeMaterials } from '../../src/viewer/materials';
import { buildBoard, facePrint, outlineShape } from '../../src/viewer/board-mesh';
import { buildHeaders } from '../../src/viewer/headers';
import { pinPosition } from '../../src/lib/pins';
import { ctx, loadBoardFrom, loadBoards } from './helpers';

const everything = () => viewerModel(loadBoardFrom('tests/fixtures/boards/zz-test-everything'));
const esp = () => viewerModel(loadBoardFrom('boards/esp32-devkitc-v4'));
const appearance = { mask: '#1B2333', silk: '#FFFFFF', pad: '#C3CBD8' };
const mats = makeMaterials(appearance, { stage: '#16233B', text: '#E9EDF5', highlight: '#F4EFB6' });
const T = 1.6;

function meshesOf(o: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  o.traverse((x) => { if ((x as THREE.Mesh).isMesh) out.push(x as THREE.Mesh); });
  return out;
}

/** The world box of the meshes under `o` drawn in `mat`. */
function boxOf(o: THREE.Object3D, mat: THREE.Material): THREE.Box3 {
  o.updateMatrixWorld(true);
  const b = new THREE.Box3();
  for (const mesh of meshesOf(o)) if (mesh.material === mat) b.union(new THREE.Box3().setFromObject(mesh));
  return b;
}

function worldOf(o: THREE.Object3D): THREE.Vector3 {
  o.updateWorldMatrix(true, false);
  return o.getWorldPosition(new THREE.Vector3());
}

/** A 60 by 30 board carrying only the given headers. */
function model(headers: VHeader[], over: Partial<ViewerModel> = {}): ViewerModel {
  return {
    id: 'm', name: 'M', size: { x: 60, z: 30, t: T }, outline: { type: 'rounded-rect', radius: 2 }, holes: [],
    appearance, headers, parts: [], ...over,
  };
}

/**
 * n pins along the axis (x unless given), centred, the first row `z0` across it; a second row steps toward the board
 * centre (zigzag order).
 */
function header(style: HeaderStyle, o: { n?: number; rows?: 1 | 2; pitch?: number; z0?: number; face?: 'top' | 'bottom'; span?: number; axis?: 'x' | 'z' } = {}): VHeader {
  const { n = 5, rows = 1, pitch = 2.54, z0 = 12.7, face = 'top', span = 1, axis = 'x' } = o;
  const along = rows === 2 ? n / 2 : n;
  const a0 = -((along - 1) * pitch * span) / 2;
  const pins = Array.from({ length: n }, (_, i) => {
    const k = rows === 2 ? Math.floor(i / 2) : i;
    const row = (rows === 2 ? i % 2 : 0) as 0 | 1;
    const a = a0 + k * pitch * span;
    const c = z0 - Math.sign(z0) * row * pitch;
    return {
      id: `p${i + 1}`, headerId: 'h', no: i + 1, ...(axis === 'x' ? { x: a, z: c } : { x: c, z: a }), row, span,
      name: `P${i + 1}`, category: 'digital' as const,
    };
  });
  return { id: 'h', label: 'H', axis, style, face, rows, pitch, rowPitch: pitch, pins };
}

describe('buildHeaders on the fixture with every arrangement', () => {
  it('gives every pin one marker and one target, each target naming its pin', () => {
    const m = everything();
    const { pins } = buildHeaders(m, mats);
    const all = m.headers.flatMap((h) => h.pins);
    expect(pins.size).toBe(all.length);
    const ids = [...pins.values()].map((p) => p.target.userData.pinId as string);
    expect(new Set(ids).size).toBe(all.length);
    for (const [id, p] of pins) {
      expect(p.target.userData.pinId).toBe(id);
      expect(p.marker.isMesh).toBe(true);
    }
  });

  it('puts each marker over its pin, and the underside header\'s below the board', () => {
    const m = everything();
    const { group, pins } = buildHeaders(m, mats);
    group.updateMatrixWorld(true);
    for (const h of m.headers) {
      for (const pin of h.pins) {
        const at = worldOf(pins.get(pin.id)!.marker);
        expect(Math.abs(at.x - pin.x)).toBeLessThan(1e-6);
        expect(Math.abs(at.z - pin.z)).toBeLessThan(1e-6);
        if (h.face === 'bottom') expect(at.y).toBeLessThan(-m.size.t);
        else expect(at.y).toBeGreaterThan(0);
      }
    }
  });

  it('keeps neighbouring markers apart', () => {
    for (const m of [everything(), esp()]) {
      const { group, pins } = buildHeaders(m, mats);
      group.updateMatrixWorld(true);
      for (const h of m.headers) {
        const boxes = h.pins.map((p) => new THREE.Box3().setFromObject(pins.get(p.id)!.marker));
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          expect(boxes[i]!.intersectsBox(boxes[j]!), `${h.pins[i]!.id} and ${h.pins[j]!.id}`).toBe(false);
        }
      }
    }
  });

  it('anchors pop-ups at the pin, on the side its marker faces', () => {
    const m = everything();
    const { group, pins } = buildHeaders(m, mats);
    group.updateMatrixWorld(true);
    for (const h of m.headers) for (const pin of h.pins) {
      const p = pins.get(pin.id)!;
      const y = worldOf(p.marker).y;
      expect(p.top.x).toBeCloseTo(pin.x, 6);
      expect(p.top.z).toBeCloseTo(pin.z, 6);
      if (h.face === 'bottom') expect(p.top.y).toBeLessThanOrEqual(y + 1e-9);
      else expect(p.top.y).toBeGreaterThanOrEqual(y - 1e-9);
    }
    // A male-up pin's pop-up sits at the pin's tip.
    expect(pins.get('j3-1')!.top.y).toBeCloseTo(8.5, 3);
  });
});

describe('buildHeaders on every board', () => {
  it('puts each pin marker over the x and z the board data gives its pin (socket headers may sit higher)', () => {
    for (const board of loadBoards()) {
      const { group, pins } = buildHeaders(viewerModel(board), mats);
      group.updateMatrixWorld(true);
      for (const h of board.headers) {
        h.pins.forEach((p, i) => {
          const want = pinPosition(h, i);
          const at = worldOf(pins.get(p.id)!.marker);
          expect(Math.abs(at.x - want.x), `${board.id} ${p.id} x`).toBeLessThan(1e-6);
          expect(Math.abs(at.z - want.z), `${board.id} ${p.id} z`).toBeLessThan(1e-6);
        });
      }
    }
  });
});

describe('pin markers', () => {
  /** Rays straight down (or up) through points around a marker's ring: how many of them hit it. */
  function ringHits(marker: THREE.Mesh, radius: number, down: boolean): number {
    marker.updateMatrixWorld(true);
    const at = worldOf(marker);
    const ray = new THREE.Raycaster();
    let hits = 0;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ray.set(new THREE.Vector3(at.x + radius * Math.cos(a), at.y + (down ? 5 : -5), at.z + radius * Math.sin(a)), new THREE.Vector3(0, down ? -1 : 1, 0));
      if (ray.intersectObject(marker, false).length > 0) hits++;
    }
    return hits;
  }

  it('colours each marker by the colour key; Careful adds a yellow outer ring; Do not use is a dashed ring in the silk colour', () => {
    const m = esp();
    const { pins } = buildHeaders(m, mats);
    const all = m.headers.flatMap((h) => h.pins);
    expect(all.some((p) => p.warning === 'careful')).toBe(true);
    expect(all.some((p) => p.warning === 'do-not-use')).toBe(true);
    expect(all.some((p) => p.category === 'control')).toBe(true);
    for (const pin of all) {
      const { marker } = pins.get(pin.id)!;
      expect(marker.material).toBe(mats.keyColour(pin.category, pin.warning));
      const yellow = meshesOf(marker).filter((x) => x.material === mats.careful);
      expect(yellow).toHaveLength(pin.warning === 'careful' ? 1 : 0);
      // Around the middle of its ring, rays from above meet a solid ring every time and a dashed ring only in places.
      const R = 0.45 * 2.54;
      if (pin.warning === 'do-not-use') {
        expect((marker.material as THREE.MeshStandardMaterial).color.getHexString()).toBe(mats.silk.color.getHexString());
        const hits = ringHits(marker, 0.9 * R, true);
        expect(hits).toBeGreaterThan(8);
        expect(hits).toBeLessThan(40);
      } else {
        expect(ringHits(marker, 0.7 * R, true)).toBe(48);
      }
      // A ring, not a disc: the middle is open, so the pin shows through.
      expect(ringHits(marker, 0.1, true)).toBe(0);
    }
  });

  it('draws a Careful pin\'s yellow ring outside its colour ring, within 0.45 of the pitch', () => {
    const { group, pins } = buildHeaders(esp(), mats);
    group.updateMatrixWorld(true);
    const { marker } = pins.get('io12')!; // Careful
    const yellow = new THREE.Box3().setFromObject(marker.children[0]!);
    marker.geometry.computeBoundingBox();
    const own = marker.geometry.boundingBox!.clone().applyMatrix4(marker.matrixWorld);
    expect(yellow.max.x - yellow.min.x).toBeGreaterThan(own.max.x - own.min.x);
    expect(yellow.max.z - yellow.min.z).toBeGreaterThan(own.max.z - own.min.z);
    expect(yellow.max.x - yellow.min.x).toBeLessThanOrEqual(0.9 * 2.54 + 1e-6);
  });

  it('gives every pin a hidden highlight ring just outside its marker, on its marker\'s face, clear of its neighbours', () => {
    const m = everything();
    const { group, pins } = buildHeaders(m, mats);
    group.updateMatrixWorld(true);
    for (const h of m.headers) for (const pin of h.pins) {
      const { marker, ring } = pins.get(pin.id)!;
      expect(ring.visible).toBe(false);
      expect(ring.material).toBe(mats.highlight);
      expect(ring.name).toBe(`ring:${pin.id}`);
      const s = h.rows === 2 ? Math.min(h.pitch, h.rowPitch) : h.pitch;
      const R = 0.45 * s;
      const out = h.face === 'bottom' ? -1 : 1;
      expect(out * (worldOf(ring).y - worldOf(marker).y)).toBeGreaterThan(0);
      if (pin.span === 1) {
        expect(ringHits(ring, 1.08 * R, out > 0)).toBe(48);
        // Not over the colour ring, and not out to the neighbouring marker, which starts at s - R.
        expect(ringHits(ring, 0.8 * R, out > 0)).toBe(0);
        const b = new THREE.Box3().setFromObject(ring);
        expect(b.max.x - b.min.x).toBeLessThan(2 * (s - R));
      }
    }
  });

  it('hides the whole printed pad under a colour ring, so a gold pad never shows as a yellow ring; dashes lie outside the pad', () => {
    const m = esp();
    const { pins } = buildHeaders(m, mats);
    const pad = facePrint(m, 'top').pads[0]!;
    const drill = pad.drill!;
    const solid = pins.get('io13')!.marker;
    // From the drill's very edge to just inside the pad's edge, a solid ring covers it all the way round.
    for (const r of [drill * 1.001, (drill + pad.r!) / 2, pad.r! * 0.99]) expect(ringHits(solid, r, true), `r ${r}`).toBe(48);
    // A dashed ring leaves the pad bare and runs round outside it.
    const dashed = pins.get('d2')!.marker;
    for (const r of [drill * 1.04, (drill + pad.r!) / 2, pad.r! * 0.99]) expect(ringHits(dashed, r, true), `r ${r}`).toBe(0);
  });

  it('turns an underside marker to face down', () => {
    const { pins } = buildHeaders(everything(), mats);
    const marker = pins.get('tp-1')!.marker;
    const r = 0.45 * 2.54 * 0.7;
    expect(ringHits(marker, r, false)).toBe(48);
  });

  it('stretches the marker of a pin with a span over the whole span', () => {
    const m = everything();
    const { group, pins } = buildHeaders(m, mats);
    group.updateMatrixWorld(true);
    const ring = new THREE.Box3().setFromObject(pins.get('ring0')!.marker);
    const single = new THREE.Box3().setFromObject(pins.get('e1')!.marker);
    // The edge header runs along z at 1.27 mm; ring0 spans 4 pins.
    expect(ring.max.z - ring.min.z).toBeGreaterThan(3 * 1.27);
    expect(ring.max.z - ring.min.z).toBeLessThan(4 * 1.27);
    expect(ring.max.x - ring.min.x).toBeCloseTo(single.max.x - single.min.x, 6);
  });
});

describe('pick targets', () => {
  it('are invisible, at least 2.2 mm across, and overlap a neighbour by at most half', () => {
    for (const m of [everything(), esp()]) {
      const { group, pins } = buildHeaders(m, mats);
      group.updateMatrixWorld(true);
      for (const h of m.headers) {
        const boxes = h.pins.map((p) => {
          const target = pins.get(p.id)!.target as THREE.Mesh;
          const mat = target.material as THREE.MeshBasicMaterial;
          expect(mat.userData.invisible).toBe(true);
          expect(mat.colorWrite).toBe(false);
          expect(mat.depthWrite).toBe(false);
          expect(mat.opacity).toBe(0);
          return new THREE.Box3().setFromObject(target);
        });
        const along = h.axis === 'x' ? 'x' : 'z';
        const across = h.axis === 'x' ? 'z' : 'x';
        boxes.forEach((b) => {
          expect(b.max[along] - b.min[along]).toBeGreaterThanOrEqual(2.2 - 1e-9);
          expect(b.max[across] - b.min[across]).toBeGreaterThanOrEqual(2.2 - 1e-9);
        });
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i]!;
          const b = boxes[j]!;
          const overlap = (k: 'x' | 'z') => Math.max(0, Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]));
          if (overlap('x') > 0 && overlap('z') > 0) {
            const k = overlap('x') < overlap('z') ? 'x' : 'z';
            expect(overlap(k)).toBeLessThanOrEqual(Math.min(a.max[k] - a.min[k], b.max[k] - b.min[k]) / 2 + 1e-9);
          }
        }
      }
    }
  });
});

describe('header styles', () => {
  it.each(HEADER_STYLES)('%s: a 2x20 header is drawn in at most 6 meshes', (style) => {
    const m = model([header(style, { n: 40, rows: 2 })]);
    const { group, pins } = buildHeaders(m, mats);
    const own = group.getObjectByName('header:h');
    expect(own).toBeDefined();
    expect(meshesOf(own!).length).toBeLessThanOrEqual(6);
    expect(pins.size).toBe(40);
  });

  const built = (style: HeaderStyle, o: Parameters<typeof header>[1] = {}) => {
    const m = model([header(style, o)]);
    const out = buildHeaders(m, mats);
    out.group.updateMatrixWorld(true);
    return { ...out, m, own: out.group.getObjectByName('header:h')! };
  };
  const markerY = (pins: ReturnType<typeof buildHeaders>['pins']) => worldOf(pins.get('p1')!.marker).y;

  it('male-down: a black strip under the board, pins down, the marker on the top face', () => {
    const { own, pins } = built('male-down');
    const strip = boxOf(own, mats.plasticBlack);
    expect(strip.max.y).toBeCloseTo(-T, 3);
    expect(strip.min.y).toBeCloseTo(-T - 2.5, 3);
    expect(boxOf(own, mats.padTin).min.y).toBeCloseTo(-T - 8.5, 3);
    expect(markerY(pins)).toBeGreaterThan(0);
    expect(markerY(pins)).toBeLessThan(0.1);
  });

  it('male-up: the strip on top, pins up, the marker on the strip', () => {
    const { own, pins } = built('male-up');
    const strip = boxOf(own, mats.plasticBlack);
    expect(strip.min.y).toBeCloseTo(0, 3);
    expect(strip.max.y).toBeCloseTo(2.5, 3);
    expect(boxOf(own, mats.padTin).max.y).toBeCloseTo(8.5, 3);
    expect(markerY(pins)).toBeGreaterThan(2.5);
    expect(markerY(pins)).toBeLessThan(2.6);
  });

  it('male-both: the strip on top, pins through both faces', () => {
    const { own } = built('male-both');
    expect(boxOf(own, mats.plasticBlack).max.y).toBeCloseTo(2.5, 3);
    const pinsBox = boxOf(own, mats.padTin);
    expect(pinsBox.max.y).toBeCloseTo(8.5, 3);
    expect(pinsBox.min.y).toBeCloseTo(-T - 6, 3);
  });

  it('two-row headers share one strip', () => {
    const { own } = built('male-up', { n: 10, rows: 2 });
    expect(meshesOf(own).filter((x) => x.material === mats.plasticBlack)).toHaveLength(1);
    const strip = boxOf(own, mats.plasticBlack);
    expect(strip.max.z - strip.min.z).toBeGreaterThan(2 * 2.54 - 0.2);
  });

  it('female-up: a socket 8.5 mm tall with a hole over each pin', () => {
    const { own, pins, group } = built('female-up');
    const body = boxOf(own, mats.plasticBlack);
    expect(body.min.y).toBeCloseTo(0, 3);
    expect(body.max.y).toBeCloseTo(8.5, 3);
    expect(markerY(pins)).toBeGreaterThan(8.5);
    const ray = new THREE.Raycaster();
    const down = (x: number) => {
      ray.set(new THREE.Vector3(x, 30, 12.7), new THREE.Vector3(0, -1, 0));
      return ray.intersectObject(own, true)[0]!.point.y;
    };
    const x0 = -2 * 2.54;
    expect(down(x0)).toBeLessThan(8.5 - 1);
    expect(down(x0 + 2.54 / 2)).toBeCloseTo(8.5, 3);
    expect(group).toBeDefined();
  });

  it('female-side: a socket lying on the board, opening toward the nearest edge', () => {
    const { own, pins } = built('female-side');
    const body = boxOf(own, mats.plasticBlack);
    // The pins are at z 12.7, 2.3 mm from the +z edge: the socket runs from just behind them toward +z.
    expect(body.min.z).toBeGreaterThan(12.7 - 2);
    expect(body.max.z).toBeGreaterThan(12.7 + 5);
    expect(body.max.y).toBeLessThan(3);
    expect(markerY(pins)).toBeGreaterThan(body.max.y);
    const ray = new THREE.Raycaster();
    const fromEdge = (x: number) => {
      ray.set(new THREE.Vector3(x, body.max.y / 2, 50), new THREE.Vector3(0, 0, -1));
      return ray.intersectObject(own, true)[0]!.point.z;
    };
    const x0 = -2 * 2.54;
    expect(fromEdge(x0)).toBeLessThan(body.max.z - 1);
    expect(fromEdge(x0 + 2.54 / 2)).toBeCloseTo(body.max.z, 3);
  });

  it('male-side: right-angle pins bent toward the nearest edge, through a strip lying on the board, out past the edge', () => {
    const { own, pins } = built('male-side');
    const strip = boxOf(own, mats.plasticBlack);
    const metal = boxOf(own, mats.padTin);
    // The pins are at z 12.7, 2.3 mm from the +z edge: the strip lies on the board just in front of them.
    expect(strip.min.y).toBeCloseTo(0, 3);
    expect(strip.max.y).toBeLessThan(2.6);
    expect(strip.min.z).toBeGreaterThan(12.7 + 0.32);
    // Each pin rises from its hole (its tail out of the far face), lies down below the strip's top and runs past the edge.
    expect(metal.min.y).toBeCloseTo(-T - 1, 3);
    expect(metal.max.y).toBeLessThan(strip.max.y);
    expect(metal.min.z).toBeGreaterThan(12.7 - 0.5);
    expect(metal.max.z).toBeGreaterThan(15 + 5);
    // One marker per pin, on the board face round its riser, and one target naming it.
    expect(pins.size).toBe(5);
    for (const [id, p] of pins) expect(p.target.userData.pinId).toBe(id);
    expect(markerY(pins)).toBeGreaterThan(0);
    expect(markerY(pins)).toBeLessThan(0.1);
    // From beyond the edge at a pin's height, a ray meets the pin's tip; between pins it meets the strip.
    const ray = new THREE.Raycaster();
    const fromEdge = (x: number) => {
      ray.set(new THREE.Vector3(x, 0.49 * 2.54, 50), new THREE.Vector3(0, 0, -1));
      return ray.intersectObject(own, true)[0]!.point.z;
    };
    const x0 = -2 * 2.54;
    expect(fromEdge(x0)).toBeCloseTo(metal.max.z, 3);
    expect(fromEdge(x0 + 2.54 / 2)).toBeCloseTo(strip.max.z, 3);
  });

  it('male-side: on two rows the row nearer the edge lies lower, the other passes over it, both out past the strip', () => {
    const { own } = built('male-side', { n: 10, rows: 2 });
    expect(meshesOf(own).filter((x) => x.material === mats.plasticBlack)).toHaveLength(1);
    const strip = boxOf(own, mats.plasticBlack);
    const ray = new THREE.Raycaster();
    const fromEdge = (y: number) => {
      ray.set(new THREE.Vector3(-2 * 2.54, y, 50), new THREE.Vector3(0, 0, -1));
      return ray.intersectObject(own, true)[0]!.point.z;
    };
    const half = 0.49 * 2.54;
    expect(fromEdge(half)).toBeGreaterThan(strip.max.z + 5);
    expect(fromEdge(half + 2.54)).toBeGreaterThan(strip.max.z + 5);
    expect(fromEdge(half + 2.54 / 2)).toBeCloseTo(strip.max.z, 3);
    // Straight down onto the nearer row's hole, the first thing met is the far row's pin passing over it.
    ray.set(new THREE.Vector3(-2 * 2.54, 30, 12.7), new THREE.Vector3(0, -1, 0));
    expect(ray.intersectObject(own, true)[0]!.point.y).toBeCloseTo(half + 2.54 + 0.32, 1);
  });

  it('male-side on the underside lies under the board, its tails through the top face', () => {
    const { own, pins } = built('male-side', { face: 'bottom' });
    const strip = boxOf(own, mats.plasticBlack);
    expect(strip.max.y).toBeCloseTo(-T, 3);
    expect(strip.min.y).toBeLessThan(-T - 2);
    expect(boxOf(own, mats.padTin).max.y).toBeCloseTo(1, 3);
    expect(markerY(pins)).toBeLessThan(-T);
    expect(markerY(pins)).toBeGreaterThan(-T - 0.1);
  });

  it('castellated: a plated half-hole in the board edge with a pad', () => {
    const { own } = built('castellated', { z0: 15 });
    const plated = boxOf(own, mats.pad);
    expect(plated.max.z).toBeGreaterThanOrEqual(15 - 1e-6);
    expect(plated.max.z).toBeLessThan(15.1);
    expect(plated.min.y).toBeLessThan(-T);
    expect(plated.max.y).toBeGreaterThan(0);
    expect(plated.max.y).toBeLessThan(0.1);
  });

  it('castellated: a pin inside the edge, as the Pico\'s, has a drilled hole under its marker, no gold dot', () => {
    // 1.6 mm in from the +z edge; the half-hole still sits on the edge.
    const { own } = built('castellated', { z0: 13.4 });
    const ray = new THREE.Raycaster();
    for (const x of [-2 * 2.54, 0]) {
      ray.set(new THREE.Vector3(x, 30, 13.4), new THREE.Vector3(0, -1, 0));
      expect((ray.intersectObject(own, true)[0]!.object as THREE.Mesh).material).toBe(mats.plasticBlack);
    }
  });

  it.each([['x', 9], ['x', -9], ['z', 20], ['z', -20]] as const)('female-side along %s at %d reaches past its nearer edge, however far in its pins are', (axis, c0) => {
    const { own } = built('female-side', { axis, z0: c0, n: 6, rows: 2 });
    const body = boxOf(own, mats.plasticBlack);
    const k = axis === 'x' ? 'z' : 'x';
    const edge = axis === 'x' ? 15 : 30;
    const far = c0 > 0 ? body.max[k] : -body.min[k];
    expect(far).toBeGreaterThan(edge);
    expect(far).toBeLessThan(edge + 2);
  });

  /** Each side of the 60 by 30 board: the header's axis and its pins' distance across, 2.3 mm in from that edge. */
  const SIDES = [['x', 12.7], ['x', -12.7], ['z', 27.7], ['z', -27.7]] as const;

  it.each(SIDES)('female-side along %s at %d opens toward its nearer edge', (axis, c0) => {
    const { own } = built('female-side', { axis, z0: c0 });
    const body = boxOf(own, mats.plasticBlack);
    const k = axis === 'x' ? 'z' : 'x';
    const dir = Math.sign(c0);
    const far = dir > 0 ? body.max[k] : -body.min[k];
    const near = dir > 0 ? body.min[k] : -body.max[k];
    expect(far).toBeGreaterThan(Math.abs(c0) + 5);
    expect(near).toBeGreaterThan(Math.abs(c0) - 2);
    // From the edge, a ray at a pin goes into its hole; between pins it stops at the socket's face.
    const ray = new THREE.Raycaster();
    const depth = (a: number) => {
      const from = new THREE.Vector3();
      from[k] = dir * 80;
      from.y = body.max.y / 2;
      from[axis] = a;
      ray.set(from, new THREE.Vector3(k === 'x' ? -dir : 0, 0, k === 'z' ? -dir : 0));
      return far - dir * ray.intersectObject(own, true)[0]!.point[k];
    };
    expect(depth(-2 * 2.54)).toBeGreaterThan(1);
    expect(depth(-1.5 * 2.54)).toBeCloseTo(0, 3);
  });

  it.each(SIDES)('male-side along %s at %d points past its nearer edge', (axis, c0) => {
    const { own } = built('male-side', { axis, z0: c0 });
    const k = axis === 'x' ? 'z' : 'x';
    const dir = Math.sign(c0);
    const edge = axis === 'x' ? 15 : 30;
    // Distances toward the nearer edge: how far a box reaches, and where it starts.
    const reach = (b: THREE.Box3) => (dir > 0 ? b.max[k] : -b.min[k]);
    const start = (b: THREE.Box3) => (dir > 0 ? b.min[k] : -b.max[k]);
    const metal = boxOf(own, mats.padTin);
    const strip = boxOf(own, mats.plasticBlack);
    expect(reach(metal)).toBeGreaterThan(edge + 5);
    expect(start(metal)).toBeGreaterThan(Math.abs(c0) - 0.5);
    expect(start(strip)).toBeGreaterThan(Math.abs(c0) + 0.32);
    expect(reach(strip)).toBeLessThan(reach(metal));
  });

  it.each(SIDES)('castellated along %s at %d sits on its nearer edge', (axis, c0) => {
    const half = axis === 'x' ? 15 : 30;
    const { own } = built('castellated', { axis, z0: Math.sign(c0) * half });
    const plated = boxOf(own, mats.pad);
    const k = axis === 'x' ? 'z' : 'x';
    const outer = c0 > 0 ? plated.max[k] : -plated.min[k];
    const inner = c0 > 0 ? plated.min[k] : -plated.max[k];
    expect(outer).toBeGreaterThanOrEqual(half - 1e-6);
    expect(outer).toBeLessThan(half + 0.1);
    expect(inner).toBeLessThan(half - 0.5);
  });

  it('holes: a plated ring on both faces round a dark hole', () => {
    const { own } = built('holes');
    const ring = boxOf(own, mats.pad);
    expect(ring.max.y).toBeGreaterThan(0);
    expect(ring.max.y).toBeLessThan(0.1);
    expect(ring.min.y).toBeLessThan(-T);
    expect(ring.min.y).toBeGreaterThan(-T - 0.1);
    expect(boxOf(own, mats.plasticBlack).isEmpty()).toBe(false);
  });

  it('edge: flat gold contacts, as long as their span', () => {
    const { own } = built('edge', { n: 1, span: 4, pitch: 1.27, z0: 13.8 });
    const gold = boxOf(own, mats.padGold);
    expect(gold.max.y).toBeLessThan(0.1);
    expect(gold.min.y).toBeGreaterThanOrEqual(-1e-6);
    expect(gold.max.x - gold.min.x).toBeGreaterThan(3.5 * 1.27);
    expect(gold.max.x - gold.min.x).toBeLessThanOrEqual(4 * 1.27);
    // The contact reaches the board edge.
    expect(gold.max.z).toBeCloseTo(15, 3);
  });

  it('smt-pad: a flat tinned pad on its own face', () => {
    const { own, pins } = built('smt-pad', { face: 'bottom' });
    const pad = boxOf(own, mats.padTin);
    expect(pad.max.y).toBeCloseTo(-T, 3);
    expect(pad.min.y).toBeLessThan(-T);
    expect(pad.min.y).toBeGreaterThan(-T - 0.1);
    expect(markerY(pins)).toBeLessThan(pad.min.y);
  });

  it('socket: nothing drawn, but every pin keeps its marker and target', () => {
    const { own, pins } = built('socket');
    expect(meshesOf(own)).toHaveLength(0);
    expect(pins.size).toBe(5);
    for (const p of pins.values()) expect(p.target.userData.pinId).toBeDefined();
  });

  it('turns a bottom-face header over: female-up on the underside hangs below the board', () => {
    const { own, pins } = built('female-up', { face: 'bottom' });
    const body = boxOf(own, mats.plasticBlack);
    expect(body.max.y).toBeCloseTo(-T, 3);
    expect(body.min.y).toBeCloseTo(-T - 8.5, 3);
    expect(markerY(pins)).toBeLessThan(-T - 8.5);
  });
});

describe('buildBoard', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it.each([['zz-test-everything', everything], ['esp32-devkitc-v4', esp]] as const)('%s: the body is the board size by its thickness', (_id, load) => {
    const m = load();
    const b = new THREE.Box3().setFromObject(buildBoard(m, mats));
    // Positions are stored as 32-bit floats: within 1e-5 mm.
    expect(b.min.x).toBeCloseTo(-m.size.x / 2, 5);
    expect(b.max.x).toBeCloseTo(m.size.x / 2, 5);
    expect(b.min.z).toBeCloseTo(-m.size.z / 2, 5);
    expect(b.max.z).toBeCloseTo(m.size.z / 2, 5);
    expect(b.min.y).toBeCloseTo(-m.size.t, 5);
    expect(b.max.y).toBeCloseTo(0, 5);
  });

  it('cuts mounting holes through a polygon outline', () => {
    const m = model([], {
      outline: { type: 'polygon', points: [[-20, -10], [20, -10], [20, 10], [-10, 10], [-20, 0]] },
      size: { x: 40, z: 20, t: T },
      holes: [{ x: 10, z: 2, d: 3 }],
    });
    const shape = outlineShape(m);
    expect(shape.holes).toHaveLength(1);
    const g = buildBoard(m, mats);
    g.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const down = (x: number, z: number) => {
      ray.set(new THREE.Vector3(x, 10, z), new THREE.Vector3(0, -1, 0));
      return ray.intersectObject(g, true)[0]?.point.y;
    };
    expect(down(10, 2)).toBeUndefined();
    expect(down(0, 2)).toBeCloseTo(0, 6);
    // The notched corner is cut away too.
    expect(down(-18, 8)).toBeUndefined();
    const b = new THREE.Box3().setFromObject(g);
    expect(b.max.z).toBeCloseTo(10, 6);
    expect(b.min.x).toBeCloseTo(-20, 6);
  });

  it('builds its body without face textures where there is no canvas, as in Node', () => {
    const g = buildBoard(everything(), mats);
    const meshes = meshesOf(g);
    expect(meshes).toHaveLength(1);
    expect(meshes[0]!.material).toBe(mats.mask);
  });

  /** Just enough of a browser canvas to record what a face texture draws, one record per canvas. */
  function fakeDocument() {
    const canvases: { arcs: [number, number][]; texts: { text: string; fill: string; font: string }[] }[] = [];
    const document = {
      createElement: () => {
        const rec = { arcs: [] as [number, number][], texts: [] as { text: string; fill: string; font: string }[] };
        canvases.push(rec);
        let x = 0;
        let y = 0;
        const ctx = {
          font: '', fillStyle: '', textAlign: '', textBaseline: '',
          fillRect() {}, clearRect() {}, beginPath() {}, fill() {}, save() { x = 0; y = 0; }, restore() {}, rotate() {},
          translate(dx: number, dy: number) { x += dx; y += dy; },
          arc(cx: number, cy: number) { rec.arcs.push([cx + x, cy + y]); },
          fillText(text: string) { rec.texts.push({ text, fill: this.fillStyle, font: this.font }); },
          measureText(t: string) { return { width: t.length * (Number(/(\d+(\.\d+)?)px/.exec(this.font)?.[1]) || 10) * 0.6 }; },
        };
        return Object.assign({ width: 0, height: 0, getContext: () => ctx }, { rec });
      },
    };
    return { canvases, document };
  }

  it('draws both faces where there is a canvas: 24 px per mm, the pads and pin names in the silk colour', () => {
    const fake = fakeDocument();
    vi.stubGlobal('document', fake.document);
    const m = esp();
    const body = meshesOf(buildBoard(m, mats))[0]!;
    const faces = body.material as THREE.MeshStandardMaterial[];
    expect(faces).toHaveLength(3);
    for (const face of faces.slice(0, 2)) {
      expect(face.map).toBeInstanceOf(THREE.CanvasTexture);
      expect(face.map!.colorSpace).toBe(THREE.SRGBColorSpace);
      const image = face.map!.image as { width: number; height: number };
      expect([image.width, image.height]).toEqual([Math.round(48.26 * 24), Math.round(27.94 * 24)]);
    }
    expect(faces[2]).toBe(mats.mask);
    const top = (faces[0]!.map!.image as { rec: (typeof fake.canvases)[number] }).rec;
    expect(top.texts.map((t) => t.text)).toContain('3V3');
    expect(top.texts.map((t) => t.text)).toContain('34');
    for (const t of top.texts) {
      expect(t.fill.toLowerCase()).toBe('#e9edf5');
      expect(t.font).toContain('Atkinson Hyperlegible Mono');
    }
  });

  it('draws the underside mirrored, so it reads correctly from below', () => {
    const fake = fakeDocument();
    vi.stubGlobal('document', fake.document);
    const m = everything();
    const faces = meshesOf(buildBoard(m, mats))[0]!.material as THREE.MeshStandardMaterial[];
    const rec = (i: number) => (faces[i]!.map!.image as { rec: (typeof fake.canvases)[number] }).rec;
    const s = 24;
    const at = (arcs: [number, number][], x: number, y: number) => arcs.some(([ax, ay]) => Math.abs(ax - x) < 0.5 && Math.abs(ay - y) < 0.5);
    // The underside test pad tp-1 at (12.7, -6.35): on the bottom face only, with z turned over.
    expect(at(rec(1).arcs, (12.7 + 30) * s, (15 + 6.35) * s)).toBe(true);
    expect(at(rec(1).arcs, (12.7 + 30) * s, (15 - 6.35) * s)).toBe(false);
    expect(at(rec(0).arcs, (12.7 + 30) * s, (15 - 6.35) * s)).toBe(false);
    // A through-hole pin, j1-1 at (-20.32, 12.7), shows on both faces: x the same, z turned over.
    expect(at(rec(0).arcs, (-20.32 + 30) * s, (15 + 12.7) * s)).toBe(true);
    expect(at(rec(1).arcs, (-20.32 + 30) * s, (15 - 12.7) * s)).toBe(true);
  });

  it('caps a big board\'s face texture at 4096 px', () => {
    vi.stubGlobal('document', fakeDocument().document);
    const faces = meshesOf(buildBoard(model([], { size: { x: 300, z: 100, t: T } }), mats))[0]!.material as THREE.MeshStandardMaterial[];
    const image = faces[0]!.map!.image as { width: number; height: number };
    expect([image.width, image.height]).toEqual([4096, Math.round(100 * (4096 / 300))]);
  });
});

describe('facePrint', () => {
  type Label = ReturnType<typeof facePrint>['labels'][number];
  const overlaps = (a: Label, b: Label) => a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;

  /** The board area a shape covers, turned by its rot. */
  const footprint = (s: ViewerModel['parts'][number]['shapes'][number]) => {
    const [hx, hz] = s.rot % 180 === 0 ? [s.w / 2, s.d / 2] : [s.d / 2, s.w / 2];
    return { x0: s.x - hx, x1: s.x + hx, z0: s.z - hz, z1: s.z + hz };
  };

  it('prints every ESP32 pin\'s name beside its pad, away from the edge, none overlapping, all of them underneath', () => {
    const m = esp();
    for (const side of ['top', 'bottom'] as const) {
      const { pads, labels } = facePrint(m, side);
      expect(pads).toHaveLength(38);
      // The top face loses the names its parts would cover; the bottom face has no parts.
      if (side === 'bottom') expect(labels).toHaveLength(38);
      else expect(labels.length).toBeGreaterThan(30);
      const pins = new Map(m.headers.flatMap((h) => h.pins).map((p) => [p.id, p]));
      for (const l of labels) {
        const pin = pins.get(l.pinId)!;
        expect(l.text).toBe(pin.printed ?? pin.name);
        // Toward the board's middle: the headers are near the ±z edges.
        expect(Math.abs((l.z0 + l.z1) / 2)).toBeLessThan(Math.abs(pin.z));
        expect(l.x0).toBeGreaterThanOrEqual(-m.size.x / 2);
        expect(l.x1).toBeLessThanOrEqual(m.size.x / 2);
        expect(l.z0).toBeGreaterThanOrEqual(-m.size.z / 2);
        expect(l.z1).toBeLessThanOrEqual(m.size.z / 2);
      }
      for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) expect(overlaps(labels[i]!, labels[j]!)).toBe(false);
    }
  });

  it('leaves out a name a part on the same face would cover, as the ESP32\'s CMD under its EN button', () => {
    for (const m of [esp(), everything()]) {
      for (const side of ['top', 'bottom'] as const) {
        const covers = m.parts.flatMap((p) => p.shapes).filter((s) => s.face === side).map(footprint);
        for (const l of facePrint(m, side).labels) {
          for (const f of covers) expect(l.x0 < f.x1 && f.x0 < l.x1 && l.z0 < f.z1 && f.z0 < l.z1, `${m.id} ${side}: ${l.text} under a part`).toBe(false);
        }
      }
    }
    expect(facePrint(esp(), 'top').labels.map((l) => l.text)).not.toContain('CMD');
    expect(facePrint(esp(), 'bottom').labels.map((l) => l.text)).toContain('CMD');
  });

  it('leaves out a label that would run into a neighbour, and keeps each pad on the faces it is on', () => {
    const m = everything();
    const top = facePrint(m, 'top');
    const bottom = facePrint(m, 'bottom');
    const all = m.headers.flatMap((h) => h.pins).length;
    expect(top.labels.length).toBeLessThan(all);
    for (const { labels, pads } of [top, bottom]) {
      for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) expect(overlaps(labels[i]!, labels[j]!)).toBe(false);
      // No label covers a pad.
      for (const l of labels) for (const p of pads) {
        const hx = p.r ?? p.sx! / 2;
        const hz = p.r ?? p.sz! / 2;
        expect(l.x0 < p.x + hx && p.x - hx < l.x1 && l.z0 < p.z + hz && p.z - hz < l.z1, `${l.pinId} over ${p.pinId}`).toBe(false);
      }
    }
    const on = (pads: { pinId: string }[], id: string) => pads.some((p) => p.pinId === id);
    expect(on(top.pads, 'tp-1')).toBe(false);
    expect(on(bottom.pads, 'tp-1')).toBe(true);
    expect(on(top.pads, 'e1')).toBe(true);
    expect(on(bottom.pads, 'e1')).toBe(false);
    expect(on(top.pads, 'j1-1') && on(bottom.pads, 'j1-1')).toBe(true);
  });
});

describe('facePrint on every board', () => {
  it('never ends a name nearer another pad than it starts from its own, where it would read as that pad\'s name', () => {
    for (const board of loadBoards()) {
      const m = viewerModel(board);
      for (const side of ['top', 'bottom'] as const) {
        const { pads, labels } = facePrint(m, side);
        for (const l of labels) {
          // The strip just past the name's far end, as wide as the name and as long as the gap the name keeps from
          // its own pad (0.3 mm, GAP in board-mesh.ts): another pad in it is nearer the name than its own.
          const g = 0.3 - 1e-6;
          const far = l.run === 'z'
            ? { x0: l.x0, x1: l.x1, z0: l.away > 0 ? l.z1 : l.z0 - g, z1: l.away > 0 ? l.z1 + g : l.z0 }
            : { x0: l.away > 0 ? l.x1 : l.x0 - g, x1: l.away > 0 ? l.x1 + g : l.x0, z0: l.z0, z1: l.z1 };
          for (const p of pads) {
            if (p.pinId === l.pinId) continue;
            const hx = p.r ?? p.sx! / 2;
            const hz = p.r ?? p.sz! / 2;
            const meets = far.x0 < p.x + hx && p.x - hx < far.x1 && far.z0 < p.z + hz && p.z - hz < far.z1;
            expect(meets, `${board.id} ${side}: "${l.text}" (${l.pinId}) ends beside pad ${p.pinId}`).toBe(false);
          }
        }
      }
    }
  });

  it('leaves out, for ending by another pad on both sides, only these names (a new one must be looked at)', () => {
    // Every board in boards/. A board added with no such name changes nothing here; one that adds a name fails this
    // test until someone has looked at its print and accepted the drop (`npx vitest run -u` writes the new list).
    // NUCLEO-64 boards (F401RE, F446RE): AVDD, PB10, PA10 on the outer Morpho row would end by the Arduino header's pads.
    const dropped: string[] = [];
    for (const board of loadBoards()) {
      const m = viewerModel(board);
      for (const side of ['top', 'bottom'] as const) for (const id of facePrint(m, side).endsByPad) dropped.push(`${board.id} ${side} ${id}`);
    }
    expect(dropped).toMatchInlineSnapshot(`
      [
        "nucleo-f401re top cn10-7",
        "nucleo-f401re top cn10-25",
        "nucleo-f401re top cn10-33",
        "nucleo-f401re bottom cn10-7",
        "nucleo-f401re bottom cn10-25",
        "nucleo-f401re bottom cn10-33",
        "nucleo-f446re top cn10-7",
        "nucleo-f446re top cn10-25",
        "nucleo-f446re top cn10-33",
        "nucleo-f446re bottom cn10-7",
        "nucleo-f446re bottom cn10-25",
        "nucleo-f446re bottom cn10-33",
        "xiao-esp32c3 bottom d2",
        "xiao-esp32c3 bottom d3",
        "xiao-esp32s3 bottom d2",
        "xiao-esp32s3 bottom d3",
      ]
    `);
  });

  it('prints the Blue Pill\'s 5V on both faces, on the far side of its pad from the 3.3 V pad', () => {
    const m = viewerModel(loadBoardFrom('boards/stm32-blue-pill'));
    for (const side of ['top', 'bottom'] as const) expect(facePrint(m, side).labels.some((l) => l.pinId === '5v'), side).toBe(true);
  });

  it('names the Teensy 4.0\'s pad 28 underneath, not the GND pin beyond it', () => {
    const { labels } = facePrint(viewerModel(loadBoardFrom('boards/teensy-4-0')), 'bottom');
    expect(labels.find((l) => l.pinId === 'p28')?.text).toBe('28');
    expect(labels.find((l) => l.pinId === 'gnd-end-row')).toBeUndefined();
  });
});

describe('the zz-test-shapes fixture', () => {
  const raw = () => loadBoardFrom('tests/fixtures/boards/zz-test-shapes');

  it('is a valid community board, 120 by 80 mm', () => {
    const b = raw();
    expect(boardSchema.safeParse(b).success).toBe(true);
    expect(validateBoard(b, ctx())).toEqual([]);
    expect(b.id).toBe('zz-test-shapes');
    expect(b.maker).toBe('community');
    expect(b.provenance).toBe('community');
    expect([b.size.x, b.size.z]).toEqual([120, 80]);
  });

  it('has one part for each shape kind, with one shape of that kind, and a 1x2 header', () => {
    const b = raw();
    expect(b.parts).toHaveLength(SHAPE_KINDS.length);
    expect(b.parts.map((p) => p.shapes?.[0]?.kind).sort()).toEqual(SHAPE_KINDS.slice().sort());
    for (const p of b.parts) expect(p.shapes).toHaveLength(1);
    expect(b.headers).toHaveLength(1);
    expect(b.headers[0]!.pins).toHaveLength(2);
    const { pins } = buildHeaders(viewerModel(b), mats);
    expect(pins.size).toBe(2);
  });
});
