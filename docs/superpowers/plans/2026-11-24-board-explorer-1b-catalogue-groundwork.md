# Board Explorer, plan 1b: groundwork for the catalogue

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every board in `research/board-queue.json` can be written as a data file, checked, and shown on the flat pinout and the pages: double-row headers, edge connectors, underside pads, bare holes, community boards. Plus the tools a board builder runs.

**Architecture:** Additive changes to what plan 1 built. The Zod schema gains optional fields and closed lists. One pure function, `pinPosition`, becomes the single place that turns a header and a pin index into millimetres; the validator, the flat pinout and (in plan 2) the 3D viewer all call it. The flat pinout keeps its aligned pills for simple rows and draws every other header as a callout strip under the board. Builder tools are small Python scripts with no dependencies beyond the standard library, except where a file format needs one.

**Tech Stack:** As plan 1 (Astro 6, TypeScript strict, Zod via `astro/zod`, Vitest 5, Playwright 1.64.1). Tools: Python 3 run with `python3 -I`, or `uv run --with <package>` for `ezdxf` and `cadquery-ocp`.

**Spec:** `docs/superpowers/specs/2026-11-24-board-explorer-design.md`, section 18 (18.4 to 18.8 are this plan). `docs/recipes/README.md` names the tools and files this plan must create, with exactly those names.

**Starts from:** plan 1 finished (all 13 tasks, final review done). Read `src/schema/board.ts`, `src/schema/validate.ts`, `src/lib/pins.ts`, `src/lib/poster.ts` and `src/components/board/PinoutPoster.astro` as they are then; this plan names their current exports.

## Global Constraints

- Everything in plan 1's Global Constraints still holds, with one change: the site is now deployed to Vercel behind login (spec 18.1). No pushes to a git remote; none exists.
- All schema additions are optional or have a default. `boards/esp32-devkitc-v4/board.json` and `tests/fixtures/mini-board.json` must stay valid without edits, apart from the one in task 1.
- Closed lists are exported constants, so the recipes, the validator and the viewer cannot drift apart: `SHAPE_KINDS`, `HEADER_STYLES`.
- Shape library, exact names (spec 18.6): `usb-micro`, `usb-mini`, `usb-b`, `usb-c`, `usb-a`, `usb-a-stack`, `barrel-jack`, `hdmi`, `hdmi-mini`, `hdmi-micro`, `rj45`, `audio-jack`, `microsd`, `fpc`, `jst`, `ufl`, `sma`, `vga`, `jumper`, `chip`, `chip-leaded`, `chip-soic`, `chip-dip`, `chip-lid`, `module`, `can`, `antenna`, `regulator`, `crystal`, `crystal-smd`, `capacitor-can`, `capacitor`, `inductor`, `diode`, `fuse`, `button`, `button-side`, `switch`, `led`, `led-rgb`, `display`, `seven-segment`, `speaker`, `microphone`, `camera`, `pad`, `box`.
- Header styles, exact names: `male-down`, `male-up`, `male-both`, `female-up`, `female-side`, `castellated`, `holes`, `edge`, `smt-pad`, `socket`.
- Community banner, exact words: "Community design. No single maker stands behind this board. Factories copy it and change it, so the board in your hand may differ from this page. Every fact here still links to where it came from." Card and datasheet label: "Community design".
- Tools never write inside the repository. They read a file given by path and print JSON to standard output.
- Stage files by path when committing. Never `git add -A`.
- Commit after every task, on the branch `first-build`. End commit messages with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>` unless the session's own instructions name a different model line.

## Review Focus

1. **A board written for the old format.** Every optional field absent: one row, no face, no span, no provenance, no holes. Renders exactly as before. (Tests in tasks 1 to 3 run the ESP32 board and the mini fixture unchanged.)
2. **A mirrored or mis-stepped double row.** `rowStep` and `step` both negative, `by-row` order, a 2x3 block: pin 1 and the last pin land where the arithmetic in spec 18.4 says. (Table-driven test in task 2.)
3. **A header the aligned layout cannot draw** (pitch under 2.4 mm, a row across the board's end, a row hidden behind another row). It becomes a callout; nothing overlaps and nothing throws. (Tests in task 3.)
4. **A community board without its note, or a shape kind that is not in the library.** The build stops and the message names the board, the path and the bad value. (Tests in tasks 1 and 2.)
5. **A position tool given a file with the board in an unexpected orientation.** `--top` is the only thing a builder sets; the tool's own test proves all four values against a hand-made board whose corner parts are known. (Test in task 5.)

---

### Task 1: Format additions and labels

**Files:**
- Modify: `src/schema/board.ts`, `src/lib/key.ts`, `src/content.config.ts`, `src/data/families.json`, `src/data/makers.json`
- Test: `tests/unit/schema.test.ts`, `tests/unit/key.test.ts`

**Interfaces:**
- Produces from `src/schema/board.ts`:

```ts
export const ID_PATTERN: RegExp;                       // the existing id regex, exported; content.config.ts imports it
export const SHAPE_KINDS: readonly [...] ;             // the 47 names in Global Constraints, in that order
export const HEADER_STYLES: readonly [...];            // the 10 names, in that order
export type ShapeKind = (typeof SHAPE_KINDS)[number];
export type HeaderStyle = (typeof HEADER_STYLES)[number];
// header gains: rows?: 1 | 2; rowPitch?: number; rowStep?: 1 | -1; order?: 'zigzag' | 'by-row'; face?: 'top' | 'bottom'; style: HeaderStyle
// pin gains:    span?: number (integer, at least 1); category adds 'nc'
// bus kinds add 'can' | 'i2s' | 'usb' | 'debug'; tag ids add 'interrupt' | '5v-tolerant'
// shape:        kind: ShapeKind; face?: 'top' | 'bottom'
// board gains:  provenance: 'maker' | 'community' (default 'maker'); provenanceNote?: string; holes?: { x: number; z: number; d: number }[]
// filters:      wireless adds 'lora' | '802154'; shape adds 'feather' | 'nano' | 'pmod'
```

- Produces from `src/lib/key.ts`: `TAG_LABEL` adds `interrupt: 'Interrupt'`, `'5v-tolerant': '5 V tolerant'`. `BUS_LABEL` adds `can: 'CAN'`, `i2s: 'I2S'`, `usb: 'USB'`, `debug: 'Debug'`. `categoryLabel('nc')` returns `'Not connected'`. `KEY`'s id type excludes `'control'` and `'nc'`. The Bus entry's meaning becomes "Wires that carry data to other chips. The label says which one, such as I2C, SPI or Serial."
- `src/data/makers.json` adds, in this order: `community` "Community design", `lolin` "LOLIN", `microbit-foundation` "Micro:bit Educational Foundation", `ai-thinker` "AI-Thinker", `seeed` "Seeed Studio", `sparkfun` "SparkFun", `adafruit` "Adafruit", `lilygo` "LILYGO", `weact` "WeAct Studio", `heltec` "Heltec", `digilent` "Digilent".
- `src/data/families.json` adds, in this order: `esp8266` "ESP8266", blurb "The chip that made Wi-Fi cheap. 3.3 V logic.", mask `#1B4F8F`; `microbit` "micro:bit", "The classroom board, with lights, buttons and sensors built in.", `#1B2333`; `feather` "Adafruit Feather", "Battery-ready boards that take add-on Wings.", `#1B2333`; `xiao` "Seeed XIAO", "Thumb-sized boards with castellated edges.", `#1B2333`.

- [ ] **Step 1: Write failing tests.** Add to `tests/unit/schema.test.ts`:

```ts
const base = () => structuredClone(mini) as any;
it('accepts the old format unchanged and fills the provenance default', () => {
  expect(boardSchema.parse(base()).provenance).toBe('maker');
});
it('accepts a double-row header, a span, a bottom face and holes', () => {
  const b = base();
  Object.assign(b.headers[0], { rows: 2, rowPitch: 2.54, rowStep: -1, order: 'by-row', face: 'bottom', style: 'male-both' });
  b.headers[0].pins[0].span = 4;
  b.headers[0].pins[0].category = 'nc';
  b.holes = [{ x: 1, z: 1, d: 3.2 }];
  expect(boardSchema.safeParse(b).success).toBe(true);
});
it('rejects a shape kind outside the library and a span below 1', () => {
  const b = base();
  b.parts = [{ id: 'p', name: 'P', summary: 's', src: [], shapes: [{ kind: 'spaceship', x: 0, z: 0, w: 1, d: 1, h: 1 }] }];
  expect(boardSchema.safeParse(b).success).toBe(false);
  const c = base();
  c.headers[0].pins[0].span = 0;
  expect(boardSchema.safeParse(c).success).toBe(false);
});
it('exports the closed lists', () => {
  expect(SHAPE_KINDS).toHaveLength(47);
  expect(HEADER_STYLES).toHaveLength(10);
  expect(SHAPE_KINDS).toContain('usb-micro');
});
```

Add to `tests/unit/key.test.ts`: `categoryLabel('nc')` is `'Not connected'`; `BUS_LABEL.debug` is `'Debug'`; `TAG_LABEL['5v-tolerant']` is `'5 V tolerant'`.

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** If a kind used by `boards/esp32-devkitc-v4/board.json` is missing from the list, the list is wrong, not the board: stop and report.
- [ ] **Step 4: Run** `npm test`, `npm run check`, `npm run build`. Expect PASS.
- [ ] **Step 5: Commit** `feat: board format additions for the catalogue`.

---

### Task 2: Pin positions and the wider checks

**Files:**
- Modify: `src/lib/pins.ts`, `src/schema/validate.ts`, `tests/unit/helpers.ts`, `src/pages/boards/[id]/index.astro` (pass the folder name to the validator)
- Test: `tests/unit/pins.test.ts`, `tests/unit/validate.test.ts`

**Interfaces:**
- Produces from `src/lib/pins.ts`:

```ts
export function pinPosition(header: Header, index: number): { x: number; z: number; row: 0 | 1; along: number };
// 'along' is the distance from origin along the header's axis in pitch steps (may end in .5 for a span)
export interface PlacedPin { pin: Pin; header: Header; no: number; x: number; z: number; row: 0 | 1 }   // gains row
```

- Position rule (spec 18.4). Single row: `along` = sum of the spans of earlier pins + (own span - 1) / 2. Two rows, `zigzag`: `along = floor(i / 2)`, `row = i % 2`. Two rows, `by-row` with k = pins / 2: `along = i % k`, `row = floor(i / k)`. Along the header's axis the offset is `along * pitch * step`; row 1 is offset on the other axis by `rowStep * rowPitch` (defaults: `rowStep` 1, `rowPitch` = `pitch`).
- `validateBoard(board, ctx)`: `ctx` gains optional `folder?: string`. New issues, with these messages:
  - `sharedWith`: `unknown part id "<id>"` at `headers[h].pins[p].sharedWith[i]`.
  - `rows: 2` with an odd pin count: `a two-row header needs an even number of pins` at `headers[h]`.
  - `span` on a two-row header: `span is only allowed on a single-row header` at `headers[h].pins[p].span`.
  - `provenance: 'community'` without `provenanceNote`: `a community board needs a provenanceNote` at `provenanceNote`. The note's citations are checked like other text.
  - A fact label or card fact matching `/^(\d+) pins$/` whose number differs from the header pin count: `says <n> pins but the headers have <m>` at `facts[i].label` or `cardFacts[i]`.
  - `ctx.folder` given and different from `board.id`: `folder "<folder>" does not match id "<id>"` at `id`.
  - A `{...}` outside code that is not a valid key (uppercase, underscore, spaces): `malformed citation "<text>"` at the field's path.
  - A hole whose centre is outside the outline: `hole lies outside the board outline` at `holes[i]`.
  - Pins are placed with `pinPosition`. The outside-the-outline check is skipped for headers whose style is `castellated` or `edge`.
- `tests/unit/helpers.ts`: `loadBoards()` skips a folder with no `board.json`, names the file in a JSON syntax error, and throws `boards/<folder>/board.json: folder does not match id "<id>"` on a mismatch. New `loadBoardFrom(dir: string): Board` parses `<dir>/board.json` the same way (task 6 uses it).
- `pinPops` keeps its own throw for an unknown part id. The board page calls `validateBoard(board, { ...ctx, folder: entry.id })`.

- [ ] **Step 1: Write failing tests.** `tests/unit/pins.test.ts`, table-driven:

```ts
const H = (o: object) => ({ id: 'h', label: 'H', title: 'H', axis: 'x', origin: { x: 0, z: 0 }, pitch: 2, step: 1, style: 'male-up', pins: [], ...o }) as any;
const pins = (n: number, f = (i: number) => ({})) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, category: 'digital', src: [], ...f(i) }));
it.each([
  ['single row',            H({ pins: pins(3) }),                                             2, { x: 4, z: 0, row: 0 }],
  ['single row, step -1',   H({ step: -1, pins: pins(3) }),                                   2, { x: -4, z: 0, row: 0 }],
  ['along z',               H({ axis: 'z', pins: pins(3) }),                                  1, { x: 0, z: 2, row: 0 }],
  ['zigzag, second pin',    H({ rows: 2, pins: pins(6) }),                                    1, { x: 0, z: 2, row: 1 }],
  ['zigzag, last pin',      H({ rows: 2, rowStep: -1, rowPitch: 3, pins: pins(6) }),          5, { x: 4, z: -3, row: 1 }],
  ['by-row, fourth pin',    H({ rows: 2, order: 'by-row', pins: pins(6) }),                   3, { x: 0, z: 2, row: 1 }],
  ['two rows along z',      H({ axis: 'z', rows: 2, pins: pins(4) }),                         3, { x: 2, z: 2, row: 1 }],
  ['after a span of four',  H({ pins: pins(3, (i) => (i === 0 ? { span: 4 } : {})) }),        1, { x: 8, z: 0, row: 0 }],
  ['a span of four itself', H({ pins: pins(3, (i) => (i === 0 ? { span: 4 } : {})) }),        0, { x: 3, z: 0, row: 0 }],
])('%s', (_name, header, index, want) => {
  expect(pinPosition(header, index)).toMatchObject(want);
});
```

`tests/unit/validate.test.ts`: one test per new message above, each built from a clone of the mini fixture, asserting the path and the message; one test that the ESP32 board with `ctx.folder` set to its id has no issues.

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement** `pinPosition`, make `placedPins` use it, then the validator and the helper.
- [ ] **Step 4: Run** `npm test`, `npm run check`, `npm run build`, `npm run test:e2e`. Expect PASS.
- [ ] **Step 5: Commit** `feat: pin positions for every header arrangement, wider checks`.

---

### Task 3: The flat pinout for every arrangement

**Files:**
- Modify: `src/lib/poster.ts`
- Create: `tests/fixtures/boards/zz-test-everything/board.json`
- Test: `tests/unit/poster.test.ts`

**Interfaces:**
- Produces from `src/lib/poster.ts` (existing fields keep their meaning):

```ts
export interface PosterPad { pinId: string; cx: number; cy: number; w: number; h: number; category: Category; warning?: WarningLevel }   // w, h: 2 * padR, longer along the header for a span
export interface PosterPill { pinId: string; x: number; y: number; w: number; h: number; side: 'left' | 'right'; name: string; category: Category; warning?: WarningLevel; no: number }
export interface PosterPart { partId: string; kind: ShapeKind; x: number; y: number; w: number; h: number; label?: string }                 // w, h already swapped for rot 90 and 270
export interface PosterMark { headerId: string; label: string; x: number; y: number; w: number; h: number }                               // outline around a called-out header on the board
export interface PosterCallout { headerId: string; title: string; x: number; y: number; w: number; h: number; twoRows: boolean; pills: PosterPill[] }
export interface PosterHole { cx: number; cy: number; r: number }
export interface Poster { width: number; height: number; board: { x: number; y: number; w: number; h: number; r: number }; outline?: [number, number][]; holes: PosterHole[]; pads: PosterPad[]; pills: PosterPill[]; parts: PosterPart[]; marks: PosterMark[]; callouts: PosterCallout[] }
export function isAligned(board: Board, header: Header): boolean;
```

- A header is **aligned** when all of these hold: one row; along x; top face; no pin has a span above 1; `pitch >= POSTER.pillH + 0.3`; its z is not 0; and no pad of another top-face header lies between it and the board edge on its side within its own x extent. Its pills go beside the board as today.
- Every other header is a **callout**. On the board it gets a `PosterMark`: the box around its pads plus 0.6 mm, with the header's `label`. Callouts stack under the board in header order, each 3 mm below the last: a title line 3 mm tall (`<label>: <title>`, with " (underside)" added for a bottom face), then one line per pin for one row (`side: 'right'`, pills at the callout's left edge plus a 5 mm number column), or one line per pair for two rows (odd pin `side: 'left'` with its pill ending at the centre gap, even pin `side: 'right'`), lines `POSTER.pillH + POSTER.gap` apart. For `by-row` order the pair on a line is the two pins at the same step.
- Pads of bottom-face headers and parts with `face: 'bottom'` are left out of the board drawing. Bottom-face headers still get their callout.
- `outline` is set for a polygon outline, in poster coordinates; `board` is then the polygon's bounding box with `r: 0`. `holes` come from `board.holes`.
- The poster's width is the larger of the board-with-pill-columns width and the widest callout plus two margins; a pill column is only reserved on a side that has an aligned header. Height covers the board, every shape, and the callouts.
- `layoutPoster` no longer throws for a header along z or at z = 0: both become callouts.
- The fixture `zz-test-everything` (id `zz-test-everything`, maker `community`, family `fpga`, `provenance: "community"` with a note, a 60 by 30 mm rounded outline, two mounting holes) has: two aligned 1x10 rows at z = ±12.7 (`male-down`), with one `nc` pin; a 2x5 `male-up` block near the +z edge inside the x extent of nothing else; a 1x4 row along z at the +x end (`holes`); a 1x6 row at z = +10.16 whose x extent lies inside the aligned row's (so it is hidden behind it); a 1x5 `edge` header along z at the -x end with pitch 1.27 and a first pin of span 4; a 1x3 `smt-pad` row with `face: "bottom"`; one part with `face: "bottom"`; one `usb-c` shape with `rot: 180` and `overhang: true`. Every pin has a source; the board passes `validateBoard`.

- [ ] **Step 1: Write failing tests** in `tests/unit/poster.test.ts`. Keep every existing ESP32 assertion except the one that expects a throw for an axis-z header; replace that one with "a header along z becomes a callout". Add, using `loadBoardFrom('tests/fixtures/boards/zz-test-everything')`:

```ts
const t = layoutPoster(everything);
it('keeps simple rows aligned and calls out the rest', () => {
  expect(everything.headers.map((h) => isAligned(everything, h))).toEqual([true, true, false, false, false, false, false]);
  expect(t.callouts.map((c) => c.headerId)).toEqual(['block', 'end', 'inner', 'edge', 'under']);
  expect(t.marks.map((m) => m.headerId)).toEqual(['block', 'end', 'inner', 'edge']);
});
it('lays two rows out as pairs', () => {
  const c = t.callouts[0];
  expect(c.twoRows).toBe(true);
  expect(c.pills.filter((p) => p.side === 'left').map((p) => p.no)).toEqual([1, 3, 5, 7, 9]);
  expect(c.pills[0].y).toBeCloseTo(c.pills[1].y, 5);
});
it('leaves the underside off the board drawing', () => {
  const under = everything.headers.find((h) => h.id === 'under')!.pins.map((p) => p.id);
  expect(t.pads.some((p) => under.includes(p.pinId))).toBe(false);
  expect(t.parts.some((p) => p.partId === 'under-chip')).toBe(false);
});
it('widens a pad for a span and draws the holes', () => {
  const ring = t.pads.find((p) => p.pinId === 'ring0')!;
  expect(Math.max(ring.w, ring.h)).toBeCloseTo(4 * 1.27, 5);
  expect(t.holes).toHaveLength(2);
});
it('keeps everything inside the poster and nothing overlapping', () => {
  const boxes = [...t.pills, ...t.callouts.flatMap((c) => c.pills)];
  for (const r of [...boxes, ...t.callouts, ...t.marks]) {
    expect(r.x).toBeGreaterThanOrEqual(-1e-9);
    expect(r.x + r.w).toBeLessThanOrEqual(t.width + 1e-9);
    expect(r.y + r.h).toBeLessThanOrEqual(t.height + 1e-9);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    expect(a.x + a.w <= b.x + 1e-9 || b.x + b.w <= a.x + 1e-9 || a.y + a.h <= b.y + 1e-9 || b.y + b.h <= a.y + 1e-9).toBe(true);
  }
});
```

The header ids in the fixture are, in order: `left`, `right`, `block`, `end`, `inner`, `edge`, `under`. The first pin of `edge` has id `ring0`. The underside part has id `under-chip`.

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** Also clear the two deferred notes from plan 1 in this file: no cast over a mixed array in the shift step; a shape's `rot` of 90 or 270 swaps its `w` and `h`.
- [ ] **Step 4: Run** `npm test`, `npm run check`. Expect PASS.
- [ ] **Step 5: Commit** `feat: flat pinout callouts for every header arrangement`.

---

### Task 4: Pages for the new arrangements and for community boards

**Files:**
- Modify: `src/components/board/PinoutPoster.astro`, `src/components/board/PinList.astro`, `src/pages/boards/[id]/index.astro`, `src/pages/boards/[id]/datasheet.astro` (or the datasheet page's actual path), `src/lib/catalog.ts`, `src/lib/datasheet.ts`, the card component, `src/content.config.ts`, `playwright.config.ts`, `src/styles/base.css`
- Create: `src/components/board/CommunityBanner.astro`
- Test: `tests/e2e/everything.spec.ts`, additions to the unit tests of `catalog.ts` and `datasheet.ts`

**Interfaces:**
- `src/content.config.ts`: when the environment variable `BX_FIXTURE_BOARDS` is `1`, the boards collection also loads `tests/fixtures/boards/*/board.json`. `playwright.config.ts` sets it in the web server command (`BX_FIXTURE_BOARDS=1 npm run build && npm run preview`). A normal build never includes fixture boards.
- `src/lib/catalog.ts`: export `listed(boards: Board[]): Board[]`, which drops ids starting with `zz-test-`. Home, family, maker and search data use it, so plan 1's card counts do not change. A card's view model gains `community: boolean`.
- `src/lib/datasheet.ts`: `titleFacts` gains `['Design', 'Community design']` after Maker for a community board.
- `PinoutPoster.astro` draws: the polygon outline when present; holes as circles in the stage colour; pads as rounded rects of `w` by `h`; marks as a dashed outline with the header label; callouts under the board, each with its title, pin numbers and pills. Callout pills carry the same classes and attributes as aligned pills (`pn`, `pill`, `data-pin`, `role="button"`, `aria-label`), so focus, pop-ups and the keyboard order from plan 1 work on them unchanged. A pin appears as one pill only.
- An `nc` pin: pad and pill drawn like control (plain outline), tag "Not connected" in the pin list, no colour-key button.
- `CommunityBanner.astro` props `{ note: string; sources: ... }` (same citation handling as other rich text). Markup: `<aside class="community" role="note" aria-label="Community design">` with a warning icon (inline SVG, `aria-hidden`), the exact banner words from Global Constraints, then the note. It sits directly under the "made by" line. Colours: the Careful yellow `#FFD43B` as a 4 px left border and icon colour on the panel background, text in the normal text colour. Contrast at least 4.5:1 in both themes.
- Card label: `<span class="badge-community">Community design</span>` on the card of a community board.
- The pin list of a two-row header shows each pin's position number; the list title is the header's title.

- [ ] **Step 1: Write the failing e2e test** `tests/e2e/everything.spec.ts` against `/boards/zz-test-everything/`:

```ts
test('community banner, callouts and unconnected pins render', async ({ page }) => {
  await page.goto('/boards/zz-test-everything/');
  await expect(page.locator('aside.community')).toContainText('No single maker stands behind this board');
  await expect(page.locator('#stage svg .callout')).toHaveCount(5);
  await expect(page.locator('#stage svg .mark')).toHaveCount(4);
  const pills = await page.locator('#stage svg .pill.pn').evaluateAll((els) => els.map((e) => e.getAttribute('data-pin')));
  expect(new Set(pills).size).toBe(pills.length);
  await expect(page.locator('[id^="pin-"].pn')).toHaveCount(pills.length);
  await expect(page.locator('main')).toContainText('Not connected');
  await expect(page.locator('main')).not.toContainText(/undefined|NaN|\{[a-z-]+\}/);
});
test('the fixture board is not listed anywhere', async ({ page }) => {
  for (const path of ['/', '/families/fpga/']) {
    await page.goto(path);
    await expect(page.locator('a[href*="zz-test-"]')).toHaveCount(0);
  }
});
test('no sideways scroll and no axe violations on the fixture board', async ({ page }) => { /* same checks as plan 1 task 13, on this page */ });
```

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** Take screenshots of the fixture page at 1280 and 390 px in both themes into a scratch directory, look at them, and fix overlaps and clipping.
- [ ] **Step 4: Run** `npm test`, `npm run check`, `npm run build` (check that `dist/` has no `zz-test-` page), `npm run test:e2e`. Expect PASS.
- [ ] **Step 5: Commit** `feat: callouts, unconnected pins and the community banner on pages`.

---

### Task 5: Position tools

**Files:**
- Create: `tools/positions/frame.py`, `eagle.py`, `kicad.py`, `table.py`, `dxf.py`, `step.py`, `altium.py`, `gerber.py`, `ibom.py`, `tools/positions/test_positions.py`, `tools/positions/fixtures/tiny.brd`, `tiny.kicad_pcb`, `tiny.csv`, `tiny.mnt`, `tools/positions/README.md`
- Read first: `research/scouting/scripts/`. The researchers who mapped each maker's files wrote working readers for Eagle, STEP, Altium, DXF and drill files there. They are starting points, not finished tools: none uses the shared frame or the output format below.
- Modify: `package.json` (script `test:tools`)

**Interfaces:**
- Every tool: `<tool> <file> --top <left|right|up|down>` prints one JSON object:

```
{ "size": { "x": n, "z": n }, "outline": [[x, z], ...] | null, "holes": [{ "x", "z", "d" }],
  "parts": [{ "name", "value", "package", "face": "top"|"bottom", "x", "z", "w", "d",
              "nearestEdge": "-x"|"+x"|"-z"|"+z",
              "asSocket": { "rot": 0|90|180|270, "w": n, "d": n },
              "pads": [{ "name", "x", "z" }] }],
  "silk": [{ "text", "x", "z", "face" }] }
```

  `x`, `z` are site coordinates (README section 2). `w`, `d` are the footprint's extent along x and z as placed. `asSocket` is what to write in `board.json` if the part is a socket whose opening faces the nearest edge: `rot` per spec 18.4, and `w`, `d` as they are before turning. `pads` is present for parts with two or more through-hole or edge pads, in pad-name order: header origins are read from it.
- `frame.py` holds the one conversion every tool uses. With u, v the vendor view's right and up distances from the centre of the outline's bounding box: `up` gives x = -v, z = -u; `left` gives x = u, z = -v; `down` gives x = v, z = u; `right` gives x = -u, z = v. KiCad's y points down: `kicad.py` negates it before calling.
- `eagle.py`: outline from wires on layer 20 (arcs as chords every 15 degrees), holes from `plain/hole`, parts from `elements/element` (a rot string containing `M` means bottom), footprint extent and pads from the element's package in `libraries`, silk text from layers 21, 25 (top) and 22, 26 (bottom). It must survive a malformed attribute in one element: parse with a recovering pass (drop the bad attribute, keep the element) and name what was dropped in a `"warnings"` list.
- `kicad.py`: a small s-expression reader; `footprint` or `module` blocks with `at`, layer `F.Cu` or `B.Cu`, their `pad` entries; `Edge.Cuts` lines, arcs, rects and polygons for the outline.
- `table.py`: a pick-and-place table as CSV, or the first HTML table in a file; columns found by header names containing `ref` or `designator`, `x`, `y`, `layer` or `side`, `rot` or `orient`; needs `--board <width> <height>` (vendor view, same units) and optional `--unit mm|mil|inch`. It also reads a centroid file with no header row (`.mnt`, `.mnb`: `name x y rot value package`, separated by spaces), taking the face from `--face top|bottom`. When the table has columns `w` and `h` (sizes along the vendor view's own x and y, as a builder types them when reading a drawing by hand), they become `w`, `d` and `asSocket` in site axes; otherwise those are null. A `layer` value of `top`, `bottom`, `F.Cu` or `B.Cu` (any case) sets the face.
- `table.py` also takes `--y up|down` (default `up`): `down` means the table's y grows downward from the top edge (pixel rows, KiCad and iBOM frames); the tool negates it before the shared conversion.
- `ibom.py`: reads a KiCad interactive BOM HTML page: the `pcbdata` object is LZString-compressed base64 inside the page (decompress it in Python; no third-party package needed beyond what `uv run --with lzstring` provides if a pure implementation is too long). Outline from `edges` (segments, arcs, circles), parts from `footprints` (`ref`, `center`, `angle`, `layer` F or B, `bbox` with its `pos`, `relpos`, `size` and `angle`, and `pads` with `pos` and `padname`), silk text where present. iBOM y points down. Test it with a small hand-made page whose `pcbdata` the test compresses itself.
- `altium.py` (`uv run --with olefile python3 -I tools/positions/altium.py ...`): reads an Altium `.PcbDoc`: parts from the `Components6` stream (designator, position in mil, rotation, layer), the outline from the board record. Pads of a part are read where the `Pads6` stream gives them; otherwise `pads` is absent and the builder reads header origins from the drill file with `gerber.py`.
- `gerber.py`: `gerber.py --outline <mechanical-layer.gbr> [--drill <holes.txt>] --top <...>`: the board outline from a Gerber outline layer and round holes from an Excellon drill file (inch or metric, leading or trailing zeros as its header says), as `holes` with their diameters. Rows of equally spaced holes of one diameter are also printed as `rows: [{ "d", "pitch", "pads": [{ "x", "z" }] }]`, which is how header origins are found on boards published as fabrication files.
- `dxf.py` (`uv run --with ezdxf python3 -I tools/positions/dxf.py ...`): `--list-layers` prints layer names with entity counts; otherwise `--outline-layer <name>` (default: the first layer whose name contains `outline` or `edge`, ignoring case) and `--layers <a,b,...>`; every closed polyline, circle and block insert on those layers becomes a part with its bounding box, named `<layer>#<n>`, and circles on the outline layer become holes.
- `step.py` (`uv run --with cadquery-ocp python3 -I tools/positions/step.py ...`): one part per solid with its bounding box and `"height"` and `"base"` above the board's top face; `--up y|z` (default `z`) names the file's height axis, since some makers export with Y up; where the file carries designators or product names (an XCAF document), each part's `name` is that label; the board is the solid with the largest footprint; parts below its top face are `bottom`.
- `tools/positions/README.md`: one paragraph per tool with a worked command and a trimmed sample of its output, and the mirror check from the recipe.

- [ ] **Step 1: Write failing tests** in `test_positions.py` (`unittest`, no third-party imports at module level):
  - `frame`: for each `--top`, a point at the vendor view's top-left corner of a 40 by 20 board lands at the site corner the rule gives (four asserts), and `asSocket` for a 6 by 8 part at each of the four edges gives rot 0, 90, 180, 270 with the pre-turn `w`, `d`.
  - `eagle`: `tiny.brd` is a hand-written 40 by 20 mm board with a hole, one top part near the left edge, one mirrored part, a 1x4 header with pads P1 to P4, one silk text, and one element with a malformed attribute. Assert size, hole, both faces, the header's four pad positions for `--top left` and `--top up`, the silk text, and the warning.
  - `kicad`: `tiny.kicad_pcb` describes the same board. Assert the same numbers.
  - `table`: `tiny.csv` lists the same parts. Assert positions and faces. `tiny.mnt` lists them as a centroid file; assert the same positions with `--face top`.
  - `gerber`: write a four-line outline Gerber and a small Excellon file in the test; assert the size, one hole and one detected row of four holes. `altium`: skip unless `olefile` imports and a `.PcbDoc` path is given in the environment variable `BX_ALTIUM_SAMPLE`; the real-file check in step 5 covers it.
  - `dxf`: build a DXF in a temporary directory with `ezdxf` inside the test; skip the test with a clear message when `ezdxf` cannot be imported. `step`: skip unless `OCP` imports.
- [ ] **Step 2: Run** `python3 -I -m unittest discover -s tools/positions -p 'test_*.py'`. Expect FAIL.
- [ ] **Step 3: Implement.** Fixtures are hand-written from scratch; nothing from a vendor file goes into them.
- [ ] **Step 4: Run** the tool tests plain, then again as `uv run --with ezdxf python3 -I -m unittest discover -s tools/positions -p 'test_*.py'` so the DXF test runs. Add `"test:tools"` to `package.json` with the plain command. Expect PASS.
- [ ] **Step 5: Try one real file.** Download Arduino's Uno R3 CAD zip (the link is in `research/scouting/arduino-classic.json`) into a scratch directory outside the repository, run `eagle.py` on its `.brd` with `--top left`, and check three numbers against that research map: the board size, one mounting hole and the first pad of one header. Put the command and the three comparisons in the task report. Do not add the file or its numbers to the repository.
- [ ] **Step 6: Commit** `feat: tools that read part positions from board files`.

---

### Task 6: Checking one board

**Files:**
- Create: `tools/board-validate.mjs`, `tools/board-check.mjs`, `tests/unit/board-one.test.ts`
- Modify: `package.json` (scripts `board:validate`, `board:check`), `.gitignore` (`.board-check`)

**Interfaces:**
- `npm run board:validate -- <id> [--dir <path>]`: checks one board and nothing else, so many builders can run it at once while other boards are half written. It runs `vitest run tests/unit/board-one.test.ts` with `BOARD_DIR` set to `<path>` (default `boards/<id>`) and `BOARD_ID` set to `<id>`. The test parses the file with the schema, runs `validateBoard` with `folder` = `<id>`, and prints, on success, one summary line: pins, headers, parts, shapes, sources, watch-outs, limit rows. It also fails on these recipe rules, each with a plain message: `research.json` or `README.md` missing beside the board file; a source key in `board.json`'s `sources` that `research.json`'s `sources` do not have; a `box` shape with no line in the README containing the word "box"; a text field containing a dash used as punctuation (`—` or ` – `) or an exclamation mark.
- `npm run board:check -- <id>`: for the coordinator, one at a time. It runs `board:validate`, then `astro build`, starts `astro preview` on `127.0.0.1` at a free port from 4330 up, saves full-page screenshots of `/boards/<id>/` and `/boards/<id>/datasheet/` at 1280 and 390 px in both themes plus a screenshot of the stage alone, into `.board-check/<id>/`, stops the server, and prints the folder. It exits non-zero if the page logs a console error.

- [ ] **Step 1: Write the failing test** `tests/unit/board-one.test.ts` (skipped when `BOARD_ID` is unset, so `npm test` is unaffected) and a second small test file that runs `tools/board-validate.mjs` as a child process against `boards/esp32-devkitc-v4` (expect exit 0 once task 6 adds that board's `research.json`) and against a temporary copy with a pin's `sharedWith` broken (expect non-zero and the message).
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement.** `boards/esp32-devkitc-v4/research.json` already exists (its `sources` is an object keyed by source key; accept that and an array of objects with `key`).
- [ ] **Step 4: Run** `npm test`, then `npm run board:check -- esp32-devkitc-v4` and open two of the screenshots. Expect PASS and a readable page.
- [ ] **Step 5: Commit** `feat: commands that check one board`.

---

### Task 7: Quality gates for the additions

**Files:**
- Modify: the plan 1 quality-gate spec file under `tests/e2e/`

- [ ] **Step 1:** Extend plan 1's gates (axe in both themes, the five widths, console errors, 44 px targets) to `/boards/zz-test-everything/` and its datasheet.
- [ ] **Step 2:** Run the whole suite: `npm test`, `npm run test:tools`, `npm run check`, `npm run build`, `npm run test:e2e`. Fix what fails.
- [ ] **Step 3: Commit** `test: quality gates cover the catalogue additions`.

---

### Task 8: Checks that must hold before fifty boards (added after plan 1's final review)

**Files:**
- Modify: `src/schema/board.ts`, `src/schema/validate.ts`, `src/lib/text.ts`, `src/lib/datasheet.ts`, `tests/e2e/quality.spec.ts`
- Test: `tests/unit/validate.test.ts`, `tests/unit/datasheet.test.ts`, `tests/unit/text.test.ts`

**Interfaces and rules:**
- `families` in the schema: `.min(1)`. A board with no family fails validation, not the build with a bare TypeError.
- `validateBoard` checks citations in every field the pages render as rich text, including `parts[].facts[][1]` (fact values) and limit-row `note`. A mistyped key gives `unknown source key "<key>"` at the field's path, not an exception from `formatText`.
- One citation grammar: `src/lib/text.ts` exports the citation regex (or a `citations(text)` helper) and `validate.ts` uses it, so `formatText` and `citedKeys` cannot drift. Unit test: the same strings give the same keys through both.
- Limit tables show every column a row uses. `sheetModel` keeps the default columns (absolute maximum MIN and MAX; recommended MIN, TYP, MAX; drive TYP) and adds any of MIN, TYP, MAX that a row in that table fills, in that order. The ESP32 board's tables are unchanged (existing test).
- Validator tests for the paths no test covers yet: polygon outline (a pin inside and one outside), a shape outside the outline, `overhang: true` exempting it, duplicate source ids, duplicate part ids.
- `tests/e2e/quality.spec.ts` builds its page list from the board folders: every `boards/<id>/` gives `/boards/<id>/` and `/boards/<id>/datasheet/`, and the fixture boards (built under `BX_FIXTURE_BOARDS=1`) are added the same way. Every page gets the console-error, sideways-scroll and axe checks.

- [ ] **Step 1:** failing tests for each rule. **Step 2:** run, expect FAIL. **Step 3:** implement. **Step 4:** `npm test`, `npm run check`, `npm run build`, `npm run test:e2e`. Expect PASS.
- [ ] **Step 5: Commit** `feat: checks that hold for every board`.

---

### Task 9: Mark labels that never cover pins, and two small check fixes (after the final review's re-review)

**Files:**
- Modify: `src/lib/poster.ts`, `tests/unit/drawing-issues.ts`, `src/schema/validate.ts`, `tools/board-check.mjs`
- Test: `tests/unit/poster.test.ts`, `tests/unit/validate.test.ts`, `tests/unit/board-tools.test.ts`

**Rules:**
- A mark label (top or underside) is placed at the first of these that overlaps no pad and no other mark label and stays on the drawing: outside the mark above it, outside below it, inside the mark at its top, inside at its bottom. Label boxes are measured with the same text-width estimate the layout already uses. If none fits, the layout keeps the first position and `drawingIssues` reports `label of <header id> covers pins; shorten the header's label`. Labels may overlap parts (the part outlines stay readable under text).
- `inside` (validate.ts) accepts points within 1e-6 mm of an edge, so rounding (25.400000000000002 against 25.4) never fails a shape that touches the edge.
- `board:check`'s lock path comes from `BX_CHECK_LOCK` (default `.board-check/.lock`), and the tests use a temporary path. The lock holds the process id; a lock whose process no longer runs is taken over with a warning.

- [ ] **Step 1:** failing tests: the wip Teensy 4.0 layout (copy its board.json into a fixture under `tests/fixtures/boards/zz-test-crowded/` with id renamed and `provenance` kept valid) has no label covering a pad; a label that cannot fit is reported; the 25.400000000000002 corner passes; a stale lock is taken over; the tests never touch the real lock. **Step 2:** run, expect FAIL. **Step 3:** implement. **Step 4:** `npm test`, `npm run check`, `npm run build`, `npm run test:e2e`; then every `wip/boards/*/board.json` through `npm run board:validate -- <id> --dir wip/boards/<id>` (report the results, never edit wip).
- [ ] **Step 5: Commit** `fix: mark labels never cover pins`.
