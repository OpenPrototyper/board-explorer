# Board Explorer: design

Date: 2026-11-24
Status: draft for the owner's approval
Size: a project (several build phases: site, 3D viewer, three boards)

## 1. What this is and why

Board Explorer is a public reference website at **boardexplorer.dev**. You open a development
board and get a 3D model you can turn around and click. Every pin is colour-coded by what it
does, every part is explained in plain words, and every fact links to the vendor document it
came from.

It is for **beginners and very visual learners first**. It also has to work as a quick reference
for someone in the middle of a project who needs one pin or one limit.

The owner's own words on the point of it: "the point of this is mainly the color, 3d model,
meant for very visual learners", and "extremely informative with links to the original source
or datasheet url". On the 3D model: "thats the wow factor of this website".

## 2. Goals

1. A board page whose stage **opens on the interactive 3D model**. Rotate, zoom, click a part.
   Two more views on the same stage: **Pinout** (the model snapped flat, a labelled pill beside
   every pin) and **Underside**. The stage can go **full screen** for people who just want to
   play with the model, and pointing at a pin brings up a **pop-up** that says what it is.
2. **One colour key for every board.** Pins can be lit up by colour. Two warnings sit on top of
   the colours: Careful, and Do not use.
3. **Every fact carries a source.** Where vendor documents disagree, the page shows both.
4. A **light and dark theme** with a switch, and pages that are **usable on a phone**.
5. **Family-first browsing** (Arduino, ESP32, Raspberry Pi Pico, ...) with filters behind it
   (maker, chip, core such as ARM Cortex, shape, capabilities).
6. A **generated datasheet** for every board: a plain black-on-white, tables-only view built
   from the same data, reached from a "View generated datasheet" button.
7. **Adding a board means adding data files**, and now and then one new shape builder. Nobody
   edits viewer code to add a board.
8. First boards: **ESP32-DevKitC V4**, **Arduino Uno R3**, **Tang Nano 20K**.
9. Runs on the owner's own machine for now, built so that it can be published to
   boardexplorer.dev unchanged once the owner decides it is useful enough.

## 3. Not in the first release

- Publishing. The owner will make the repository public, reserve the domain and publish when
  the site is in a useful state. Nothing in this build goes on the public internet.
- Buying links, prices, tutorials. (Owner: add these only once the core pages exist.)
- Accounts, comments, in-browser board submission.
- Board comparison, constraint-file export, cross-board pin search, embed mode, importing
  vendor CAD or glTF models. These are in the handoff brief as later features.
- Translations.

## 4. What would make it a failure even if it works

- A number on a page with no source behind it.
- A conflict between sources resolved silently.
- Meaning carried by colour alone.
- A board page that is useless without WebGL.
- Vendor logos, photos or CAD files redistributed without checking the licence.
- A new board that needs viewer code changed (beyond adding a shape builder).
- Drifting into a tutorial site.

## 5. Constraints

- A static site: no server, no database. For now it runs from a local preview on the build
  machine, bound to 127.0.0.1 and opened from the owner's laptop through an SSH tunnel. Later
  it must run from any static host with HTTPS (.dev requires HTTPS) without changes.
- WebGL may be missing or slow. The page must still give the pinout, pins, parts and sources.
- Phones down to 360 px wide, touch input. Interactive targets at least 44 px.
- Text contrast at least 4.5:1 in both themes. The colour key must stay distinguishable for
  colour-blind readers in any pairing (see section 9).
- `prefers-reduced-motion` turns off the idle spin, camera easing and LED animation.
- Facts come from primary sources only: the board or chip maker's own documents and code.
- The site's own models are measured drawings. Their accuracy is stated on the page.

## 6. What exists already

| Thing | Where | Use |
|---|---|---|
| Working 3D prototype, Tang Nano 20K | `tang-nano-20k-reference.html` (owner's laptop folder, to be copied into the repo) | Source of truth for viewer behaviour |
| Handoff brief | `BOARD_EXPLORER_HANDOFF.md` (same folder) | Coordinate system, data schema, viewer structure, known limits and gotchas, research method |
| Approved mockup | Design canvas, page "D Board Explorer": https://claude.ai/artifact/Vfa578NqVsFvGdGQFyu497 . Source copies in `reference/mockup/` (canvas-format files, for reading, not for reuse as code) | Layout, theme tokens, colour key, copy tone, phone layout, and how the stage behaves: opens in 3D with a slow turn, a "Drag to turn" hint, view switch, colour key |
| Verified sources and facts | `research/board-sources.json` | 47 source links, 45 twice-checked facts, 28 conflicts, for the three first boards |

The mockup is the reference for how pages look. The prototype is the reference for how the
viewer behaves. Where they differ on the stage, this document decides.

## 7. Approaches considered for the build

1. **Astro static site, three.js viewer as a client island.** Each page is HTML generated from
   the board's data file at build time. The viewer loads only where it is needed.
2. Plain Vite + TypeScript with hand-written page generation (the handoff brief's suggestion).
   Fewest dependencies, but routing, templates and data validation would be rebuilt by hand.
3. Next.js on Vercel. Leaves room for accounts or an API, but ships a React app to render
   pages that are almost all static text and tables.

A single-page app was ruled out: a reference site lives on people searching for
"<board> pinout" and landing on a page that already contains the answer.

**Picked: 1.** This is my call; the owner left the how to me. Reasons: full content without
JavaScript or WebGL, the datasheet view falls out of the same data, and board files are
schema-checked at build time. The three.js work is the same in all three.

## 8. What the owner decided

Recorded as they decided it:

- Name and domain: Board Explorer, boardexplorer.dev.
- Look: the combination of the "Workbench" and "Pinout poster" directions (mockup page D), with
  a light/dark switch, usable on a phone. Verdict on the mockup: "this is beatiful yes D is the
  direction".
- **The 3D model is the default view** of the stage. Confirmed on the mockup: "Yes, that is
  the default view I had in mind."
- **Full screen and pin pop-ups.** "the ability to make it full screen and have like the
  pop-ups of the pin if they were highlighting over it like we did in the past, for those that
  are very visual and just want to mess around with it." (The prototype shows a pop-up when
  the pointer is over a header pad.)
- **Local for now.** "lets keep everything local for now. once its in a state that is useful
  ill make it public." The owner reserves the domain and publishes at that point.
- **Licence**: no decision yet. The owner is not making money from the site and wants nothing
  on it to be a problem for anyone whose images, files or documents are used.
- The owner has a Tang Nano 20K and a multimeter, so the pin 25 and 26 question (section 12)
  can be settled by test.
- The plain datasheet look is not the main look. It is kept as the "View generated datasheet"
  option.
- Audience: beginners first; also a quick reference.
- Categories: family first, filters behind it. ARM Cortex is a filter, not a shelf.
- Board page content: key facts, 3D model, pin table, limits, parts list, traps, numbered
  sources. No buying links or tutorials until the core pages exist.
- Sources are tracked so links never have to be looked up again.
- First stress tests of the template: an ESP32 board and an Arduino board.

## 9. Calls I made (the owner has not confirmed these)

| Call | Why |
|---|---|
| Colour key of five colours plus two warnings (table below) | Checked by computation: no larger set stays distinguishable for colour-blind readers when any two colours can sit side by side, in both themes |
| I2C, SPI and Serial share one "Bus" colour; the pill names the bus | Same reason |
| PWM is shown as a "~" mark on the pin, not a sixth colour | It is what the Uno prints, and the PWM colour tried was too close to Ground grey |
| The theme follows the visitor's device setting; the switch overrides it and is remembered | Nobody gets a theme they did not choose |
| Typefaces: Sono for headings, Atkinson Hyperlegible Next for text, Atkinson Hyperlegible Mono for pin names | Pin names are full of look-alike characters (IO0, D1, I2C); these faces keep them apart |
| Pin names follow the vendor's pin table; where the board prints something else, the page says so | The ESP32 board prints "34", Espressif's table says "IO34" |
| Selecting a part swaps the panel beside the stage to that part's detail (section 11.3) | Keeps the prototype's teaching content inside the new layout |
| Astro, current three.js, boards as JSON files | Section 7 |
| Nothing from a vendor is copied onto the site: no photos, logos, drawings or CAD files. The site shows its own models and drawings, states facts, and links to the vendor's documents | This is what keeps the owner's wish in section 8 true whatever licence is chosen later |
| Licence to propose when the owner publishes: MIT for code, Creative Commons Attribution-ShareAlike 4.0 for board data | Arduino's board file, which the Uno model is measured from, is share-alike (section 13) |
| Testing on a real phone waits until the site is published. Until then, touch is tested with the browser's device emulation on the owner's laptop | The local preview is reachable only from the laptop |

Colour key:

| Meaning | Colour | Label ink | Form |
|---|---|---|---|
| Power | `#AA3A38` | white | filled |
| Ground | `#8A96AB` | dark | filled |
| Digital | `#5E9F6D` | dark | filled |
| Analog in | `#ED6300` | dark | filled |
| Bus (I2C, SPI, Serial) | `#0956C8` | white | filled, bus named on the label |
| Careful | `#FFD43B` | dark | a ring on top of the pin's own colour, plus a warning icon where there is room |
| Do not use | none | theme ink | dashed outline, name struck through |
| Reset and other control pins | none | theme ink | plain outline |

Theme tokens (dark / light): page `#0B1322` / `#FFFFFF`; panel `#111C31` / `#F1F4F8`; stage
`#16233B` / `#E3E9F1`; text `#E9EDF5` / `#14213D`; secondary text `#C9D3E6` / `#33415C`; muted
`#A3B3CD` / `#47546B`; lines `#2B3B5E` / `#CBD3DF`; headings and primary buttons `#F4EFB6` /
`#14213D`; links `#8CCBFF` / `#1A4FB8`. The colour key is the same in both themes.

## 10. Pages

| URL | Page |
|---|---|
| `/` | Home |
| `/boards/<id>/` | Board page. `#<part-id>` selects a part. `?view=pinout` and `?view=underside` open that view |
| `/boards/<id>/datasheet/` | Generated datasheet, printable |
| `/families/<id>/`, `/makers/<id>/` | Lists of boards in a family or from a maker |
| `/add-a-board/` | How to research, model and contribute a board |

Every page has the same header: wordmark, Boards, Families, Colour key, Add a board, theme
switch. On a phone the header wraps onto more lines.

### 10.1 Home

In this order, as in the mockup:

1. Headline "What's on your board?", one sentence of explanation, a search box ("Type the name
   printed on your board"), and quick links to a few boards.
2. A live stage showing one featured board in 3D with the colour key under it.
3. "Start with the family you know": one tile per family.
4. "Or narrow it down": filter buttons and board cards. Each card shows a render of the real
   model, the board's name, maker and three short facts.
5. "One colour key for every board": each colour and warning with a one-line meaning.
6. "Every fact links to its source", including the pointer to the generated datasheet.

Search and filters run in the browser over a small index built with the site. Search matches
board name, maker, main chip and listed aliases.

### 10.2 Board page

In this order, as in the mockup:

1. Path (Boards / family / board), name, maker, a two-line summary, a row of key facts, and
   two actions: **View generated datasheet** and **Print this pinout**.
2. The **stage** (section 11) beside **Watch out**. On a phone the stage comes first.
3. **Every pin**: one list per header. Each row has the pin's position, its name pill, tags
   and a short note.
4. **Parts on the board**: each part with a plain description.
5. **Sources**: numbered, with the date they were last checked and a note on model accuracy.

Watch out items each carry the colour or warning they are about, a short explanation with
sources, and a **Show on board** button that lights the pins concerned and brings the stage
back into view.

### 10.3 Generated datasheet

Black on white, tables only: title block, features, limits (absolute maximum, recommended,
and what a pin can drive, each as MIN / TYP / MAX / UNIT with a source), pin functions per
header, parts with part numbers, **where sources disagree**, numbered sources. It has a print
stylesheet. It is built from the same data file as the visual page, so the two cannot drift.

## 11. The stage

### 11.1 Views

- **3D, the default.** The model sits in a three-quarter view and turns slowly until the
  visitor touches it or picks a colour. A small "Drag to turn" hint sits in the corner of the
  stage until then. Drag rotates, scroll or pinch zooms, click selects a part. Parts carry
  floating labels that hide when they would overlap. The mockup's 3D board is a stand-in made
  of CSS boxes; it shows the intended opening pose, motion and controls, not the real model.
- **Pinout.** The camera moves to a straight top view and a pill with each pin's name appears
  beside its pad, coloured by the key. This is the view that prints.
- **Underside.** The camera swings round a short end of the board, as in the prototype.

Moving between views is a camera move on the same model, not a page change.

### 11.2 Colour key on the stage

A row of buttons under the stage, one per colour and warning used on this board. Pressing one
dims every pad, pill and pin-list row that is not in that group. Pressing it again clears it.

### 11.3 Selecting a part

Click a part in 3D, click its label, or pick it from Parts on the board. The camera flies to
it, it glows, the header pads that carry its signals light up, and the panel beside the stage
changes from Watch out to that part: what it is, a fact table, the pins it uses, how it
works, anything to copy, one thing to try, and its sources. A Back control returns to Watch
out. Previous and Next step through parts in learning order, as in the prototype.

On a phone the board and the selected part's text must both be visible without scrolling back
and forth. How that is laid out is left to the builder.

### 11.4 When 3D is not available

The stage shows a flat pinout drawing generated from the board's data: the board outline, its
main parts, every pad in its key colour and every pin's pill. The same drawing is used for
printing and for the first paint before the 3D model loads. Everything else on the page works
as normal.

### 11.5 Touch

One finger on the model rotates it. The stage is never so tall that there is no page left to
scroll by. The handoff brief notes the prototype has not been tried on a real touch device.
The local preview is reachable only from the owner's laptop, so until the site is published
touch is tested with the browser's device emulation. A test on a real phone is the first
thing to do once a public preview exists, and touch handling should be expected to need
changes then.

### 11.6 Full screen

Every stage has a Full screen control. The stage then fills the window: the model, the view
switch, the colour key, the Pin names switch and the theme switch stay; the rest of the page
is hidden. Selecting a part shows its detail as a card over the stage instead of beside it.
Escape, or the same control, returns to the page at the same place. The home page stage has
it too. This is the mode for someone who wants to play with the board and nothing else.

### 11.7 Pin pop-ups

Pointing at a pad or a pin (or tapping it on a touch screen) shows a small pop-up beside it:
the pin's name, the number used in code, its colour and what that means, its other functions
as tags, its warning if it has one, and anything else on the board wired to it. It works in
all three views and in full screen. Activating the pop-up jumps to that pin's row in Every
pin. With the keyboard, pads can be reached in header order and show the same pop-up.

## 12. Board data

One folder per board, holding its data file and its research notes. The data file extends
the schema in the handoff brief (section 4 there). Additions:

- **Identity**: families, maker, variant shown, summary, aliases for search, filter values
  (logic level, wireless, shape, core, board type, runs Linux).
- **Appearance**: solder-mask, silkscreen and pad colours; outline as a rounded rectangle or
  a polygon, with mounting holes.
- **Headers**: any number, any pin count, either axis, single or double row, male, female or
  castellated. Each header has the vendor's name for it (J2, J3).
- **Pins**: position on the header; name from the vendor's pin table; printed label where it
  differs; the number used in code; category (power, ground, digital, analog in, bus, control);
  buses with role and whether it is a core default; tags (touch, DAC, input only, PWM);
  warning (careful or do not use) with the reason; a short note; sources.
- **Watch out items**: title, text, the pins concerned, sources.
- **Limits**: rows of parameter, min, typ, max, unit, source, note; grouped as absolute
  maximum, recommended, and pin drive.
- **Parts**: as in the brief, plus the teaching text from section 11.3.
- **Sources**: key, label, publisher, URL, kind. **Conflicts**: topic, what each source says,
  which one the page follows. **Checked on** date. **Model accuracy** note.

Rules checked at build time:

- Every source key used anywhere resolves. Every fact that shows a number has a source.
- Every pin on a header has a category. Part ids are unique and URL-safe.
- Every reference between parts, pins, headers and groups resolves.
- Counts stated in text fields that the page derives (pins per header, total pins) come from
  the data, not from typed numbers.

`research/board-sources.json` is the starting material for the three first boards. Each
board's own data file becomes the home of its sources once written.

Known open items in that research:

- Tang Nano 20K: Sipeed's documents disagree on which header positions carry FPGA pins 25
  and 26. Needs a decision when that board is migrated.
- Arduino Uno R3: the "6 to 20 V" input range appears only on Arduino's store page; their
  datasheet gives 7 to 12 V with 20 V as the absolute maximum. Show the conflict.
- ESP32-DevKitC V4: the six flash pins are listed as GPIO6 to 11 in the user guide but are
  not connected to the chip on the ESP32-WROOM-32E module. Show the conflict.

## 13. The viewer

Port the prototype to the current three.js as ES modules, get a Tang Nano 20K that matches
the prototype, then generalise. The handoff brief, sections 5 to 8, describes the structure
and the limits to remove. In short:

- Headers, connector sizes and rotation, board outline, mask and LED colours all come from
  data. No board-specific constants in viewer code.
- Runtime state is kept out of the data objects.
- New shape builders are needed for the first boards: shielded radio module with antenna,
  micro-USB, tactile buttons and male pin headers (ESP32-DevKitC); USB-B, barrel jack, socketed
  DIP chip, female headers, electrolytic capacitors, crystal, 2x3 pin header (Uno R3).
- New behaviour compared with the prototype: 3D is the opening view with an idle turn;
  the Pinout view with a pill per pin; the colour-key dimming; pads coloured by pin category;
  the Careful ring and Do not use style on pads.
- The highlight colour and all stage colours are read from the same theme tokens as the page.

Part positions come from the vendor's own CAD or drawings where they exist (Arduino publishes
the Uno's board file; Espressif publishes a dimension drawing and layout), otherwise from the
measuring method in the brief, section 9.

Licences of those vendor files, as far as checked on 2026-11-24:

- Arduino states on the Uno R3 schematic and pinout PDFs that the hardware is licensed under
  Creative Commons Attribution-ShareAlike 4.0. Positions read from Arduino's board file are
  used with attribution, and the Uno's data file follows whatever the owner decides in
  section 17, question 2. No Arduino file is copied into the site.
- Espressif's drawings and schematic carry no open licence that was found. Dimensions are
  read from them as facts; the drawings themselves are linked, never copied.
- Sipeed's files: not checked yet. Check before the Tang Nano 20K is migrated.

Each board's research notes record the licence of every vendor file used for its model.

## 14. Voice

- Plain words, sentence case. A term a beginner may not know is explained where it first
  appears ("a level shifter (a small adapter that drops 5 V signals to 3.3 V)").
- One name per thing across the site.
- Warnings say what happens and what to do, not just that something is dangerous.
- Text states only what a source supports.

## 15. Checks

- Data validation on every build (section 12).
- A headless render of every board: default 3D view, Pinout, Underside, one selected part,
  phone width in the other theme. No page or console errors. Visual regression on these.
- Every part with geometry can be clicked from its own side's camera preset.
- Full screen, and a pin pop-up on at least one pad per header, exercised in that render.
- Pages checked at 360, 390, 768 and 1280 px for sideways overflow, in both themes.
- Automated accessibility checks on each page type.
- A scheduled link check on every source URL, reported, not blocking.
- The colour key re-checked for colour-blind separation if a colour is ever changed.

## 16. Left to the builder

- File layout, component breakdown, naming.
- Library choices beyond Astro and three.js (schema validation, tests, search index).
- How the flat pinout drawing is generated.
- The phone layout for a selected part.
- CI provider and the exact test tooling.
- Order of work, as long as the state the owner can call useful has: home, family and maker
  lists, the three boards with 3D as the default view, full screen, pin pop-ups, generated
  datasheets, the Add a board guide, both themes, phone layout.
- How the links that only make sense once the site is public (source code, contributing) read
  while it is local.

## 17. What a reviewer asked, and the answers

A reviewer read this document as someone who has to plan the build from it and raised three
questions. The owner answered them on 2026-11-24.

1. **Hosting, repository and domain.** Local only for now. The owner makes it public, reserves
   the domain and publishes later (section 8). The build therefore sets up no hosting.
2. **Licence.** Not decided; not needed while the project is local. Section 9 records the rule
   that keeps the site safe meanwhile (nothing from a vendor is copied onto it) and the
   licence to propose at publication.
3. **Tang Nano 20K, FPGA pins 25 and 26.** Sipeed's schematics and pin diagram put pin 25
   before pin 26 on header J6; the numbers printed on the board put 26 before 25. Both are
   Sipeed's own, across board revisions 3920 to 3923, so documents cannot settle it. The owner
   has the board and a multimeter and will test when that board is migrated. The test: load a
   design that drives FPGA pin 25 high and pin 26 low, then measure the two header pins. The
   builder prepares that design. Until tested, the page shows both orders and says so.

Still open for the owner: the calls in section 9, if any of them is wrong.

## 18. The catalogue of 40 boards (added 2026-11-24, later the same day)

### 18.1 What the owner decided after the first design

- **Deploy.** The site goes to the owner's Vercel account (`aimarket`, Hobby plan) straight
  from this folder, with no GitHub repository for now. First deploy when plan 1 is finished,
  then again after every board. This replaces "everything stays local" in sections 5 and 8.
  Until the owner says otherwise the whole site sits behind Vercel Authentication with the
  "All Deployments" scope, so only the owner's Vercel login opens it.
- **Forty boards.** The ranked list in `research/board-queue.json` is the queue. One commit
  per board, one deploy per board.
- **Templates first.** Boards are grouped into categories that share a maker's documents.
  Each category gets a written, repeatable recipe before any of its boards is built.
- **The gate.** No board beyond `esp32-devkitc-v4` is built until the recipes exist, the
  owner has approved them, and the owner has switched the session's model to Opus.
- **Community boards.** Clone designs with no single maker are included, with a highlighted
  banner at the top of the page, and sources as on every other page.

### 18.2 Categories

A category is a group of boards whose facts come from the same place in the same form. Each
has a research map in `research/scouting/<category>.json` (every source opened and confirmed
on the day it was written) and a recipe in `docs/recipes/`. The two mixed categories have one
recipe per maker; `research/board-queue.json` names the recipe for every board.
`docs/recipes/README.md` is the part every board shares.

| Category | Boards come from | What they share |
|---|---|---|
| `arduino-classic` | Arduino: Uno R3, Nano, Mega 2560, Leonardo, Due | Docs page data, Eagle board file, AVR or SAM core |
| `arduino-modern` | Arduino: Uno R4, Nano ESP32, Nano 33 BLE, Nano Every, MKR WiFi 1010, Pro Mini | Same docs pages, newer cores and CAD formats |
| `espressif` | Espressif dev kits: DevKitC V4, S3, C3, C6 | User guide, schematic, dimension drawing, module datasheet |
| `rpi-pico` | Raspberry Pi Pico, Pico W, Pico 2, Pico 2 W | Datasheet with drawing, design files, pico-sdk board headers |
| `rpi-computers` | Raspberry Pi 5, 4 Model B, Zero 2 W | Mechanical drawings, DXF or STEP, the 40-pin header |
| `strong-makers-a` | micro:bit V2; Teensy 4.0 and 4.1; Nucleo-64 F401RE and F446RE | One short recipe per maker |
| `strong-makers-b` | Adafruit Feathers; Seeed XIAO; Sipeed Tang Nano 9K and 20K; Digilent Basys 3 | One short recipe per maker |
| `partial-makers` | LOLIN D1 Mini, ESP32-CAM, Pro Micro, LILYGO T-Display, Heltec LoRa 32, WeAct Black Pill | Maker gives a schematic and pin map; the rest comes from the chip maker |
| `community-clones` | ESP32 DevKit V1, NodeMCU, Blue Pill, ESP32-C3 SuperMini, ESP-01, Digispark | No single maker; chip maker's documents plus the open design they copy |

### 18.3 One page per board a person would search by name

A list entry that names two boards (Pico and Pico W, Teensy 4.0 and 4.1) becomes two pages.
The second is a derived build: it starts from the first board's file, keeps what is the
same, and re-checks every pin and part that differs against its own sources. A board is
modelled as it is sold under the page's name: fitted headers are drawn, and a board sold
with bare holes is drawn with bare holes. Footprints the maker leaves empty are left out.
Where revisions differ, the page models the one on sale now, names it in `variant`, and
records the others under "Where sources disagree".

### 18.4 Additions to the board data format

The format of section 12 grows so that every board on the list can be written down without
bending the truth. All additions are optional; a board that does not need one leaves it out.

**Headers**

- `rows`: 1 or 2 (default 1). For 2: `rowPitch` (default: same as `pitch`), `rowStep` (+1 or
  -1: which way the second row lies along the other axis) and `order`: `zigzag` (pin 2 sits
  across from pin 1, the usual numbering) or `by-row` (the first half of the pins is row 1,
  the second half row 2, as on a Pmod).
- `style`, one of: `male-down`, `male-up`, `male-both` (pins stick out of both faces),
  `female-up`, `female-side`, `male-side` (right-angle pins lying on the board, pointing past
  the nearest edge), `castellated`, `holes` (plated holes, nothing fitted), `edge`
  (card-edge contacts), `smt-pad` (flat signal pads), `socket` (pins inside a shrouded
  wire-to-board connector).
- `face`: `top` (default) or `bottom`.
- `firstNumber` (a whole number, 1 or more; default 1): the number shown for the header's first pin,
  counting up from there in the pin list, the datasheet and the drawing. The Pico's 40 castellated pins
  are two one-row headers, numbered from 1 and from 21.
- A pin may carry `span` (default 1): how many pitch steps its contact covers. Only on
  single-row headers. The micro:bit's large rings use it.
- Position of a pin, counting from `origin` in the direction of `step`: on a single row,
  `pitch` times (the spans of the pins before it, plus half of its own span minus a half).
  On two rows with `zigzag`, pin number n (from 0) is at step `floor(n / 2)` in row
  `n mod 2`; with `by-row` and k pins per row, at step `n mod k` in row `floor(n / k)`.

**Pins**

- `category` gains `nc`: a position that is not connected. Drawn and labelled like a control
  pin, with the label "Not connected".
- Bus kinds gain `can`, `i2s`, `usb` and `debug` (SWD or JTAG). They share the Bus colour
  and are named on the label, like the others.
- Tags gain `interrupt` and `5v-tolerant`.

**Board**

- `provenance`: `maker` (default) or `community`, with `provenanceNote` (required for
  `community`): one or two sentences on what differs between factories.
- `holes`: mounting holes as `{ x, z, d }`.
- `filters.wireless` gains `lora` and `802154`; `filters.shape` gains `feather`, `nano` and
  `pmod`.

**Shapes**

- `kind` must be one of the shape library's names (18.6). An unknown kind fails the build.
- `face`: `top` (default) or `bottom`.
- `w` is the size along x and `d` the size along z before turning. `rot` turns the shape
  about the vertical axis in steps a builder can check: 0 points the shape's front (a
  socket's opening, the end a cable enters) toward +x, 90 toward +z, 180 toward -x, 270
  toward -z. Shapes without a front ignore it apart from swapping `w` and `d`.

**Coordinates, for every board:** the origin is the centre of the outline's bounding box;
x runs along the main pin rows; the -x end is the top of the flat drawing and +z is its left
side. The top of the flat drawing matches the top of the maker's own pinout picture where
one exists; otherwise the USB or power end is at the top.

**More checks at build time:** every `sharedWith` and every part's `pins` resolve; a fact or
card fact of the form "N pins" equals the number of pins on the headers; the folder name
equals the board's `id`; `rows: 2` has an even number of pins; `span` appears only on single
rows; a `community` board has a `provenanceNote`.

### 18.5 The flat pinout for every header arrangement

The flat drawing keeps the board to scale with every pad coloured. A header's name pills sit
beside it, in line with the pads, when it is a single row along x with no other header
between it and the board's edge. Every other header (two rows, a row across the board's end,
an edge connector, an inner row, pads on the underside) is outlined and titled on the board
and drawn again under it as a callout: a strip with that title and the pills in pin order,
odd pins on the left and even pins on the right for two rows. The 3D view needs none of
this: every pad is where it is on the board, and pointing at it shows the pop-up.

### 18.6 The shape library

Board files choose part shapes from this list and no other. The viewer has one builder per
name; each is drawn from `w`, `d`, `h`, `rot` and `face`.

- Sockets: `usb-micro`, `usb-mini`, `usb-b`, `usb-c`, `usb-a`, `usb-a-stack`, `barrel-jack`,
  `hdmi`, `hdmi-mini`, `hdmi-micro`, `rj45`, `audio-jack`, `microsd`, `fpc` (flat-cable
  connector), `jst` (small shrouded wire socket), `ufl`, `sma`, `vga`, `jumper` (two pins
  with a shunt).
- Chips and modules: `chip` (flat package, no visible legs), `chip-leaded` (legs on four
  sides), `chip-soic` (legs on two sides, including small three- and five-leg parts),
  `chip-dip` (through-hole chip in a socket), `chip-lid` (chip with a metal lid), `module`
  (radio module's own small board), `can` (metal shield), `antenna` (printed antenna area),
  `regulator` (three legs and a tab).
- Small parts: `crystal` (metal can), `crystal-smd`, `capacitor-can` (upright cylinder),
  `capacitor`, `inductor`, `diode`, `fuse`.
- Things you touch, see or hear: `button`, `button-side`, `switch` (slide switch), `led`,
  `led-rgb`, `display`, `seven-segment`, `speaker`, `microphone`, `camera`, `pad` (bare
  touch or test pad).
- `box`: a plain block for anything the list does not cover. The board's README must say
  why it was needed.

A `seven-segment` shape may say how many digits it shows with `digits`, a whole number from
1 (the Basys 3's display has 4). Without it, the viewer counts as many as the shape's size
holds. No other shape takes `digits`.

### 18.7 Community boards

A board with `provenance: community` shows a highlighted banner under its title, with a
warning icon and these words, followed by its `provenanceNote`: "Community design. No single
maker stands behind this board. Factories copy it and change it, so the board in your hand
may differ from this page. Every fact here still links to where it came from." Its card on
the home and family pages carries the label "Community design", and so does its generated
datasheet. A fact that varies between factories is given a Careful warning that says so.

### 18.8 Recipes, tools and what "done" means for a board

- A board is built by following `docs/recipes/README.md` and its category's recipe, starting
  from that board's entry in the research map. Open questions the research raised are
  answered in the recipe, so a builder does not have to decide them again.
- Position tools under `tools/` read a maker's board file or drawing and print part centres,
  footprint sizes and face in the site's coordinates, so nobody converts axes by hand.
- `npm run board:check -- <id>` validates one board, builds its pages and saves screenshots
  of both themes at desktop and phone width.
- A board is done when: its data file passes validation; every fact was confirmed by a second
  reader working from the sources alone; the checks above pass; its README records sources,
  measurements, estimates and licence notes; and it is one commit. A board that cannot reach
  that state is parked with a note in the queue and not published.

### 18.9 Order of work

1. Plan 1 (site foundation, with the ESP32-DevKitC V4) finishes and is deployed.
2. Plan 1b: the additions in 18.4, 18.5 and 18.7, and the tools in 18.8.
3. Plan 2: the 3D viewer with the whole shape library of 18.6.
4. The gate of 18.1.
5. Plan 3: one pilot board per recipe, then the rest of each category in parallel.
