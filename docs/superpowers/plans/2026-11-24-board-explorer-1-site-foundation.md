# Board Explorer, plan 1 of 3: site foundation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A local, working Board Explorer site with one complete board (ESP32-DevKitC V4): home page, board page with a generated pinout stage, colour key, pin pop-ups, full screen, generated datasheet, family and maker lists, light and dark themes, phone layout.

**Architecture:** An Astro static site. Each board is one JSON file under `boards/`, parsed by a Zod schema and cross-checked at build time. Pure TypeScript functions in `src/lib/` turn board data into view models (pinout layout, focus sets, datasheet, catalog cards); Astro components render them; small vanilla TypeScript scripts add theme, focus, pop-up, full-screen and search behaviour on top of HTML that already works without JavaScript.

**Tech Stack:** Astro 6 (static output), TypeScript strict, Zod via `astro/zod`, Vitest 5 (unit), Playwright 1.64.1 with `@axe-core/playwright` (end to end), Fontsource variable fonts, plain CSS with custom properties. npm.

**Spec:** `docs/superpowers/specs/2026-11-24-board-explorer-design.md`. Read it first. The approved look is in `reference/mockup/` (canvas-format files: read them for layout, copy and tokens; do not reuse them as code). Verified facts and source links are in `research/board-sources.json`.

**The three plans.** This plan builds everything that does not need WebGL. Plan 2 ports the three.js viewer from the prototype and makes 3D the opening view of the stage built here. Plan 3 adds the Arduino Uno R3 and migrates the Tang Nano 20K. Plans 2 and 3 are written after this one lands, against the code that exists then. In this plan the stage shows the flat pinout drawing, which the spec keeps as the no-WebGL fallback and the print view (spec 11.4).

## Global Constraints

- Node on this machine is v22.22.2. Astro 7 needs 22.23.4, so pin `astro@^6.4.8`. Do not upgrade Node. Docs for this version: https://v6.docs.astro.build (fall back to https://docs.astro.build).
- Everything stays local. No hosting, no remote git, no pushes, no analytics, no external requests from pages (fonts are self-hosted).
- Dev and preview servers bind to `127.0.0.1`, port `4321`. Never `0.0.0.0`. Port 8080 is taken on this machine.
- Nothing from a vendor is copied into the repository or the site: no photos, logos, drawings or CAD files. State facts and link to the vendor's document.
- Every number shown on a page has a source key that resolves in that board's `sources`. A build with an unresolved key fails.
- Meaning is never carried by colour alone: every coloured pad or pill has a text label, Careful has a ring and an icon, Do not use has a dashed outline.
- Colour key, exact values: Power `#AA3A38` (white label), Ground `#8A96AB` (dark label), Digital `#5E9F6D` (dark), Analog in `#ED6300` (dark), Bus `#0956C8` (white), Careful `#FFD43B` (dark), dark label ink `#0B1322`.
- Theme tokens, dark / light: page `#0B1322` / `#FFFFFF`; panel `#111C31` / `#F1F4F8`; stage `#16233B` / `#E3E9F1`; text `#E9EDF5` / `#14213D`; secondary text `#C9D3E6` / `#33415C`; muted `#A3B3CD` / `#47546B`; lines `#2B3B5E` / `#CBD3DF`; headings and primary buttons `#F4EFB6` / `#14213D`; links `#8CCBFF` / `#1A4FB8`.
- Typefaces: Sono (headings, wordmark), Atkinson Hyperlegible Next (text), Atkinson Hyperlegible Mono (pin names), Archivo (datasheet page only). All from `@fontsource-variable/*`.
- Text contrast at least 4.5:1 in both themes. Interactive targets at least 44 px tall. No sideways scroll at 320, 360, 390, 768 or 1280 px.
- `prefers-reduced-motion: reduce` removes transitions and smooth scrolling.
- Voice: plain words, sentence case, one name per thing. Explain a term a beginner may not know where it first appears. Copy from the mockup is approved; reuse it.
- Pin names follow the vendor's pin table. Where the board prints something else, record it in `printed`.
- Coordinates: millimetres from the board centre, `x` along the long axis, `z` along the short axis, as in the handoff brief. The flat pinout drawing puts the negative-x end at the top and positive z on the left.
- Commit after every task, on the branch `first-build`. End commit messages with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. **JavaScript missing or broken.** The board page must still show the pinout drawing with every pin name, both pin lists, parts and sources. Controls that only work with JavaScript are hidden. (Test in task 8.)
2. **A board file with a mistyped reference** (source key, pin id, family id). The build stops and the message names the board, the path inside the file and the bad value. (Tests in task 2.)
3. **Optional data absent**: a pin with no note, tags, warning or printed label; a board with no conflicts; a watch-out with no pins. No "undefined", no empty rows, no dead buttons. (Tests in tasks 2, 5 and 11 using the minimal fixture, and the "undefined" checks in tasks 6 and 11.)
4. **Stored theme value corrupt, or storage blocked.** The page follows the device setting and nothing throws. (Test in task 1.)
5. **A 320 px screen and a pin at the edge of the stage.** No sideways scroll, and the pin pop-up stays inside the viewport. (Tests in tasks 9 and 13.)

---

## File map

```
package.json  astro.config.mjs  tsconfig.json  vitest.config.ts  playwright.config.ts  .gitignore  README.md
boards/esp32-devkitc-v4/board.json        one board: all facts, pins, parts, sources
boards/esp32-devkitc-v4/README.md         research notes: measurements, licences of vendor files, conflicts
src/content.config.ts                     Astro collections: boards, families, makers
src/data/families.json  src/data/makers.json
src/schema/board.ts                       Zod schema, exported types
src/schema/validate.ts                    cross-reference checks
src/lib/key.ts                            colour key and warnings
src/lib/text.ts                           citations and inline code in text fields
src/lib/pins.ts                           pin lookup, positions, focus sets, pop-up data
src/lib/poster.ts                         flat pinout layout
src/lib/datasheet.ts                      datasheet view model
src/lib/catalog.ts                        cards, filters, search matching
src/styles/tokens.css  src/styles/base.css  src/styles/sheet.css
src/layouts/Base.astro  src/layouts/Sheet.astro
src/components/Header.astro  ThemeSwitch.astro  Footer.astro  Rich.astro
src/components/board/Stage.astro  PinoutPoster.astro  KeyButtons.astro  WatchOut.astro  PinList.astro  PartsList.astro  Sources.astro
src/components/home/FamilyTiles.astro  BoardCard.astro  Filters.astro  KeyLegend.astro
src/scripts/theme.ts  focus.ts  popup.ts  fullscreen.ts  catalog.ts
src/pages/index.astro  boards/[id]/index.astro  boards/[id]/datasheet.astro  families/[id].astro  makers/[id].astro  add-a-board.astro
tests/fixtures/mini-board.json
tests/unit/*.test.ts      tests/e2e/*.spec.ts
```

`src/lib/*` and `src/schema/*` never import `astro:content`; pages load collections and pass plain data in. That keeps them testable with Vitest alone.

---

### Task 1: Project, theme and page shell

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `README.md`, `src/styles/tokens.css`, `src/styles/base.css`, `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/ThemeSwitch.astro`, `src/components/Footer.astro`, `src/scripts/theme.ts`, `src/pages/index.astro` (placeholder heading only)
- Test: `tests/unit/theme.test.ts`, `tests/e2e/shell.spec.ts`

**Interfaces:**
- Produces: `Base.astro` with props `{ title: string; description?: string }` and a default slot wrapped in `<main>`; sets `<html lang="en" data-theme>`; CSS custom properties `--bg --soft --stage --ink --ink2 --muted --line --brand --btn --on-btn --link --edge --pcb-edge` and `--key-power --key-ground --key-digital --key-analog --key-bus --key-careful --key-ink`.
- Produces: `resolveTheme(stored: string | null, prefersDark: boolean): 'light' | 'dark'` and `nextTheme(t: 'light' | 'dark'): 'light' | 'dark'` in `src/scripts/theme.ts`. Storage key `bx-theme`.
- Produces: npm scripts `dev`, `build`, `preview`, `test` (Vitest), `test:e2e` (Playwright), `check` (`astro check`).

- [ ] **Step 1: Initialise git and the package.** `git init -b main`; commit the existing `docs/`, `research/`, `reference/` as "chore: design, research and reference material"; `git switch -c first-build`. Then `npm init -y`, set `"type": "module"`, `"private": true`, and install: `astro@^6.4.8 @fontsource-variable/sono @fontsource-variable/atkinson-hyperlegible-next @fontsource-variable/atkinson-hyperlegible-mono @fontsource-variable/archivo`; dev: `typescript @astrojs/check vitest@^5.1.1 @playwright/test@1.64.1 @axe-core/playwright`. `.gitignore`: `node_modules dist .astro test-results playwright-report`.
- [ ] **Step 2: Configure.** `astro.config.mjs`: `server: { host: '127.0.0.1', port: 4321 }`, `trailingSlash: 'always'`, `devToolbar: { enabled: false }`. `preview` script: `astro preview --host 127.0.0.1 --port 4321`. `tsconfig.json` extends `astro/tsconfigs/strict`. `vitest.config.ts`: `include: ['tests/unit/**/*.test.ts']`. `playwright.config.ts`: `testDir: 'tests/e2e'`, `use.baseURL: 'http://127.0.0.1:4321'`, `webServer: { command: 'npm run build && npm run preview', url: 'http://127.0.0.1:4321/', reuseExistingServer: true }`, projects `desktop` (viewport 1280x900) and `phone` (viewport 390x844, `hasTouch: true`, `isMobile: true`), both Chromium. If the cached browser does not match, run `npx playwright install chromium`.
- [ ] **Step 3: Write the failing unit test** `tests/unit/theme.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { nextTheme, resolveTheme } from '../../src/scripts/theme';

describe('theme', () => {
  it('uses a valid stored choice', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
  it('follows the device when nothing valid is stored', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme('banana', true)).toBe('dark');
    expect(resolveTheme('', false)).toBe('light');
  });
  it('toggles', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
});
```

- [ ] **Step 4: Run it, expect FAIL** (`npm test`): cannot find `src/scripts/theme`.
- [ ] **Step 5: Implement `src/scripts/theme.ts`** with the two functions plus `initTheme(): void`, which wires every `[data-theme-switch]` button: on click set `document.documentElement.dataset.theme`, store it (inside try/catch), and update the button's text to "Switch to light" or "Switch to dark". Storage reads are also inside try/catch.
- [ ] **Step 6: Write tokens, base styles and the shell.** `tokens.css`: dark values on `:root`, light values on `:root[data-theme="light"]`, from Global Constraints (`--edge`: `rgba(233,237,245,.24)` dark, `rgba(11,19,34,.22)` light; `--pcb-edge`: `#6C7FA8` dark, `#14213D` light). `Base.astro`: imports the three site fonts and both stylesheets; an inline `<script is:inline>` in `<head>` that sets `data-theme` before first paint using the same rule as `resolveTheme` and adds class `js` to `<html>`; `Header.astro` (wordmark "Board Explorer" with three pad dots in power, digital and bus colours, links Boards `/#boards`, Families `/#families`, Colour key `/#key`, Add a board `/add-a-board/`, and `ThemeSwitch.astro`); `Footer.astro` with the mockup's line "Board Explorer is free and open. Each board is one data file, so anyone can add theirs." and a link to Add a board. Headings use Sono; body Atkinson Hyperlegible Next 16px/1.5; content column `max-width: 1180px`, side padding 16px; `.js-only` elements are hidden unless `html.js`.
- [ ] **Step 7: Write the e2e test** `tests/e2e/shell.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('theme follows the device, switches, and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Switch to dark' })).toBeVisible();
});

test('a corrupt stored theme falls back to the device setting', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bx-theme', 'banana'));
  await page.emulateMedia({ colorScheme: 'light' });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(errors).toEqual([]);
});

test('header links and wordmark are present', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Board Explorer' })).toBeVisible();
  for (const name of ['Boards', 'Families', 'Colour key', 'Add a board']) {
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })).toBeVisible();
  }
});
```

- [ ] **Step 8: Run** `npm test && npm run test:e2e`. Expected: all pass in both projects.
- [ ] **Step 9: README.** How to run: `npm install`, `npm run dev`, then on the laptop `ssh -N -L 4321:127.0.0.1:4321 you@your-server` and open `http://localhost:4321`. How to test. One paragraph on where boards live.
- [ ] **Step 10: Commit** `feat: project shell with light and dark themes`.

---

### Task 2: Board schema and cross-reference checks

**Files:**
- Create: `src/schema/board.ts`, `src/schema/validate.ts`, `tests/fixtures/mini-board.json`
- Test: `tests/unit/schema.test.ts`, `tests/unit/validate.test.ts`

**Interfaces:**
- Produces: `boardSchema` (Zod) and these types, exported from `src/schema/board.ts`:

```ts
export type Category = 'power' | 'ground' | 'digital' | 'analog' | 'bus' | 'control';
export type WarningLevel = 'careful' | 'do-not-use';
export type BusKind = 'i2c' | 'spi' | 'serial';
export type TagId = 'analog-in' | 'touch' | 'dac' | 'input-only' | 'pwm';
export type SourceKind = 'product-page' | 'user-guide' | 'datasheet' | 'schematic' | 'pinout' | 'dimensions' | 'code' | 'reference' | 'repository' | 'other';

export interface Source { key: string; label: string; publisher: string; url: string; kind: SourceKind }
export interface Pin {
  id: string;                 // unique in the board, lowercase letters, digits, hyphens
  name: string;               // vendor pin-table name, e.g. "IO34"
  printed?: string;           // what the board prints, if different, e.g. "34"
  code?: string;              // what you type in code, e.g. "34"
  type?: 'P' | 'G' | 'I' | 'O' | 'I/O';
  category: Category;
  buses?: { bus: BusKind; role: string; signal?: string; default?: boolean }[];   // role "Data out", signal "MOSI"
  tags?: { id: TagId; limited?: boolean }[];
  functions?: string[];       // vendor function names for the datasheet, e.g. "ADC2_CH5"
  warning?: { level: WarningLevel; text: string };
  note?: string;              // rich text
  sharedWith?: string[];      // part ids on the board wired to this pin
  src: string[];              // source keys
}
export interface Header {
  id: string; label: string;  // "j2", "J2"
  title: string;              // "Left side, header J2"
  axis: 'x' | 'z'; origin: { x: number; z: number }; pitch: number; step: 1 | -1;
  style: 'male-down' | 'female-up' | 'castellated';
  pins: Pin[];                // pin n sits at origin + (n-1)*pitch*step along axis
}
export interface Shape { kind: string; x: number; z: number; w: number; d: number; h: number; rot?: number; label?: string; overhang?: boolean }
export interface Part {
  id: string; name: string; partNumber?: string; summary: string;   // summary is rich text
  body?: string[]; facts?: [string, string][]; pins?: string[]; tryIt?: string;
  shapes?: Shape[]; src: string[];
}
export interface WatchOut { id: string; title: string; text: string; badge: Category | WarningLevel | 'note'; badgeLabel?: string; pins?: string[] }
export interface LimitRow { parameter: string; min?: string; typ?: string; max?: string; unit: string; src: string[]; note?: string }
export interface Board {
  id: string; name: string; maker: string; families: string[];
  kind: 'mcu' | 'sbc' | 'fpga'; variant?: string; summary: string; aliases: string[];
  facts: { label: string; src: string[] }[];
  cardFacts: [string, string, string];
  filters: { logic: '3.3' | '5'; wireless: ('wifi' | 'bluetooth')[]; shape: ('breadboard' | 'uno-shield' | 'hat-40')[]; core: string; armCortex: boolean; linux: boolean };
  appearance: { mask: string; silk: string; pad: string };
  size: { x: number; z: number; t: number };
  outline: { type: 'rounded-rect'; radius: number } | { type: 'polygon'; points: [number, number][] };
  headers: Header[];
  tagFootnote?: string;       // rich text, explains a "limited" tag (the asterisk)
  pinIntro: string;           // rich text above the pin lists
  watchOuts: WatchOut[];
  limits: { absoluteMax: LimitRow[]; recommended: LimitRow[]; drive: LimitRow[]; driveNote?: string; note?: string };
  features: string[];         // rich text, for the datasheet
  parts: Part[];
  conflicts: { topic: string; text: string }[];
  sources: Source[];          // order fixes the citation numbers
  checkedOn: string;          // YYYY-MM-DD
  modelNote: string;
}
```

- Produces: `validateBoard(board: Board, ctx: { families: string[]; makers: string[] }): Issue[]` with `interface Issue { board: string; path: string; message: string }`, and `citedKeys(text: string): string[]` (keys inside `{...}`), both from `src/schema/validate.ts`.
- "Rich text" means plain text where `{source-key}` is a citation and `` `x` `` is inline code. Nothing else is interpreted.

- [ ] **Step 1: Write the fixture** `tests/fixtures/mini-board.json`: a valid board `mini` with maker `acme`, family `demo`, one header `j1` on axis x with three pins (`vcc` power, `gnd` ground, `d1` digital with no optional fields at all), one part with one shape, one source `guide`, no watch-outs, no conflicts, empty limits arrays, `tagFootnote` absent.
- [ ] **Step 2: Write failing tests.** `tests/unit/schema.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import { boardSchema } from '../../src/schema/board';

describe('boardSchema', () => {
  it('accepts the minimal board', () => {
    expect(boardSchema.safeParse(mini).success).toBe(true);
  });
  it('rejects an unknown category', () => {
    const bad = structuredClone(mini) as any;
    bad.headers[0].pins[0].category = 'purple';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a source url that is not https', () => {
    const bad = structuredClone(mini) as any;
    bad.sources[0].url = 'http://example.com/x';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects ids that are not url-safe', () => {
    const bad = structuredClone(mini) as any;
    bad.headers[0].pins[0].id = 'VCC 1';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a checkedOn that is not a date', () => {
    const bad = structuredClone(mini) as any;
    bad.checkedOn = 'yesterday';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
});
```

`tests/unit/validate.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { citedKeys, validateBoard } from '../../src/schema/validate';

const ctx = { families: ['demo'], makers: ['acme'] };
const clone = () => structuredClone(mini) as unknown as Board;

describe('validateBoard', () => {
  it('finds nothing wrong with the minimal board', () => {
    expect(validateBoard(clone(), ctx)).toEqual([]);
  });
  it('names the board, path and value for an unknown source key', () => {
    const b = clone();
    b.headers[0].pins[0].src = ['gide'];
    expect(validateBoard(b, ctx)).toEqual([
      { board: 'mini', path: 'headers[0].pins[0].src', message: 'unknown source key "gide"' },
    ]);
  });
  it('checks citations inside rich text', () => {
    const b = clone();
    b.summary = 'A small board {nope}.';
    expect(validateBoard(b, ctx)).toEqual([
      { board: 'mini', path: 'summary', message: 'unknown source key "nope"' },
    ]);
  });
  it('reports duplicate pin ids, unknown pin references, unknown family and maker', () => {
    const b = clone();
    b.headers[0].pins[1].id = 'vcc';
    b.parts[0].pins = ['ghost'];
    b.families = ['nowhere'];
    b.maker = 'nobody';
    const messages = validateBoard(b, ctx).map((i) => `${i.path}: ${i.message}`);
    expect(messages).toEqual([
      'maker: unknown maker "nobody"',
      'families[0]: unknown family "nowhere"',
      'headers[0].pins[1].id: duplicate pin id "vcc"',
      'parts[0].pins[0]: unknown pin id "ghost"',
    ]);
  });
  it('reports a pad outside the board outline', () => {
    const b = clone();
    b.headers[0].origin = { x: 500, z: 0 };
    expect(validateBoard(b, ctx).some((i) => i.message.startsWith('pin lies outside the board'))).toBe(true);
  });
  it('reports a limit row or fact with no source', () => {
    const b = clone();
    b.facts = [{ label: '3.3 V logic', src: [] }];
    b.limits.recommended = [{ parameter: 'Supply', unit: 'V', src: [] }];
    const paths = validateBoard(b, ctx).map((i) => i.path);
    expect(paths).toEqual(['facts[0].src', 'limits.recommended[0].src']);
  });
});

describe('citedKeys', () => {
  it('returns keys in order and ignores code', () => {
    expect(citedKeys('See {a}, then `x{y}` and {b-2}.')).toEqual(['a', 'b-2']);
  });
});
```

- [ ] **Step 3: Run, expect FAIL** (modules missing).
- [ ] **Step 4: Implement `boardSchema`** with `z` from `astro/zod`. Ids match `/^[a-z0-9]+(-[a-z0-9]+)*$/`; `url` must start with `https://`; colours match `/^#[0-9A-Fa-f]{6}$/`; `checkedOn` matches `/^\d{4}-\d{2}-\d{2}$/`; arrays that the types mark optional default to absent, not empty. Export the inferred types under the names above.
- [ ] **Step 5: Implement `validateBoard` and `citedKeys`.** Checks, in this order (the tests rely on it): maker, families, duplicate source keys, duplicate pin ids, duplicate part ids, every `src` array (pins, parts, facts, limit rows) non-empty where the type requires it and resolving, every citation in every rich-text field resolving (`summary`, `pinIntro`, `tagFootnote`, `modelNote`, pin `note` and `warning.text`, watch-out `text`, part `summary`, `body`, `tryIt`, `features`, `conflicts[].text`, `limits.note`, `limits.driveNote`), watch-out and part pin references, pads inside the outline (rounded-rect: `|x| <= size.x/2` and `|z| <= size.z/2`), shapes inside the outline unless `overhang` is true. Facts and limit rows must have at least one source; pins and parts must too.
- [ ] **Step 6: Run, expect PASS.**
- [ ] **Step 7: Commit** `feat: board schema and cross-reference validation`.

---

### Task 3: Colour key and rich text

**Files:**
- Create: `src/lib/key.ts`, `src/lib/text.ts`, `src/components/Rich.astro`
- Test: `tests/unit/key.test.ts`, `tests/unit/text.test.ts`

**Interfaces:**
- Consumes: `Category`, `WarningLevel`, `TagId`, `BusKind` from task 2.
- Produces from `src/lib/key.ts`: `KEY: { id: Exclude<Category, 'control'>; label: string; color: string; ink: string; meaning: string }[]` (order: power, ground, digital, analog, bus), `WARNINGS: { id: WarningLevel; label: string; meaning: string }[]`, `TAG_LABEL: Record<TagId, string>` (`'analog-in': 'Analog in'`, `touch: 'Touch'`, `dac: 'DAC'`, `'input-only': 'Input only'`, `pwm: 'PWM'`), `BUS_LABEL: Record<BusKind, string>` (`i2c: 'I2C'`, `spi: 'SPI'`, `serial: 'Serial'`), `categoryLabel(c: Category): string` (`control` gives `'Control'`).
- Produces from `src/lib/text.ts`: `type Seg = { t: 'text'; v: string } | { t: 'code'; v: string } | { t: 'cite'; key: string; n: number }` and `formatText(text: string, sourceKeys: string[]): Seg[]`.
- Produces: `Rich.astro` with props `{ text: string; sourceKeys: string[] }`; renders text, `<code>`, and citations as `<a class="cite" href="#source-N">[N]</a>`.

- [ ] **Step 1: Write failing tests.**

```ts
// tests/unit/text.test.ts
import { describe, expect, it } from 'vitest';
import { formatText } from '../../src/lib/text';

describe('formatText', () => {
  const keys = ['guide', 'sheet'];
  it('numbers citations by source order', () => {
    expect(formatText('Leave them alone {sheet}.', keys)).toEqual([
      { t: 'text', v: 'Leave them alone ' },
      { t: 'cite', key: 'sheet', n: 2 },
      { t: 'text', v: '.' },
    ]);
  });
  it('marks inline code and does not read citations inside it', () => {
    expect(formatText('Use `pinMode(34, INPUT)` {guide}', keys)).toEqual([
      { t: 'text', v: 'Use ' },
      { t: 'code', v: 'pinMode(34, INPUT)' },
      { t: 'text', v: ' ' },
      { t: 'cite', key: 'guide', n: 1 },
    ]);
  });
  it('returns one text segment for plain text and none for empty text', () => {
    expect(formatText('Reset.', keys)).toEqual([{ t: 'text', v: 'Reset.' }]);
    expect(formatText('', keys)).toEqual([]);
  });
  it('throws on an unknown key', () => {
    expect(() => formatText('x {nope}', keys)).toThrow('unknown source key "nope"');
  });
});
```

```ts
// tests/unit/key.test.ts
import { describe, expect, it } from 'vitest';
import { KEY, WARNINGS, categoryLabel } from '../../src/lib/key';

describe('colour key', () => {
  it('has the five colours in order with the approved values', () => {
    expect(KEY.map((k) => [k.id, k.color, k.ink])).toEqual([
      ['power', '#AA3A38', '#FFFFFF'],
      ['ground', '#8A96AB', '#0B1322'],
      ['digital', '#5E9F6D', '#0B1322'],
      ['analog', '#ED6300', '#0B1322'],
      ['bus', '#0956C8', '#FFFFFF'],
    ]);
  });
  it('has the two warnings', () => {
    expect(WARNINGS.map((w) => [w.id, w.label])).toEqual([['careful', 'Careful'], ['do-not-use', 'Do not use']]);
  });
  it('labels every category', () => {
    expect(categoryLabel('analog')).toBe('Analog in');
    expect(categoryLabel('control')).toBe('Control');
  });
});
```

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement both modules.** Meanings are the mockup's sentences: Power "Feeds the board, or feeds your parts from the board."; Ground "The return path. Every circuit you build needs one."; Digital "On or off. Read a button, switch an LED."; Analog in "Reads a voltage, like a knob or a light sensor."; Bus "Wires that carry data to other chips. The label says which: I2C, SPI or Serial."; Careful "A yellow ring. The pin works, but it has a job at power-up or a limit. Read its note first."; Do not use "A dashed outline. Already taken by something on the board."
- [ ] **Step 4: Implement `Rich.astro`.**
- [ ] **Step 5: Run, expect PASS. Commit** `feat: colour key and rich text formatting`.

---

### Task 4: ESP32-DevKitC V4 data

**Files:**
- Create: `boards/esp32-devkitc-v4/board.json`, `boards/esp32-devkitc-v4/README.md`, `src/data/families.json`, `src/data/makers.json`, `src/content.config.ts`
- Test: `tests/unit/boards.test.ts`

**Interfaces:**
- Consumes: `boardSchema`, `validateBoard`.
- Produces: collections `boards` (glob `*/board.json` under `./boards`, schema `boardSchema`; entry id is the folder name), `families` and `makers` (file loaders). `families.json`: `{ id, name, blurb, mask }` for `arduino`, `esp32`, `raspberry-pi-pico`, `raspberry-pi`, `stm32`, `fpga`, `teensy`, with the mockup's blurbs and mask colours (`#0E7C86`, `#1B2333`, `#1F7A45`, `#1F7A45`, `#E9EDF5`, `#1B2333`, `#1F7A45`). `makers.json`: `{ id, name }` for `espressif`, `arduino`, `sipeed`, `raspberry-pi`, `stmicroelectronics`, `pjrc`.
- Produces: `tests/unit/helpers.ts` exporting `loadBoards(): Board[]` (reads every `boards/*/board.json`, parses with `boardSchema`, throws with the Zod message on failure) and `ctx()` (ids from the two data files). Later tasks' tests use it.

Content comes from three places. Use them; do not invent facts.
- `research/board-sources.json`, board `esp32-devkitc-v4`: every fact with its source key, locator and quote, and the eight conflicts.
- `reference/mockup/ExplorerBoard.dc.html`: the approved wording for the summary, key facts, watch-outs, pin notes, tags, parts and the pin intro, and each pin's category (class `c-…`), tags and warnings. `reference/mockup/ExplorerDatasheet.dc.html`: features, limits rows, per-pin functions and types, conflicts wording.
- The vendor's dimension drawing and layout PDF (links in the registry) for geometry.

Required values:
- `id` `esp32-devkitc-v4`, `name` `ESP32-DevKitC V4`, `maker` `espressif`, `families` `['esp32']`, `kind` `mcu`, `variant` `ESP32-DevKitC-32E`, `aliases` `['ESP32 DevKitC', 'ESP32-DevKitC-32E', 'ESP32 dev board', 'ESP32-WROOM-32E board']`.
- `filters`: logic `3.3`, wireless `['wifi','bluetooth']`, shape `['breadboard']`, core `Xtensa LX6`, armCortex `false`, linux `false`. `cardFacts`: `['3.3 V logic', 'Wi-Fi and Bluetooth', 'Fits a breadboard']`.
- `size`: `{ x: 48.26, z: 27.94, t: 1.6 }` (thickness is not in the drawing; say so in the README). Outline rounded-rect, radius 1. `appearance`: mask `#1B2333`, silk `#E9EDF5`, pad `#C3CBD8`.
- Headers: `j2` ("Left side, header J2") at `z = +12.70`, `j3` ("Right side, header J3") at `z = -12.70`; axis `x`, pitch 2.54, step 1, style `male-down`, pin 1 at `x = -22.88` (antenna end; the drawing leaves 1.25 mm at that end and 1.29 mm at the USB end). 19 pins each, in the vendor's order (registry facts E2 and E3).
- Pin ids: lowercase name; the three grounds are `gnd-j2`, `gnd-j3-1`, `gnd-j3-7`. Categories: `3V3`, `5V` power; grounds ground; `EN` control; `VP`, `VN`, `IO34`, `IO35` analog with tag `input-only`; `TX`, `RX` bus (serial); `D0` to `D3`, `CMD`, `CLK` digital with warning `do-not-use`; everything else digital. ADC1 pins `IO32`, `IO33` carry tag `analog-in`; nine ADC2 pins (`IO4`, `IO2`, `IO15`, `IO13`, `IO12`, `IO14`, `IO27`, `IO25`, `IO26`) carry `analog-in` with `limited: true`. `IO0` is the tenth ADC2 pin but carries no `analog-in` tag: Espressif states "ESP32-DevKitC: GPIO0 cannot be used in oneshot mode, because the DevKit has used it for auto-flash" (source `idf-adc-oneshot`, Hardware Limitations). Its `note` says in plain words that its analog input cannot be used on this board and cites `{idf-adc-oneshot}`; `ADC2_CH1` stays in its `functions`, and `idf-adc-oneshot` is in its `src`. Strapping pins `IO0`, `IO2`, `IO5`, `IO12`, `IO15` carry warning `careful`. Default buses from the Arduino core (fact E13), each as `{ bus, role, signal, default: true }`: `IO21` i2c "Data" SDA, `IO22` i2c "Clock" SCL, `IO23` spi "Data out" MOSI, `IO19` spi "Data in" MISO, `IO18` spi "Clock" SCK, `IO5` spi "Chip select" SS. `TX` and `RX` are `{ bus: 'serial', role: 'Transmit' | 'Receive' }` with no `default`. `printed` is the bare number for `IOn` pins (`IO34` prints `34`); `code` is the GPIO number. `type` and `functions` are the ones in the mockup datasheet's pin tables (for `IO34`: type `I`, functions `['ADC1_CH6']`; the flash pins have `['Reserved for flash']`).
- `tagFootnote`: "Analog in* cannot be used while Wi-Fi is on. {idf-gpio}".
- Watch-outs, ids and pins: `signals-3v3` (badge `note`, badgeLabel "Every signal pin", no pins), `one-supply` (badge `power`, pins `3v3`, `5v`), `flash-pins` (badge `do-not-use`, the six flash pins), `read-at-reset` (badge `careful`, the five strapping pins), `wifi-analog` (badge `analog`, the nine ADC2 pins that carry `analog-in`, so not `io0`; title "Wi-Fi switches off nine analog inputs"). Text as in the mockup apart from that count, with citations as `{key}`.
- Sources: the registry's keys for this board, in this order: `devkitc-user-guide`, `esp32-datasheet`, `wroom-32e-datasheet`, `devkitc-v4-schematic`, `devkitc-v4-dimensions`, `idf-gpio`, `esp-faq-hardware`, `idf-adc-oneshot`, `esptool-boot-mode`, `arduino-pins`, `devkitc-v4-pcb-layout`, `idf-sd-pullup` (twelve sources). `devkitc-v4-pcb-layout` is cited where the board-size conflict quotes the layout print's 48.2 × 27.9 mm; `idf-sd-pullup` is cited wherever the text says IO12 must be low at reset. Shorten labels to what a reader needs ("ESP32-DevKitC V4 user guide"). For `arduino-pins` link the GitHub page, not the raw file.
- Conflicts: the four in the mockup datasheet (flash pins, IO16 and IO17, analog inputs with Wi-Fi, board size).
- `checkedOn` `2026-11-24`. `modelNote`: "The drawing is measured from Espressif's dimension drawing and layout. Part positions are good to about half a millimetre."
- Parts with shapes: `module` (ESP32-WROOM-32E module board 18.0 wide by 25.5 long, its antenna end overhanging the board's negative-x end by 6.04 mm, `overhang: true`), `can` (the metal can on the module), `usb-bridge` (CP2102N, 5 by 5), `regulator` (AMS1117-3.3), `usb` (Micro-USB socket at the positive-x end, `overhang: true`), `boot`, `en` (buttons), `power-led`. Shape `kind` values: `module`, `can`, `chip`, `regulator`, `usb-micro`, `button`, `led`. `sharedWith`: `TX`, `RX` list `usb-bridge`; `IO0` lists `boot`; `EN` pin lists `en`.

- [ ] **Step 1: Write the failing test** `tests/unit/boards.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { validateBoard } from '../../src/schema/validate';
import { ctx, loadBoards } from './helpers';

const boards = loadBoards();
const esp = boards.find((b) => b.id === 'esp32-devkitc-v4')!;
const pins = esp.headers.flatMap((h) => h.pins);
const ids = (f: (p: (typeof pins)[number]) => boolean) => pins.filter(f).map((p) => p.name);

describe('every board', () => {
  it.each(boards.map((b) => [b.id, b] as const))('%s passes cross-reference checks', (_id, board) => {
    expect(validateBoard(board, ctx())).toEqual([]);
  });
});

describe('esp32-devkitc-v4', () => {
  it('has two headers of 19 pins in the vendor order', () => {
    expect(esp.headers.map((h) => [h.label, h.pins.length])).toEqual([['J2', 19], ['J3', 19]]);
    expect(esp.headers[0].pins.map((p) => p.name)).toEqual(['3V3', 'EN', 'VP', 'VN', 'IO34', 'IO35', 'IO32', 'IO33', 'IO25', 'IO26', 'IO27', 'IO14', 'IO12', 'GND', 'IO13', 'D2', 'D3', 'CMD', '5V']);
    expect(esp.headers[1].pins.map((p) => p.name)).toEqual(['GND', 'IO23', 'IO22', 'TX', 'RX', 'IO21', 'GND', 'IO19', 'IO18', 'IO5', 'IO17', 'IO16', 'IO4', 'IO0', 'IO2', 'IO15', 'D1', 'D0', 'CLK']);
  });
  it('categorises pins as approved', () => {
    expect(ids((p) => p.category === 'power')).toEqual(['3V3', '5V']);
    expect(ids((p) => p.category === 'ground')).toHaveLength(3);
    expect(ids((p) => p.category === 'analog')).toEqual(['VP', 'VN', 'IO34', 'IO35']);
    expect(ids((p) => p.category === 'bus')).toEqual(['TX', 'RX']);
    expect(ids((p) => p.warning?.level === 'careful').sort()).toEqual(['IO0', 'IO12', 'IO15', 'IO2', 'IO5']);
    expect(ids((p) => p.warning?.level === 'do-not-use').sort()).toEqual(['CLK', 'CMD', 'D0', 'D1', 'D2', 'D3']);
    expect(ids((p) => !!p.tags?.some((t) => t.id === 'analog-in' && t.limited))).toHaveLength(9);
    expect(ids((p) => !!p.tags?.some((t) => t.id === 'analog-in'))).not.toContain('IO0');
  });
  it('has the five watch-outs with the right pin counts', () => {
    expect(esp.watchOuts.map((w) => [w.id, w.pins?.length ?? 0])).toEqual([
      ['signals-3v3', 0], ['one-supply', 2], ['flash-pins', 6], ['read-at-reset', 5], ['wifi-analog', 9],
    ]);
  });
  it('places the headers from the dimension drawing', () => {
    expect(esp.size).toEqual({ x: 48.26, z: 27.94, t: 1.6 });
    expect(esp.headers.map((h) => [h.origin.x, h.origin.z, h.pitch])).toEqual([[-22.88, 12.7, 2.54], [-22.88, -12.7, 2.54]]);
  });
  it('gives every limit row and fact a source', () => {
    const rows = [...esp.limits.absoluteMax, ...esp.limits.recommended, ...esp.limits.drive];
    expect(rows.length).toBeGreaterThanOrEqual(9);
    expect(rows.every((r) => r.src.length > 0)).toBe(true);
    expect(esp.facts.every((f) => f.src.length > 0)).toBe(true);
  });
});
```

- [ ] **Step 2: Run, expect FAIL** (no boards).
- [ ] **Step 3: Write `tests/unit/helpers.ts`, the two data files and `src/content.config.ts`.**
- [ ] **Step 4: Measure part positions.** Download the vendor dimension drawing and layout PDF into a scratch directory outside the repository, render them, and measure each part's centre and footprint in millimetres from the board centre using the header pads as the ruler (handoff brief, section 9). Record every measurement, the page it came from, and the licence status of each vendor file in `boards/esp32-devkitc-v4/README.md`. The PDFs are not added to the repository.
- [ ] **Step 5: Write `board.json`.**
- [ ] **Step 6: Run, expect PASS.** Also run `npm run build`: the collection schema must accept the file.
- [ ] **Step 7: Commit** `feat: ESP32-DevKitC V4 board data`.

---

### Task 5: Pin helpers and the flat pinout layout

**Files:**
- Create: `src/lib/pins.ts`, `src/lib/poster.ts`
- Test: `tests/unit/pins.test.ts`, `tests/unit/poster.test.ts`

**Interfaces:**
- Consumes: `Board`, `Pin`, `Header`, `KEY`, `TAG_LABEL`, `BUS_LABEL`, `categoryLabel`.
- Produces from `src/lib/pins.ts`:

```ts
export interface PlacedPin { pin: Pin; header: Header; no: number; x: number; z: number }
export function placedPins(board: Board): PlacedPin[];                    // header order, then pin order
export type FocusId = string;                                             // KEY id, 'careful', 'do-not-use', or 'watch:<watch-out id>'
export function focusIds(board: Board): FocusId[];                        // only those that select at least one pin, key order, then warnings, then watch-outs
export function focusPins(board: Board, focus: FocusId): string[];        // pin ids, board order
export function focusMap(board: Board): Record<FocusId, string[]>;
export interface PinTag { label: string; tone: 'analog' | 'bus' | 'careful' | 'note' }
export function pinTags(pin: Pin): PinTag[];                              // Careful first, then buses, then tags; a limited tag's label ends with '*'
export interface PinPop { name: string; code?: string; printed?: string; category: string; tags: PinTag[]; warning?: string; note?: string; shared: string[] }
export function pinPops(board: Board): Record<string, PinPop>;            // plain strings: citations stripped, part ids resolved to part names
```

- Focus rules: `analog` selects pins whose category is analog or that have tag `analog-in`; `bus` selects category bus or any `buses`; other key ids select by category; warnings select by `warning.level`; `watch:<id>` selects that watch-out's `pins`. A pin whose warning is `do-not-use` is selected only by the `do-not-use` focus and by watch-outs that list it, never by a colour.
- Produces from `src/lib/poster.ts`:

```ts
export const POSTER = { pillW: 5.9, pillH: 2.1, gap: 0.6, margin: 0.8, padR: 0.8 } as const;   // millimetres
export interface PosterPad { pinId: string; cx: number; cy: number; category: Category; warning?: WarningLevel }
export interface PosterPill { pinId: string; x: number; y: number; w: number; h: number; side: 'left' | 'right'; name: string; category: Category; warning?: WarningLevel }
export interface PosterPart { partId: string; kind: string; x: number; y: number; w: number; h: number; label?: string }
export interface Poster { width: number; height: number; board: { x: number; y: number; w: number; h: number; r: number }; pads: PosterPad[]; pills: PosterPill[]; parts: PosterPart[] }
export function layoutPoster(board: Board): Poster;
```

- Layout rules: poster x is `-z`, poster y is `x`, then everything is shifted so the top-left of the content is at (0, 0). Height covers the outline and every shape, plus `margin` above and below. Width is the board's `size.z` plus a pill column and a gap on each side. A header at positive z gets its pills on the left, at negative z on the right. Each pill is vertically centred on its pad. The function throws `Error('layoutPoster supports headers along x only')` for a header on axis z, and `Error('layoutPoster needs each header on one side of the board')` for a header at `z = 0`.

- [ ] **Step 1: Write failing tests.**

```ts
// tests/unit/pins.test.ts
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { focusIds, focusPins, pinPops, pinTags, placedPins } from '../../src/lib/pins';
import { loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;
const pin = (name: string) => esp.headers.flatMap((h) => h.pins).find((p) => p.name === name)!;

describe('pins', () => {
  it('places pins along the header', () => {
    const placed = placedPins(esp);
    expect(placed).toHaveLength(38);
    expect([placed[0].no, placed[0].x, placed[0].z]).toEqual([1, -22.88, 12.7]);
    expect(placed[18].x).toBeCloseTo(-22.88 + 18 * 2.54, 5);
    expect([placed[19].header.label, placed[19].no]).toEqual(['J3', 1]);
  });
  it('builds focus sets with the approved sizes', () => {
    const size = (f: string) => focusPins(esp, f).length;
    expect([size('power'), size('ground'), size('digital'), size('analog'), size('bus')]).toEqual([2, 3, 20, 15, 8]);
    expect([size('careful'), size('do-not-use'), size('watch:wifi-analog'), size('watch:one-supply')]).toEqual([5, 6, 9, 2]);
    expect(focusIds(esp)).toEqual(['power', 'ground', 'digital', 'analog', 'bus', 'careful', 'do-not-use', 'watch:one-supply', 'watch:flash-pins', 'watch:read-at-reset', 'watch:wifi-analog']);
  });
  it('orders and labels tags', () => {
    expect(pinTags(pin('IO12')).map((t) => [t.label, t.tone])).toEqual([['Careful', 'careful'], ['Analog in*', 'analog'], ['Touch', 'note']]);
    expect(pinTags(pin('IO5')).map((t) => t.label)).toEqual(['Careful', 'SPI']);
    expect(pinTags(pin('TX')).map((t) => t.label)).toEqual(['Serial']);
    expect(pinTags(pin('3V3'))).toEqual([]);
  });
  it('builds pop-up data as plain strings', () => {
    const pops = pinPops(esp);
    expect(Object.keys(pops)).toHaveLength(38);
    expect(pops.io34).toMatchObject({ name: 'IO34', code: '34', printed: '34', category: 'Analog in' });
    expect(pops.tx.shared).toEqual(['USB-to-UART bridge']);
    expect(JSON.stringify(pops)).not.toMatch(/[{}]\w|undefined/);
  });
  it('copes with a pin that has no optional fields', () => {
    const b = mini as unknown as Board;
    expect(pinTags(b.headers[0].pins[2])).toEqual([]);
    expect(pinPops(b).d1).toEqual({ name: 'D1', category: 'Digital', tags: [], shared: [] });
    expect(focusIds(b)).toEqual(['power', 'ground', 'digital']);
  });
});
```

```ts
// tests/unit/poster.test.ts
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { POSTER, layoutPoster } from '../../src/lib/poster';
import { loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;

describe('layoutPoster', () => {
  const p = layoutPoster(esp);
  it('is as wide as the board plus two pill columns', () => {
    expect(p.width).toBeCloseTo(27.94 + 2 * (POSTER.pillW + POSTER.gap), 5);
    expect(p.board.w).toBeCloseTo(27.94, 5);
    expect(p.board.h).toBeCloseTo(48.26, 5);
  });
  it('is tall enough for the antenna overhang', () => {
    expect(p.height).toBeGreaterThan(48.26 + 6);
    expect(p.board.y).toBeGreaterThan(6);
  });
  it('puts J2 on the left and J3 on the right, antenna end first', () => {
    const left = p.pills.filter((x) => x.side === 'left');
    const right = p.pills.filter((x) => x.side === 'right');
    expect([left.length, right.length]).toEqual([19, 19]);
    expect(left[0].name).toBe('3V3');
    expect(right[0].name).toBe('GND');
    expect(left[0].y).toBeLessThan(left[18].y);
    expect(left.every((x) => x.x + x.w <= p.board.x)).toBe(true);
    expect(right.every((x) => x.x >= p.board.x + p.board.w)).toBe(true);
  });
  it('spaces pads by the pitch and centres each pill on its pad', () => {
    const pads = p.pads.slice(0, 19);
    expect(pads[1].cy - pads[0].cy).toBeCloseTo(2.54, 5);
    for (const pad of p.pads) {
      const pill = p.pills.find((x) => x.pinId === pad.pinId)!;
      expect(pill.y + pill.h / 2).toBeCloseTo(pad.cy, 5);
    }
  });
  it('keeps everything inside the poster', () => {
    for (const r of [...p.pills, ...p.parts]) {
      expect(r.x).toBeGreaterThanOrEqual(-1e-9);
      expect(r.y).toBeGreaterThanOrEqual(-1e-9);
      expect(r.x + r.w).toBeLessThanOrEqual(p.width + 1e-9);
      expect(r.y + r.h).toBeLessThanOrEqual(p.height + 1e-9);
    }
  });
  it('carries category and warning onto pads and pills', () => {
    const io12 = p.pads.find((x) => x.pinId === 'io12')!;
    expect([io12.category, io12.warning]).toEqual(['digital', 'careful']);
    expect(p.pills.find((x) => x.pinId === 'd2')!.warning).toBe('do-not-use');
  });
  it('rejects layouts it cannot draw', () => {
    const b = structuredClone(mini) as unknown as Board;
    b.headers[0].axis = 'z';
    expect(() => layoutPoster(b)).toThrow('layoutPoster supports headers along x only');
  });
});
```

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement `src/lib/pins.ts`.**
- [ ] **Step 4: Implement `src/lib/poster.ts`.**
- [ ] **Step 5: Run, expect PASS.** If a count in the focus test differs, the board data is wrong, not the test: fix `board.json`.
- [ ] **Step 6: Commit** `feat: pin helpers and flat pinout layout`.

---

### Task 6: Board page, static

**Files:**
- Create: `src/components/board/PinoutPoster.astro`, `Stage.astro`, `KeyButtons.astro`, `WatchOut.astro`, `PinList.astro`, `PartsList.astro`, `Sources.astro`, `src/pages/boards/[id]/index.astro`
- Modify: `src/styles/base.css` (pill, tag, key button, pad styles)
- Test: `tests/e2e/board.spec.ts`

**Interfaces:**
- Consumes: tasks 2 to 5.
- Produces, in the rendered page (later tasks and plan 2 rely on these hooks):
  - Stage root: `<figure class="stage" id="stage" data-board="<id>">`.
  - Every pad, pill and pin-list row: class `pn`, attribute `data-pin="<pin id>"`. Pads have class `pad` and `aria-hidden="true"` (pointer targets only). Pills have class `pill`, `role="button"`, `aria-label="<name>, <category label>"`, followed by `", Careful"` or `", Do not use"` when the pin has that warning (a screen reader must hear the warning the ring and dashes show), and `tabindex="-1"` except the first pill of the first header, which has `tabindex="0"`: the drawing is one tab stop (task 9 adds the arrow keys).
  - Pin-list rows: `id="pin-<pin id>"`. A row shows the position number, the name pill, the tags from `pinTags`, then for each bus `"<role> (<signal>)"` (or the role alone), then the note.
  - Components: `Stage.astro` props `{ board: Board; heading?: string; openHref?: string }`; `PinoutPoster.astro` props `{ board: Board }`. The home page reuses `Stage.astro` in task 12.
  - Key buttons: `<button class="kbtn" data-focus="<focus id>" aria-pressed="false">`. Watch-out buttons: `<button class="kbtn" data-focus="watch:<id>" data-reveal aria-pressed="false">Show on board</button>`, only for watch-outs with pins.
  - JSON for scripts: `<script type="application/json" id="bx-focus">` holding `focusMap(board)` and `<script type="application/json" id="bx-pins">` holding `pinPops(board)`.
  - Sources: `<ol>` whose items have `id="source-<n>"`.
- Page order (spec 10.2, mockup `ExplorerBoard.dc.html`): path line, `<h1>` name, "made by <maker>", summary, key facts as outlined chips, actions "View generated datasheet" (link to `./datasheet/`) and "Print this pinout" (button, `.js-only`, calls `window.print()`); then the stage beside Watch out; then "Every pin" with `pinIntro`, one list per header and `tagFootnote`; "Parts on the board"; "Sources" with "Checked against these documents on 24 November 2026." built from `checkedOn`, and `modelNote`.
- Poster SVG: `viewBox="0 0 <width> <height>"` in millimetres, `width: 100%`, `max-width` 322px below a 470px stage, 403px from 470px, 483px from 600px (container queries on `.stage`). Board fill is `appearance.mask`. Pads are circles of radius `POSTER.padR` filled with the key colour; a Careful pad has a 0.5 mm `#FFD43B` ring; a Do not use pad has no fill and a dashed outline; a control pad is filled `#E9EDF5`. Pills are rounded rects with the name centred in Atkinson Hyperlegible Mono; Do not use pills are dashed with the name struck through; Careful pills have the yellow ring. Parts are rounded rects in a neutral tone with their `label` where it fits. The SVG has `role="group"` (not `img`: it contains the focusable pills, and an image role around interactive children fails the accessibility check) and an `aria-label` naming the board and saying pins are coloured by what they do.

- [ ] **Step 1: Write the failing e2e test** `tests/e2e/board.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

const url = '/boards/esp32-devkitc-v4/';

test('board page shows the approved content', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32-DevKitC V4' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View generated datasheet' })).toHaveAttribute('href', /datasheet\/$/);
  for (const h of ['Watch out', 'Every pin', 'Parts on the board', 'Sources']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('#stage svg .pad.pn')).toHaveCount(38);
  await expect(page.locator('#stage svg .pill.pn')).toHaveCount(38);
  await expect(page.locator('[id^="pin-"].pn')).toHaveCount(38);
  await expect(page.locator('#stage .kbtn[data-focus]')).toHaveText(['Power', 'Ground', 'Digital', 'Analog in', 'Bus', 'Careful', 'Do not use']);
  await expect(page.locator('.kbtn[data-reveal]')).toHaveCount(4);
  await expect(page.locator('#pin-io12')).toContainText('Careful');
  await expect(page.locator('#pin-io12')).toContainText('Analog in*');
  await expect(page.locator('#pin-io23')).toContainText('SPI');
  await expect(page.locator('ol li[id^="source-"]')).toHaveCount(12);
  await expect(page.locator('main')).not.toContainText(/undefined|NaN|\{[a-z-]+\}/);
});

test('citations point at numbered sources', async ({ page }) => {
  await page.goto(url);
  const cite = page.locator('a.cite').first();
  const href = await cite.getAttribute('href');
  expect(href).toMatch(/^#source-\d+$/);
  await expect(page.locator(href!)).toHaveCount(1);
});

test('source links are https and open the vendor document', async ({ page }) => {
  await page.goto(url);
  const hrefs = await page.locator('ol li[id^="source-"] a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs).toHaveLength(12);
  expect(hrefs.every((h) => h.startsWith('https://'))).toBe(true);
});
```

- [ ] **Step 2: Run, expect FAIL** (404).
- [ ] **Step 3: Build the components and the page.** `getStaticPaths` from the `boards` collection; the page calls `validateBoard` and throws an `Error` listing every issue as `<board>: <path>: <message>` if any exist, so a bad board fails the build.
- [ ] **Step 4: Run, expect PASS** on desktop and phone projects.
- [ ] **Step 5: Commit** `feat: board page with generated pinout`.

---

### Task 7: Lighting pins by colour

**Files:**
- Create: `src/scripts/focus.ts`
- Modify: `src/pages/boards/[id]/index.astro` (load the script), `src/styles/base.css` (`.pn[data-dim]`, pressed ring)
- Test: `tests/unit/focus.test.ts`, extend `tests/e2e/board.spec.ts`

**Interfaces:**
- Produces: `nextFocus(current: string | null, clicked: string, reveal: boolean): string | null` (a key button toggles off when clicked again; a reveal button always selects) and `initFocus(root: Document = document): void`.
- Behaviour: reads `#bx-focus`; on a `[data-focus]` click sets the active focus; every `.pn[data-pin]` whose pin is not in the active set gets attribute `data-dim`; with no focus the attribute is removed everywhere; every `[data-focus]` button's `aria-pressed` reflects the state; `document.documentElement.dataset.focus` holds the active id or is removed; a `CustomEvent('bx:focus', { detail: { focus, pins } })` is dispatched on `document` (plan 2's viewer listens for it). A reveal button also scrolls `#stage` into view with `block: 'nearest'`, smooth unless reduced motion. `[data-dim]` is `opacity: .14`.

- [ ] **Step 1: Write the failing unit test** `tests/unit/focus.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { nextFocus } from '../../src/scripts/focus';

describe('nextFocus', () => {
  it('selects, switches and toggles off', () => {
    expect(nextFocus(null, 'careful', false)).toBe('careful');
    expect(nextFocus('careful', 'power', false)).toBe('power');
    expect(nextFocus('careful', 'careful', false)).toBe(null);
  });
  it('never toggles off from a reveal button', () => {
    expect(nextFocus('watch:wifi-analog', 'watch:wifi-analog', true)).toBe('watch:wifi-analog');
  });
});
```

- [ ] **Step 2: Add the failing e2e tests** to `tests/e2e/board.spec.ts`:

```ts
const lit = (page: import('@playwright/test').Page, sel: string) =>
  page.locator(`${sel}:not([data-dim])`).count();

test('colour key lights the right pins and toggles off', async ({ page }) => {
  await page.goto(url);
  const careful = page.locator('#stage .kbtn[data-focus="careful"]');
  await careful.click();
  await expect(careful).toHaveAttribute('aria-pressed', 'true');
  expect(await lit(page, '#stage svg .pad.pn')).toBe(5);
  expect(await lit(page, '[id^="pin-"].pn')).toBe(5);
  await page.locator('#stage .kbtn[data-focus="analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(15);
  await expect(careful).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#stage .kbtn[data-focus="analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(38);
});

test('Show on board lights only the pins a warning is about and brings the stage into view', async ({ page }) => {
  await page.goto(url);
  await page.locator('.kbtn[data-focus="watch:wifi-analog"]').click();
  expect(await lit(page, '#stage svg .pad.pn')).toBe(9);
  await expect(page.locator('#stage')).toBeInViewport();
});
```

- [ ] **Step 3: Run, expect FAIL. Implement. Run, expect PASS.**
- [ ] **Step 4: Commit** `feat: light up pins from the colour key and warnings`.

---

### Task 8: Works without JavaScript

**Files:**
- Modify: `src/styles/base.css`, any component that shows a JavaScript-only control
- Test: `tests/e2e/nojs.spec.ts`

- [ ] **Step 1: Write the failing test:**

```ts
import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('board page is complete without JavaScript', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await expect(page.locator('#stage svg .pill.pn')).toHaveCount(38);
  await expect(page.locator('#stage svg .pill.pn').first()).toContainText('3V3');
  await expect(page.locator('[id^="pin-"].pn')).toHaveCount(38);
  await expect(page.getByRole('heading', { name: 'Sources', exact: true })).toBeVisible();
  await expect(page.locator('.kbtn:visible')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Print this pinout' })).toBeHidden();
  await expect(page.getByRole('button', { name: /Switch to/ })).toBeHidden();
});
```

- [ ] **Step 2: Run, expect FAIL** (buttons visible). Mark every control that needs JavaScript `.js-only`: key buttons, Show on board, Print, theme switch (and, in later tasks, Full screen, search and filters). Without JavaScript the theme follows `prefers-color-scheme` through a media query in `tokens.css`.
- [ ] **Step 3: Run, expect PASS. Commit** `feat: board page works without JavaScript`.

---

### Task 9: Pin pop-ups

**Files:**
- Create: `src/scripts/popup.ts`
- Modify: `src/components/board/Stage.astro` (one `<div id="bx-pop" role="dialog" aria-label="Pin details" hidden>`), `src/styles/base.css`
- Test: `tests/unit/popup.test.ts`, `tests/e2e/popup.spec.ts`

**Interfaces:**
- Consumes: `#bx-pins` (task 6), `PinPop` (task 5).
- Produces: `placePop(target: { left: number; top: number; width: number; height: number }, pop: { width: number; height: number }, view: { width: number; height: number }, gap?: number): { left: number; top: number }` (viewport coordinates; prefers right of the target, then left, then below, then above; always clamped so the pop-up is fully inside the viewport with an 8 px margin) and `initPopups(root: Document = document): void`.
- Keyboard: the drawing is one tab stop. With focus on a pill, ArrowDown and ArrowUp move to the next and previous pin of the same header, ArrowLeft and ArrowRight move to the pin at the same position on the other header, Home and End go to the first and last pin of the header. The pill that has focus is the one with `tabindex="0"`.
- Behaviour: pointer over, keyboard focus on, or tap on a `.pn[data-pin]` inside `#stage` fills and shows `#bx-pop`: the name as a pill in its key colour, "In code: <code>" when there is one, "Printed on the board as <printed>" when it differs from the name, the category label, tags, the warning text, the note, "Also wired to: <parts>", and a link "See it in the list" to `#pin-<id>`. Pointer leaving both the pin and the pop-up hides it; Escape hides it and returns focus to the pin; a tap elsewhere hides it. Only one pop-up exists. The pop-up dispatches nothing and does not change the focus set.

- [ ] **Step 1: Write the failing unit test:**

```ts
import { describe, expect, it } from 'vitest';
import { placePop } from '../../src/scripts/popup';

const view = { width: 390, height: 800 };
const pop = { width: 240, height: 160 };

describe('placePop', () => {
  it('goes to the right when there is room', () => {
    expect(placePop({ left: 40, top: 300, width: 20, height: 20 }, pop, view)).toEqual({ left: 68, top: 230 });
  });
  it('goes to the left when the right is too tight', () => {
    expect(placePop({ left: 340, top: 300, width: 20, height: 20 }, pop, view)).toEqual({ left: 92, top: 230 });
  });
  it('goes below when neither side fits, and stays inside the viewport', () => {
    const at = placePop({ left: 180, top: 100, width: 20, height: 20 }, pop, { width: 320, height: 800 });
    expect(at.top).toBe(128);
    expect(at.left).toBeGreaterThanOrEqual(8);
    expect(at.left + pop.width).toBeLessThanOrEqual(312);
  });
  it('clamps vertically at the top and bottom edges', () => {
    expect(placePop({ left: 40, top: 4, width: 20, height: 20 }, pop, view).top).toBe(8);
    expect(placePop({ left: 40, top: 780, width: 20, height: 20 }, pop, view).top).toBe(632);
  });
});
```

- [ ] **Step 2: Write the failing e2e test** `tests/e2e/popup.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

const url = '/boards/esp32-devkitc-v4/';

test('pointing at a pin shows what it is', async ({ page, isMobile }) => {
  await page.goto(url);
  const pad = page.locator('#stage svg .pad.pn[data-pin="io12"]');
  if (isMobile) await pad.tap(); else await pad.hover();
  const pop = page.locator('#bx-pop');
  await expect(pop).toBeVisible();
  await expect(pop).toContainText('IO12');
  await expect(pop).toContainText('In code: 12');
  await expect(pop).toContainText('Careful');
  await expect(pop).toContainText('Analog in*');
  await expect(pop.getByRole('link', { name: 'See it in the list' })).toHaveAttribute('href', '#pin-io12');
});

test('keyboard reaches pins, Escape closes and returns focus', async ({ page }) => {
  await page.goto(url);
  const pill = (id: string) => page.locator(`#stage svg .pill.pn[data-pin="${id}"]`);
  await expect(page.locator('#stage svg .pill.pn[tabindex="0"]')).toHaveCount(1);
  await pill('3v3').focus();
  await expect(page.locator('#bx-pop')).toContainText('3V3');
  await page.keyboard.press('ArrowDown');
  await expect(pill('en')).toBeFocused();
  await expect(page.locator('#bx-pop')).toContainText('EN');
  await page.keyboard.press('ArrowRight');
  await expect(pill('io23')).toBeFocused();
  await page.keyboard.press('End');
  await expect(pill('clk')).toBeFocused();
  await pill('tx').focus();
  await expect(page.locator('#bx-pop')).toContainText('Also wired to: USB-to-UART bridge');
  await page.keyboard.press('Escape');
  await expect(page.locator('#bx-pop')).toBeHidden();
  await expect(pill('tx')).toBeFocused();
  await expect(page.locator('#stage svg .pill.pn[tabindex="0"]')).toHaveCount(1);
});

test('the pop-up stays inside a 320 px wide screen for pins at both edges', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(url);
  for (const id of ['3v3', 'clk']) {
    await page.locator(`#stage svg .pill.pn[data-pin="${id}"]`).focus();
    const box = await page.locator('#bx-pop').boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    await page.keyboard.press('Escape');
  }
});
```

- [ ] **Step 3: Run, expect FAIL. Implement. Run, expect PASS.**
- [ ] **Step 4: Commit** `feat: pin pop-ups on the stage`.

---

### Task 10: Full screen

**Files:**
- Create: `src/scripts/fullscreen.ts`
- Modify: `src/components/board/Stage.astro` (a `.js-only` button `<button data-fullscreen aria-pressed="false">Full screen</button>`), `src/styles/base.css`
- Test: `tests/e2e/fullscreen.spec.ts`

**Interfaces:**
- Produces: `initFullscreen(root: Document = document): void`.
- Behaviour: the button toggles class `is-full` on `#stage` and `bx-full` on `<html>`, and its own label between "Full screen" and "Exit full screen". With `is-full` the stage is `position: fixed; inset: 0`, scrolls internally if needed, and the page behind does not scroll. Where `requestFullscreen` exists it is also called, and leaving browser full screen by any means clears the class. Escape exits. On exit, focus returns to the button and the page is at the scroll position it had before. The view, the colour key, the theme switch (a second one inside the stage, shown only in full screen) and pin pop-ups all work in full screen.

- [ ] **Step 1: Write the failing test:**

```ts
import { expect, test } from '@playwright/test';

test('the stage fills the window and comes back to the same place', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await page.evaluate(() => window.scrollTo(0, 300));
  const before = await page.evaluate(() => window.scrollY);
  await page.getByRole('button', { name: 'Full screen', exact: true }).click();
  const stage = page.locator('#stage');
  await expect(stage).toHaveClass(/is-full/);
  const box = await stage.boundingBox();
  const view = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }));
  expect(Math.round(box!.width)).toBe(view.width);
  expect(Math.round(box!.height)).toBe(view.height);
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  expect(await page.locator('#stage svg .pad.pn:not([data-dim])').count()).toBe(2);
  await page.keyboard.press('Escape');
  await expect(stage).not.toHaveClass(/is-full/);
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});
```

- [ ] **Step 2: Run, expect FAIL. Implement. Run, expect PASS.**
- [ ] **Step 3: Commit** `feat: full-screen stage`.

---

### Task 11: Generated datasheet

**Files:**
- Create: `src/lib/datasheet.ts`, `src/layouts/Sheet.astro`, `src/styles/sheet.css`, `src/pages/boards/[id]/datasheet.astro`
- Test: `tests/unit/datasheet.test.ts`, `tests/e2e/datasheet.spec.ts`

**Interfaces:**
- Produces:

```ts
export interface SheetPinRow { no: number; name: string; code: string; type: string; functions: string; note: string }
export interface Sheet {
  titleFacts: [string, string][];            // Maker, Variant, Checked against sources, in that order; Variant only when present
  headers: { label: string; rows: SheetPinRow[] }[];
  limitTables: { title: string; lead: string; columns: ('MIN' | 'TYP' | 'MAX')[]; rows: LimitRow[]; note?: string }[];  // only non-empty tables
  parts: { name: string; partNumber: string; summary: string; src: string[] }[];
}
export function sheetModel(board: Board, makerName: string): Sheet;
export function longDate(iso: string): string;   // '2026-11-24' -> '24 November 2026'
```

- A pin row's `note`: "Do not use" for that warning; for Careful the warning text; then the pin's buses as "Default SPI MOSI" style phrases; then "Input only" if tagged. `functions` joins the pin's `functions` with ", ". Limit table titles: "Absolute maximum ratings" (lead "Go past these and the board can be damaged for good.", columns MIN, MAX), "Recommended operating conditions" (lead "Stay inside these for a board that behaves.", columns MIN, TYP, MAX), "What a pin can drive" (lead from `limits.driveNote`, columns TYP).
- Section ids on the page: `features`, `limits`, `pins`, `parts`, `conflicts`, `sources`.
- Page (spec 10.3, mockup `ExplorerDatasheet.dc.html`): black on white regardless of theme, Archivo, numbered sections "1 Features", "2 Limits", "3 Pin functions", "4 Parts on the board", "5 Where sources disagree" (omitted, and the numbers after it shift, when there are no conflicts), then "Sources". A "Back to the visual page" link. A print stylesheet: no header links, tables do not split rows across pages.

- [ ] **Step 1: Write failing tests.**

```ts
// tests/unit/datasheet.test.ts
import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import type { Board } from '../../src/schema/board';
import { longDate, sheetModel } from '../../src/lib/datasheet';
import { loadBoards } from './helpers';

const esp = loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!;

describe('sheetModel', () => {
  const s = sheetModel(esp, 'Espressif');
  it('builds the title facts', () => {
    expect(s.titleFacts).toEqual([['Maker', 'Espressif'], ['Variant', 'ESP32-DevKitC-32E'], ['Checked against sources', '24 November 2026']]);
  });
  it('builds one pin table per header', () => {
    expect(s.headers.map((h) => [h.label, h.rows.length])).toEqual([['J2', 19], ['J3', 19]]);
    expect(s.headers[0].rows[4]).toEqual({ no: 5, name: 'IO34', code: '34', type: 'I', functions: 'ADC1_CH6', note: 'Input only' });
    expect(s.headers[0].rows[15].note).toBe('Do not use');
    expect(s.headers[1].rows[1].note).toBe('Default SPI MOSI');
  });
  it('builds three limit tables with the right columns', () => {
    expect(s.limitTables.map((t) => [t.title, t.columns])).toEqual([
      ['Absolute maximum ratings', ['MIN', 'MAX']],
      ['Recommended operating conditions', ['MIN', 'TYP', 'MAX']],
      ['What a pin can drive', ['TYP']],
    ]);
  });
  it('leaves out empty tables and absent facts', () => {
    const m = sheetModel(mini as unknown as Board, 'Acme');
    expect(m.limitTables).toEqual([]);
    expect(m.titleFacts.map((f) => f[0])).toEqual(['Maker', 'Checked against sources']);
  });
});

describe('longDate', () => {
  it('writes the date in words', () => {
    expect(longDate('2026-11-24')).toBe('24 November 2026');
    expect(longDate('2027-01-03')).toBe('3 January 2027');
  });
});
```

```ts
// tests/e2e/datasheet.spec.ts
import { expect, test } from '@playwright/test';

test('generated datasheet has every section and stays black on white', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/boards/esp32-devkitc-v4/datasheet/');
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32-DevKitC V4' })).toBeVisible();
  for (const h of ['1 Features', '2 Limits', '3 Pin functions', '4 Parts on the board', '5 Where sources disagree', '6 Sources']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('table')).toHaveCount(6);
  await expect(page.locator('#pins table tbody tr')).toHaveCount(38);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
  await expect(page.getByRole('link', { name: 'Back to the visual page' })).toHaveAttribute('href', '../');
  await expect(page.locator('main')).not.toContainText(/undefined|NaN|\{[a-z-]+\}/);
});

test('the board page links to its datasheet', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  await page.getByRole('link', { name: 'View generated datasheet' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/datasheet\/$/);
});
```

- [ ] **Step 2: Run, expect FAIL. Implement. Run, expect PASS.**
- [ ] **Step 3: Commit** `feat: generated datasheet`.

---

### Task 12: Home page, families and makers

**Files:**
- Create: `src/lib/catalog.ts`, `src/scripts/catalog.ts`, `src/components/home/FamilyTiles.astro`, `BoardCard.astro`, `Filters.astro`, `KeyLegend.astro`, `src/pages/families/[id].astro`, `src/pages/makers/[id].astro`, `src/pages/add-a-board.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/unit/catalog.test.ts`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces from `src/lib/catalog.ts`:

```ts
export const FILTERS = [
  { id: 'wifi', label: 'Wi-Fi' }, { id: 'bluetooth', label: 'Bluetooth' }, { id: 'logic-5v', label: '5 V logic' },
  { id: 'breadboard', label: 'Fits a breadboard' }, { id: 'linux', label: 'Runs Linux' }, { id: 'arm-cortex', label: 'ARM Cortex' },
] as const;
export interface Card { id: string; name: string; makerId: string; makerName: string; families: string[]; line: string; mask: string; filters: string[]; search: string }
export function toCard(board: Board, makerName: string): Card;        // line: "<maker>. <cardFacts joined with ', '>."; search: lowercase name, maker, aliases, core, family ids
export function matches(card: Card, query: string, active: string[]): boolean;   // every active filter present, and every whitespace-separated query word found in card.search
```

- Home page order (spec 10.1, mockup `ExplorerHome.dc.html`): hero with `<h1>What's on your board?</h1>`, the mockup's sentence, a search box labelled "Type the name printed on your board" with button "Find my board", quick links to boards; beside it a stage for the featured board (`esp32-devkitc-v4`) made from the same `Stage.astro`, with its name and an "Open this board" link, colour key, pop-ups and full screen working; `#families` "Start with the family you know", a tile per family linking to `/families/<id>/` (families with no boards yet are shown, not linked, and say "Coming soon"); `#boards` "Or narrow it down" with filter buttons (`aria-pressed`), a count line "Showing N of M boards", the cards, and an empty state "No boards match. Clear the search and filters." with a button "Clear"; `#key` "One colour key for every board" from `KEY` and `WARNINGS`; `#sources` "Every fact links to its source" with the mockup's three points.
- Search and filter behaviour: typing filters cards as you type; "Find my board" with exactly one match goes to that board; filters combine with AND; state is not persisted.
- `/families/<id>/` and `/makers/<id>/`: heading with the name, the family blurb, and the same cards. Built only for families and makers that have boards.
- `/add-a-board/`: a short page: what a board file is, the research method in six steps from the handoff brief (section 9), the rule that every fact needs a primary source, and that contributions open once the project is public.

- [ ] **Step 1: Write failing tests.**

```ts
// tests/unit/catalog.test.ts
import { describe, expect, it } from 'vitest';
import { matches, toCard } from '../../src/lib/catalog';
import { loadBoards } from './helpers';

const card = toCard(loadBoards().find((b) => b.id === 'esp32-devkitc-v4')!, 'Espressif');

describe('catalog', () => {
  it('builds a card', () => {
    expect(card).toMatchObject({ id: 'esp32-devkitc-v4', name: 'ESP32-DevKitC V4', makerName: 'Espressif', line: 'Espressif. 3.3 V logic, Wi-Fi and Bluetooth, Fits a breadboard.', mask: '#1B2333' });
    expect(card.filters.sort()).toEqual(['bluetooth', 'breadboard', 'wifi']);
  });
  it('matches by words in any order, ignoring case', () => {
    expect(matches(card, 'devkitc esp32', [])).toBe(true);
    expect(matches(card, 'ESPRESSIF', [])).toBe(true);
    expect(matches(card, 'wroom', [])).toBe(true);
    expect(matches(card, '', [])).toBe(true);
    expect(matches(card, 'arduino', [])).toBe(false);
  });
  it('requires every active filter', () => {
    expect(matches(card, '', ['wifi', 'breadboard'])).toBe(true);
    expect(matches(card, '', ['wifi', 'linux'])).toBe(false);
    expect(matches(card, 'esp32', ['logic-5v'])).toBe(false);
  });
});
```

```ts
// tests/e2e/home.spec.ts
import { expect, test } from '@playwright/test';

test('home page has the approved sections and a working stage', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: "What's on your board?" })).toBeVisible();
  for (const h of ['Start with the family you know', 'Or narrow it down', 'One colour key for every board', 'Every fact links to its source']) {
    await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  }
  await expect(page.locator('#stage svg .pad.pn')).toHaveCount(38);
  await page.locator('#stage .kbtn[data-focus="power"]').click();
  expect(await page.locator('#stage svg .pad.pn:not([data-dim])').count()).toBe(2);
  await page.getByRole('link', { name: 'Open this board' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/$/);
});

test('search and filters narrow the boards and can be cleared', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#boards [data-card]:visible');
  await expect(cards).toHaveCount(1);
  await page.getByLabel('Type the name printed on your board').fill('arduino');
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('No boards match. Clear the search and filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(cards).toHaveCount(1);
  await page.getByRole('button', { name: 'Runs Linux' }).click();
  await expect(cards).toHaveCount(0);
  await page.getByRole('button', { name: 'Runs Linux' }).click();
  await page.getByRole('button', { name: 'Wi-Fi' }).click();
  await expect(cards).toHaveCount(1);
  await expect(page.getByText('Showing 1 of 1 boards')).toBeVisible();
});

test('Find my board goes straight to a single match', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Type the name printed on your board').fill('devkitc');
  await page.getByRole('button', { name: 'Find my board' }).click();
  await expect(page).toHaveURL(/\/boards\/esp32-devkitc-v4\/$/);
});

test('family and maker pages list their boards', async ({ page }) => {
  await page.goto('/families/esp32/');
  await expect(page.getByRole('heading', { level: 1, name: 'ESP32' })).toBeVisible();
  await expect(page.locator('[data-card]')).toHaveCount(1);
  await page.goto('/makers/espressif/');
  await expect(page.getByRole('heading', { level: 1, name: 'Espressif' })).toBeVisible();
  await expect(page.locator('[data-card]')).toHaveCount(1);
  await page.goto('/add-a-board/');
  await expect(page.getByRole('heading', { level: 1, name: 'Add a board' })).toBeVisible();
});
```

- [ ] **Step 2: Run, expect FAIL. Implement. Run, expect PASS.**
- [ ] **Step 3: Commit** `feat: home page, families, makers and search`.

---

### Task 13: Whole-site quality gates

**Files:**
- Create: `tests/e2e/quality.spec.ts`
- Modify: whatever the gates find

- [ ] **Step 1: Write the tests:**

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = ['/', '/boards/esp32-devkitc-v4/', '/boards/esp32-devkitc-v4/datasheet/', '/families/esp32/', '/makers/espressif/', '/add-a-board/'];
const widths = [320, 360, 390, 768, 1280];

for (const path of pages) {
  test(`${path} has no console errors and no failed requests`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    page.on('request', (r) => { if (!/^(http:\/\/127\.0\.0\.1:4321|data:|blob:)/.test(r.url())) problems.push(`external: ${r.url()}`); });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
  });

  test(`${path} does not scroll sideways at any supported width`, async ({ page }) => {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${path} at ${width}px`).toBe(0);
    }
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`${path} passes automated accessibility checks in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
}

test('interactive targets are at least 44 px tall', async ({ page }) => {
  await page.goto('/boards/esp32-devkitc-v4/');
  const short = await page.locator('button:visible, header a:visible').evaluateAll((els) =>
    els.filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.textContent!.trim()));
  expect(short).toEqual([]);
});

test('reduced motion removes transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/boards/esp32-devkitc-v4/');
  const d = await page.locator('#stage svg .pad.pn').first().evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(d).toBe('0s');
});
```

- [ ] **Step 2: Run the whole suite** (`npm test && npm run test:e2e && npm run check`). Fix every failure in the site, not in the tests. Pads and pills are exempt from the 44 px rule (they are drawn at scale; the pin list is the accessible route), which is why that test checks buttons and header links only.
- [ ] **Step 3: Update `README.md`** with what exists, how to add a board, and the open items carried to plans 2 and 3 (3D viewer; Uno R3; Tang Nano 20K with the pin 25 and 26 test).
- [ ] **Step 4: Commit** `test: whole-site quality gates`.
