# Board Explorer, plan 4: the calm board page and pictures on the family tiles

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The board page opens calm. The 3D stage spans the full width, every item below it is a one-line row that opens on a click, and a picked part's details float over the model. On the home page, each family tile shows a picture of one of our own 3D boards.

**Architecture:**
- **Rows.** Every row is the browser's own `details`/`summary`, so it works with scripts off and its text stays in the HTML.
- **Links into rows.** A small script, `src/scripts/rows.ts`, opens the rows that links point into, and opens every pin row for printing.
- **The part card.** The existing panel for a selected part becomes a card. On wide screens it sits inside the stage's scene, and on narrow ones under the stage. The full-screen code already moves it there; that code is extended.
- **Camera.** It learns to keep a part clear of a card on the right as well as one at the foot.
- **Family pictures.** A tool command renders them once with the real viewer and encodes them as WebP in the browser, so no dependency is added.

**Tech Stack:** As before. Astro 6, TypeScript strict, three.js 0.187.0, Vitest, Playwright 1.64.1 with axe. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-02-calm-board-page-design.md`, which the owner approved on 2026-12-02. It overrides sections 10.1 (tiles only), 10.2, 11.3 and the card wording of 11.6 of `docs/superpowers/specs/2026-11-24-board-explorer-design.md`. Everything else in that document still binds. The mockup the owner chose, version A, is at https://claude.ai/artifact/HmG3TPE95FgSQsH3ooDtiF.

**Starts from:** `first-build` at `dfc8490` or later. All 50 boards are in `boards/`.

## Rulings made while planning

- **Breakpoints.** "A stage 748 px wide or more" (spec 7.3) is built as the viewport media query `(min-width: 748px)`. That is the page's existing one-column breakpoint. In the page the stage is the column's full width, and in full screen it is the window's, so the two differ by the page gutter at most. Container queries cannot be used for this: in full screen the stage drops `container-type` so the pin pop-up can position itself.
- **The part card is still rendered after the stage** (`PartPanel.astro`, `#part-panel`), as today.
  - On a wide viewport, or in full screen, `src/scripts/fullscreen.ts` moves it into `.scene`, as it does today for full screen.
  - On a narrow viewport in the page, it stays under the stage.
  - The card needs scripts and the model anyway. Without either, parts are read from their rows.
- **Keeping the part list and card from drifting.** One component, `PartDetail.astro`, still serves both. It renders no heading of its own in the list, because the row's summary holds the part's name.
- **Every pin row prints open by two means.**
  - A print-only CSS rule on `::details-content`. Chromium supports it, and the tests run on Chromium.
  - A `beforeprint`/`afterprint` script for other browsers.
- **Section counts are `aria-hidden`.** Headings keep their exact accessible names ("Watch out", "Every pin", ...), so the counts add nothing to a screen reader, and tests that find headings by name keep working.
- **Family pictures, one file per theme.** Each picture comes in two WebP files, one per theme, drawn on the stage's own background colour. There is no transparent canvas, so the viewer is not changed. CSS shows the one that matches the theme.

## Global Constraints

- Spec 5: Astro 6, TypeScript strict, the site's CSS tokens (`src/styles/tokens.css`), three.js loaded lazily. **No new dependency**, in `package.json` or anywhere else.
- **Light and dark themes, phone to desktop, no sideways scroll from 320 px up.**
- No board data file changes: nothing under `boards/` or `tests/fixtures/boards/` is edited. `src/data/families.json` gains only the `picture` field (Task 5).
- **Rows.**
  - Every row is a `details` element with a `summary`, closed when the page loads.
  - Each row is at least 44 px tall and shows the site's focus ring (`:focus-visible`, 3 px `var(--link)`).
  - Rows open and close with scripts off. Every sentence that is on a board page today is still in that page's HTML.
- **Source marks.**
  - On the board page a source mark is a small muted superscript number linking to `#source-N`, with the accessible name `Source N`, and marks that sit together are separated by commas.
  - The datasheet page keeps `[N]`.
- **Watch out.** Each item's title is visible without a click, and a section is left out when it has no items.
- **Breakpoint.** One column under 748 px: `(max-width: 747px)`.
- **Voice** (first design, section 14). Short plain sentences, no exclamation marks. New fixed words are exactly the spec's:
  - "Datasheet", "Print pinout", "How to read these names", "How it works", "Sources (N)", "N documents, checked on <date>", "What differs between factories", "Close", "N boards".
- **Tests.**
  - Unit tests: `npm test`. Type check: `npm run check`. End-to-end: `npm run test:e2e`, Chromium only.
  - Playwright projects: `desktop` and `phone` run with WebGL off, `webgl` and `boards` with SwiftShader. Specs that need the model go in a `webgl` spec or carry the `@webgl` tag in a shared spec, as today.
- **Tests describing today's layout are rewritten, not deleted.** This covers Watch out beside the stage, the panel swap, Back, and text visible without a click. A test may be removed only when a new one guards the same visitor need.
- **`npm run board:check -- <id>`.**
  - It builds into the shared `dist/` and holds `.board-check/.lock`, so run it alone.
  - The new `npm run pictures:families` takes the same lock.
- **Files and commits.**
  - Large scratch files go in `~/.cache/board-explorer-scratch/`, never `/tmp`.
  - Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push.
- **Deploy** once the final review is clean, from a clean worktree of `HEAD`:
  - Run `vercel build --prod`, then `vercel deploy --prebuilt --prod --yes`.
  - The site stays behind Vercel login: an anonymous request gets a 302 to `vercel.com/sso-api`.

## Review Focus

1. **A visitor arrives on a link into a closed row:** "See it in the list" from the home page's stage goes to `/boards/<id>/#pin-<id>`, and a shared `#source-3` or `#part-usb` link works the same way. The row opens and is on screen. (Task 2 test.)
2. **A board with no Watch out, no shaped parts or no tag footnote.** The fixtures `zz-test-everything` and `zz-test-shapes` have no Watch out. The section is left out, no row is empty and no row lacks its body. (Task 2 test.)
3. **Long text at 320 px with every row open,** on `nucleo-f446re`, the wordiest page: no sideways scroll. (Task 2 test.)
4. **The colour key with rows closed and open.** Pressing Power dims every non-power pin row, open or closed, and an opened dimmed row still opens. (Task 2 test.)
5. **Escape order in full screen with the card on the side.** The first Escape in the card closes the card. The next leaves full screen. (Task 4 test.)

---

### Task 1: Quiet rows, quiet source marks, Watch out and Sources as rows

**Files:**
- Modify: `src/lib/text.ts`, `src/components/Rich.astro`, `src/styles/base.css`, `src/components/board/WatchOut.astro`, `src/components/board/Sources.astro`, `src/pages/boards/[id]/index.astro` (call `initRows`)
- Create: `src/scripts/rows.ts`
- Test: `tests/unit/text.test.ts`, `tests/unit/rows.test.ts`, `tests/e2e/board.spec.ts`, `tests/e2e/nojs.spec.ts`, `tests/e2e/datasheet.spec.ts`

**Interfaces:**
- Produces, in `src/lib/text.ts`:

  ```ts
  export type Marks = { t: 'marks'; ns: { key: string; n: number }[] };
  /** Runs of cite segments separated only by whitespace become one Marks; whitespace just before a Marks is dropped. */
  export function groupMarks(segs: Seg[]): (Seg | Marks)[];
  ```

- Produces `Rich.astro` prop `marks?: 'brackets' | 'quiet'`, default `'brackets'`.
  - With `'quiet'`, a group renders as `<sup class="marks"><a class="cite" href="#source-N" aria-label="Source N">N</a>,<a …>M</a></sup>`.
  - Every board-page component passes `marks="quiet"`.
- Produces quiet-row markup and classes in `base.css`, used by every later task:

  ```html
  <details class="qrow" id="…optional"><summary class="qrow-sum">…</summary><div class="qrow-body">…</div></details>
  ```

  - `.qrow-sum` has no browser marker, a chevron at its right end, `min-height: 44px` and the focus ring.
  - `.qrow + .qrow` share a 1 px `var(--line)` rule.
  - The chevron does not animate under `prefers-reduced-motion: reduce`.
- Produces `.count`, a section count after an `h2`: small muted mono, `aria-hidden="true"`.
- Produces, in `src/scripts/rows.ts`:

  ```ts
  /** Opens every closed <details> that holds `el`, and `el` itself if it is one. Returns whether any opened. */
  export function openTo(el: Element | null): boolean;
  /** Opens the row a same-page link or the address points into: at load, on hashchange, and on a click of a link to "#…" (before the browser's jump). */
  export function initRows(root?: Document): void;
  ```

- [ ] **Step 1: Write the failing unit tests**

  `tests/unit/text.test.ts`:

  ```ts
  test('groupMarks joins marks that sit together and hugs them to the word before', () => {
    const segs = groupMarks(formatText('Wired to A4. {a} {b} Then {c}', ['a', 'b', 'c']));
    expect(segs).toEqual([
      { t: 'text', v: 'Wired to A4.' },
      { t: 'marks', ns: [{ key: 'a', n: 1 }, { key: 'b', n: 2 }] },
      { t: 'text', v: ' Then' },
      { t: 'marks', ns: [{ key: 'c', n: 3 }] },
    ]);
  });
  test('groupMarks keeps code spans and leaves text without marks alone', () => {
    expect(groupMarks(formatText('Call `f()` now.', []))).toEqual(formatText('Call `f()` now.', []));
  });
  ```

  `tests/unit/rows.test.ts` uses jsdom (as the other DOM tests do):

  ```ts
  test('openTo opens every closed details round an element and reports it', () => {
    document.body.innerHTML = '<details id="a"><summary>A</summary><details id="b"><summary>B</summary><p id="t">x</p></details></details>';
    expect(openTo(document.getElementById('t'))).toBe(true);
    expect(document.getElementById('a')!.open && document.getElementById('b')!.open).toBe(true);
    expect(openTo(document.getElementById('t'))).toBe(false);
    expect(openTo(null)).toBe(false);
  });
  ```

- [ ] **Step 2: Run them and see them fail**

  Run: `npx vitest run tests/unit/text.test.ts tests/unit/rows.test.ts`

  Expected: FAIL, because `groupMarks` and `openTo` are not exported.

- [ ] **Step 3: Implement `groupMarks`, the `Rich` prop, `openTo` and `initRows`, and the `.qrow`, `.count` and `.marks` styles in `base.css`**

  - Marks are about 0.72em, `var(--muted)`, with no underline until hover and `line-height: 0`, so they never open up a line.
  - `initRows` finds the target by `decodeURIComponent(location.hash.slice(1))` with `getElementById`. When `openTo` opened something, it scrolls the target into view (instant under reduced motion).

- [ ] **Step 4: Watch out and Sources as rows**

  - **`WatchOut.astro`.** One `details.qrow` per item.
    - The summary holds the badge `tag` and the title.
    - The body holds the text, with quiet marks, and "Show on board" where it applies (same button and attributes as today).
    - The heading stays `<h2 class="section-title" id="watch">Watch out</h2>`, plus a `.count`. Leave its wrapper and place alone; Task 3 moves it.
  - **`Sources.astro`.** Keep the `h2` "Sources" with a `.count`, then one `details.qrow`.
    - The summary reads "`N` documents, checked on `<long date>`", using `longDate`.
    - The body holds the numbered `ol` (ids `source-N` unchanged) and the checked/model note.
  - **The board page** passes `marks="quiet"` to every `Rich` it renders, directly or through its components: summary, facts, Watch out, pins, parts, sources note, community banner.
  - **`index.astro`** calls `initRows()` with the other init calls.

- [ ] **Step 5: Write the failing end-to-end tests** (`desktop` and `phone` projects)

  In `tests/e2e/board.spec.ts`, on `esp32-devkitc-v4`:

  - **Titles without paragraphs.** Every Watch out summary is visible, and no `#watch ~ * .qrow-body` and no Watch out item text is visible until its row is opened.
  - **Source marks** (rewrite "citations point at numbered sources"):
    1. Open the first Watch out row.
    2. Its first `a.cite` has text matching `/^\d+$/` and an `href` matching `/^#source-\d+$/`.
    3. Clicking it leaves `#sources details` with the `open` attribute, and `#source-N` in the viewport.
  - **Keyboard.** Focus the first Watch out summary. It shows a focus outline 3 px wide. Enter opens it; Space closes it.

  In `tests/e2e/nojs.spec.ts` (scripts off), clicking a Watch out summary shows its text, and clicking the Sources summary shows the list.

  In `tests/e2e/datasheet.spec.ts`, the datasheet's first `a.cite` text matches `/^\[\d+\]$/`.

- [ ] **Step 6: Run them and see them pass, with the rest of the suite**

  Run: `npm test && npm run check && npx playwright test --project desktop --project phone`

  Expected: all pass. Some existing tests click a Watch out "Show on board" button that is now in a closed row: `board.spec` "Show on board lights only the pins…" and `stage3d.spec` around line 726 (`@webgl`). Change each to open the row first, which is what a visitor does. Then run `npx playwright test --project webgl` too.

- [ ] **Step 7: Commit**

  ```bash
  git add src/lib/text.ts src/components/Rich.astro src/styles/base.css src/scripts/rows.ts src/components/board/WatchOut.astro src/components/board/Sources.astro src/pages/boards/[id]/index.astro tests/
  git commit -m "feat(board page): Watch out and Sources as quiet rows, with quiet source marks"
  ```

---

### Task 2: Every pin and Parts on the board as quiet rows; printing; links into rows

**Files:**
- Modify: `src/components/board/PinList.astro`, `src/components/board/PartsList.astro`, `src/components/board/PartDetail.astro`, `src/components/board/PartPanel.astro` (the new `PartDetail` prop), `src/scripts/rows.ts` (printing), `src/scripts/popup.ts` ("See it in the list"), `src/styles/base.css` (print), `tools/board-check.mjs`
- Test: `tests/e2e/board.spec.ts`, `tests/e2e/print.spec.ts`, `tests/e2e/popup.spec.ts`, `tests/e2e/nojs.spec.ts`, `tests/e2e/quality.spec.ts`, `tests/e2e/every-board.spec.ts`, `tests/e2e/stage3d.spec.ts`, `tests/unit/rows.test.ts`

**Interfaces:**
- Consumes: `.qrow`, `.count`, `openTo`, `initRows` and `Rich marks="quiet"` (Task 1).
- Produces `PartDetail.astro` props `{ board: Board; part: Part; heading: 'h2' | 'none' }`. These replace `level`.
  - `'h2'` is the card. It renders `<h2 class="name" tabindex="-1">`, which `parts.ts` focuses.
  - `'none'` is the list row, whose summary carries the name.
  - Both render, after the summary sentence, facts and pins, two nested `details.qrow.sub`: "How it works" (body paragraphs and `tryIt`) and "Sources (N)".
- Produces the pin row shape. Every other script keeps working on it:
  - `li` keeps `id="pin-<id>"`, class `pin-row pn` (plus `w-careful`/`w-dnu`) and `data-pin`.
  - Inside it is either a `details.qrow` or, for a pin with nothing more to say, a plain `div.qrow-sum.plain` with no chevron.
- Produces the part row: `li id="part-<id>"` holding a `details.qrow`.
  - The summary has `<h3 class="name">` and `<span class="lead" aria-hidden="true">`, the part's summary with no marks, clamped to two lines by CSS and hidden while the row is open.
  - The body holds `PartDetail heading="none"` and, where the part has shapes, the "Show on board" button (unchanged attributes).
- Produces `initRows` printing: on `beforeprint` it opens every closed `#pins details` and remembers them. On `afterprint` it closes those again.

- [ ] **Step 1: Write the failing tests**

  **`tests/e2e/board.spec.ts`** (`desktop`, `phone`):

  - **Pin row closed:** rewrite "a pin row shows its warning, then its note…". `#pin-io12` shows its pill, "Careful" tag and printed name, and its `.warn` is hidden.
  - **Pin row open:** clicking its summary shows `.warn` above the note, with 3 `a.cite`, as today.
  - **Plain pin:** a GND pin's row has no `details`.
  - **Part row on `arduino-uno-r3`:** the `#part-usb-chip` summary shows "USB chip" and a lead line. Opened, it shows "ATMEGA16U2-MU(R)", the "Package" fact and the "Pins it uses" pills, and its "How it works" row is closed.
  - **Opening by address:** `page.goto('/boards/esp32-devkitc-v4/#pin-io12')` leaves `#pin-io12 details` open and in the viewport.
  - **Part link without WebGL:** `page.goto('/boards/arduino-uno-r3/#part-usb-chip')` leaves that row open.
  - **Boards with no Watch out** (Review Focus 2): for `zz-test-everything` and `zz-test-shapes` there is no `#watch`. For every board page in that loop and on `esp32-devkitc-v4`, every `details.qrow` has a non-empty `.qrow-body`.
  - **Colour key** (Review Focus 4): pressing the Power key button gives every non-power `#pins .pn` row `data-dim`, open or closed, and a dimmed row still opens on click.

  **`tests/e2e/print.spec.ts`**:

  - Under `emulateMedia({ media: 'print' })` with every row closed, `#pin-io12 .warn` is visible.
  - The `[id^="pin-"].pn:visible` count stays 38.

  **Nothing lost** (spec 12.11), in `tests/e2e/board.spec.ts` (`desktop`), for `arduino-uno-r3` and `nodemcu-esp8266`:

  - Read the board's `board.json` in the test, as `home.spec.ts` reads data files.
  - For every text field the page renders, strip `{key}` citations and backticks and collapse whitespace. The fields are `summary`, `pinIntro`, `tagFootnote`, `provenanceNote`, `modelNote`, each watch-out's `title` and `text`, each pin's `warning.text` and `note`, and each part's `summary`, `body` and `tryIt`.
  - Each stripped field is a substring of the page's `document.body.textContent`, with that text normalised the same way and every row still closed.

  **Accessibility with rows open** (spec 12.6), in `tests/e2e/quality.spec.ts`: on `arduino-uno-r3`, open one row of each kind (a Watch out item, a pin, a part with its "How it works", and Sources), then run the same axe check the spec already runs. It finds no violations.

  **`tests/unit/rows.test.ts`**: with three `#pins details`, one already open, a dispatched `beforeprint` opens all three, and `afterprint` leaves only the first open.

  **`tests/e2e/popup.spec.ts`**: after "See it in the list" in a pin's pop-up, that pin's `details` is open and in the viewport. Use the existing tests' pin.

  **`tests/e2e/quality.spec.ts`** (Review Focus 3): on `/boards/nucleo-f446re/`, open every `details`. At 320 px, `scrollWidth - clientWidth` is 0.

  **`tests/e2e/nojs.spec.ts`**: clicking a pin summary and a part summary opens them.

- [ ] **Step 2: Run them and see them fail**

  Run: `npx playwright test --project desktop --project phone tests/e2e/board.spec.ts tests/e2e/print.spec.ts tests/e2e/popup.spec.ts tests/e2e/quality.spec.ts tests/e2e/nojs.spec.ts && npx vitest run tests/unit/rows.test.ts`

  Expected: the new assertions fail.

- [ ] **Step 3: Implement the rows**

  - **`PinList`:**
    - The "How to read these names" row holds `pinIntro`, then `tagFootnote` when present. The footnote moves into it from under the lists.
    - One block per header, as today, with a `.count` of pins after "Every pin".
  - **`PartsList`, `PartDetail`, `PartPanel`:** follow the Interfaces. Include a `.count` after "Parts on the board".
  - **Print, in `base.css`:** add `@media print { #pins details::details-content { content-visibility: visible; display: contents } #pins .qrow-sum::after { display: none } }`, and keep every existing print rule. Add the `beforeprint`/`afterprint` handling to `initRows`.
  - **`popup.ts`:** every path that scrolls to a pin row calls `openTo(row)` first, around lines 293 and 324-335. That includes the full-screen path, which uses `history.pushState`.
  - **Clicking "Show on board" in a part row:** in `tools/board-check.mjs`, `every-board.spec.ts` around line 223 and `stage3d.spec.ts` around lines 302 and 422, open the part's row by clicking its summary before clicking the button.

- [ ] **Step 4: Run them and see them pass, with the whole suite**

  Run: `npm test && npm run check && npm run test:e2e`

  Expected: all pass, with the same skips as before.

- [ ] **Step 5: Check one board end to end**

  Run: `npm run board:check -- arduino-uno-r3`

  Expected: exit 0, and `.board-check/arduino-uno-r3/model-part-1280-light.png` shows a part selected.

- [ ] **Step 6: Commit**

  ```bash
  git add src/ tools/board-check.mjs tests/
  git commit -m "feat(board page): pins and parts as quiet rows; rows open for links and for printing"
  ```

---

### Task 3: The top of the page and the full-width stage

**Files:**
- Modify: `src/pages/boards/[id]/index.astro`, `src/components/board/CommunityBanner.astro`, `src/components/board/WatchOut.astro` (its wrapper), `src/components/board/Stage.astro` and/or `src/styles/base.css` (canvas height in the page, drawing size)
- Test: `tests/e2e/board.spec.ts`, `tests/e2e/print.spec.ts`, `tests/e2e/datasheet.spec.ts`, `tests/e2e/stage3d.spec.ts`

**Interfaces:**
- Consumes: the rows from Tasks 1 and 2.
- Produces the page in this DOM order:

  ```
  .board > section.top (path, .titlerow [h1, p.maker, span.actions], CommunityBanner)
         > ul.facts > section.explore (Stage, PartPanel) > p.summary
         > WatchOut > PinList > PartsList > Sources
  ```

  - `.actions` holds `<a class="quiet" href="/boards/<id>/datasheet/">Datasheet</a>` and `<button type="button" class="quiet js-only" onclick="window.print()">Print pinout</button>`, with class `no-print`.
  - On one column the inline script moves `ul.facts` to just after `section.explore`, replacing today's `.lede` move. So DOM order matches what is seen: name, stage, part panel, facts, summary.
- Produces `CommunityBanner`: the fixed paragraph stays visible, and the board's note sits in a `details.qrow` whose summary is "What differs between factories".

- [ ] **Step 1: Write the failing tests**

  **`tests/e2e/board.spec.ts`:** rewrite the two order tests, for `esp32-devkitc-v4` and `nodemcu-esp8266`.

  - **Seen order, on screen from top to bottom:**
    - Desktop: `.titlerow`, then `.facts`, `#stage`, `.summary`, `#watch`.
    - Phone: `.titlerow` (`.community` for `nodemcu-esp8266`), then `#stage`, `.facts`, `.summary`, `#watch`.
  - **DOM order:**
    - Desktop: `['name', 'facts', 'stage', 'panel', 'summary', 'watch']`.
    - Phone: `['name', 'stage', 'panel', 'facts', 'summary', 'watch']`.
    - Turning the viewport to the other width swaps it.
  - **The stage is as wide as the page column:** `#stage` width equals `.board` width ±1 px, at 1280 and at 390.
  - **No panel beside the stage:** nothing whose box overlaps the stage's vertical span sits to its right at 1280.
  - **Page height** (spec 12.3): `arduino-uno-r3` with every row closed has `document.documentElement.scrollHeight` under 4300 at 1280 and under 9500 at 390.
  - **Community banner:** on `nodemcu-esp8266` the text "No single maker stands behind this board" is visible. The provenance note is hidden until "What differs between factories" is opened.

  **`tests/e2e/print.spec.ts`** and **`tests/e2e/datasheet.spec.ts`:** the link "View generated datasheet" becomes "Datasheet", and the button "Print this pinout" becomes "Print pinout". Both stay hidden in print.

  **`tests/e2e/stage3d.spec.ts`** (`webgl`), on `arduino-uno-r3` at 1280 × 800 after the model is drawn:

  - The bottom of `#stage .key` is ≤ 800.
  - `#stage .stage-3d` is at least 360 px tall.
  - `#stage` is as wide as `.board`.

- [ ] **Step 2: Run them and see them fail**

  Run: `npx playwright test tests/e2e/board.spec.ts tests/e2e/print.spec.ts tests/e2e/datasheet.spec.ts tests/e2e/stage3d.spec.ts`

  Expected: the new assertions fail.

- [ ] **Step 3: Implement the layout** (spec 7.1 and 7.2)

  - **Name:** about `clamp(30px, 4.4vw, 46px)`.
  - **Facts:** one muted line with middle-dot separators, each fact followed by its quiet marks.
  - **`.explore`:** stops being a two-column flex. The stage takes the full width.
  - **Watch out:** loses the beside-the-stage `.panel` sizing. It is now a section under the summary, still with `#watch` on its `h2`.
  - **Canvas height in the page:**
    - Wide: fit the 1280 × 800 test, never under 360 px.
    - Phone: keep today's rule.
    - Full screen: keep today's rule.
  - **Flat drawing (WebGL off):** centred. It may grow past 403 px in a wide stage; that is your call.
  - **Phone, part shown:** the 55% rule and `--bx-chrome` in `parts.ts` stay as they are.

- [ ] **Step 4: Run them and see them pass, with the whole suite**

  Run: `npm test && npm run check && npm run test:e2e`

  Expected: all pass.

- [ ] **Step 5: Commit**

  ```bash
  git add src/ tests/
  git commit -m "feat(board page): the model across the full width, a quiet title row, Watch out under the stage"
  ```

---

### Task 4: The part card over the model

**Files:**
- Modify: `src/viewer/camera.ts` (`partPose`), `src/viewer/index.ts` (`setCover`), `src/scripts/stage3d.ts` (`cover()`), `src/scripts/fullscreen.ts` (where the card lives), `src/scripts/parts.ts` (no Watch out swap, Close), `src/components/board/PartPanel.astro`, `src/styles/base.css`
- Test: `tests/unit/viewer-camera.test.ts` (create), `tests/e2e/parts.spec.ts`, `tests/e2e/fullscreen.spec.ts`

**Interfaces:**
- Consumes: `PartDetail heading="h2"` (Task 2) and the page order (Task 3).
- Produces in `src/viewer/camera.ts`:

  ```ts
  export interface Cover { bottom: number; right: number } // shares of the view's height and width, each 0 to 0.9
  export function partPose(box: THREE.Box3, from: Pose, below: boolean, aspect: number, min: number, max: number, cover?: Cover): Pose;
  ```

  - `cover` defaults to `{ bottom: 0, right: 0 }`.
  - The part is framed in the middle of the open region. The existing vertical shift stays.
  - Horizontally, the camera looks at a point to the part's right by `right × radius × tan(FOV/2) × aspect`, along `basis(phi, theta).right`.
  - The fit uses the open region's aspect, `aspect × (1 − right) / (1 − bottom)`.
- Produces in `src/viewer/index.ts`: `setCover(px: { bottom: number; right: number }): void`, in CSS px of the canvas. This replaces `setCover(px: number)`.
- Produces in `src/scripts/stage3d.ts`: `cover()` returns `{ bottom, right }`.
  - A card whose top is within the canvas's top quarter is a side card: `right = host.right − card.left`.
  - Otherwise it is a foot card: `bottom = host.bottom − card.top`, as today.
  - A card outside the scene gives zeros.
- Produces in `src/scripts/fullscreen.ts`: the card is in `.scene` when the stage is full screen **or** `matchMedia('(min-width: 748px)')` matches, and back in its page spot otherwise. The placement re-runs on that query's `change`.
- Produces in `PartPanel.astro`: a nav row of `Previous`, `Next` and `<button type="button" data-part-close aria-label="Close">×</button>`, replacing Back.
- Produces in `src/scripts/parts.ts`:
  - Watch out is never hidden.
  - `data-part-close` and Escape in the card call `select(null)`.
  - Focus goes back to the opener, else to the stage's first focusable button.
- Produces in `base.css`, for wide viewports, in the page and in full screen: `.scene > .part-panel` is a side card.
  - Top, right and bottom 12 px, measured inside the model's area.
  - Width `min(380px, 44%)`, scrolling inside itself.
  - It never covers the stage bar or the colour key, which are outside `.scene`.
  - The phone full-screen foot card stays as today.

- [ ] **Step 1: Write the failing unit test** (`tests/unit/viewer-camera.test.ts`)

  ```ts
  const box = new THREE.Box3(new THREE.Vector3(-2, 0, -2), new THREE.Vector3(2, 1, 2));
  const from = { target: new THREE.Vector3(), radius: 200, phi: 0.8, theta: 0.3 };
  const ndc = (pose: Pose, aspect: number) => {
    const cam = new THREE.PerspectiveCamera(FOV, aspect, 0.1, 5000);
    poseCamera(cam, pose); cam.updateMatrixWorld();
    return box.getCenter(new THREE.Vector3()).project(cam);
  };
  test('with nothing covered the part sits in the middle of the view', () => {
    const p = ndc(partPose(box, from, false, 2, 10, 2000), 2);
    expect(Math.abs(p.x)).toBeLessThan(0.02); expect(Math.abs(p.y)).toBeLessThan(0.02);
  });
  test('a card on the right: the part sits in the middle of what is left, to its left', () => {
    const p = ndc(partPose(box, from, false, 2, 10, 2000, { bottom: 0, right: 0.4 }), 2);
    expect(p.x).toBeCloseTo(-0.4, 1); expect(Math.abs(p.y)).toBeLessThan(0.05);
  });
  test('a card at the foot: the part sits above it, as before', () => {
    const p = ndc(partPose(box, from, false, 2, 10, 2000, { bottom: 0.4, right: 0 }), 2);
    expect(p.y).toBeCloseTo(0.4, 1); expect(Math.abs(p.x)).toBeLessThan(0.05);
  });
  ```

- [ ] **Step 2: Run it and see it fail**

  Run: `npx vitest run tests/unit/viewer-camera.test.ts`

  Expected: FAIL. The right-cover case gives x near 0, and the type check rejects the object cover.

- [ ] **Step 3: Implement `partPose`'s `Cover`, `setCover`, `cover()`, then the card placement, the CSS, Close and the parts.ts changes**

- [ ] **Step 4: Write the failing end-to-end tests** (`webgl`; rewrite the `parts.spec.ts` and `fullscreen.spec.ts` tests named in the global constraints)

  - **Wide page:** at 1280 × 800 on `arduino-uno-r3`, click the "USB chip" label on the model.
    - `#part-panel` is visible and inside `#stage .scene`.
    - Its right edge is 12 px ±2 from the scene's right edge, its width is ≤ 380, and its top is ≥ the canvas top.
    - `#watch` stays visible.
    - `__bxViewer.test.project({ part: 'usb-chip' }).x` is less than the card's left edge.
  - **Next, Previous, Close:** Next and Previous step through parts, as today. Close hides the card and returns focus to the label or "Show on board" button that opened it. Rewrite the old Back tests accordingly.
  - **Escape:** Escape with focus in the card closes it.
  - **Phone:** in a 390 × 844 context, after "Show on board" on the `usb-chip` row, the card sits under the stage (its top ≥ the stage's bottom − 1). The stage is ≤ 55% of the viewport height, and the card's heading is in the viewport.
  - **Full screen, wide:** at 1280, the card is a side card (same edges as the page check).
  - **Full screen, phone:** at 390, the card is a foot card.
  - **Escape order** (Review Focus 5): with the stage full screen at 1280 and focus in the card, the first Escape closes the card and keeps full screen. The second Escape leaves full screen.

- [ ] **Step 5: Run everything and see it pass**

  Run: `npm test && npm run check && npm run test:e2e`

  Expected: all pass.

- [ ] **Step 6: Check one board end to end**

  Run: `npm run board:check -- arduino-uno-r3`

  Expected: exit 0. In `model-part-1280-light.png`, the card is on the right and the part sits to its left.

- [ ] **Step 7: Commit**

  ```bash
  git add src/ tests/
  git commit -m "feat(stage): a picked part's card floats over the model, which keeps the part clear of it"
  ```

---

### Task 5: Pictures on the family tiles

**Files:**
- Modify: `src/data/families.json` (add `picture`), `src/content.config.ts` (schema), `src/components/home/FamilyTiles.astro`, `src/pages/index.astro` (pass `picture`), `package.json` (`"pictures:families": "node tools/family-pictures.mjs"`), `docs/recipes/README.md` (one line)
- Create: `tools/family-pictures.mjs`, `public/families/<family-id>-light.webp` and `public/families/<family-id>-dark.webp` (22 files)
- Test: `tests/unit/families.test.ts` (create), `tests/e2e/home.spec.ts`

**Interfaces:**
- Produces in the families schema: `picture: id.optional()`, a board id.
- Produces the values (spec 8), exactly: `arduino` `arduino-uno-r3`, `esp32` `esp32-devkitc-v4`, `raspberry-pi-pico` `raspberry-pi-pico`, `raspberry-pi` `raspberry-pi-5`, `stm32` `stm32-blue-pill`, `fpga` `tang-nano-20k`, `teensy` `teensy-4-0`, `esp8266` `nodemcu-esp8266`, `microbit` `microbit-v2`, `feather` `feather-rp2040`, `xiao` `xiao-esp32c3`.
- Produces `tools/family-pictures.mjs`:
  - It takes the board:check lock (`tools/board-lock.mjs`), builds, previews on a free port from 4330, and launches Chromium with the SwiftShader arguments `tools/board-check.mjs` uses.
  - For each family with a picture and each theme (light, dark), it opens `/boards/<picture>/?bxtest=1` with `reducedMotion: 'reduce'`. It waits until `__bxViewer.test.drawn() >= 0.03`, turns Labels off, hides the hints and screenshots the model at 480 × 300 px.
  - It re-encodes the image as WebP (quality about 0.8) in the page: `createImageBitmap` from the PNG, then `OffscreenCanvas.convertToBlob({ type: 'image/webp' })`.
  - It writes `public/families/<family-id>-<theme>.webp` and exits non-zero on any failure.
- Produces each tile: the two pictures, then `strong` (the name), then `em` "N boards" ("1 board" for one).
  - Each picture is `<img class="pic pic-<theme>" src="/families/<id>-<theme>.webp" width="240" height="150" loading="lazy" alt="">`.
  - The blurb leaves the tile; the family page still shows it. The colour bar goes.
  - CSS shows `.pic-dark` when the theme is dark and `.pic-light` otherwise, by the same selectors `tokens.css` uses: bare `:root` is dark, then `[data-theme='light']`, then `prefers-color-scheme: light` with no `data-theme`.
  - A family with no boards keeps its "Coming soon" tile with no picture.

- [ ] **Step 1: Write the failing tests**

  **`tests/unit/families.test.ts`:** for each family in `src/data/families.json` that has at least one board in `boards/*/board.json`:

  - `picture` is set, and the board `boards/<picture>/board.json` exists and lists that family.
  - Both `public/families/<id>-light.webp` and `-dark.webp` exist, and each is under 40 000 bytes.
  - All of these files together total under 500 000 bytes.

  **`tests/e2e/home.spec.ts`** (`desktop`, `phone`):

  - In "Start with the family you know", each of the 11 tiles has exactly one visible `img`, with `naturalWidth > 0`, whose `src` ends in `-light.webp` in the light theme and `-dark.webp` after the theme switch.
  - No tile contains the family's blurb text.
  - Every `img` on the page whose `src` contains `/families/` has `alt=""`.

- [ ] **Step 2: Run them and see them fail**

  Run: `npx vitest run tests/unit/families.test.ts && npx playwright test tests/e2e/home.spec.ts`

  Expected: FAIL, because there is no `picture` and no files yet.

- [ ] **Step 3: Implement the schema, data, tool, script, tiles and the README line**

  The line goes in `docs/recipes/README.md`: "After changing the model of a board pictured on a family tile (`picture` in `src/data/families.json`), or the viewer's look, run `npm run pictures:families` and commit the files it writes."

- [ ] **Step 4: Make the pictures**

  Run: `npm run pictures:families`

  Expected: exit 0, and 22 files in `public/families/`. Open two of them, `arduino-light.webp` and `raspberry-pi-dark.webp`, and check they show the whole board on the stage colour, with no labels and no hint.

- [ ] **Step 5: Run everything and see it pass**

  Run: `npm test && npm run check && npm run test:e2e`

  Expected: all pass.

- [ ] **Step 6: Commit**

  ```bash
  git add src/ tools/family-pictures.mjs public/families package.json docs/recipes/README.md tests/
  git commit -m "feat(home): each family tile shows one of our own 3D boards"
  ```

---

## After the last task

1. Run the final whole-branch review on the most capable model, with its one fix wave and a scoped re-review.
2. Check all 50 boards: run `npm run board:check -- <id>` one at a time for `arduino-uno-r3`, `esp32-devkitc-v4`, `nodemcu-esp8266`, `raspberry-pi-5` and `nucleo-f446re`, plus `npm run test:boards`.
3. Deploy as the global constraints say, and confirm that an anonymous request still gets the 302.

---

## Build record (added 2026-12-02, when the plan finished)

Built in commits a4a3b56..bd10bfb on first-build, then deployed (board-explorer-9k38qp96e, behind Vercel login). Every task had a task review; the whole branch had a final review, one fix wave and a scoped re-review, all clean. The last full end-to-end run: 548 passed, 0 failed.

**Rulings made while building** (each with what it costs if wrong):

- A part's "How it works" and "Sources (N)" rows appear only when they have content. Cost if wrong: none.
- The `openTo` unit test uses hand-made node objects. The plan wrongly said the repo has jsdom, and adding it would break "no new dependency". Cost if wrong: thinner unit coverage; the e2e tests cover it.
- Printing opens every row on the board page, not only the pins, because today every section prints in full. Cost if wrong: more paper.
- The picked part's label stays shown everywhere, the home page included. Cost if wrong: one home-page label may sit over a pin.
- The part card is hidden in print, and the Pinout drawing is centred clear of the card. Cost if wrong: none.
- **The community banner keeps its full fixed words above the stage.** The owner confirmed this on 2026-12-02 ("keep it"). On those 7 boards, on windows under about 900 px tall, the 360 px model floor wins and the colour key sits just below the first screen. The alternative is a one-line banner.
- The fix wave also took the cheap minors that touched the same lines: T1-6, T1-7, T3-4, T4-4, T5-1, T5-2 and T5-5. Cost if wrong: none.

**Deferred: small findings the final review triaged as "can wait".**

- **Tests and coverage:**
  - Thin `groupMarks` edge tests.
  - No unit test for the `li` path of `openTo`.
  - The "nothing lost" test skips bus roles, part facts and part numbers.
  - The print test does not check that "Show on board" is hidden. The `.kbtn` rule covers it.
  - `partPose` is untested for `below` and for both covers at once.
  - The test across the 748 px breakpoint checks the card's place, not the camera.
  - Uncommented or redundant test details:
    - the fullscreen.spec scroll offset of 120;
    - the lazy-load test leaning on a 150 px title block;
    - a redundant expectation in the Tab test.
  - The family test does not check families with no boards, or the exact pairs.
  - The home tile test hard-codes 11.
- **Behaviour:**
  - Watch out lost its list semantics.
  - `openTo` would open the first row of `#pins` or `#sources` if a link ever pointed there. None does.
  - An `h3` inside a part's summary flattens for some screen readers (Firefox). Do one manual check with NVDA and Firefox.
  - The kept picked label, or a focused label, can sit over a pin and take the pointer until focus moves.
  - The canvas height is not re-measured when something above the stage changes height on its own.
  - Clicking a link to the part already in the address jumps to the closed list row. This predates this plan.
- **Picture tool:**
  - A failed page is not closed.
  - The preview server's child process may outlive the tool, as with `board:check`.

### Follow-up: pictures on the board cards (2026-12-02)

The owner asked for this after plan 4; it fulfils spec 10.1 item 4 of the first design ("Each card shows a render of the real model"). Commits d0da1c3..84fe9c7, deployed as board-explorer-p9gmyb477 (behind login). The last full e2e run: 552 passed, 0 failed.

- **Supersedes the family-picture names above.** `tools/family-pictures.mjs`, `npm run pictures:families` and `public/families/` are gone. One picture per listed board now lives at `public/pictures/<board-id>-<theme>.webp` (720 × 450), made by `npm run pictures [-- <id>...]`. The family tiles reuse their board's picture.
- **Ruling:** one picture set, shared by cards and tiles, so the files are not stored twice. Cost if wrong: none.
- **Deferred minors:**
  - The picture tool does not close a failed page.
  - The Tab-order check looks only at the first card.
  - The "each card shows a picture" test is long and can time out under heavy load.

### Follow-up: thumbnails, not big pictures (2026-12-03)

The owner meant a small thumbnail, not a picture across the top that made every card taller. Each card has its colour stripe back (`Card.mask` is used again), then a 96 px thumbnail of the same picture, zoomed 1.3× to trim the margin, then the name and line. The thumbnail is still a link that Tab skips, and it is still lazy-loaded.

Same day, after seeing both: the owner preferred the big picture, but with the colour stripe. Each card now has the stripe down its left side and, beside it, the full-width picture with the name and line under it. The thumbnail styles are gone.

Then "slightly smaller": the card shows the picture at 9:5 instead of 8:5 (object-fit: cover, anchored 90% down). The trim is mostly the empty space above the board. The tightest board, Basys 3, keeps 8 px below it.

Still "quite large": the picture now sits in a band 140 px tall, on --stage (the colour the pictures are drawn on), so a board shows at about 70% of the card-wide size and the band's sides blend in.
