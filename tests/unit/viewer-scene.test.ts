import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { viewerModel, type ViewerModel } from '../../src/lib/viewer-model';
import { LIT_GLOW, makeMaterials, type Materials } from '../../src/viewer/materials';
import { FOV, MARGIN, TURN_MARGIN, TURN_S, VIEWS, ease, fitPoints, fitRadius, lerpPose, poseCamera, turnRadius, turnTable, type Pose } from '../../src/viewer/camera';
import { LIFT, layoutLabels } from '../../src/viewer/labels';
import { TAP_SLOP, isTap, listenPointer, pick } from '../../src/viewer/picking';
import { assemble, disposeTree } from '../../src/viewer/scene';
import { loadBoardFrom, loadBoards } from './helpers';

const esp = () => viewerModel(loadBoardFrom('boards/esp32-devkitc-v4'));
const everything = () => viewerModel(loadBoardFrom('tests/fixtures/boards/zz-test-everything'));
const shapes = () => viewerModel(loadBoardFrom('tests/fixtures/boards/zz-test-shapes'));
const theme = { stage: '#16233B', text: '#E9EDF5', highlight: '#8CCBFF' };
const materials = (model: ViewerModel) => makeMaterials(model.appearance, theme);

function meshesOf(o: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  o.traverse((x) => { if ((x as THREE.Mesh).isMesh) out.push(x as THREE.Mesh); });
  return out;
}
const materialsOf = (mesh: THREE.Mesh) => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]);
const sharedOf = (m: Materials) => (Object.values(m) as unknown[]).filter((v): v is THREE.Material => (v as THREE.Material)?.isMaterial === true);

function corners(b: THREE.Box3): THREE.Vector3[] {
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
}

function camera(pose: Pose, aspect = 1): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 10000);
  poseCamera(cam, pose);
  return cam;
}

describe('camera', () => {
  const box = new THREE.Box3(new THREE.Vector3(-30, -10, -15), new THREE.Vector3(26, 4, 14));
  const centre = box.getCenter(new THREE.Vector3());

  it('fits every corner of the box inside the view, MARGIN clear of the nearest edge, at any stage shape', () => {
    for (const view of ['3d', 'top', 'underside'] as const) {
      for (const aspect of [0.45, 1, 1.6, 2.4]) {
        const { phi, theta } = VIEWS[view];
        const radius = fitRadius(box, centre, phi, theta, aspect);
        const cam = camera({ target: centre, radius, phi, theta }, aspect);
        const reach = Math.max(...corners(box).map((c) => c.project(cam)).map((p) => Math.max(Math.abs(p.x), Math.abs(p.y))));
        expect(reach, `${view} at ${aspect}`).toBeLessThanOrEqual(1 - MARGIN + 1e-9);
        expect(reach, `${view} at ${aspect}`).toBeGreaterThan(1 - MARGIN - 1e-3);
      }
    }
  });

  /** Where a board point lands on screen (NDC: x right, y up) seen from a view. */
  const seen = (view: keyof typeof VIEWS, x: number, y: number, z: number) =>
    new THREE.Vector3(x, y, z).project(camera({ target: new THREE.Vector3(), radius: 100, ...VIEWS[view] }));
  const looking = (view: keyof typeof VIEWS) => camera({ target: new THREE.Vector3(), radius: 100, ...VIEWS[view] }).getWorldDirection(new THREE.Vector3());

  it('top looks straight down, the -x end up and +z on the left, as the flat drawing', () => {
    expect(looking('top').y).toBeLessThan(-0.9999);
    expect(seen('top', -10, 0, 0).y).toBeGreaterThan(seen('top', 10, 0, 0).y);
    expect(seen('top', 0, 0, 10).x).toBeLessThan(seen('top', 0, 0, -10).x);
  });

  it('underside looks straight up from below the +z side: +x to the right, +z at the top, where underside print reads', () => {
    expect(looking('underside').y).toBeGreaterThan(0.9999);
    expect(seen('underside', 10, 0, 0).x).toBeGreaterThan(seen('underside', -10, 0, 0).x);
    expect(seen('underside', 0, 0, 10).y).toBeGreaterThan(seen('underside', 0, 0, -10).y);
  });

  it('3d is a three-quarter view from above', () => {
    expect(VIEWS['3d'].phi).toBeGreaterThan(0.6);
    expect(VIEWS['3d'].phi).toBeLessThan(1.2);
    expect(Math.abs(VIEWS['3d'].theta)).toBeGreaterThan(0.2);
    expect(Math.abs(VIEWS['3d'].theta)).toBeLessThan(Math.PI / 2 - 0.2);
  });

  it('eases in and out over a move', () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBeCloseTo(0.5);
    for (let k = 0; k < 1; k += 0.05) expect(ease(k + 0.05)).toBeGreaterThanOrEqual(ease(k));
  });

  it('moves between two poses, turning the short way round', () => {
    const a: Pose = { target: new THREE.Vector3(0, 0, 0), radius: 100, phi: 0.9, theta: 3 };
    const b: Pose = { target: new THREE.Vector3(10, 0, -4), radius: 50, phi: 0.2, theta: -3 };
    const start = lerpPose(a, b, 0);
    const end = lerpPose(a, b, 1);
    expect(start.target.toArray()).toEqual([0, 0, 0]);
    expect([start.radius, start.phi, start.theta]).toEqual([100, 0.9, 3]);
    expect(end.target.toArray()).toEqual([10, 0, -4]);
    expect(end.radius).toBe(50);
    expect(end.phi).toBeCloseTo(0.2);
    expect(Math.cos(end.theta)).toBeCloseTo(Math.cos(-3));
    expect(Math.sin(end.theta)).toBeCloseTo(Math.sin(-3));
    // 3 to -3 the short way passes through pi, not through 0.
    expect(Math.abs(Math.cos(lerpPose(a, b, 0.5).theta) + 1)).toBeLessThan(1e-3);
  });

  it('fits a set of points as it fits the corners of a box', () => {
    for (const [phi, theta] of [[0.92, -0.5], [0.3, 2], [2.5, 0.7]] as const) {
      expect(fitPoints(corners(box), centre, phi, theta, 1.3)).toBeCloseTo(fitRadius(box, centre, phi, theta, 1.3), 9);
    }
  });
});

/*
 * The 3D overview fits the model as seen from the angle it is turned to, not from every angle of the idle turn at
 * once (which left the board filling about two thirds of the canvas's width), and is refitted as the model turns.
 */
describe('the 3D overview, refitted as the model turns', () => {
  const { phi, theta: start } = VIEWS['3d'];
  /** Where the model's outline points land, NDC, seen from `theta` at `radius`. */
  const landing = (hull: THREE.Vector3[], target: THREE.Vector3, radius: number, theta: number, aspect: number) => {
    const cam = camera({ target, radius, phi, theta }, aspect);
    return hull.map((p) => p.clone().project(cam));
  };

  for (const id of ['arduino-uno-r3', 'teensy-4-0', 'raspberry-pi-4-model-b']) {
    const model = viewerModel(loadBoardFrom(`boards/${id}`));
    const a = assemble(model, materials(model));
    const centre = a.box.getCenter(new THREE.Vector3());
    const tableFor = (aspect: number) => turnTable((theta) => fitPoints(a.hull, centre, phi, theta, aspect, FOV, TURN_MARGIN));

    it(`${id}: the opening view fills most of the stage's 4:3 canvas`, () => {
      const r = turnRadius(tableFor(4 / 3), start);
      const xs = landing(a.hull, centre, r, start, 4 / 3).map((p) => p.x);
      expect((Math.max(...xs) - Math.min(...xs)) / 2).toBeGreaterThan(0.78);
    });

    it(`${id}: through a whole idle turn the model stays TURN_MARGIN clear of every edge, and the camera eases in and out`, () => {
      // The stage's canvas, a wide full-screen window and a phone held upright in full screen.
      for (const aspect of [4 / 3, 16 / 9, 0.6]) {
        const table = tableFor(aspect);
        const dt = 1 / 60;
        let r = turnRadius(table, start);
        for (let k = 1; k <= TURN_S / dt; k++) {
          const theta = start - (k * dt * 2 * Math.PI) / TURN_S; // the idle turn goes toward smaller theta
          const next = turnRadius(table, theta);
          expect(Math.abs(next - r) / dt / r, `${aspect} at ${theta.toFixed(3)}: change of distance per second`).toBeLessThan(0.07);
          r = next;
          const reach = Math.max(...landing(a.hull, centre, r, theta, aspect).map((p) => Math.max(Math.abs(p.x), Math.abs(p.y))));
          expect(reach, `${aspect} at ${theta.toFixed(3)}`).toBeLessThanOrEqual(1 - TURN_MARGIN + 0.002);
        }
      }
    });
  }
});

describe('layoutLabels', () => {
  const label = (x: number, y: number, show = true) => ({ x, y, w: 100, h: 44, show });

  it('puts each label above its point, hides those that face away, leave the canvas or overlap an earlier one', () => {
    const out = layoutLabels([label(200, 200), label(230, 210), label(600, 300), label(400, 400, false), label(20, 300), label(400, 30)], 800, 600);
    expect(out[0]).toEqual({ left: 150, top: 200 - 44 - LIFT, reach: 0 });
    expect(out[1]).toBeNull();
    expect(out[2]).toEqual({ left: 550, top: 300 - 44 - LIFT, reach: 0 });
    expect(out[3]).toBeNull();
    expect(out[4]).toBeNull();
    expect(out[5]).toBeNull();
  });

  /** A pin's box on screen, `r` px each way from its point. */
  const pin = (x: number, y: number, r = 4) => ({ x0: x - r, y0: y - r, x1: x + r, y1: y + r });
  const overlaps = (a: { left: number; top: number }, p: ReturnType<typeof pin>) =>
    a.left < p.x1 && p.x0 < a.left + 100 && a.top < p.y1 && p.y0 < a.top + 44;

  it('never puts a label over a pin: it climbs its leader line until clear of it', () => {
    // A pin just under where the label would sit: 10 px above the point the label names.
    const [out] = layoutLabels([label(200, 200)], 800, 600, [pin(200, 200 - LIFT - 10)]);
    expect(out).not.toBeNull();
    expect(out!.left).toBe(150);
    expect(out!.reach).toBeGreaterThan(0);
    expect(out!.top).toBe(200 - 44 - LIFT - out!.reach);
    expect(overlaps(out!, pin(200, 200 - LIFT - 10))).toBe(false);
  });

  it('hides a label it cannot place clear of pins, and keeps those that are clear', () => {
    // A column of pins above the point: no climb gets past them.
    const column = Array.from({ length: 20 }, (_, i) => pin(200, 196 - i * 6));
    const out = layoutLabels([label(200, 200), label(600, 300)], 800, 600, column);
    expect(out[0]).toBeNull();
    expect(out[1]).toEqual({ left: 550, top: 300 - 44 - LIFT, reach: 0 });
  });

  it('hides a label that would have to climb out of the canvas', () => {
    expect(layoutLabels([label(400, 60)], 800, 600, [pin(400, 30)])[0]).toBeNull();
  });

  it('keeps the picked part\'s label shown where no place clear of the pins is in reach: at its first place in the canvas', () => {
    // The picked part's label goes first. Focus may be on it (a label picked from the keyboard), so it must not vanish.
    const column = Array.from({ length: 20 }, (_, i) => pin(200, 196 - i * 6));
    const out = layoutLabels([{ ...label(200, 200), picked: true }, label(600, 300)], 800, 600, column);
    expect(out[0]).toEqual({ left: 150, top: 200 - 44 - LIFT, reach: 0 });
    expect(out[1]).toEqual({ left: 550, top: 300 - 44 - LIFT, reach: 0 });
    // Clear of the pins where it can be, as any label.
    const [clear] = layoutLabels([{ ...label(200, 200), picked: true }], 800, 600, [pin(200, 200 - LIFT - 10)]);
    expect(clear!.reach).toBeGreaterThan(0);
    expect(overlaps(clear!, pin(200, 200 - LIFT - 10))).toBe(false);
    // Still hidden where its part faces away or it would leave the canvas.
    expect(layoutLabels([{ ...label(200, 200, false), picked: true }], 800, 600)[0]).toBeNull();
    expect(layoutLabels([{ ...label(20, 300), picked: true }], 800, 600)[0]).toBeNull();
    expect(layoutLabels([{ ...label(400, 30), picked: true }], 800, 600)[0]).toBeNull();
  });

  it('does not climb into a label placed before it', () => {
    // The second label must climb past a pin, and the only height clear of it is where the first label stands.
    const out = layoutLabels([label(300, 200), label(390, 260)], 800, 600, [pin(390, 230)]);
    expect(out[0]).toEqual({ left: 250, top: 200 - 44 - LIFT, reach: 0 });
    expect(out[1]).toBeNull();
  });
});

describe('picking', () => {
  it('counts a pointer-up within 6 px of its pointer-down as a tap', () => {
    expect(TAP_SLOP).toBe(6);
    expect(isTap({ x: 10, y: 10 }, { x: 14, y: 14 })).toBe(true);
    expect(isTap({ x: 10, y: 10 }, { x: 15, y: 14 })).toBe(false);
  });

  const a = assemble(esp(), materials(esp()));
  a.root.updateMatrixWorld(true);
  const ray = (from: THREE.Vector3, dir: THREE.Vector3) => new THREE.Raycaster(from, dir.normalize());
  const down = new THREE.Vector3(0, -1, 0);
  const up = new THREE.Vector3(0, 1, 0);

  it('hits a pin\'s target, which is not drawn', () => {
    const pin = a.pins.get('io23')!;
    expect(pin.target.visible).toBe(false);
    const p = pin.target.getWorldPosition(new THREE.Vector3());
    expect(pick(ray(new THREE.Vector3(p.x, 50, p.z), down), a.pickables)).toEqual({ pin: 'io23' });
  });

  it('on fine-pitch pads, whose targets overlap, a ray through a pad\'s middle hits that pad', () => {
    // The Teensy 4.0's memory-card pads underneath, 1 mm apart: each target is 2 mm long, so neighbours overlap and a
    // ray meets two at the same distance. Slightly off the middle, either way, still names the pad under it.
    const model = viewerModel(loadBoardFrom('boards/teensy-4-0'));
    const t = assemble(model, materials(model));
    t.root.updateMatrixWorld(true);
    for (const p of model.headers.find((h) => h.id === 'sd-pads')!.pins) {
      for (const dz of [-0.2, -0.05, 0, 0.05, 0.2]) {
        expect(pick(ray(new THREE.Vector3(p.x, -50, p.z + dz), up), t.pickables), `${p.id} ${dz}`).toEqual({ pin: p.id });
      }
    }
    disposeTree(t.root);
  });

  it('hits a part from its side of the board, and the board blocks it from the other side', () => {
    const chip = a.parts.get('usb-bridge')!;
    const c = chip.box.getCenter(new THREE.Vector3());
    expect(pick(ray(new THREE.Vector3(c.x, 50, c.z), down), a.pickables)).toEqual({ part: 'usb-bridge' });
    expect(pick(ray(new THREE.Vector3(c.x, -50, c.z), up), a.pickables)).toBeNull();
  });

  it('taps only with the primary button: a right or middle click is never a tap', () => {
    // A stand-in canvas: listenPointer needs only events and a rectangle.
    const canvas = Object.assign(new EventTarget(), { getBoundingClientRect: () => ({ left: 100, top: 50 }) }) as unknown as HTMLCanvasElement;
    const taps: [number, number][] = [];
    const stop = listenPointer(canvas, { hover() {}, leave() {}, tap: (x, y) => taps.push([x, y]) });
    const fire = (type: string, button: number) =>
      canvas.dispatchEvent(Object.assign(new Event(type), { button, buttons: 0, pointerId: 1, pointerType: 'mouse', clientX: 130, clientY: 70 }));
    for (const button of [2, 1]) {
      fire('pointerdown', button);
      fire('pointerup', button);
    }
    expect(taps).toEqual([]);
    fire('pointerdown', 0);
    fire('pointerup', 0);
    expect(taps).toEqual([[30, 20]]);
    stop();
  });

  it('hits nothing off the board', () => {
    expect(pick(ray(new THREE.Vector3(0, 50, 60), down), a.pickables)).toBeNull();
  });
});

describe('assemble', () => {
  it('builds one group per part with shapes, whose materials are its own copies', () => {
    const model = shapes();
    const m = materials(model);
    const a = assemble(model, m);
    expect([...a.parts.keys()]).toEqual(model.parts.filter((p) => p.shapes.length > 0).map((p) => p.id));
    const owner = new Map<THREE.Material, string>();
    const shared = new Set(sharedOf(m));
    for (const [id, part] of a.parts) {
      expect(part.group.name).toBe(`part:${id}`);
      expect(part.group.userData.partId).toBe(id);
      for (const mesh of meshesOf(part.group)) {
        for (const mat of materialsOf(mesh)) {
          expect(shared.has(mat), `${id} uses a shared material`).toBe(false);
          expect(owner.get(mat) ?? id, `${id} shares a material with ${owner.get(mat)}`).toBe(id);
          owner.set(mat, id);
        }
      }
      expect(part.glow.length).toBeGreaterThan(0);
      for (const g of part.glow) expect(owner.get(g)).toBe(id);
    }
  });

  it('outlines the drawn model with the corners of its board, each header, each pin marker and each shape', () => {
    for (const model of [esp(), everything(), shapes()]) {
      const a = assemble(model, materials(model));
      const shaped = model.parts.flatMap((p) => p.shapes);
      const headers = a.root.getObjectByName('headers')!.children.filter((c) => c.name.startsWith('header:'));
      expect(a.hull.length).toBe(8 * (1 + headers.length + a.pins.size + shaped.length));
      // What is drawn: every visible mesh (the pick targets and the rings are hidden).
      const drawn = new THREE.Box3();
      a.root.traverseVisible((o) => { if ((o as THREE.Mesh).isMesh) drawn.union(new THREE.Box3().setFromObject(o)); });
      const reach = new THREE.Box3().setFromPoints(a.hull);
      expect(reach.min.distanceTo(drawn.min), model.id).toBeLessThan(1e-6);
      expect(reach.max.distanceTo(drawn.max), model.id).toBeLessThan(1e-6);
    }
  });

  it('outlines every board with finite points, so the 3D overview and the flat views fit it at a finite distance', () => {
    // A socket header draws nothing (its part is the connector): its empty box's corners are infinite, and fitted to
    // they made every camera distance NaN, a blank stage.
    const fin = (v: THREE.Vector3) => Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
    for (const board of loadBoards()) {
      const model = viewerModel(board);
      const a = assemble(model, materials(model));
      const centre = a.box.getCenter(new THREE.Vector3());
      expect(fin(a.box.min) && fin(a.box.max), `${board.id}: box`).toBe(true);
      expect(a.hull.filter((p) => !fin(p)).length, `${board.id}: hull`).toBe(0);
      const table = turnTable((th) => fitPoints(a.hull, centre, VIEWS['3d'].phi, th, 4 / 3, FOV, TURN_MARGIN));
      expect(table.every((r) => Number.isFinite(r) && r > 0), `${board.id}: overview`).toBe(true);
      for (const v of ['top', 'underside'] as const) {
        expect(Number.isFinite(fitPoints(a.hull, centre, VIEWS[v].phi, VIEWS[v].theta, 4 / 3)), `${board.id}: ${v}`).toBe(true);
      }
      disposeTree(a.root);
    }
  });

  it('lets parts and headers cast shadows and the board receive them; markers and targets do neither, and targets are hidden', () => {
    const model = esp();
    const a = assemble(model, materials(model));
    for (const part of a.parts.values()) for (const mesh of meshesOf(part.group)) expect(mesh.castShadow).toBe(true);
    expect(a.board.receiveShadow).toBe(true);
    const headers = a.root.getObjectByName('headers')!;
    for (const h of headers.children.filter((c) => c.name.startsWith('header:'))) for (const mesh of meshesOf(h)) expect(mesh.castShadow).toBe(true);
    for (const pin of a.pins.values()) {
      expect(pin.marker.castShadow || pin.marker.receiveShadow).toBe(false);
      expect(pin.target.visible).toBe(false);
    }
  });

  it('picks from pin targets, every part mesh and the board, nothing else', () => {
    const model = esp();
    const a = assemble(model, materials(model));
    const partMeshes = [...a.parts.values()].flatMap((p) => meshesOf(p.group));
    const targets = [...a.pins.values()].map((p) => p.target);
    expect(new Set(a.pickables)).toEqual(new Set([...targets, ...partMeshes, a.board]));
  });

  it('anchors a part\'s label on the faces it has shapes on, at the top or bottom of its box', () => {
    const model = everything();
    const a = assemble(model, materials(model));
    const t = model.size.t;
    const fpga = a.parts.get('fpga')!;
    expect(fpga.bottom).toBeNull();
    expect(fpga.top!.y).toBeCloseTo(fpga.box.max.y);
    const under = a.parts.get('under-chip')!;
    expect(under.top).toBeNull();
    expect(under.bottom!.y).toBeCloseTo(under.box.min.y);
    expect(under.bottom!.y).toBeLessThan(-t);
  });

  it('puts a socket header\'s markers on top of the connector over them, where a tap from above lands on the pin', () => {
    // The Raspberry Pi 5's battery socket (j5) under its JST shape, and the Feather ESP32-S3's STEMMA QT pins at the face
    // of their box: a marker on the board there was under the connector, out of sight and out of reach.
    for (const [id, header, part] of [['raspberry-pi-5', 'j5', 'bat-socket'], ['feather-esp32-s3', 'conn1', 'stemma-qt']] as const) {
      const model = viewerModel(loadBoardFrom(`boards/${id}`));
      const a = assemble(model, materials(model));
      const top = a.parts.get(part)!.box.max.y;
      const ray = new THREE.Raycaster();
      const pins = model.headers.find((h) => h.id === header)!.pins;
      const ids = pins.map((p) => p.id);
      for (const p of pins) {
        const view = a.pins.get(p.id)!;
        expect(view.marker.getWorldPosition(new THREE.Vector3()).y, `${id} ${p.id}: marker`).toBeGreaterThan(top);
        expect(view.top.y, `${id} ${p.id}: pop-up point`).toBeGreaterThan(top);
        // A tap from above lands on a pin of the socket, not on the connector over it. (Fine-pitch targets are wider
        // than the pitch and overlap, so straight down on a pin can land on its neighbour.)
        ray.set(new THREE.Vector3(p.x, 50, p.z), new THREE.Vector3(0, -1, 0));
        const hit = pick(ray, a.pickables);
        expect(hit && 'pin' in hit && ids.includes(hit.pin), `${id} ${p.id}: tap lands on ${JSON.stringify(hit)}`).toBe(true);
      }
      disposeTree(a.root);
    }
  });

  it('gives each part spots on itself to tap, the middle of its shapes first: a row of LEDs is tapped on an LED', () => {
    for (const board of loadBoards()) {
      const model = viewerModel(board);
      const a = assemble(model, materials(model));
      for (const part of a.parts.values()) {
        for (const face of ['top', 'bottom'] as const) {
          const spots = part.spots[face];
          expect(spots.length > 0, `${board.id} ${part.id} ${face}`).toBe(part.faces[face] !== null);
          // The first spot is the middle of a shape, inside that shape's footprint.
          const first = spots[0];
          if (!first) continue;
          const boxes = part.group.children.filter((h) => h.userData.face === face).map((h) => new THREE.Box3().setFromObject(h));
          expect(boxes.some((b) => first.x >= b.min.x && first.x <= b.max.x && first.z >= b.min.z && first.z <= b.max.z), `${board.id} ${part.id}`).toBe(true);
        }
      }
      disposeTree(a.root);
    }
  });

  it('measures the whole model', () => {
    const model = esp();
    const a = assemble(model, materials(model));
    const b = new THREE.Box3().setFromObject(a.root);
    expect(a.box.min.toArray()).toEqual(b.min.toArray());
    expect(a.box.max.toArray()).toEqual(b.max.toArray());
  });
});

describe('disposeTree and Materials.dispose', () => {
  it('free every geometry, material and texture of the model, including faded and cached ones no mesh holds', () => {
    const model = esp();
    const m = materials(model);
    const a = assemble(model, m);
    const map = new THREE.Texture();
    const firstGlow = a.parts.values().next().value!.glow[0]!;
    firstGlow.map = map;
    const lit = a.pins.get('io23')!.marker.material as THREE.Material;
    const faded = m.faded(lit);
    expect(m.faded(lit)).toBe(faded);
    expect(faded.opacity).toBe(0.14);
    expect(faded.transparent).toBe(true);
    expect(faded.depthWrite).toBe(false);
    // In focus: a cached glowing copy, its own colour given off as light, writing no depth.
    const glowing = m.lit(lit) as THREE.MeshStandardMaterial;
    expect(m.lit(lit)).toBe(glowing);
    expect(glowing).not.toBe(lit);
    expect(glowing.emissive.getHex()).toBe((lit as THREE.MeshStandardMaterial).color.getHex());
    expect(glowing.emissiveIntensity).toBe(LIT_GLOW);
    expect(glowing.depthWrite).toBe(false);
    expect((lit as THREE.MeshStandardMaterial).emissive.getHex()).toBe(0);

    const things = new Set<THREE.EventDispatcher<{ dispose: object }>>([map, faded, glowing, ...sharedOf(m)]);
    for (const mesh of meshesOf(a.root)) {
      things.add(mesh.geometry);
      for (const mat of materialsOf(mesh)) things.add(mat);
    }
    const freed = new Set<unknown>();
    for (const t of things) t.addEventListener('dispose', () => freed.add(t));
    disposeTree(a.root);
    m.dispose();
    expect([...things].filter((t) => !freed.has(t)).map((t) => (t as { name?: string; type?: string }).name || (t as { type?: string }).type)).toEqual([]);
  });
});
