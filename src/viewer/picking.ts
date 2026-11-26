import * as THREE from 'three';

/*
 * What a pointer is over, and when a pointer-up is a tap.
 */

/** A pointer-up within this many CSS px of its pointer-down is a tap, not a drag (handoff brief, gotcha 7). */
export const TAP_SLOP = 6;

type Point = { x: number; y: number };
export const isTap = (down: Point, up: Point) => Math.hypot(up.x - down.x, up.y - down.y) <= TAP_SLOP;

export type Hit = { pin: string } | { part: string } | null;

/**
 * The first thing along the ray: a pin (its target), a part, or null for the board or empty stage, so the board blocks
 * whatever is behind it. The objects are tested as listed, not their children. Three's raycaster does not look at
 * `visible`, so the hidden pin targets are still hit.
 *
 * Fine-pitch pins have targets wider than their spacing, so neighbours overlap and a ray can meet two at the same
 * distance (their faces are level): of the pin targets met within TIE mm of the first, the one whose middle is
 * nearest the point met is the pin, as a person pointing at a pad means that pad.
 */
export function pick(ray: THREE.Raycaster, objects: THREE.Object3D[]): Hit {
  const hits = ray.intersectObjects(objects, false);
  let first = hits[0];
  if (first && typeof first.object.userData.pinId === 'string') {
    const off = (h: THREE.Intersection) => {
      const c = h.object.getWorldPosition(centre);
      return Math.hypot(h.point.x - c.x, h.point.z - c.z);
    };
    for (const h of hits) {
      if (h.distance - hits[0]!.distance > TIE) break;
      if (typeof h.object.userData.pinId === 'string' && off(h) < off(first)) first = h;
    }
  }
  for (let o: THREE.Object3D | null = first?.object ?? null; o; o = o.parent) {
    if (typeof o.userData.pinId === 'string') return { pin: o.userData.pinId };
    if (typeof o.userData.partId === 'string') return { part: o.userData.partId };
  }
  return null;
}
/** Pin targets met this close together along a ray (mm) are met together. */
const TIE = 0.05;
const centre = new THREE.Vector3();

export interface PointerHandlers {
  /** A mouse or pen moved over the canvas with no button down (touch never hovers). Canvas CSS px. */
  hover(x: number, y: number): void;
  /** The mouse or pen left the canvas. */
  leave(): void;
  /**
   * One pointer went down and up within TAP_SLOP px with the primary button, with no second pointer down meanwhile.
   * Canvas CSS px; `pointerType` is the pointer's: 'mouse', 'pen' or 'touch'.
   */
  tap(x: number, y: number, pointerType: string): void;
}

/**
 * Listens for hovers and taps on the canvas; returns the function that stops listening. OrbitControls listens on the
 * same canvas for drags and zooms, and keeps `touch-action: none` on it (and only on it): a browser fixes a touch's
 * scrolling when the touch starts, so a finger that starts on the canvas turns the model and one that starts
 * anywhere else scrolls the page. (Setting it in pointerdown would come too late: the page scrolls and the pointer
 * is cancelled.)
 */
export function listenPointer(canvas: HTMLCanvasElement, h: PointerHandlers): () => void {
  const down = new Map<number, Point>();
  let multi = false;
  const local = (e: PointerEvent): Point => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: PointerEvent) => {
    // Only the primary button taps (a finger and a pen's tip are button 0 too); a right click opens the menu.
    if (e.button !== 0) return;
    down.set(e.pointerId, local(e));
    if (down.size > 1) multi = true;
  };
  const onUp = (e: PointerEvent) => {
    const start = down.get(e.pointerId);
    down.delete(e.pointerId);
    const p = local(e);
    if (start && !multi && isTap(start, p)) h.tap(p.x, p.y, e.pointerType);
    if (down.size === 0) multi = false;
  };
  const onCancel = (e: PointerEvent) => {
    down.delete(e.pointerId);
    if (down.size === 0) multi = false;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || e.buttons !== 0) return;
    const p = local(e);
    h.hover(p.x, p.y);
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') h.leave();
  };
  const on = [
    ['pointerdown', onDown], ['pointerup', onUp], ['pointercancel', onCancel], ['pointermove', onMove], ['pointerleave', onLeave],
  ] as const;
  for (const [type, fn] of on) canvas.addEventListener(type, fn);
  return () => { for (const [type, fn] of on) canvas.removeEventListener(type, fn); };
}
