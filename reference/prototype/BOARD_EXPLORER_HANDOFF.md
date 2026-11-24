# Board Explorer: handoff brief

This brief hands a working prototype to another AI agent (Claude Code) so it can grow into a website: a library of interactive 3D development boards where you click any part to learn what it does, which pins it uses, and what to try with it.

Read this file together with `tang-nano-20k-reference.html`, the working prototype. Put both in the repo root before starting. The HTML file is the source of truth for behaviour. This file explains why it is built the way it is and what to change.

---

## 1. What exists today

`tang-nano-20k-reference.html` is one self-contained page (about 80 KB) for the Sipeed Tang Nano 20K FPGA board. It has two `<script>` blocks:

1. **`BOARD`**: a plain data object. Everything specific to the Tang Nano 20K lives here: dimensions, part positions, pin numbers, explanatory text, sources.
2. **The viewer**: generic code that reads `BOARD`, builds the 3D scene with three.js and renders the reading panel.

What the user can do:

- Rotate, zoom and flip a 3D board. Preset views: 3D, Top, Underside.
- Click a part in 3D, click its floating label, or pick it from the list. The camera flies to it, it glows, and the side panel shows: what it is, a fact table, FPGA pin table, how it works, copyable constraint lines or commands, a "Try it" exercise and source links.
- Hover a header pad to see its pin number and what else is wired to it.
- Select a part and the header pads that carry its signals light up.
- Step through parts in a suggested learning order with Previous and Next, or the arrow keys. Escape returns to the list.
- Deep-link to a part with a URL hash, for example `#fpga`.
- Light and dark themes, phone layout, reduced-motion support, and a working parts list if WebGL is unavailable.

The model is procedural. There is no CAD file. Every part is assembled from boxes, extrusions and canvas textures by small builder functions.

---

## 2. Core idea to preserve

**A board is data. The viewer is generic.**

Adding a board should mean writing one data file and, occasionally, one new shape builder. Nobody should edit viewer code to add a board. Every design decision below serves that.

Second principle: **every factual claim carries a source.** Pin numbers, part numbers and behaviour come from vendor documents or vendor example code, and each part lists the source keys it relied on. Where sources disagree, the page says so instead of picking silently.

---

## 3. Coordinate system

All positions are millimetres from the board centre, seen from the top.

- `x` runs along the long axis. In the reference, USB is at negative x and HDMI at positive x.
- `z` runs along the short axis, from the far edge toward the viewer.
- `y` is up. The top copper face is at `+t/2`, the bottom at `-t/2`.
- Underside parts use the same `x` and `z` as if you could see them through the board. The viewer handles the mirroring.

Underside handling is the subtle part. Three things have to agree:

1. Underside parts are built exactly like top parts, then their holder group gets `rotation.z = Math.PI`. That flips them to hang below the board and mirrors local x, so chip markings read correctly from below.
2. The underside texture is drawn in view coordinates: canvas x is `(W/2 - x)`, so printed text reads correctly when the board is flipped left to right.
3. The Underside camera preset uses `theta = Math.PI`, and flying from a top part to an underside part adds `Math.PI` to theta and mirrors phi. The camera swings around a short end of the board, the way you would flip it in your hand.

If any one of these changes, underside text ends up mirrored or upside down.

---

## 4. Board data schema

This is the shape the reference viewer reads today, written as TypeScript. Turn it into a real JSON Schema (or zod schema) and validate every board file in CI.

```ts
interface Board {
  id: string;                 // "tang-nano-20k"
  name: string;               // "Tang Nano 20K"
  maker: string;              // "Sipeed"
  kind: string;               // "FPGA development board"
  size: { x: number; z: number; t: number };   // mm; t = PCB thickness
  cornerRadius: number;
  specs: [label: string, value: string][];     // four headline tiles
  groups: { id: string; label: string }[];     // sections of the parts list, in order
  silkTop: SilkText[];
  silkBottom: SilkText[];
  goldMarks: { x: number; z: number; w: number; d: number }[];  // bare gold ovals on both faces
  headers: {
    pitch: number;            // 2.54
    x0: number;               // x of the first pin
    rows: { id: string; z: number; pins: HeaderPin[] }[];
  };
  sources: Record<string, [label: string, url: string]>;
  parts: Part[];              // array order = learning order
  decor: DecorRow[];          // unlabelled passives, for looks only
}

interface SilkText {
  t: string; x: number; z: number;
  h: number;                  // cap height in mm
  rot?: number;               // degrees; -90 reads bottom to top
  bracket?: boolean;          // draw [ ] around the text
  gold?: boolean;             // exposed copper instead of white ink
}

interface HeaderPin {
  n: number | string;         // FPGA/MCU pin number, or a rail name such as "5V"
  rail?: boolean;
  io?: string;                // vendor I/O name, e.g. "IOT27B"
  fn?: string;                // onboard function sharing this pin, e.g. "2812_DIN"
  to?: string;                // id of the part that owns fn
  sp?: string;                // special role, e.g. "GCLKC_0"
}

interface Part {
  id: string;                 // URL-safe: letters, digits, hyphens
  name: string;               // "BL616 debugger"
  part: string;               // part number or short description
  group: string;              // a groups[].id
  side: "top" | "bottom";
  bothSides?: boolean;        // visible from both faces (edge connectors, through pads)
  look?: number;              // preferred camera azimuth in radians
  target?: string;            // no geometry of its own; highlight this other part (see "sdram")
  header?: string;            // this part IS a header row; value is the row id
  shapes?: Shape[];           // geometry; omitted for target and header parts
  summary: string;            // one or two sentences
  facts?: [label: string, value: string][];
  pins?: [signal: string, pin: number | string][];   // "33 / 34" style strings are allowed
  body: string[];             // paragraphs; `backticks` become inline code
  note?: string;              // caveat, e.g. a source discrepancy
  code?: string;              // constraint lines or shell commands
  codeLabel?: string;         // heading for the code block
  tryIt?: string;             // one small exercise
  src: string[];              // keys into sources
}

type Shape = { x: number; z: number; side?: "top" | "bottom"; tag?: string } & (
  | { kind: "chip"; w: number; d: number; h: number; label?: string[]; labelRot?: boolean; dot?: boolean;
      pins?: { type: "qfn" | "son" | "gull"; n: number } }
  | { kind: "usbc" }
  | { kind: "hdmi" }
  | { kind: "button" }
  | { kind: "tact"; w: number; d: number }
  | { kind: "ledrow"; n: number; pitch: number }
  | { kind: "ws" }                                   // addressable RGB LED
  | { kind: "fpc"; w: number; d: number }
  | { kind: "microsd"; w: number; d: number }
  | { kind: "can"; w: number; d: number; h: number } // crystal or oscillator
  | { kind: "pads"; w: number; d: number; pts: [dx: number, dz: number][] }
);

// [side, kind, x, z, count, stepX, stepZ, turned90]
type DecorRow = ["top" | "bottom", "cap" | "res" | "big" | "ind" | "blk" | "can",
                 number, number, number, number, number, 0 | 1];
```

Notes on behaviour that the schema does not show:

- `w` is along x, `d` along z, `h` up.
- A shape with a `tag` gets its own floating label (the reference uses this for S1, S2, DC/DC, LDO). A part with no tagged shapes gets one label at the centre of all its shapes.
- A part's `pins` drive the header highlighting automatically: any number that also appears in `headers.rows[].pins[].n` lights that pad when the part is selected.
- Shapes with a footprint under about 3 mm get an invisible, larger click target.

---

## 5. How the viewer is put together

Read these functions in the reference, in this order.

| Area | Where | What it does |
|---|---|---|
| Panel | `listHTML`, `detailHTML`, `headerTable`, `renderPanel` | Builds the reading panel from data. Works with no 3D at all. |
| State | `select`, `setHover`, `setPin`, `state` | One small state object: selected part, hovered part, focused header pin, labels on or off. |
| Scene | top of `start3D` | Renderer, camera, OrbitControls, a generated environment map for metal reflections, one shadow-casting key light and one light from below. |
| Helpers | `rr`, `slab`, `box`, `tube`, `canvasTex`, `topPlane` | Rounded rectangles, bevelled blocks, hollow extrusions, canvas textures. |
| Builders | `BUILD.chip`, `BUILD.usbc`, `BUILD.hdmi`, ... | One function per shape kind. Each returns a group standing on y = 0, centred on its footprint. |
| PCB faces | `drawFace`, `makeFace` | Draws solder mask, faint routing, header pads, pin labels and silkscreen to a canvas at 36 px per mm, then maps it onto a rounded shape. |
| Assembly | the `parts.forEach` loop after `ownMaterials` | Builds each part, places it on its side, clones its materials so it can glow independently. |
| Decor | the block after assembly | Instanced meshes for unlabelled passives. |
| Highlight | `refresh` | Sets emissive glow on selected and hovered parts, draws outline boxes, shows header pin rings. |
| Labels | `addLabel`, `layoutLabels` | HTML labels projected from 3D each frame, hidden when they would overlap a higher-priority label or face away from the camera. |
| Camera | `flyTo`, `flyToPart`, `goView` | Eased moves in spherical coordinates. |
| Picking | `pick`, pointer handlers | Raycast against parts plus the PCB, so the board blocks clicks to parts on its far side. Clicks are distinguished from drags by pointer travel. |
| Loop | `frame` | Camera animation, LED chase and RGB hue cycle, render, label layout. |

---

## 6. Limits of the reference that the website must remove

These are shortcuts that were fine for one board and will break on the second.

1. **Headers are hard-coded** as two rows of exactly 20 pins running along x (`19 * PITCH`, `i < 20`, and `rowLetter` takes the last character of the row id). Generalise to any number of headers, any pin count, either axis, single or double row, and castellated edges.
2. **Connector builders have fixed dimensions.** `usbc`, `hdmi`, `button` and `ws` take no size or orientation. Add a `rot` (rotation about y, in degrees) to every shape and real size parameters where connectors vary.
3. **Board outline is a rounded rectangle only.** Add mounting holes, notches and an optional polygon outline.
4. **The builder catalogue is small.** Expect to add at least: pin headers with plastic housings and pins, micro-USB, USB-A, barrel jack, RJ45, SMA and u.FL, antennas and shielded radio modules, electrolytic capacitors, SOIC, TQFP, BGA, DIP switches, potentiometers, screw terminals, Qwiic/STEMMA connectors, PMOD sockets, displays.
5. **LED and glow colours are hard-coded** in the builders. Move them into shape data.
6. **Solder mask, silkscreen and pad colours are constants.** Make them board properties (black, green, blue, red, purple boards exist).
7. **The viewer mutates the data.** It writes `p.index`, `p.subs`, `p.mats`, `p.obj` onto part objects. Keep runtime state in a `Map` keyed by part id instead. See gotcha 1.
8. **Text is trusted HTML-escaped strings with backtick code only.** Fine. Keep it that restrictive if boards come from contributors.
9. **three.js is r128 loaded as a global script.** That was forced by the sandbox the prototype was published in. See section 8.

---

## 7. Gotchas already paid for

1. **Name collision between data and runtime.** The viewer stored the three.js group as `p.group`, which overwrote the part's `group` category id and crashed the detail panel. Do not attach runtime objects to data objects.
2. **Black metal.** `PMREMGenerator.fromScene(scene, sigma)` defaults to a far plane of 100. The environment sphere had radius 200, so the environment rendered black and every metallic part was black. Pass near and far explicitly, or use a ready-made environment.
3. **Measuring before placing.** The click-target box is measured from the part's local bounding box. Compute it before parenting the part under a positioned holder, or the box comes out in the wrong frame.
4. **Fonts and canvas textures.** Silkscreen is drawn before web fonts load. The reference redraws both face textures on `document.fonts.ready`.
5. **Extrusion axes.** `ExtrudeGeometry` extrudes along +z. Connector shells are rotated about y so the opening faces outward, then a back wall and a dark filler block stop you seeing through them.
6. **Invisible click targets** use a material with `opacity: 0`, `colorWrite: false`, `depthWrite: false`. Raycasting still hits them. Mark such materials so the highlight code skips them.
7. **Hover on touch.** Pointer-move hover is skipped for `pointerType === "touch"`. Selection happens on pointer-up if the pointer travelled less than 6 px.

---

## 8. Moving to a current three.js

The reference uses three.js r128 with global `THREE` and the old `examples/js/controls/OrbitControls.js`. For the website, install the current `three` from npm and import ES modules. Check the three.js migration guide for exact details, since these APIs changed after r128:

- `renderer.outputEncoding = THREE.sRGBEncoding` became `renderer.outputColorSpace`.
- `texture.encoding` became `texture.colorSpace`.
- OrbitControls is imported from `three/addons/controls/OrbitControls.js`.
- Light intensities changed meaning when physically based units became the default. Retune every light by eye.
- `RoomEnvironment` is available as an addon and can replace the hand-made environment scene.

Port the viewer as plain three.js first and get a pixel-comparable Tang Nano 20K. Refactor afterwards.

---

## 9. How to research and model a new board

This is the process that produced the Tang Nano 20K data. Follow it for each board.

**Step 1. Collect primary sources.** In order of trust for pin data:

1. Vendor example projects with constraint files (`.cst`, `.xdc`, `.pcf`, `.lpf`, device tree, `pins_arduino.h`). These have been run on real hardware.
2. Vendor schematic.
3. Vendor pinout diagram.
4. A photo of the real board's printed labels.
5. Third-party platform or board-support files.

For the reference these were the Sipeed wiki repository (which holds the renders and pin diagram as images), Sipeed's `TangNano-20K-example` repository and the LiteX platform file. Links are in section 13.

**Step 2. Get top and bottom images.** Vendor renders or straight-on photos. An annotated function diagram, if the vendor publishes one, tells you which chip is which.

**Step 3. Measure with the header as a ruler.** Header pads are exactly one pitch apart (usually 2.54 mm). In any straight-on image:

- pixels per mm = (pixel distance between first and last pad) / ((pad count - 1) × pitch)
- Convert any pixel position to mm relative to a pad whose position you know.
- Underside images are usually mirrored left to right. Confirm from a landmark such as the USB connector before converting.

Record each part's centre and footprint. Expect accuracy of about half a millimetre.

**Step 4. Cross-check every pin against at least two sources and record conflicts.** The reference found two:

- Sipeed's pin diagram draws pins 25 and 26 in the opposite order from the labels printed on the board. The LiteX file agrees with the printed labels.
- The LiteX file lists pins 75 and 76 the other way round from both the printed labels and Sipeed's diagram.

Conflicts like these go in the part's `note`. Do not resolve them silently.

**Step 5. Write the teaching text.** For each part: one-sentence summary, how it works in two or three short paragraphs, the pin table, constraint lines that can be pasted, one exercise. State only what a source supports. Where the model itself is approximate (positions, decorative passives), say so on the page.

**Step 6. Verify.** Render headless and look at it. See section 11.

---

## 10. The website to build

### Goal

A public, open-source site where anyone can open a development board in 3D, learn every part on it, and contribute a new board by adding one data file.

### Suggested stack

Keep it a static site so hosting is free and boards are just files.

- Vite + TypeScript. React for the shell if wanted. Use plain three.js for the viewer so the reference ports directly.
- Boards as JSON (or TypeScript modules) in `boards/<id>/board.json`, validated against the schema.
- Static hosting such as Cloudflare Pages or GitHub Pages.

### Suggested layout

```
/boards/<id>/board.json       one file per board
/boards/<id>/README.md        research notes, measurements, source conflicts
/src/viewer/                  scene, camera, picking, labels, highlight
/src/viewer/builders/         one file per shape kind
/src/schema/                  board schema + validator
/src/pages/                   gallery, board page, contribute guide
/scripts/validate.ts          schema + cross-reference checks
/scripts/thumbnails.ts        headless renders for the gallery
/docs/ADDING_A_BOARD.md       section 9 of this brief, expanded
```

### Pages

- `/` : gallery of boards with rendered thumbnails. Filter by maker, chip family, board type.
- `/boards/<id>` : the explorer, as in the reference. `#<part-id>` deep links.
- `/boards/<id>/pinout` : flat, printable pin table generated from the same data. This is also the no-WebGL fallback.
- `/contribute` : how to add a board.

### Features worth adding, in rough priority order

1. Generalised headers and shape rotation (section 6, items 1 and 2). Nothing else scales without these.
2. Schema validation in CI, including cross-references: every `group`, `to`, `target`, `header` and `src` key must resolve, part ids must be unique and URL-safe, and every pin in a part's `pins` should either appear on a header or be marked onboard-only.
3. Second board, chosen to stress the schema. The Tang Nano 9K reuses most builders. A Raspberry Pi Pico or an ESP32 dev kit forces castellated edges, a shielded module and a different pin naming scheme.
4. Gallery thumbnails rendered by the same headless script used for testing.
5. Constraint file export: pick parts, download a `.cst` / `.xdc` / `.pcf` with the right pins.
6. Pin search: type "79" or "SPI" and the matching pads and parts light up.
7. Embed mode: a chromeless URL for iframes in tutorials.
8. Optional real geometry: let a board supply a glTF model converted from the vendor's STEP file or a KiCad export, with a map from mesh names to part ids. Keep procedural builders as the fallback, since many vendors publish no CAD.

### Things to keep from the reference

- The panel works without WebGL.
- Light and dark themes through CSS custom properties, with the 3D highlight colour read from the same `--accent` token.
- `prefers-reduced-motion` turns off spin, camera easing and LED animation.
- Labels declutter by priority instead of overlapping.
- The model states its own accuracy limits on the page.

---

## 11. Testing

The reference was checked by rendering in headless Chrome through Playwright with software WebGL:

```
--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist
```

Screenshots were taken of: default 3D view, Top, Underside, a selected chip, a selected header row, and a phone-width dark-theme view opened on a deep link. Page errors and console errors were collected and had to be empty.

Make this a script in the repo and run it in CI for every board. Add:

- Schema and cross-reference validation (section 10).
- A check that every part with `shapes` is reachable by a ray from its own side's camera preset (catches parts buried under other parts).
- Visual regression on the thumbnails.

The reference has not been tested on a physical GPU or a real touch device. Do that early.

---

## 12. Definition of done for the first milestone

1. The repo builds and serves the Tang Nano 20K at `/boards/tang-nano-20k`, visually matching the reference.
2. `board.json` for the Tang Nano 20K validates against the schema, and the viewer contains no Tang-specific constants.
3. Headers and shape rotation are generalised.
4. A second board is live, added without editing viewer code apart from any new builders.
5. The gallery page lists both boards with rendered thumbnails.
6. CI runs validation and the headless render.
7. `docs/ADDING_A_BOARD.md` exists and a newcomer could follow it.

---

## 13. Sources used for the reference board

- Sipeed wiki, Tang Nano 20K: https://wiki.sipeed.com/hardware/en/tang/tang-nano-20k/nano-20k.html
- Sipeed wiki, unbox guide (BL616 shell, MS5351 clock pins): https://wiki.sipeed.com/hardware/en/tang/tang-nano-20k/example/unbox.html
- Sipeed wiki, blink an LED: https://wiki.sipeed.com/hardware/en/tang/tang-nano-20k/example/led.html
- Sipeed wiki, update the debugger: https://wiki.sipeed.com/hardware/en/tang/common-doc/update_debugger.html
- Sipeed wiki source repository (renders, pin diagram, test point diagram): https://github.com/sipeed/sipeed_wiki
- Sipeed example projects (constraint files): https://github.com/sipeed/TangNano-20K-example
- LiteX platform file: https://github.com/litex-hub/litex-boards/blob/master/litex_boards/platforms/sipeed_tang_nano_20k.py
- Sipeed schematic: https://dl.sipeed.com/shareURL/TANG/Nano_20K/2_Schematic
- Sipeed interactive BOM: https://dl.sipeed.com/shareURL/TANG/Nano_20K/3_Bit_number_map

The reference model contains no vendor images or CAD. It was drawn from measurements. Before the site redistributes any vendor image, CAD file or logo, check that vendor's licence. Pick an open-source licence for the site's own code and board data before accepting contributions.

---

## 14. Suggested first message to Claude Code

> Read `BOARD_EXPLORER_HANDOFF.md` and `tang-nano-20k-reference.html` in full before writing anything. Then:
>
> 1. Scaffold the repo described in section 10 of the brief.
> 2. Port the reference viewer to current three.js as ES modules and extract `BOARD` into `boards/tang-nano-20k/board.json`. Keep runtime state out of the data objects.
> 3. Write the board schema and a validation script, and make the Tang Nano 20K file pass.
> 4. Add the headless render script from section 11 and show me screenshots of the 3D, Top and Underside views next to the reference before refactoring anything.
>
> Stop after step 4 and tell me what differs from the reference. Do not start on a second board until I have looked.
