import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/*
 * Where the camera stands and how it moves. Poses are three.js Spherical angles of the camera about its target: phi
 * from +y (straight above), theta about y from +z toward +x. The camera's up is always +y, as OrbitControls keeps it.
 */

export type View = '3d' | 'top' | 'underside';

/** Vertical field of view, degrees. */
export const FOV = 32;
/** The share of the view's half-size kept clear round a fitted model. */
export const MARGIN = 0.12;
/** How long a camera move takes, ms. */
export const MOVE_MS = 600;
/** One idle turn takes this long, s. */
export const TURN_S = 40;
/** How far the top and underside views stand off the vertical, radians: straight, but not exactly on the pole. */
const POLE = 1e-3;

/**
 * The three views.
 * - 3d: three-quarter, from above the +z (front) edge and a little toward -x.
 * - top: straight down. Theta π/2 stands the camera off toward +x, so -x is at the top and +z on the left, as in the
 *   flat drawing.
 * - underside: straight up from below the +z edge (theta 0): +x to the right and +z at the top. Underside parts (turned
 *   over about x by place.ts) and the underside print (board-mesh.ts) read upright here; the prototype's theta π would
 *   show them upside down. A move to it from above swings over the long +z edge, as you tip a board toward you.
 */
export const VIEWS: Record<View, { phi: number; theta: number }> = {
  '3d': { phi: 0.92, theta: -0.5 },
  top: { phi: POLE, theta: Math.PI / 2 },
  underside: { phi: Math.PI - POLE, theta: 0 },
};

export interface Pose { target: THREE.Vector3; radius: number; phi: number; theta: number }

/** The camera's right, up and backward directions when it looks along (phi, theta), as `lookAt` builds them with up +y. */
function basis(phi: number, theta: number) {
  const back = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);
  const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
  return { right, up: back.clone().cross(right), back };
}

/** The eight corners of a box. */
export function corners(b: THREE.Box3): THREE.Vector3[] {
  return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
}

/**
 * The least distance from `target` at which a camera looking along (phi, theta) sees every corner of `box`, `margin` of
 * the half-size clear of the edges of a view `aspect` wide.
 */
export function fitRadius(box: THREE.Box3, target: THREE.Vector3, phi: number, theta: number, aspect: number, fov = FOV, margin = MARGIN): number {
  return fitPoints(corners(box), target, phi, theta, aspect, fov, margin);
}

/**
 * The least distance from `target` at which a camera looking along (phi, theta) sees every one of `points`, `margin`
 * of the half-size clear of the edges of a view `aspect` wide. Exact for a perspective camera: each point needs
 * d >= depth + |offset| / tan(half angle), across and up.
 */
export function fitPoints(points: readonly THREE.Vector3[], target: THREE.Vector3, phi: number, theta: number, aspect: number, fov = FOV, margin = MARGIN): number {
  const { right, up, back } = basis(phi, theta);
  const tanV = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * (1 - margin);
  const tanH = tanV * aspect;
  const rel = new THREE.Vector3();
  let d = 0;
  for (const p of points) {
    rel.subVectors(p, target);
    const z = rel.dot(back);
    d = Math.max(d, z + Math.abs(rel.dot(right)) / tanH, z + Math.abs(rel.dot(up)) / tanV);
  }
  return d;
}

/** The share of the view's half-size kept clear round the model in the 3D overview, which is fitted as it turns. */
export const TURN_MARGIN = 0.06;
/** The overview's distance through the idle turn is kept in a table, one entry per degree. */
const TURN_STEPS = 360;
/** How many degrees either side of an angle the overview's distance looks to (see turnTable). */
const TURN_SPAN = 20;

/**
 * The 3D overview's distance at each degree of the idle turn (theta 0 to 2π), for `fitAt(theta)`, the least distance
 * that fits the model seen from that angle. Each entry is the most `fitAt` asks for within TURN_SPAN degrees either
 * side, averaged over the same span. Every value in that average fits the angle itself, so the model never comes
 * closer than TURN_MARGIN to an edge; and the average changes its pace gradually, so the camera eases in and out as
 * the model turns instead of bouncing at the angles where the binding corner changes. Fitting every angle at once, as
 * before, left the board filling about two thirds of the canvas's width.
 */
export function turnTable(fitAt: (theta: number) => number): Float64Array {
  const at = Float64Array.from({ length: TURN_STEPS }, (_, i) => fitAt((i / TURN_STEPS) * 2 * Math.PI));
  const wrap = (i: number) => (i + TURN_STEPS) % TURN_STEPS;
  const most = at.map((_, i) => {
    let m = 0;
    for (let j = -TURN_SPAN; j <= TURN_SPAN; j++) m = Math.max(m, at[wrap(i + j)]!);
    return m;
  });
  return most.map((_, i) => {
    let sum = 0;
    for (let j = -TURN_SPAN; j <= TURN_SPAN; j++) sum += most[wrap(i + j)]!;
    return sum / (2 * TURN_SPAN + 1);
  });
}

/** The overview's distance at `theta`, read from a turnTable between its entries. */
export function turnRadius(table: Float64Array, theta: number): number {
  const u = ((((theta / (2 * Math.PI)) % 1) + 1) % 1) * table.length;
  const i = Math.floor(u) % table.length;
  const k = u - Math.floor(u);
  return table[i]! * (1 - k) + table[(i + 1) % table.length]! * k;
}

/** Puts the camera at a pose, looking at its target. */
export function poseCamera(camera: THREE.PerspectiveCamera, pose: Pose) {
  camera.position.setFromSphericalCoords(pose.radius, pose.phi, pose.theta).add(pose.target);
  camera.lookAt(pose.target);
  camera.updateMatrixWorld();
}

/** The camera's pose about a target. */
export function poseOf(camera: THREE.Camera, target: THREE.Vector3): Pose {
  const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
  return { target: target.clone(), radius: s.radius, phi: s.phi, theta: s.theta };
}

/** Slow, fast, slow: cubic ease in and out. */
export const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

/** The pose a share `k` of the way from a to b, turning about y the short way round. */
export function lerpPose(a: Pose, b: Pose, k: number): Pose {
  let turn = b.theta - a.theta;
  turn -= 2 * Math.PI * Math.round(turn / (2 * Math.PI));
  return {
    target: a.target.clone().lerp(b.target, k),
    radius: a.radius + (b.radius - a.radius) * k,
    phi: a.phi + (b.phi - a.phi) * k,
    theta: a.theta + turn * k,
  };
}

/**
 * What of the view something on the page covers (the part's card): the share of its height at its foot, and the
 * share of its width at its right, each 0 to 0.9.
 */
export interface Cover { bottom: number; right: number }

/**
 * Where to look at one part: from its own face of the board (a part underneath is seen from below, swung over the +z
 * edge so its print reads), tilted between 0.5 and 0.95 rad off the vertical, close enough to fill about a third of
 * the view but never nearer than `min` or farther than `max`.
 *
 * `cover`: what of the view the part's card covers, at its foot (a phone in full screen) or at its right (a wide
 * stage). The part is then framed in the middle of what is left, above or to the left of the card: the camera looks at
 * a point below the part, or to its right, by as much as puts the part there.
 */
export function partPose(box: THREE.Box3, from: Pose, below: boolean, aspect: number, min: number, max: number, cover: Cover = { bottom: 0, right: 0 }): Pose {
  const centre = box.getCenter(new THREE.Vector3());
  let { phi, theta } = from;
  if (below !== phi > Math.PI / 2) {
    phi = Math.PI - phi;
    if (below) theta = 0;
  }
  const tilt = THREE.MathUtils.clamp(below ? Math.PI - phi : phi, 0.5, 0.95);
  phi = below ? Math.PI - tilt : tilt;
  const size = box.getSize(new THREE.Vector3());
  const room = box.clone().expandByScalar(Math.max(4, Math.max(size.x, size.z)));
  const bottom = THREE.MathUtils.clamp(cover.bottom, 0, 0.9);
  const right = THREE.MathUtils.clamp(cover.right, 0, 0.9);
  // The open view is (1 - right) of the width and (1 - bottom) of the height: its half-angle up is that much smaller,
  // and its aspect is the open width over the open height.
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV) / 2);
  const fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanHalf * (1 - bottom)));
  const radius = THREE.MathUtils.clamp(fitRadius(room, centre, phi, theta, (aspect * (1 - right)) / (1 - bottom), fov), min, max);
  // The open view's middle is bottom / 2 of the height above the view's, and right / 2 of the width left of it: at the
  // part's distance, that is `bottom` of the half-height the view spans there, and `right` of the half-width.
  const { up, right: across } = basis(phi, theta);
  const target = centre.clone()
    .addScaledVector(up, -bottom * radius * tanHalf)
    .addScaledVector(across, right * radius * tanHalf * aspect);
  return { target, radius, phi, theta };
}

/**
 * Near and far planes hugging the model's bounding sphere, so the depth buffer's precision is spent on the model.
 * (SwiftShader, the tests' software renderer, still lets a few thin parts show through the board as 1 px lines when
 * multisampling is on, however tight the planes: that is its multisampling, gone with antialias off.)
 */
export function fitClipping(camera: THREE.PerspectiveCamera, sphere: THREE.Sphere) {
  const d = camera.position.distanceTo(sphere.center);
  const near = Math.max(d - sphere.radius, d * 0.05, 0.01);
  const far = d + sphere.radius;
  if (Math.abs(camera.near - near) > 1e-6 || Math.abs(camera.far - far) > 1e-6) {
    camera.near = near;
    camera.far = far;
    camera.updateProjectionMatrix();
  }
}

/**
 * Orbit controls with damping: one finger or the left button turns, two fingers or the wheel zoom (two fingers also
 * pan), zoom limited by the model's size. The target stays within the model's radius of its centre, so it cannot be
 * lost off screen.
 */
export function makeControls(camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement, sphere: THREE.Sphere): OrbitControls {
  const c = new OrbitControls(camera, canvas);
  c.enableDamping = true;
  c.dampingFactor = 0.09;
  c.minDistance = Math.max(sphere.radius * 0.3, 4);
  c.maxDistance = sphere.radius * 8;
  c.screenSpacePanning = true;
  c.cursor.copy(sphere.center);
  c.maxTargetRadius = sphere.radius;
  c.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  return c;
}
