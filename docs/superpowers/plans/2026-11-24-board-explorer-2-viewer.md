# Board Explorer, plan 2: the 3D viewer

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every board opens as a 3D model built from its data file: the default view of the stage, with the colour key, pin pop-ups, part selection, full screen and the flat pinout as a second view. One builder for each name in the shape library.

**Architecture:** A pure function turns a board into a small view model with every pin already placed. A viewer module, loaded on demand, builds a three.js scene from that model: the board from its outline, each header by its style, each part from the shape library. The viewer exposes a narrow handle (focus, hover, select, view, project) and the stage scripts from plan 1 drive it through events. The generated flat drawing from plan 1 stays in the page as the first paint, the print view, the Pinout view and the fallback. Nothing in the viewer names a board.

**Tech Stack:** `three@0.187.0` and `@types/three@0.187.0` (exact), ES modules, `three/addons` for OrbitControls and RoomEnvironment. Everything else as plan 1.

**Spec:** `docs/superpowers/specs/2026-11-24-board-explorer-design.md`, sections 11, 13, 15 and 18.4 to 18.6. The techniques come from the working prototype: `reference/prototype/tang-nano-20k-reference.html` (read `start3D` and the functions the handoff brief lists) and `reference/prototype/BOARD_EXPLORER_HANDOFF.md`, sections 3 and 5 to 8.

**Starts from:** plan 1 finished. Part A needs tasks 1 and 2 of plan 1b (the format additions and `pinPosition`). Part B needs all of plan 1b.

**Part A and plan 1b can run side by side.** Part A creates only new files under `src/viewer/`, `src/lib/viewer-model.ts`, `src/pages/dev/`, tests and fixtures, and adds two dependencies. Run it in its own git worktree on a branch `viewer`, cut after plan 1b task 2 lands, and merge it into `first-build` before Part B.

## Rulings made while planning

- **The prototype is a source of technique, not of code to transplant.** Its data model differs from the site's, and the Tang Nano 20K is not migrated until the owner opens the gate (spec 18.1). Each technique is rebuilt behind the interfaces below and proven on the ESP32-DevKitC V4 and two fixture boards.
- **The Pinout view is the generated drawing.** Spec 11.1 describes it as a camera move with pills beside the pads. Here the camera moves to the top view and the plan 1 drawing fades in over it. One pill layout, one print path, and callouts (spec 18.5) need no second implementation.
- **No unlabelled passives, no LED animation, no fake routing** in this plan. A part is what the data file lists.
- **Pixel baselines are not used.** Software rendering differs between machines. Renders are checked for content: not blank, mask colour where the board is, no console errors.

## Global Constraints

- Everything in plan 1's and plan 1b's Global Constraints.
- Units: one scene unit is one millimetre. `y` is up. The board's top face is `y = 0`; its body runs from `-t` to `0`.
- A shape builder returns a group that stands on `y = 0`, is centred on its footprint, measures `w` along x, `d` along z and `h` up, and has its front toward `+x`. The assembler applies position, `rot` and `face`; builders never do.
- The viewer never changes the view model or the board data. Runtime state lives in maps keyed by id (handoff brief, gotcha 1).
- The viewer module and three.js load only on pages that have a stage, and only after the stage is on screen. A page without a stage ships no three.js.
- With `prefers-reduced-motion: reduce`: no idle turn, camera moves are instant.
- Colours of the stage, the highlight and the labels are read from the page's CSS custom properties at mount and again when the theme changes. The colour key values come from `src/lib/key.ts`.
- All new controls are real buttons, at least 44 px tall, with visible focus. Meaning is never carried by colour alone.
- End-to-end tests that need WebGL run in a Playwright project named `webgl` whose launch arguments are `--use-angle=swiftshader`, `--enable-unsafe-swiftshader` and `--ignore-gpu-blocklist`.

## Review Focus

1. **WebGL missing, blocked, or lost mid-session.** The stage shows the generated drawing, every control that needs 3D is hidden, nothing throws, and the rest of the page works. (Tests in tasks 7 and 11.)
2. **A part on the underside.** It hangs below the board at the same x and z as its data, its front points where `rot` says, and it can be clicked from the Underside view. (Tests in tasks 2 and 6.)
3. **A board with every header style and a double row.** Each pin has exactly one pick target and one colour marker, at the position `pinPosition` gives. (Test in task 5.)
4. **A phone: one finger turns the model, the page still scrolls, and a tap on a pad shows its pop-up inside the viewport.** (Tests in tasks 7 and 8.)
5. **Leaving and returning.** Switching theme, entering and leaving full screen, changing view and going back in history leave one canvas, one render loop and no growing memory. (Test in task 10.)

---

## Part A: the engine

### Task 1: View model

**Files:**
- Create: `src/lib/viewer-model.ts`
- Modify: `package.json` (add `three@0.187.0` and, as a dev dependency, `@types/three@0.187.0`, both exact)
- Test: `tests/unit/viewer-model.test.ts`

**Interfaces:**
- Produces:

```ts
export interface VPin { id: string; headerId: string; no: number; x: number; z: number; row: 0 | 1; span: number; name: string; printed?: string; category: Category; warning?: WarningLevel }
export interface VHeader { id: string; label: string; axis: 'x' | 'z'; style: HeaderStyle; face: 'top' | 'bottom'; rows: 1 | 2; pitch: number; rowPitch: number; pins: VPin[] }
export interface VShape { kind: ShapeKind; x: number; z: number; w: number; d: number; h: number; rot: 0 | 90 | 180 | 270; face: 'top' | 'bottom'; label?: string }
export interface VPart { id: string; name: string; shapes: VShape[]; pins: string[] }
export interface ViewerModel {
  id: string; name: string;
  size: { x: number; z: number; t: number };
  outline: { type: 'rounded-rect'; radius: number } | { type: 'polygon'; points: [number, number][] };
  holes: { x: number; z: number; d: number }[];
  appearance: { mask: string; silk: string; pad: string };
  headers: VHeader[]; parts: VPart[];
}
export function viewerModel(board: Board): ViewerModel;
```

- Pins are placed with `pinPosition`. `rot` is normalised to 0, 90, 180 or 270 (a value that is not a multiple of 90 throws `Error('rot must be a multiple of 90')`). Parts without shapes are kept with an empty `shapes` list, so selecting them from the parts list still works. Text that carries citations is not included; the viewer shows names only.

- [ ] **Step 1: Write failing tests.** For the ESP32 board: 2 headers, 38 pins, the first pin at `(-22.88, 12.7)`, the `module` part with 2 shapes, no `{` in the JSON. For `zz-test-everything`: the `under` header has `face: 'bottom'`; the `block` header has `rows: 2` and its second pin has `row: 1`; `ring0` has `span: 4`. The result survives `JSON.parse(JSON.stringify(model))` unchanged.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run** `npm test`, `npm run check`. Expect PASS.
- [ ] **Step 5: Commit** `feat: view model for the 3D viewer`.

---

### Task 2: Geometry helpers, materials and the assembler's placement rule

**Files:**
- Create: `src/viewer/geometry.ts`, `src/viewer/materials.ts`, `src/viewer/place.ts`
- Test: `tests/unit/viewer-geometry.test.ts`

**Interfaces:**
- `geometry.ts`: `roundedRect(w: number, d: number, r: number): THREE.Shape`; `slab(w, d, h, r?, bevel?): THREE.BufferGeometry` (a block standing on y = 0); `box(w, d, h): THREE.BufferGeometry` (same, no rounding); `tube(outer: THREE.Shape, inner: THREE.Shape, length: number): THREE.BufferGeometry` (a hollow extrusion along +x, for socket shells); `cylinder(r, h): THREE.BufferGeometry`.
- `materials.ts`: `makeMaterials(appearance, theme): Materials` with named, shared materials: `mask`, `silk`, `padTin`, `padGold`, `plasticBlack`, `plasticWhite`, `metal`, `metalDark`, `chipBody`, `chipMark`, `lens`, `glass`, `keyColour(category, warning)` (a material per colour-key entry, plus the plain one for control and nc). `Theme` is `{ stage: string; text: string; highlight: string }`, read from CSS by the caller.
- `place.ts`: `placeShape(object: THREE.Object3D, s: VShape, t: number): THREE.Group`. It returns a holder positioned at `(s.x, 0, s.z)` for the top face and `(s.x, -t, s.z)` for the bottom, turned so that the builder's `+x` front points toward +x for `rot` 0, +z for 90, -x for 180 and -z for 270 **on either face**, and flipped to hang below the board for the bottom face. Read the handoff brief, section 3, for how the prototype flips underside parts; keep its property that a part's marking reads correctly when seen from below.

- [ ] **Step 1: Write failing tests** (three.js runs in Node for geometry; no renderer is needed):
  - `slab(4, 2, 3)`: bounding box x -2..2, z -1..1, y 0..3 within 1e-6.
  - `placeShape` with a marker object whose front is a child at local `(1, 0, 0)`: for each of the four `rot` values and both faces, the child's world position minus the holder's world position points along the expected axis; for the bottom face the object's bounding box lies between `-t - h` and `-t`.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run.** Expect PASS.
- [ ] **Step 5: Commit** `feat: viewer geometry helpers, materials and placement`.

---

### Task 3: Shape library, sockets and small parts

**Files:**
- Create: `src/viewer/shapes/sockets.ts`, `src/viewer/shapes/small.ts`, `src/viewer/shapes/index.ts`
- Test: `tests/unit/viewer-shapes.test.ts`

**Interfaces:**
- `shapes/index.ts`: `export type Builder = (s: { w: number; d: number; h: number; label?: string }, m: Materials) => THREE.Group;` and `export const BUILDERS: Record<ShapeKind, Builder>;` (task 4 completes the record; until then the missing names map to the `box` builder so the type checks).
- `sockets.ts` builds: `usb-micro`, `usb-mini`, `usb-b`, `usb-c`, `usb-a`, `usb-a-stack`, `barrel-jack`, `hdmi`, `hdmi-mini`, `hdmi-micro`, `rj45`, `audio-jack`, `microsd`, `fpc`, `jst`, `ufl`, `sma`, `vga`, `jumper`. A socket is a metal or plastic shell with a visible opening on its `+x` face, a back wall and a dark inside, so nobody sees through it (handoff brief, gotcha 5). Each is recognisable at a glance: the USB-B's square shell, the barrel jack's black block with a round hole, the RJ45's tall box with a notch, the SMA's threaded cylinder.
- `small.ts` builds: `crystal`, `crystal-smd`, `capacitor-can`, `capacitor`, `inductor`, `diode`, `fuse`, `box`.
- Each builder scales to the `w`, `d`, `h` it is given. None has a fixed size.

- [ ] **Step 1: Write the failing test,** one table for the whole library (task 4 extends the list):

```ts
const SIZES = { w: 7, d: 9, h: 4 };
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
```

  `DONE_KINDS` is the list of kinds built so far, exported from the test's own helper; a final assertion in task 4 makes it equal to `SHAPE_KINDS`.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run.** Expect PASS.
- [ ] **Step 5: Commit** `feat: shape builders for sockets and small parts`.

---

### Task 4: Shape library, chips and things you touch, see or hear

**Files:**
- Create: `src/viewer/shapes/chips.ts`, `src/viewer/shapes/ui.ts`
- Modify: `src/viewer/shapes/index.ts`, `tests/unit/viewer-shapes.test.ts`

**Interfaces:**
- `chips.ts` builds: `chip` (flat body, pin-1 dot, optional label on top), `chip-leaded` (legs on four sides), `chip-soic` (legs on the two long sides), `chip-dip` (body on a socket, legs down the two long sides), `chip-lid` (substrate with a metal lid), `module` (a thin board in the module's own colour), `can` (metal shield with a label), `antenna` (a flat printed meander on the board face, no height to speak of), `regulator` (body, three legs, a tab).
- `ui.ts` builds: `button` (body and a round cap), `button-side` (cap on the `+x` face), `switch` (body and a slider), `led` (a small lens), `led-rgb` (a white square with a clear window), `display` (a dark glass panel on a thin frame; the label is drawn on the glass), `seven-segment` (a block with digit windows), `speaker` (a low cylinder with a hole), `microphone` (a small metal can with a port), `camera` (a square base and a round lens barrel), `pad` (a flat bare-metal patch).
- Labels on parts are drawn to a small canvas texture in the silk colour (handoff brief: `canvasTex`). Text only; no logos.
- `BUILDERS` now has a real builder for every name in `SHAPE_KINDS`.

- [ ] **Step 1:** Extend the table to the new kinds and add `expect(DONE_KINDS.slice().sort()).toEqual(SHAPE_KINDS.slice().sort())`. `antenna` and `pad` are exempt from the height check only.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run.** Expect PASS.
- [ ] **Step 5: Commit** `feat: shape builders for chips, buttons, lights and displays`.

---

### Task 5: The board and its headers

**Files:**
- Create: `src/viewer/board-mesh.ts`, `src/viewer/headers.ts`
- Create: `tests/fixtures/boards/zz-test-shapes/board.json`
- Test: `tests/unit/viewer-board.test.ts`

**Interfaces:**
- `board-mesh.ts`: `buildBoard(model: ViewerModel, m: Materials): THREE.Group`. The body is the outline (rounded rectangle or polygon) extruded from `-t` to `0`, with mounting holes cut through. Each face carries a canvas texture at 24 pixels per millimetre, capped so neither side exceeds 4096 pixels: mask colour, a pad for every pin on that face in the pad colour, and the printed pin label (`printed`, else `name`) in the silk colour beside each pad on the side away from the board edge, left out where it would overlap a neighbour. The underside texture is drawn mirrored so its text reads correctly from below (handoff brief, section 3, point 2). Textures are redrawn once fonts are ready (gotcha 4).
- `headers.ts`: `buildHeaders(model: ViewerModel, m: Materials): { group: THREE.Group; pins: Map<string, { marker: THREE.Mesh; target: THREE.Object3D; top: THREE.Vector3 }> }`.
  - By style: `male-down` a black strip under the board and square pins down; `male-up` the strip on top and pins up; `male-both` the strip on top and pins through both faces; `female-up` a black socket 8.5 mm tall with a square hole per pin; `female-side` a socket lying on the board opening toward the nearest edge; `castellated` a plated half-hole in the board edge with a pad; `holes` a plated hole with a ring; `edge` flat gold contacts, as long as their `span`; `smt-pad` a flat tinned pad; `socket` nothing (the part's own shape is the connector). Two-row headers share one strip.
  - Every pin gets one **marker**: a flat ring in its colour-key material on the highest surface a person sees for that pin (the board face, the top of a strip, the top of a socket). A Careful pin's marker has a yellow outer ring. A Do not use pin's marker is a dashed, unfilled ring. A control or nc pin's marker is the plain one.
  - Every pin gets one **target**: an invisible box at least 2.2 mm across around the marker, with `userData.pinId` (gotcha 6: invisible pick material, skipped by highlight code).
  - `top` is the point pop-ups are anchored to.
- The fixture `zz-test-shapes` (id `zz-test-shapes`, maker `community`, `provenance: "community"`, 120 by 80 mm) has one part per shape kind, 47 parts on a grid, each with one shape of that kind sized plausibly, plus one 1x2 header so it is a valid board. It passes `validateBoard`.

- [ ] **Step 1: Write failing tests.** For `zz-test-everything`: `pins.size` equals the number of pins; every `target.userData.pinId` is unique; each marker's world x and z equal the view model's pin x and z within 1e-6 (the underside header's markers have y below `-t`); the board group's bounding box is the board size by its thickness. For a polygon outline with a hole: the extruded shape has one hole path.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run** `npm test`, `npm run check`. Expect PASS.
- [ ] **Step 5: Commit** `feat: 3D board body, faces and headers`.

---

### Task 6: Scene, camera, picking and the viewer handle

**Files:**
- Create: `src/viewer/scene.ts`, `src/viewer/camera.ts`, `src/viewer/picking.ts`, `src/viewer/index.ts`, `src/pages/dev/viewer.astro`
- Modify: `playwright.config.ts` (the `webgl` project), `src/content.config.ts` only if the dev page needs it
- Test: `tests/e2e/viewer.spec.ts` (project `webgl`)

**Interfaces:**
- `src/viewer/index.ts`:

```ts
export type View = '3d' | 'top' | 'underside';
export interface ViewerHandle {
  setView(view: View, opts?: { instant?: boolean }): void;
  setFocus(pinIds: string[] | null): void;              // null lights everything; otherwise every other pin's marker fades to 0.14
  setHoverPin(pinId: string | null): void;              // a highlight ring on that pin
  selectPart(partId: string | null): void;              // glow, fly to it, light its pins; null clears and returns to the overview
  setLabels(on: boolean): void;
  setTheme(theme: Theme): void;
  project(id: { pin: string } | { part: string }): { x: number; y: number; visible: boolean } | null;   // CSS pixels inside the canvas
  resize(): void;
  dispose(): void;
}
export interface ViewerEvents {
  onPinHover(pinId: string | null, point: { x: number; y: number } | null): void;
  onPinTap(pinId: string, point: { x: number; y: number }): void;
  onPartTap(partId: string | null): void;
  onInteract(): void;                                   // first drag, zoom or tap: the caller stops the hint
}
export function mountViewer(canvasHost: HTMLElement, model: ViewerModel, theme: Theme, events: ViewerEvents, opts?: { reducedMotion?: boolean }): ViewerHandle;
export function webglAvailable(): boolean;
```

- Scene: one renderer with `outputColorSpace` sRGB and device pixel ratio capped at 2; `RoomEnvironment` for reflections; one shadow-casting key light and one fill from below; lights tuned by eye against the prototype (handoff brief, section 8).
- Camera: `OrbitControls` with damping; zoom limits from the board size; the overview is a three-quarter view that fits the board with margin at any stage shape; `top` looks straight down with the `-x` end up; `underside` swings round a short end (handoff brief, section 3, point 3). Moves are eased over about 600 ms, or instant.
- The idle turn runs in the overview until the first `onInteract`. It is slow (one turn in about 40 s).
- Rendering is on demand: a frame is drawn only while something moves (controls, a camera move, the idle turn) or after a state change. The loop stops when the canvas is off screen or the tab is hidden.
- Picking: raycast against pin targets, part meshes and the board, so the board blocks what is behind it. Hover is skipped for touch pointers. A tap is a pointer-up within 6 px of its pointer-down (gotcha 7). One finger turns the model; two fingers zoom; `touch-action` on the canvas is `none` only while a pointer is down on it, so the page scrolls when the finger starts outside the canvas.
- Part labels: an HTML label per part with shapes, projected each frame it moves, hidden when it faces away or would overlap an earlier part's label (handoff brief: `layoutLabels`). Labels are buttons; activating one calls `onPartTap`.
- `dispose` removes the canvas, listeners, controls, geometries, materials and textures. After it, `renderer.info.memory` reports zero geometries and textures.
- `src/pages/dev/viewer.astro` exists only when `BX_FIXTURE_BOARDS` is `1`: `/dev/viewer/?board=<id>` mounts the viewer full window for any board, with buttons for the three views. It is the harness for looking at shapes and for the tests. It sets `data-ready="1"` on `<html>` after the first frame and puts the handle on `window.__bxViewer`.

- [ ] **Step 1: Prove WebGL in the test browser.** Add the `webgl` project. A first test opens a blank page and asserts `document.createElement('canvas').getContext('webgl2')` is not null. If it is null with the three launch arguments, stop and report: every later test depends on it.
- [ ] **Step 2: Write failing tests** in `tests/e2e/viewer.spec.ts`:
  - `/dev/viewer/?board=esp32-devkitc-v4` reaches `data-ready`, logs no console error, and its canvas is not blank (read the pixels of a screenshot: more than 50 distinct colours, and the pixel at the canvas centre is not the stage background).
  - `__bxViewer.project({ pin: 'io23' })` is inside the canvas; moving the mouse there calls `onPinHover('io23')` (the harness writes the last event to `data-last`).
  - Clicking at `project({ part: 'usb' })` reports `usb`.
  - For `zz-test-everything` in the `underside` view, clicking at the projected position of the part `under-chip` reports it.
  - `/dev/viewer/?board=zz-test-shapes` reaches `data-ready` with no console error. Save a screenshot of it to the report directory: it is the picture a person checks the whole shape library on.
  - After `dispose`, the host has no canvas.
- [ ] **Step 3: Run, expect FAIL.** **Step 4: Implement.** Look at the shape-zoo screenshot and the ESP32 from three angles; fix shapes that are unrecognisable, black metal (gotcha 2) and z-fighting.
- [ ] **Step 5: Run** `npm test`, `npm run check`, `npm run build` (confirm `dist/` has no `/dev/` page), `npm run test:e2e`. Expect PASS.
- [ ] **Step 6: Commit** `feat: 3D viewer scene, camera, picking and handle`.

---

## Part B: the stage

### Task 7: 3D as the opening view

**Files:**
- Create: `src/scripts/stage3d.ts`
- Modify: `src/components/board/Stage.astro`, `src/pages/boards/[id]/index.astro`, `src/styles/base.css`
- Test: `tests/e2e/stage3d.spec.ts` (project `webgl`), additions to the no-JavaScript spec from plan 1

**Interfaces:**
- `Stage.astro` adds, inside `#stage`: `<script type="application/json" id="bx-model">` holding `viewerModel(board)`; a host `<div class="stage-3d" hidden>`; a view switch `<div class="views js-only" role="group" aria-label="View">` with three buttons `data-view="3d|top|underside"` labelled "3D", "Pinout" and "Underside", `aria-pressed` reflecting the state; a `.js-only` button `data-labels` "Labels", `aria-pressed="true"`; and the hint `<p class="hint" aria-hidden="true">Drag to turn</p>`. The Underside button is omitted when the board has nothing on its underside.
- `initStage3d(root: Document = document): void`:
  - If `webglAvailable()` is false, it does nothing: the drawing stays, and the view switch, Labels button and hint stay hidden (they need the class `has-3d` on `#stage` to show).
  - Otherwise, when `#stage` first intersects the viewport, it imports `src/viewer/index.ts` dynamically, mounts the viewer in `.stage-3d`, adds `has-3d` to `#stage` and sets `data-view="3d"`. The drawing remains in the page, visually hidden in the 3D and Underside views (clipped, not `display: none`, so its pills stay reachable by keyboard) and shown in the Pinout view.
  - "Pinout" calls `setView('top')`, then shows the drawing over the canvas with a 200 ms fade (none with reduced motion). "3D" and "Underside" hide the drawing and move the camera.
  - The first `onInteract` removes the hint and stops the idle turn for good on this page view.
  - A `webglcontextlost` event or a throw during mount removes `has-3d`, shows the drawing and unmounts the viewer.
  - It listens for the theme change plan 1 emits and calls `setTheme`; it calls `resize` on a `ResizeObserver` of the stage.
- Printing always shows the drawing, never the canvas.

- [ ] **Step 1: Write failing tests:**
  - With WebGL: the board page reaches `#stage.has-3d[data-view="3d"]`, a canvas exists, the hint is visible; pressing "Pinout" makes the first pill visible and sets `data-view="top"`; pressing "3D" hides it again; after a drag on the canvas the hint is gone.
  - Without WebGL (override `HTMLCanvasElement.prototype.getContext` to return null in an init script): no `has-3d`, the drawing is visible, the view switch is not visible, no console error.
  - A page without a stage (the datasheet) requests no script whose URL contains `three`.
  - Phone project with touch: a one-finger drag that starts on the canvas turns the model (the camera's azimuth, exposed on `window.__bxViewer` only when the page URL has `?bxtest=1`, changes) and the page's scroll position does not; a drag that starts above the stage scrolls the page.
  - No JavaScript: unchanged from plan 1.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run** the whole suite. Expect PASS.
- [ ] **Step 5: Commit** `feat: the 3D model is the opening view of the stage`.

---

### Task 8: Colour key and pin pop-ups on the model

**Files:**
- Modify: `src/scripts/stage3d.ts`, `src/scripts/popup.ts`, `src/scripts/focus.ts` only if it lacks what is named here
- Test: `tests/e2e/stage3d.spec.ts`

**Interfaces:**
- `popup.ts` exports `showPop(pinId: string, anchor: { left: number; top: number; width: number; height: number }): void` and `hidePop(): void`; `initPopups` uses them for the drawing as before. Behaviour and content are unchanged.
- `stage3d.ts`: on `bx:focus` it calls `setFocus(detail.focus ? detail.pins : null)`. `onPinHover(id, point)` calls `setHoverPin(id)` and `showPop(id, a 1 px box at the point in viewport coordinates)`, or `hidePop()` for null. `onPinTap` does the same and keeps the pop-up until a tap elsewhere.
- Keyboard: in the 3D and Underside views the drawing's pills are still the tab stop and the arrow keys still move between them. When a pill has focus, the stage calls `setHoverPin` for it and anchors the pop-up at `project({ pin })`; if the pin is not visible from the current view the pop-up is anchored at the stage's top-left corner.

- [ ] **Step 1: Write failing tests:** pressing the "Power" key button, then reading `__bxViewer` (test hook) shows two pins lit and the rest faded; hovering the projected position of `io34` shows `#bx-pop` with "IO34" fully inside the viewport, at 1280 and at 320 px; on the phone project a tap there shows it and a tap on empty stage hides it; Tab into the stage then ArrowDown shows the pop-up for the second pin of the first header while `data-view` is `3d`.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run.** Expect PASS.
- [ ] **Step 5: Commit** `feat: colour key and pin pop-ups on the 3D model`.

---

### Task 9: Selecting a part

**Files:**
- Create: `src/scripts/parts.ts`, `src/components/board/PartPanel.astro`
- Modify: `src/components/board/PartsList.astro`, `src/pages/boards/[id]/index.astro`, `src/scripts/stage3d.ts`, `src/styles/base.css`
- Test: `tests/unit/parts.test.ts`, `tests/e2e/parts.spec.ts` (project `webgl`)

**Interfaces:**
- `parts.ts`: `stepPart(order: string[], current: string | null, dir: 1 | -1): string` (wraps at both ends; from null, 1 gives the first and -1 the last) and `initParts(root: Document = document): void`.
- Page: the panel beside the stage has two states. Default: Watch out, as plan 1 built it. With a part selected: `PartPanel`, which shows that part's name, part number, summary, facts table, the pins it uses as pills, its body text, "Try it" and its sources, taken from the same rendered content as its entry in "Parts on the board" (render each part once in a `<template id="part-tpl-<id>">` and clone it), with buttons "Back" (`data-part-back`), "Previous" and "Next" (`data-part-step="-1|1"`). The panel is `aria-live="polite"`.
- Each entry in "Parts on the board" gains a `.js-only` button "Show on board" (`data-part="<id>"`), only when the part has shapes.
- Selecting (from a tap on the model, a part label, or a "Show on board" button) calls `selectPart(id)`, swaps the panel, scrolls the stage into view like a reveal button, and sets `location.hash` to `#part-<id>` without jumping; loading the page with that hash selects the part. "Back", Escape while the panel has focus, or a tap on empty stage clears it.
- On a phone the selected part's panel sits directly under the stage and the stage keeps a height of at most 55% of the viewport, so the model and the first lines of the part's text are on screen together.
- Without WebGL the "Show on board" buttons are hidden and the parts list works as in plan 1.

- [ ] **Step 1: Write failing tests:** `stepPart` cases; clicking the projected position of the `usb` part shows the panel with "Micro-USB port" and its facts, and the Watch out panel is hidden; "Next" shows the next part in the data file's order; "Back" restores Watch out; loading `/boards/esp32-devkitc-v4/#part-boot` selects the Boot button; at 390 px the canvas and the panel's heading are both inside the viewport after selecting.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run.** Expect PASS.
- [ ] **Step 5: Commit** `feat: select a part on the model`.

---

### Task 10: Full screen, the home page stage, and leaving cleanly

**Files:**
- Modify: `src/scripts/stage3d.ts`, `src/scripts/fullscreen.ts`, the home page, `src/styles/base.css`
- Test: `tests/e2e/fullscreen.spec.ts`, `tests/e2e/home.spec.ts` (project `webgl`)

**Interfaces:**
- Full screen (plan 1, task 10) keeps its behaviour. In full screen the canvas fills the stage, the view switch, Labels, colour key and theme switch stay usable, and a selected part's panel is a card over the lower part of the stage, not beside it (spec 11.6).
- The home page's stage mounts the same viewer for the featured board. Its "Open this board" link is unchanged.
- `pagehide` and Astro's page-swap event (if view transitions are on) call `dispose`. Returning with the back button mounts a fresh viewer.

- [ ] **Step 1: Write failing tests:** enter full screen, select a part, exit: one canvas remains and the part is still selected; toggle the theme five times and enter and leave full screen five times: exactly one canvas in the document, and the test hook reports one render loop; go to the datasheet and back: one canvas, no console error; the home page stage reaches `has-3d`.
- [ ] **Step 2: Run, expect FAIL.** **Step 3: Implement.** **Step 4: Run.** Expect PASS.
- [ ] **Step 5: Commit** `feat: 3D in full screen and on the home page`.

---

### Task 11: Checks on every board

**Files:**
- Create: `tests/e2e/every-board.spec.ts` (project `webgl`)
- Modify: `tools/board-check.mjs`

**Interfaces:**
- For every board in the build, including the two fixtures: the page reaches `has-3d` with no console error; the canvas is not blank in each view the board offers; one pad of every header, at its projected position in a view where it is visible, shows a pop-up naming that pin; every part with a shape reports itself when clicked at its projected position from its own face's view; the accessibility check passes with the canvas present; at 360, 390, 768 and 1280 px there is no sideways scroll.
- `board:check` also saves the 3D overview, the Pinout view and, where offered, the Underside view of the stage, in the light theme at 1280 px and the dark theme at 390 px.

- [ ] **Step 1: Write the spec.** **Step 2: Run** it; fix what it finds in the viewer, not in the spec.
- [ ] **Step 3: Run** the whole suite: `npm test`, `npm run test:tools`, `npm run check`, `npm run build`, `npm run test:e2e`.
- [ ] **Step 4: Commit** `test: every board renders, picks and pops in 3D`.
