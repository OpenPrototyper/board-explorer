import * as THREE from 'three';
import type { ViewerModel } from '../lib/viewer-model';
import { FOV, MOVE_MS, TURN_MARGIN, TURN_S, VIEWS, ease, fitClipping, fitPoints, lerpPose, makeControls, partPose, poseCamera, poseOf, turnRadius, turnTable, type Pose, type View } from './camera';
import { makeLabels, type Rect } from './labels';
import { makeMaterials, type Theme } from './materials';
import { listenPointer, pick, type Hit } from './picking';
import { assemble, disposeTree, makeStage } from './scene';

export type { View } from './camera';
export type { Theme } from './materials';
export { MOVE_MS } from './camera';
export { webglAvailable } from './support';

/*
 * The 3D viewer: mountViewer draws a board's view model into a host element and returns a handle. All runtime state
 * lives here, in maps keyed by id; the view model is never changed (handoff brief, gotcha 1). Points are CSS pixels
 * from the canvas's top-left corner.
 */

export interface ViewerHandle {
  setView(view: View, opts?: { instant?: boolean }): void;
  /** null lights every pin as built; otherwise those pins' markers grow 1.6 times and glow, every other fades to 0.14. */
  setFocus(pinIds: string[] | null): void;
  /** A highlight ring on that pin. */
  setHoverPin(pinId: string | null): void;
  /** Glow, fly to it, ring its pins; null clears and returns to the overview. `instant`: be there at once, no flight. */
  selectPart(partId: string | null, opts?: { instant?: boolean }): void;
  /** The view the camera is in: a picked part on the top face, from Underside, turns it to '3d'. */
  currentView(): View;
  setLabels(on: boolean): void;
  setTheme(theme: Theme): void;
  /**
   * How many CSS px of the canvas something on the page covers (the part's card), at its foot (a phone in full screen)
   * and at its right (a wide stage); 0 where nothing does. A selected part is framed in the middle of what is left.
   */
  setCover(px: { bottom: number; right: number }): void;
  /**
   * Where a pin or part is drawn, in CSS pixels inside the canvas; `visible` when it faces the camera, unhidden, on
   * screen. A part's point is one where a tap lands on it (it is `visible` only if there is such a point).
   */
  project(id: { pin: string } | { part: string }): { x: number; y: number; visible: boolean } | null;
  resize(): void;
  /**
   * Counts as the visitor's first touch, as a drag or a tap on the model does: the idle turn stops for good and
   * `onInteract` fires (once). The stage calls it when the visitor picks a colour or opens a pin's pop-up.
   */
  interact(): void;
  /** Removes the canvas, labels and listeners, and frees every geometry, material and texture. */
  dispose(): void;
  /** Test hooks, present only when mounted with `testHooks`. */
  readonly test?: ViewerTest;
}

export interface ViewerTest {
  /** The renderer's geometry and texture counts (renderer.info.memory), live. */
  memory(): { geometries: number; textures: number };
  /**
   * The counts once dispose had freed the viewer's own geometries and textures, read before it let the renderer go
   * (the renderer's own dispose frees whatever is left, so the final counts alone prove nothing). One texture is
   * the renderer's, not the viewer's: three's 16 by 16 DFG lookup table, which it uploads for any physically based
   * material and frees in its own dispose. Null before dispose.
   */
  leftAtDispose(): { geometries: number; textures: number } | null;
  /** Draw calls and triangles of the last frame, shadow pass included. */
  render(): { calls: number; triangles: number };
  /** The camera's azimuth about its target, radians. */
  azimuth(): number;
  /** The camera's distance from its target, millimetres: smaller when zoomed in. */
  distance(): number;
  /** Whether a frame is asked for: the loop runs only while something moves (a turn, a glide, a camera move). */
  looping(): boolean;
  /** The opacity a pin's marker is drawn with: 1 when lit, 0.14 when out of focus. */
  markerOpacity(pinId: string): number | null;
  /** How much a pin's marker is scaled: 1, or LIT_SCALE while its colour is picked. */
  markerScale(pinId: string): number | null;
  /** How strongly a pin's marker glows (its material's emissive intensity, 0 when it has no emissive colour). */
  markerGlow(pinId: string): number | null;
  /** The pins that wear a highlight ring now, sorted. */
  ringed(): string[];
  /** The stage colour behind the model, `#rrggbb`. */
  background(): string;
  /** The selected part, or null. */
  selected(): string | null;
  /** How many viewers this page has mounted and not yet disposed. */
  viewers(): number;
  /** How many of them have a frame asked for: their render loop is running. */
  loops(): number;
  /**
   * Draws a frame now and reads it back: the share of the canvas's pixels that differ from the stage colour. A blank
   * canvas (nothing drawn, or the camera lost, as a fit gone NaN leaves it) gives 0.
   */
  drawn(): number;
  /** What a tap at this canvas point (CSS px) would land on. */
  hit(x: number, y: number): Hit;
}

export interface ViewerEvents {
  /** The pointer moved onto a pin (its point is the pin's projected anchor) or off every pin (null). Never from touch. */
  onPinHover(pinId: string | null, point: { x: number; y: number } | null): void;
  /** A tap or click on a pin; `touch`: by a finger, which has no hover to show the pop-up first. */
  onPinTap(pinId: string, point: { x: number; y: number }, touch: boolean): void;
  /** A tap or a label picked a part; null for a tap on the board or empty stage. */
  onPartTap(partId: string | null): void;
  /** The first drag, zoom, tap or label click: the caller stops the hint. Called once. */
  onInteract(): void;
  /** The browser took the WebGL context away: nothing is drawn until it is given back (`onContextRestored`). */
  onContextLost?(): void;
  /** The browser gave the context back. Its GPU resources are gone, so the caller disposes this viewer and mounts anew. */
  onContextRestored?(): void;
  /**
   * A mouse wheel without Ctrl or Cmd over the canvas: it scrolls the page, not the model (Ctrl or Cmd + wheel and a
   * pinch zoom). The caller may say how to zoom.
   */
  onWheelScroll?(): void;
}

/** A selected part glows with this much of the highlight colour in its brightest channel, dark highlights too. */
const GLOW = 0.42;
const MAX_GLOW = 8;
/** How much a pin's marker grows while its colour is picked. */
const LIT_SCALE = 1.6;

/** The viewers of this page that are mounted and not yet disposed, each with whether its loop runs (test hooks). */
const live = new Set<() => boolean>();

type Opts = { reducedMotion?: boolean; testHooks?: boolean; keepSelectedLabel?: boolean };

/**
 * `reducedMotion`: no idle turn, no glide after a drag, every camera move instant. Given, it stays as given; left out,
 * it follows the page's `prefers-reduced-motion` and changes when that does. `keepSelectedLabel`: the selected part's
 * label shows while the labels are off (a page with no panel to name the part).
 *
 * A throw while mounting leaves nothing behind: whatever was already made (the canvas, the renderer and its WebGL
 * context, the labels, the listeners and observers, a frame asked for) is undone before the throw is passed on.
 */
export function mountViewer(canvasHost: HTMLElement, model: ViewerModel, theme: Theme, events: ViewerEvents, opts: Opts = {}): ViewerHandle {
  const undo: (() => void)[] = [];
  try {
    return build(undo, canvasHost, model, theme, events, opts);
  } catch (e) {
    try {
      unwind(undo);
    } catch {
      /* the mount's own throw is the one to pass on */
    }
    throw e;
  }
}

/**
 * Runs the undo steps, newest first: each thing set up is taken down before what it was built on. A step that throws
 * does not keep the others from running; the first such throw is passed on at the end.
 */
function unwind(undo: (() => void)[]): void {
  let failed = false;
  let first: unknown;
  for (const step of undo.splice(0).reverse()) {
    try {
      step();
    } catch (e) {
      if (!failed) first = e;
      failed = true;
    }
  }
  if (failed) throw first;
}

/** Sets the viewer up, adding to `undo`, as it goes, how to take down each thing it has just made. */
function build(undo: (() => void)[], canvasHost: HTMLElement, model: ViewerModel, theme: Theme, events: ViewerEvents, opts: Opts): ViewerHandle {
  const motion = opts.reducedMotion === undefined ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let reduced = opts.reducedMotion ?? motion!.matches;
  const m = makeMaterials(model.appearance, theme);
  const a = assemble(model, m);
  const sphere = a.box.getBoundingSphere(new THREE.Sphere());
  const centre = a.box.getCenter(new THREE.Vector3());
  const t = model.size.t;

  let disposed = false;
  let raf = 0;
  let memoryAtDispose: { geometries: number; textures: number } | null = null;
  // Last of all: no frame drawn after this, and nothing arriving later (the fonts' promise) asks for one.
  undo.push(() => {
    disposed = true;
    cancelAnimationFrame(raf);
  });
  const looping = () => raf !== 0;
  live.add(looping);
  undo.push(() => live.delete(looping));

  const restorePosition = getComputedStyle(canvasHost).position === 'static';
  if (restorePosition) canvasHost.style.position = 'relative';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `3D model of ${model.name}`);
  canvasHost.append(canvas);
  undo.push(() => {
    canvas.remove();
    if (restorePosition) canvasHost.style.position = '';
  });

  const { renderer, scene, environment } = makeStage(canvas, theme, sphere);
  scene.add(a.root);
  undo.push(() => {
    disposeTree(scene);
    m.dispose();
    environment.dispose();
    memoryAtDispose = { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures };
    renderer.dispose();
    // Let the context go now: browsers allow only a few at once, and a removed canvas keeps its own until collected.
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  });
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 1000);
  const controls = makeControls(camera, canvas, sphere);
  undo.push(() => controls.dispose());
  controls.target.copy(centre);
  controls.enableDamping = !reduced;
  const shaped = model.parts.filter((p) => a.parts.has(p.id));
  const labels = makeLabels(canvasHost, shaped, theme, (id) => {
    interact();
    events.onPartTap(id);
  }, canvas);
  undo.push(() => labels.dispose());
  const partPins = new Map(model.parts.map((p) => [p.id, p.pins]));
  // Each marker's own material, kept while it wears its faded or glowing copy.
  const ownMaterial = new Map<THREE.Mesh, THREE.Material>();
  for (const p of a.pins.values()) p.marker.traverse((o) => { if ((o as THREE.Mesh).isMesh) ownMaterial.set(o as THREE.Mesh, (o as THREE.Mesh).material as THREE.Material); });

  let width = 1;
  let height = 1;
  let view: View = '3d';
  /** The camera is where the last setView or selectPart sent it (no drag since), so a resize refits it. */
  let atGoal = true;
  /** The distance the current goal needs for a direction. */
  let fit: (phi: number, theta: number) => number = () => sphere.radius * 3;
  /** While a part is selected: the pose that shows it, from the camera's angle `from`. */
  let framing: ((from: Pose) => Pose) | null = null;
  /** How many CSS px at the canvas's foot and at its right the page covers (setCover). */
  let cover = { bottom: 0, right: 0 };
  let interacted = false;
  let selected: string | null = null;
  let hoverPin: string | null = null;
  let pointerPin: string | null = null;
  let labelsOn = true;
  let flight: { from: Pose; to: Pose; t0: number; ms: number } | null = null;
  let onScreen = true;
  let last = 0;
  let pendingHover: { x: number; y: number } | null = null;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pinBoxes = new Map<string, THREE.Box3>();
  const corner = new THREE.Vector3();
  /** Whether the camera is on the top face's side of the board. */
  const above = () => camera.position.y > -t / 2;

  /* ---------- camera ---------- */

  /**
   * The distance a view needs. The 3D overview's follows the idle turn (camera.turnTable): it fits the model as seen
   * from the angle it is turned to, so the board fills the canvas, and moves smoothly as it turns. Pinout and Underside
   * fit the model as seen from where they look.
   */
  function fitView(v: View) {
    return v === '3d'
      ? (_phi: number, th: number) => turnRadius(overview(), th)
      : (p: number, th: number) => fitPoints(a.hull, centre, p, th, camera.aspect);
  }
  let turns: Float64Array | null = null;
  let turnsAspect = 0;
  /** The overview's distances through the turn, for the canvas's shape now (worked out again when it changes). */
  function overview(): Float64Array {
    if (!turns || turnsAspect !== camera.aspect) {
      turns = turnTable((th) => fitPoints(a.hull, centre, VIEWS['3d'].phi, th, camera.aspect, FOV, TURN_MARGIN));
      turnsAspect = camera.aspect;
    }
    return turns;
  }
  const viewPose = (v: View): Pose => ({ target: centre.clone(), radius: fitView(v)(VIEWS[v].phi, VIEWS[v].theta), ...VIEWS[v] });

  function place(p: Pose) {
    poseCamera(camera, p);
    controls.target.copy(p.target);
    controls.update();
  }

  /** Ends the damped glide of the last drag at once, so it cannot nudge a move that starts now. */
  function settle() {
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = !reduced;
  }

  function moveTo(to: Pose, instant: boolean) {
    settle();
    if (instant || reduced) {
      flight = null;
      place(to);
    } else flight = { from: poseOf(camera, controls.target), to, t0: performance.now(), ms: MOVE_MS };
    invalidate();
  }

  const idle = () => !interacted && !reduced && view === '3d' && selected === null && atGoal && flight === null;

  /* ---------- drawing ---------- */

  function toCanvas(p: THREE.Vector3) {
    const v = p.clone().project(camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, front: v.z > -1 && v.z < 1 };
  }

  /** The one label that shows with the labels off: the selected part's, where the page asked for that. */
  const kept = () => (opts.keepSelectedLabel ? selected : null);

  function placeLabels() {
    if (!labelsOn && kept() === null) return;
    const up = above();
    labels.place((id) => {
      const part = a.parts.get(id)!;
      const anchor = up ? part.top : part.bottom;
      if (!anchor) return null;
      const s = toCanvas(anchor);
      return { x: s.x, y: s.y, show: s.front };
    }, width, height, pinRects());
  }

  /**
   * The pins in sight, as boxes on the canvas, for the labels to keep off: each pin's pick target across, at the
   * height of its end on the camera's side. Pins on the far side of the board are left out; a pin behind a part is
   * not, which only keeps a label further off.
   */
  function pinRects(): Rect[] {
    const out: Rect[] = [];
    const up = above();
    for (const id of a.pins.keys()) {
      const anchor = pinAnchor(id)!;
      if ((anchor.y > -t / 2) !== up) continue;
      const b = pinBox(id)!;
      const r = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      let front = true;
      for (const x of [b.min.x, b.max.x]) {
        for (const z of [b.min.z, b.max.z]) {
          const s = toCanvas(corner.set(x, anchor.y, z));
          front &&= s.front;
          r.x0 = Math.min(r.x0, s.x);
          r.y0 = Math.min(r.y0, s.y);
          r.x1 = Math.max(r.x1, s.x);
          r.y1 = Math.max(r.y1, s.y);
        }
      }
      if (front && r.x1 >= 0 && r.y1 >= 0 && r.x0 <= width && r.y0 <= height) out.push(r);
    }
    return out;
  }

  function draw() {
    fitClipping(camera, sphere);
    renderer.render(scene, camera);
    placeLabels();
  }

  function frame(now: number) {
    raf = 0;
    if (disposed) return;
    // Real time, so a slow device still turns at the same pace; the clock restarts whenever the loop pauses.
    const dt = last ? Math.min((now - last) / 1000, 1) : 0;
    last = now;
    let moving: boolean;
    if (flight) {
      const k = flight.ms > 0 ? Math.min(1, (now - flight.t0) / flight.ms) : 1;
      const p = lerpPose(flight.from, flight.to, ease(k));
      poseCamera(camera, p);
      controls.target.copy(p.target);
      if (k >= 1) {
        flight = null;
        controls.update();
      }
      moving = true;
    } else {
      // The idle turn moves the camera itself, by the time passed: OrbitControls' autoRotate would go through its
      // per-frame damping and start slowly where frames are slow.
      const turning = idle();
      if (turning) {
        const p = poseOf(camera, controls.target);
        const theta = p.theta - (dt * 2 * Math.PI) / TURN_S;
        // Refitted as it turns: in close where the model is narrow to the eye, back where it is wide.
        poseCamera(camera, { ...p, theta, radius: fit(p.phi, theta) });
      }
      moving = controls.update() || turning;
    }
    if (pendingHover) {
      hoverAt(pendingHover.x, pendingHover.y);
      pendingHover = null;
    }
    draw();
    if (moving) invalidate();
    else last = 0;
  }

  /** Asks for a frame; the loop runs only while something moves, and never off screen or in a hidden tab. */
  function invalidate() {
    if (!raf && !disposed && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  }

  /* ---------- state ---------- */

  function setGlow(id: string | null, on: boolean) {
    const part = id ? a.parts.get(id) : undefined;
    if (!part) return;
    const c = m.highlight.color;
    const k = on ? Math.min(GLOW / Math.max(c.r, c.g, c.b, 1e-3), MAX_GLOW) : 0;
    for (const g of part.glow) {
      g.emissive.copy(c);
      g.emissiveIntensity = k;
    }
  }

  function refreshRings() {
    const lit = new Set(selected ? partPins.get(selected) : []);
    for (const [id, p] of a.pins) p.ring.visible = id === hoverPin || lit.has(id);
  }

  function hitAt(x: number, y: number): Hit {
    ndc.set((x / width) * 2 - 1, 1 - (y / height) * 2);
    raycaster.setFromCamera(ndc, camera);
    return pick(raycaster, a.pickables);
  }

  /** A pin's pick target, as a box in the world (the model never moves, so it is worked out once). */
  function pinBox(id: string): THREE.Box3 | null {
    let box = pinBoxes.get(id);
    if (!box) {
      const p = a.pins.get(id);
      if (!p) return null;
      p.target.updateWorldMatrix(true, false); // its parents' too: this may come before the first frame
      box = new THREE.Box3().setFromObject(p.target);
      pinBoxes.set(id, box);
    }
    return box;
  }

  /** Where a pin's pop-up points: its anchor on the camera's side of the board where it has one there. */
  function pinAnchor(id: string): THREE.Vector3 | null {
    const p = a.pins.get(id);
    if (!p) return null;
    const box = pinBox(id)!;
    const far = new THREE.Vector3(p.top.x, p.top.y > -t / 2 ? box.min.y : box.max.y, p.top.z);
    const side = (v: THREE.Vector3) => v.y > -t / 2;
    return side(p.top) === above() ? p.top : side(far) === above() ? far : p.top;
  }

  /** Whether something (the board, a part) stands between the camera and a point. */
  function hidden(point: THREE.Vector3): boolean {
    const dir = point.clone().sub(camera.position);
    const dist = dir.length();
    raycaster.set(camera.position, dir.normalize());
    raycaster.near = 0;
    raycaster.far = dist - 0.2;
    const blockers = a.pickables.filter((o) => o.visible);
    const hit = raycaster.intersectObjects(blockers, false).length > 0;
    raycaster.far = Infinity;
    return hit;
  }

  /**
   * Whether a tap at this canvas point lands on the part: the first thing along its ray is the part, there and a
   * pixel and a half to each side (a pointer's position is rounded, and a point on a part's very edge is no target).
   */
  function lands(s: { x: number; y: number }, partId: string): boolean {
    return [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([dx, dy]) => {
      const hit = hitAt(s.x + dx!, s.y + dy!);
      return !!hit && 'part' in hit && hit.part === partId;
    });
  }

  function project(id: { pin: string } | { part: string }) {
    camera.updateMatrixWorld();
    fitClipping(camera, sphere);
    const inside = (s: { x: number; y: number; front: boolean }) => s.front && s.x >= 0 && s.x <= width && s.y >= 0 && s.y <= height;
    if ('pin' in id) {
      const anchor = pinAnchor(id.pin);
      if (!anchor) return null;
      const s = toCanvas(anchor);
      const facing = (anchor.y > -t / 2) === above();
      return { x: s.x, y: s.y, visible: facing && inside(s) && !hidden(anchor) };
    }
    // A part: the first of its spots on the camera's side where a tap would land on it, else the first spot.
    const part = a.parts.get(id.part);
    if (!part) return null;
    const up = above() ? part.top !== null : part.bottom === null;
    const spots = up ? part.spots.top : part.spots.bottom;
    for (const p of up === above() ? spots : []) {
      const s = toCanvas(p);
      if (inside(s) && lands(s, part.id)) return { x: s.x, y: s.y, visible: true };
    }
    const s = toCanvas(spots[0] ?? (up ? part.top : part.bottom)!);
    return { x: s.x, y: s.y, visible: false };
  }

  const pinPoint = (id: string) => {
    const p = project({ pin: id });
    return p ? { x: p.x, y: p.y } : { x: 0, y: 0 };
  };

  function hoverAt(x: number, y: number) {
    const hit = hitAt(x, y);
    canvas.style.cursor = hit ? 'pointer' : '';
    const pin = hit && 'pin' in hit ? hit.pin : null;
    if (pin !== pointerPin) {
      pointerPin = pin;
      events.onPinHover(pin, pin ? pinPoint(pin) : null);
    }
  }

  function leave() {
    pendingHover = null;
    canvas.style.cursor = '';
    if (pointerPin) {
      pointerPin = null;
      events.onPinHover(null, null);
    }
  }

  function interact() {
    if (interacted) return;
    interacted = true;
    events.onInteract();
  }

  /* ---------- listeners ---------- */

  controls.addEventListener('start', () => {
    flight = null;
    atGoal = false;
    leave();
    interact();
    invalidate();
  });
  controls.addEventListener('change', invalidate);
  const stopPointer = listenPointer(canvas, {
    hover(x, y) {
      pendingHover = { x, y };
      invalidate();
    },
    leave,
    tap(x, y, pointerType) {
      interact();
      const hit = hitAt(x, y);
      if (hit && 'pin' in hit) events.onPinTap(hit.pin, pinPoint(hit.pin), pointerType === 'touch');
      else events.onPartTap(hit && 'part' in hit ? hit.part : null);
    },
  });
  undo.push(stopPointer);
  const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
    onScreen = entries.some((e) => e.isIntersecting);
    last = 0;
    invalidate();
  });
  io?.observe(canvas);
  undo.push(() => io?.disconnect());
  const onVisibility = () => {
    last = 0;
    invalidate();
  };
  document.addEventListener('visibilitychange', onVisibility);
  undo.push(() => document.removeEventListener('visibilitychange', onVisibility));
  // Labels and printed text drawn before the web fonts loaded are redrawn by their textures; draw again then.
  const onFonts = () => {
    if (disposed) return;
    labels.measure();
    invalidate();
  };
  document.fonts?.addEventListener('loadingdone', onFonts);
  undo.push(() => document.fonts?.removeEventListener('loadingdone', onFonts));
  document.fonts?.ready.then(onFonts, () => {});
  // A plain wheel scrolls the page past the model; only Ctrl or Cmd + wheel (a trackpad pinch sends Ctrl) reaches
  // OrbitControls on the canvas and zooms (a part label hands it on). Stopped here, on the way down, it never gets
  // there, and the page scrolls.
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    e.stopPropagation();
    events.onWheelScroll?.();
  };
  canvasHost.addEventListener('wheel', onWheel, { capture: true });
  undo.push(() => canvasHost.removeEventListener('wheel', onWheel, { capture: true }));
  // Cancelled, or the browser never gives the context back; the caller mounts anew when it does.
  const onLost = (e: Event) => {
    e.preventDefault();
    if (!disposed) events.onContextLost?.();
  };
  const onRestored = () => {
    if (!disposed) events.onContextRestored?.();
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  undo.push(() => {
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
  });
  // Reduced motion, when it follows the page: a move under way ends where it was going, and the glide stops.
  const onMotion = () => {
    reduced = motion!.matches;
    controls.enableDamping = !reduced;
    if (reduced && flight) {
      place(flight.to);
      flight = null;
    }
    last = 0;
    invalidate();
  };
  motion?.addEventListener('change', onMotion);
  undo.push(() => motion?.removeEventListener('change', onMotion));
  // The pixel ratio changes when the window moves to another screen, often with no resize to say so.
  let density: MediaQueryList | null = null;
  const onDensity = () => {
    density?.removeEventListener('change', onDensity);
    if (disposed) return;
    density = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    density.addEventListener('change', onDensity);
    handle.resize();
  };
  undo.push(() => density?.removeEventListener('change', onDensity));

  /** The camera to its goal's distance for the canvas now (and, for a part, its framing): a resize or a cover changed. */
  function refit() {
    if (!atGoal) return;
    if (framing) {
      if (flight) flight.to = framing(flight.to);
      else place(framing(poseOf(camera, controls.target)));
    } else if (flight) flight.to.radius = fit(flight.to.phi, flight.to.theta);
    else {
      const p = poseOf(camera, controls.target);
      place({ ...p, radius: fit(p.phi, p.theta) });
    }
  }

  /* ---------- the handle ---------- */

  const handle: ViewerHandle = {
    setView(v, o) {
      view = v;
      atGoal = true;
      framing = null;
      fit = fitView(v);
      moveTo(viewPose(v), o?.instant ?? false);
    },
    setFocus(pinIds) {
      const focus = pinIds ? new Set(pinIds) : null;
      for (const [id, p] of a.pins) {
        // In focus: grown and glowing, so it is found at a glance. Out of focus: faded. No focus: as built.
        const state = !focus ? 'plain' : focus.has(id) ? 'lit' : 'faded';
        p.marker.scale.setScalar(state === 'lit' ? LIT_SCALE : 1);
        p.marker.traverse((o) => {
          const mesh = o as THREE.Mesh;
          const own = ownMaterial.get(mesh);
          if (!own) return;
          mesh.material = state === 'lit' ? m.lit(own) : state === 'faded' ? m.faded(own) : own;
          // After every opaque thing (0), so the surface under a glowing marker, which writes no depth, is drawn first.
          mesh.renderOrder = state === 'lit' ? 1 : 0;
        });
      }
      invalidate();
    },
    setHoverPin(pinId) {
      hoverPin = pinId;
      refreshRings();
      invalidate();
    },
    selectPart(partId, o) {
      const part = partId ? a.parts.get(partId) : undefined;
      setGlow(selected, false);
      selected = part ? part.id : null;
      setGlow(selected, true);
      labels.setSelected(selected);
      labels.setVisible(labelsOn, kept());
      if (kept()) labels.measure();
      refreshRings();
      atGoal = true;
      if (part) {
        const below = part.top ? (part.bottom ? !above() : false) : true;
        const box = (below ? part.faces.bottom : part.faces.top)!;
        if (view === 'underside' && !below) view = '3d';
        framing = (from) => partPose(box, from, below, camera.aspect, controls.minDistance, viewPose('3d').radius,
          { bottom: cover.bottom / height, right: cover.right / width });
        moveTo(framing(poseOf(camera, controls.target)), o?.instant ?? false);
      } else {
        framing = null;
        view = '3d';
        fit = fitView('3d');
        moveTo(viewPose('3d'), o?.instant ?? false);
      }
    },
    currentView: () => view,
    setLabels(on) {
      labelsOn = on;
      labels.setVisible(on, kept());
      if (on || kept()) labels.measure();
      invalidate();
    },
    setTheme(th) {
      (scene.background as THREE.Color).set(th.stage);
      m.highlight.color.set(th.highlight);
      setGlow(selected, true);
      labels.setTheme(th);
      invalidate();
    },
    project,
    resize() {
      width = Math.max(1, canvasHost.clientWidth);
      height = Math.max(1, canvasHost.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      controls.maxDistance = Math.max(sphere.radius * 8, 1.5 * viewPose('3d').radius, 1.5 * viewPose('top').radius);
      refit();
      labels.measure();
      invalidate();
    },
    setCover(px) {
      if (Math.abs(px.bottom - cover.bottom) < 0.5 && Math.abs(px.right - cover.right) < 0.5) return;
      cover = { bottom: Math.max(0, px.bottom), right: Math.max(0, px.right) };
      refit();
      invalidate();
    },
    interact,
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      // Listeners and observers, the labels, the controls, then the GPU's share and the canvas (the undo steps above).
      unwind(undo);
    },
  };

  if (opts.testHooks) {
    Object.defineProperty(handle, 'test', {
      value: {
        memory: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }),
        leftAtDispose: () => memoryAtDispose,
        render: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
        azimuth: () => poseOf(camera, controls.target).theta,
        distance: () => camera.position.distanceTo(controls.target),
        looping: () => raf !== 0,
        markerOpacity: (id) => {
          const p = a.pins.get(id);
          return p ? (p.marker.material as THREE.Material).opacity : null;
        },
        markerScale: (id) => a.pins.get(id)?.marker.scale.x ?? null,
        markerGlow: (id) => {
          const p = a.pins.get(id);
          if (!p) return null;
          const mat = p.marker.material as THREE.MeshStandardMaterial;
          return mat.emissive && mat.emissive.getHex() !== 0 ? mat.emissiveIntensity : 0;
        },
        ringed: () => [...a.pins].filter(([, p]) => p.ring.visible).map(([id]) => id).sort(),
        background: () => `#${(scene.background as THREE.Color).getHexString()}`,
        selected: () => selected,
        viewers: () => live.size,
        loops: () => [...live].filter((running) => running()).length,
        hit: (x, y) => hitAt(x, y),
        drawn: () => {
          draw();
          // Read in the same task as the draw: the drawing buffer is not kept after the frame is shown.
          const gl = renderer.getContext();
          const w = gl.drawingBufferWidth;
          const h = gl.drawingBufferHeight;
          const px = new Uint8Array(w * h * 4);
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
          const bg = new THREE.Color().copy(scene.background as THREE.Color).getRGB(new THREE.Color(), THREE.SRGBColorSpace);
          const [r, g, b] = [bg.r * 255, bg.g * 255, bg.b * 255];
          let n = 0;
          for (let i = 0; i < px.length; i += 4) if (Math.abs(px[i]! - r) + Math.abs(px[i + 1]! - g) + Math.abs(px[i + 2]! - b) > 24) n++;
          return n / (w * h);
        },
      } satisfies ViewerTest,
    });
  }

  fit = fitView('3d');
  onDensity(); // sizes the canvas, and watches for the next change of pixel ratio
  place(viewPose('3d'));
  draw();
  return handle;
}
