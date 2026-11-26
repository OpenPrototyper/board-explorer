import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ViewerModel } from '../lib/viewer-model';
import { buildBoard } from './board-mesh';
import { corners } from './camera';
import { buildHeaders, markerRadius, type PinView } from './headers';
import type { Materials, Theme } from './materials';
import { placeShape } from './place';
import { BUILDERS } from './shapes';
import { PROUD } from './shapes/common';

/*
 * The assembled model (board, headers, parts) and the stage it is drawn on (renderer, environment, lights).
 */

export interface PartView {
  id: string;
  /** `part:<id>`, `userData.partId` set; one placed holder per shape, `userData.face` set. */
  group: THREE.Group;
  /** The part's own copies of the shared materials, which glow when it is selected (printed labels left out). */
  glow: THREE.MeshStandardMaterial[];
  /** The world box of all its shapes. */
  box: THREE.Box3;
  /** The world boxes of its shapes on each face, null for a face it has nothing on. */
  faces: { top: THREE.Box3 | null; bottom: THREE.Box3 | null };
  /** Where its label points: the middle of the top of its top-face shapes, and of the bottom of its underside ones. */
  top: THREE.Vector3 | null;
  bottom: THREE.Vector3 | null;
  /**
   * Points on the part, on each face, where a tap would land on it: the middle of each shape's top (bottom
   * underneath), nearest the label's point first, then a grid over each shape's top. The label's own point can be
   * bare board, as between the LEDs of a row, or behind a taller part.
   */
  spots: { top: THREE.Vector3[]; bottom: THREE.Vector3[] };
}

export interface Assembly {
  root: THREE.Group;
  /** The board's body: it receives shadows and blocks picks from behind. */
  board: THREE.Mesh;
  parts: Map<string, PartView>;
  pins: Map<string, PinView>;
  /** What a pointer can hit: every pin target, every part mesh and the board. */
  pickables: THREE.Object3D[];
  /** The world box of the whole model. */
  box: THREE.Box3;
  /**
   * Points round what is drawn, for fitting the camera: the corners of the board, of each header's body (a socket has none), of each
   * pin's marker and of each shape. Much closer to the model's outline than the corners of its box, which stand in
   * the air above a flat board wherever its tallest part is not.
   */
  hull: THREE.Vector3[];
}

const isMesh = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true;

const listOf = (m: THREE.Material | THREE.Material[]) => (Array.isArray(m) ? m : [m]);

/**
 * Gives every mesh of a part its own copy of each material it uses, one copy per material per part, so the part
 * can glow without lighting another part that shares the material. Printed labels already own theirs. Returns the
 * copies that can glow.
 */
function ownMaterials(group: THREE.Group): THREE.MeshStandardMaterial[] {
  const copies = new Map<THREE.Material, THREE.Material>();
  const glow: THREE.MeshStandardMaterial[] = [];
  const own = (mat: THREE.Material) => {
    if (mat.name === 'label') return mat;
    let c = copies.get(mat);
    if (!c) {
      c = mat.clone();
      copies.set(mat, c);
      if ((c as THREE.MeshStandardMaterial).isMeshStandardMaterial && !c.userData.invisible) glow.push(c as THREE.MeshStandardMaterial);
    }
    return c;
  };
  group.traverse((o) => {
    if (isMesh(o)) o.material = Array.isArray(o.material) ? o.material.map(own) : own(o.material);
  });
  return glow;
}

/**
 * Builds the whole model from the view model: the board, its headers, and every part with shapes, each part with its
 * own materials. Parts and header bodies cast shadows and the board receives them; markers, rings, labels and pick
 * targets do neither, and the targets are hidden (the raycaster still hits them; it saves a draw call per pin).
 */
export function assemble(model: ViewerModel, m: Materials): Assembly {
  const root = new THREE.Group();
  root.name = 'model';
  const boardGroup = buildBoard(model, m);
  const board = boardGroup.getObjectByName('board-body') as THREE.Mesh;
  board.receiveShadow = true;
  const { group: headers, pins } = buildHeaders(model, m);
  for (const h of headers.children) if (h.name.startsWith('header:')) h.traverse((o) => { if (isMesh(o)) o.castShadow = true; });
  for (const p of pins.values()) p.target.visible = false;
  root.add(boardGroup, headers);

  const groups: { id: string; group: THREE.Group; glow: THREE.MeshStandardMaterial[] }[] = [];
  for (const part of model.parts) {
    if (part.shapes.length === 0) continue;
    const group = new THREE.Group();
    group.name = `part:${part.id}`;
    group.userData.partId = part.id;
    for (const s of part.shapes) {
      const holder = placeShape(BUILDERS[s.kind](s, m), s, model.size.t);
      holder.userData.face = s.face;
      group.add(holder);
    }
    const glow = ownMaterials(group);
    group.traverse((o) => { if (isMesh(o)) o.castShadow = listOf(o.material).every((x) => x.name !== 'label'); });
    root.add(group);
    groups.push({ id: part.id, group, glow });
  }
  root.updateMatrixWorld(true);
  liftSockets(model, pins, groups.flatMap((g) => g.group.children));

  const parts = new Map<string, PartView>();
  const mid = (b: THREE.Box3, y: number) => {
    const c = b.getCenter(new THREE.Vector3());
    return new THREE.Vector3(c.x, y, c.z);
  };
  for (const { id, group, glow } of groups) {
    const faces: PartView['faces'] = { top: null, bottom: null };
    const shapes: Record<'top' | 'bottom', THREE.Box3[]> = { top: [], bottom: [] };
    for (const holder of group.children) {
      const face = holder.userData.face as 'top' | 'bottom';
      const b = new THREE.Box3().setFromObject(holder);
      if (!b.isEmpty()) shapes[face].push(b);
      faces[face] = (faces[face] ?? new THREE.Box3()).union(b);
    }
    const box = new THREE.Box3();
    if (faces.top) box.union(faces.top);
    if (faces.bottom) box.union(faces.bottom);
    const top = faces.top ? mid(faces.top, faces.top.max.y) : null;
    const bottom = faces.bottom ? mid(faces.bottom, faces.bottom.min.y) : null;
    const spotsOn = (list: THREE.Box3[], label: THREE.Vector3 | null, up: boolean): THREE.Vector3[] => {
      if (!label) return [];
      const y = (b: THREE.Box3) => (up ? b.max.y : b.min.y);
      const middles = list.map((b) => mid(b, y(b))).sort((p, q) => p.distanceTo(label) - q.distanceTo(label));
      const grid = list.flatMap((b) => [0.2, 0.5, 0.8].flatMap((u) => [0.2, 0.5, 0.8].map((v) =>
        new THREE.Vector3(b.min.x + u * (b.max.x - b.min.x), y(b), b.min.z + v * (b.max.z - b.min.z)))));
      return [...middles, ...grid];
    };
    parts.set(id, {
      id, group, glow, box, faces, top, bottom,
      spots: { top: spotsOn(shapes.top, top, true), bottom: spotsOn(shapes.bottom, bottom, false) },
    });
  }
  const partMeshes: THREE.Mesh[] = [];
  for (const p of parts.values()) p.group.traverse((o) => { if (isMesh(o)) partMeshes.push(o); });
  const pickables = [...[...pins.values()].map((p) => p.target), ...partMeshes, board];
  // An object that draws nothing (a socket header: its part is the connector) has an empty box, whose corners are
  // infinite and would make every fitted camera distance NaN; it has nothing to outline, so it is left out.
  const hull = [boardGroup, ...headers.children.filter((h) => h.name.startsWith('header:')), ...[...pins.values()].map((p) => p.marker),
    ...groups.flatMap((g) => g.group.children)].map((o) => new THREE.Box3().setFromObject(o)).filter((b) => !b.isEmpty()).flatMap(corners);
  return { root, board, parts, pins, pickables, box: new THREE.Box3().setFromObject(root), hull };
}

/**
 * A socket header draws nothing: its part's shape is the connector, standing over the pins (headers.ts puts their
 * markers on the board face, under it). Each pin's marker, ring, pick target and pop-up point go up to the top of the
 * shape over it (its bottom, underneath), the highest surface a person sees for that pin, so it can be seen and
 * pointed at. A shape whose footprint the marker reaches into counts as over it. A pin no shape covers stays on the
 * board face.
 */
function liftSockets(model: ViewerModel, pins: Map<string, PinView>, holders: THREE.Object3D[]): void {
  const boxes = holders.map((h) => ({ face: h.userData.face as 'top' | 'bottom', box: new THREE.Box3().setFromObject(h) }));
  for (const h of model.headers) {
    if (h.style !== 'socket') continue;
    const down = h.face === 'bottom';
    const r = markerRadius(h);
    for (const p of h.pins) {
      const view = pins.get(p.id);
      const over = boxes.filter((b) => b.face === h.face && !b.box.isEmpty() &&
        p.x > b.box.min.x - r && p.x < b.box.max.x + r && p.z > b.box.min.z - r && p.z < b.box.max.z + r);
      if (!view || over.length === 0) continue;
      // How far the shapes stand off the face, outward.
      const rise = down ? -Math.min(...over.map((b) => b.box.min.y)) - model.size.t : Math.max(...over.map((b) => b.box.max.y));
      const at = (height: number) => (down ? -model.size.t - height : height);
      view.marker.position.y = at(rise + PROUD);
      view.ring.position.y = at(rise + 2 * PROUD);
      view.top.y = at(rise + PROUD);
      // The target reaches from the face to just past the marker.
      const t = view.target as THREE.Mesh;
      t.geometry.computeBoundingBox();
      const tall = t.geometry.boundingBox!.max.y - t.geometry.boundingBox!.min.y;
      const want = rise + PROUD + 0.6;
      t.scale.y = want / tall;
      t.position.y = at(want / 2);
      view.marker.updateMatrixWorld(true);
      view.ring.updateMatrixWorld(true);
      t.updateMatrixWorld(true);
    }
  }
}

/**
 * Frees every geometry and material under `root`, every texture any of those materials holds (`map` or any other
 * slot: face prints, printed labels), and every light's shadow map. Shared geometry is freed once.
 */
export function disposeTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((o) => {
    if (isMesh(o)) {
      geometries.add(o.geometry);
      for (const mat of listOf(o.material)) materials.add(mat);
    }
    if ((o as THREE.Light).isLight) (o as THREE.Light).dispose();
  });
  for (const g of geometries) g.dispose();
  for (const mat of materials) {
    for (const v of Object.values(mat)) if ((v as THREE.Texture | null)?.isTexture) (v as THREE.Texture).dispose();
    mat.dispose();
  }
}

/** Where the key light shines from (above, front left) and the fill from (below, back right), as in the prototype. */
const KEY_FROM = new THREE.Vector3(-28, 60, 38).normalize();
const FILL_FROM = new THREE.Vector3(24, -60, -30).normalize();
/** Light levels, set by eye against the prototype (handoff brief, section 8: physical light units). */
const KEY = 2.2;
const FILL = 0.9;
const ENVIRONMENT = 0.85;

export interface Stage {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  /** The environment map's render target, which the stage owns. */
  environment: THREE.WebGLRenderTarget;
}

/**
 * One renderer (sRGB output, device pixel ratio capped at 2, soft shadows), a scene on the stage colour, a
 * RoomEnvironment for reflections on metal (a ready-made scene, so not black: handoff brief, gotcha 2), one key
 * light casting shadows over the whole model and one fill light from below.
 */
export function makeStage(canvas: HTMLCanvasElement, theme: Theme, sphere: THREE.Sphere): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  try {
    return { renderer, ...dress(renderer, theme, sphere) };
  } catch (e) {
    // The renderer holds a WebGL context, and a browser allows only a few at once: let it go before passing the throw on.
    renderer.dispose();
    renderer.forceContextLoss();
    throw e;
  }
}

/** The renderer's settings, and the scene with its environment and lights. */
function dress(renderer: THREE.WebGLRenderer, theme: Theme, sphere: THREE.Sphere): Omit<Stage, 'renderer'> {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.stage);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = ENVIRONMENT;

  const R = sphere.radius;
  const key = new THREE.DirectionalLight(0xffffff, KEY);
  key.position.copy(KEY_FROM).multiplyScalar(3 * R).add(sphere.center);
  key.target.position.copy(sphere.center);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 2 * R, far: 4 * R });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 2;
  const fill = new THREE.DirectionalLight(0xffffff, FILL);
  fill.position.copy(FILL_FROM).multiplyScalar(3 * R).add(sphere.center);
  fill.target.position.copy(sphere.center);
  scene.add(key, key.target, fill, fill.target);
  return { scene, environment };
}
