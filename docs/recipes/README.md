# How a board is built

This is the part of the recipe every board shares. Read it first, then the recipe for your
board's category (`docs/recipes/<category>.md`), then your board's entry in the research map
(`research/scouting/<category>.json`). The design behind all of it is section 18 of
`docs/superpowers/specs/2026-11-24-board-explorer-design.md`.

One board is one folder and one commit:

```
boards/<id>/board.json     the page, as data (schema: src/schema/board.ts)
boards/<id>/research.json  every source and fact, with the quote that proves it
boards/<id>/README.md      how positions were measured, what is an estimate, licence notes
```

`boards/esp32-devkitc-v4/` is the worked example. When a rule here is unclear, do what that
folder does.

## 1. Rules that never bend

1. **Primary sources only.** The board maker's and the chip maker's own documents, files and
   code. Never a blog, a forum post, a shop listing by a reseller, or someone else's pinout
   picture. A community board (section 9) is the one case where a widely copied open design
   counts, and the recipe names it.
2. **Every fact has a source and a quote.** If you cannot find the sentence, table cell or
   line of code that says it, the fact is not on the page. Leave it out and list it in the
   README under "Left out".
3. **Never guess a pin.** A wrong pin function costs a beginner a board. If two sources
   disagree, the page follows the one the recipe ranks higher and shows the disagreement
   under "Where sources disagree". Where the recipe ranks nothing, these defaults decide:
   - pin numbers, default bus pins, PWM and interrupt pins: the maker's code (core or SDK
     pin file) beats any PDF or printed mark;
   - part numbers: the bill of materials or schematic of the revision modelled beats prose;
   - limits: the safer value wins (the lower current, the narrower voltage range), and the
     other goes under "Where sources disagree";
   - anything else: the newer dated document.
   A source a script cannot open (a shop page that refuses requests) is used only where it was
   opened and quoted, and then only in a "Where sources disagree" entry, never in a limits row.
4. **Nothing from a maker is copied into the repository:** no photos, logos, drawings, CAD
   or PDF files. Download them only to your scratch directory, read facts and numbers from
   them, and link to them.
5. **Estimates are labelled.** A height or size no source gives may be estimated, and the
   README says so for that value. Positions of pins are never estimated.
6. **Stay in your folder.** Change only `boards/<id>/`. If the schema, a tool, a shape or the
   site seems wrong or missing something, stop and report it. Do not work around it.

## 2. Coordinates

- Millimetres. The origin is the centre of the board outline's bounding box.
- `x` runs along the main pin rows. `z` runs across them. Height is up from the top face.
- The `-x` end is the top of the flat drawing and `+z` is its left side. Put the end that is
  at the top of the maker's own pinout picture at `-x`. With no such picture, put the USB or
  power end at `-x`.
- Never convert axes by hand. The position tools (section 6) take the maker's file and the
  edge of the maker's view that should become the top, and print site coordinates.
- Mirror check, every time: after the first render, pin 1 of each header and the USB socket
  must be on the same side as in the maker's picture. A mirrored board passes every
  automatic check.

## 3. Research first: `research.json`

Do all the research before writing the page. The file has the shape of one board's entry in
`research/board-sources.json`:

- `sources`: key, label, publisher, url, kind, what it covers, and a note that the link
  opened today. Keys are lowercase words joined by hyphens and are reused in `board.json`.
- `facts`: one entry per claim the page will make, each with an id, the claim in one
  sentence, the source key, where in the source it is (page, table, section, line), and the
  quote.
- `conflictsBetweenSources`: what each source says and which one the page follows.
- `alsoWorthKnowing`: true, sourced things that did not fit the page.

Cover, in this order: identity and the exact variant; every header pin in order; default bus
pins and pin numbers used in code; limits; the parts a person can see; geometry; licences of
the files you read.

## 4. Writing `board.json`

Follow the schema and the worked example. The decisions below are the ones builders get
wrong when left alone.

**Identity.** `id` is the folder name. `name` is the maker's product name. `variant` is the
exact version modelled (part number, revision). `aliases` are the other names people type
into a search box. `cardFacts` are three short facts for the catalogue card; `facts` are the
chips under the title, each with a source. Model the board as it is sold under this name:
fitted headers are drawn, bare holes are `holes`, and footprints the maker leaves empty are
left out.

**Pins.** One entry per header position, in the maker's order, starting at pin 1. When the
maker numbers a row from another number (the Pico's right row is 21 to 40), set the header's
`firstNumber` (`firstNumber: 21`) instead of renumbering anything.

**Checks the validator enforces** (so write them right the first time): `rot` is 0, 90, 180 or
270; every size, pitch and row pitch is more than zero; a pin name fits in 9 characters, or it
is drawn too small to read (put the rest in `functions` or the note); a part with `overhang`
must still touch the board; citations `{key}` work only in sentences, never in `cardFacts`,
watch-out titles, part fact names, conflict topics or limit cells; `order`, `rowPitch` and
`rowStep` only on a header with `rows: 2`. Underside header labels get "(underside)" added on
the drawing, so keep those labels short ("Host", not "USB host pads").

| Field | Rule |
|---|---|
| `name` | The name in the maker's pin table. |
| `printed` | What the board prints, when it differs from `name`. |
| `code` | What a beginner types for this pin in the environment the category recipe names. |
| `category` | See the table below. Exactly one. |
| `buses` | Each bus role the pin has by default in that environment, with `default: true`. A role it can take but does not have by default gets no `default`. |
| `tags` | `analog-in`, `touch`, `dac`, `input-only`, `pwm`, `interrupt`, `5v-tolerant`. Add `limited: true` when the function works only some of the time, and explain it once in `tagFootnote`. |
| `functions` | The maker's own function names for the pin, as in its pin table. |
| `warning` | `careful` or `do-not-use`, with one plain sentence saying why, and its source. |
| `note` | At most two short sentences a beginner needs. Do not repeat the warning. |
| `sharedWith` | Ids of parts on this board wired to the pin. |

| Category | Use it for |
|---|---|
| `power` | Any pin that supplies or takes supply voltage: 5V, 3V3, VIN, VBAT, VBUS. |
| `ground` | Ground. |
| `analog` | A pin the maker names as an analog input (A0, VP) or that can only be one. |
| `bus` | A pin whose name is a bus role and nothing else (TX, RX, SDA, SCL). |
| `control` | Reset, enable, boot, and reference pins such as AREF and IOREF. |
| `nc` | A position that is not connected. |
| `digital` | Everything else, including general pins that can also read analog (tag them). |

Warnings, most to least severe:

- `do-not-use`: connecting anything here stops the board working or can damage it (pins
  wired to the module's flash, for example).
- `careful`: the pin works, with a catch a beginner will hit. Pins read at reset. Pins wired
  to something on the board (a LED, a button, USB, a memory card slot, the radio). Pins that
  cannot take the board's usual voltage. Pins with a lower current limit than the rest.
  Anything that varies between factories on a community board.

**What counts as a header pin.** A position is a pin entry only when a person can plug a
wire into it or solder one to it, and the maker labels it. Chip signals that reach only a part
on the board (a memory-card socket's lines, pads of an empty footprint) are not pins: name them
in that part's text and facts. Debug and programming headers are drawn only when the board is
sold with them fitted, with bus kind `debug`. Where the maker gives no numbering for a block,
number it in reading order on the maker's own picture (`order: "by-row"` for two rows) and say
so in the README.

**Sockets.** A header with style `socket` draws only its pins. The connector's body is a part
with the matching shape (`jst`, `fpc`, ...) at the same place, and that part lists the pins.

**Groups of identical parts.** A row or grid of identical items with one job (16 slide
switches, 16 LEDs, a 5 by 5 LED matrix, a bank of buttons) is one part with one shape per item.
A part that matters on its own (the power LED, the reset button) is its own part.

**Settled after the first pilots** (coordinator, 2026-11-24; these apply to every recipe):

- **Numbering.** A header's pins are numbered as the board file numbers its pads (pad 1 is pin
  1). Where a datasheet numbers the same header the other way, follow the board file and add a
  "Where sources disagree" entry.
- **The same chip pin on two headers** (ICSP pads that repeat D11 to D13, SDA and SCL that
  repeat A4 and A5) is one pin entry per header position, each with the same `code`, and a note
  "Same pin as <other name>."
- **`analog` or `digital`.** A pin whose name in the maker's pin table is an analog name (A0,
  VP) is `analog`. A general pin that can also read analog (GP26, even if printed "GP26_A0") is
  `digital` with an `analog-in` tag.
- **`interrupt`.** Tag it only when the maker's code or documents single out some pins as able to
  interrupt. When every pin can (RP2040, Raspberry Pi, ESP32), tag none and say so once in
  `pinIntro`.
- **Pins a chip samples at reset** are Careful only when the board maker's documents or schematic
  show that it matters on this board. Otherwise the fact goes in `alsoWorthKnowing`.
- **A pin that is the same signal as another position** (D11 and ICSP MOSI; A4 and SDA) gets
  the note "Same pin as X." and no Careful warning for that reason alone. Careful is for a part
  wired to the pin (an LED, a pull-up) or a real catch, not for the duplicate position.
- **Board thickness** that no source states is 1.6 mm, labelled as an estimate.
- **A part position in any board file** (3D, Eagle, KiCad, Altium) may be the part's placement
  origin, not its centre: take the centre of the part's body or footprint, and say which you used.
- **The package drawn is the footprint the board file places.** When a drawing or photo shows a
  different package (a TQFP where the board file places a QFN), draw the board file's and record
  the other in the conflicts.
- **`printed`** comes only from a picture or silk layer of this board. If none can be read, leave
  it out.
- **A connector whose pin 1 no source places** (a battery socket whose polarity no document or
  photo shows) is drawn as a part with the `jst` shape, not a header. Its text names the signals
  from the schematic and says the maker does not mark which contact is which, so check with a
  meter before connecting a battery.
- **Buttons whose wiring the maker's documents disagree on** are parts with no pin tied to either
  one. The text says which signals the buttons reach, and the disagreement goes in the conflicts.
- **A pin name with no maker pin table** (community boards): `name` is the fitted module's GPIO
  name (`GPIO26`), and the board's printed label goes in `printed` (`D26`).
- **A header the documents give no pin order for** (a 2x2 PoE header for an add-on board) is
  drawn as a part, not a header, and its signals are named in the part's text.
- **A metal cover or shield that no board file names** but the maker's own photos show is a part
  with the `can` shape over the area the board file outlines (or the photo shows), its height a
  labelled estimate.

**Turns.** `rot` takes right angles only. A part fitted at another angle (a chip at 45 degrees)
is drawn square to the board, and the README says so.

**Watch out.** Three to six items, the most damaging first: what voltage the signal pins
work at and what happens above it, how the board may be powered, pins that stop it starting,
and whatever is particular to this board. Each names its pins so the page can light them.

**Limits.** Three tables: absolute maximum, recommended, and what a pin can drive. Every row
has a source. Where the maker publishes no value for something a beginner will ask about
(current per pin, total current), add the row with no number and the note "Not specified by
<maker>". Never borrow a number from a different chip or board.

**Parts.** Every part a person can see and would ask about: the main chip or module, each
socket, each button, each LED, the regulator, any display, sensor, speaker or antenna
connector. Each has a one-sentence `summary`, a short teaching `body` in the voice below,
`facts` with sources, the pins it uses, and its shapes. Passives and small support chips are
left out unless a watch-out mentions them.

**Shapes.** `kind` comes from the shape library (design section 18.6) and nothing else.
`w` is the size along x and `d` along z before turning. `rot` 0 points the front (a socket's
opening) toward +x, 90 toward +z, 180 toward -x, 270 toward -z. Parts on the underside get
`face: "bottom"`. A part that sticks out past the board's edge gets `overhang: true`. Use
`box` only when nothing fits, and say why in the README.

**Shape conventions** (how the 3D builders read `w`, `d`, `h` and `rot`; set `rot` so these
hold): a socket's opening is its +x face; a radio `module`'s printed antenna is its +x end (the
separate `can` shape covers the rest of the module); a chip's printed text runs along +x and its
pin-1 mark is at the -x, +z corner; `chip-soic` and `chip-dip` legs are on the ±z sides, and a
`chip-soic` under 4 mm long is drawn as a SOT-23 (3 legs) or SOT-23-5 (5 legs) by its width; a
`diode`'s band is at +x; a `capacitor-can`'s minus mark is at -x; `capacitor` and `fuse` lie
along their longer side whatever `w` and `d` say; `pad` and `antenna` ignore `h`.

**Appearance.** Pick `mask` from this list, by the colour of the board as sold: green
`#1F6B3A`, blue `#1B4F8F`, teal `#0E7C86`, black `#1B2333`, red `#A8322A`, purple `#4B2A7B`,
white `#E6E8EC`, yellow `#C9A227`. `silk` is `#E9EDF5` on dark boards and `#14213D` on white
or yellow ones. `pad` is `#C3CBD8` for tinned pads and `#D4AF37` for gold ones.

**Sources.** Ordered: the maker's main page or guide, datasheets, schematic, drawings and
board files, code, anything else. Link the page a person can read, not a raw download, where
both exist.

## 5. Voice

- Plain words, sentence case, short sentences. Explain a term a beginner may not know where
  it first appears.
- One name per thing, the same everywhere on the page.
- Numbers carry their unit with a space: 3.3 V, 40 mA, 2.54 mm.
- No dashes used as punctuation. No exclamation marks. No "simply" or "just".
- Say what happens, not what might: "5 V on this pin damages the chip", with its source.
- Citations are `{source-key}` at the end of the sentence they support. Inline code goes in
  backticks.

## 6. Geometry

1. Get the outline, mounting holes and header positions from the best source the category
   recipe names: a board file, then a dimensioned drawing, then measuring a straight-on
   picture using the header pads as a ruler.
2. Run the matching tool from the repository root. Each prints part centres, footprint sizes,
   turn and face in site coordinates, plus the outline and holes. `tools/positions/README.md`
   has a worked example for each.
   - `python3 -I tools/positions/eagle.py <file.brd> --top <left|right|up|down>`
   - `python3 -I tools/positions/kicad.py <file.kicad_pcb> --top <...>`
   - `uv run --with ezdxf python3 -I tools/positions/dxf.py <file.dxf> --top <...>`
   - `python3 -I tools/positions/table.py <placement.csv> --board <w> <h> --top <...>` for a
     pick-and-place table (these are already y up, KiCad's `.pos` included)
   - `uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py <file.step> --top <...> [--up y]`
     for a 3D model (one box per solid)
   - `uv run --with olefile python3 -I tools/positions/altium.py <file.PcbDoc> --top <...>`
   - `python3 -I tools/positions/ibom.py <ibom.html> --top <...>` for a KiCad interactive BOM page
   - `python3 -I tools/positions/gerber.py --outline <layer.gbr> --drill <holes.txt> --top <...>`
     for boards published as fabrication files
   `--top` names the edge of the maker's view that becomes the top of the flat drawing.
   **Never copy a position from a research map** (`research/scouting/*.json`): those were read
   by throwaway scripts, and at least one of them mirrored bottom parts. Read every position
   with a tool. Read the tool's `warnings` too: a part or pad outside the board means the frame
   or the file was misread.
   **No file a tool can read** (only a dimensioned drawing or a picture): still do not convert
   by hand. Type your readings into a CSV in the drawing's own frame (`ref,x,y,w,h,layer`, in
   millimetres from the drawing's origin, `w` and `h` along the drawing's own axes) and run
   `tools/positions/table.py <file.csv> --board <width> <height> --top <...> --y up|down`
   (`--y down` when your readings count downward from the drawing's top edge, as pixel rows do).
   `--top` always names an edge as the drawing appears on screen. A position read
   from a picture is scaled by a known distance on it (the 2.54 mm header pitch is the usual
   ruler), and the README says "measured from <picture>" for it.
3. A footprint size from a board file is the pad area, not the body. Body size and height come,
   in this order, from: the maker's own 3D file of this board; the maker's 3D file of another
   board that uses the same part number; the part maker's datasheet for the exact part number;
   otherwise an estimate, labelled. Use the part maker's
   datasheet for body size and height where the category recipe allows it; otherwise
   estimate and label it.
4. Record in the README: each source file with its URL and licence, how the scale was fixed,
   and one row per part with its designator, centre, size, how it was obtained and how sure
   you are.

## 7. The second reader

When `board.json` and `research.json` are written, a second reader who has not seen your
work opens every source and checks every fact and every pin against it. Anything they cannot
confirm is fixed or removed. A board is not done until this pass comes back clean.

## 8. Checks, commit, and when to stop

Builders work in `wip/boards/<id>/` while other builders work beside them, so they run only the
one-board check, which is safe in parallel:

```
npm run board:validate -- <id> --dir wip/boards/<id>
```

Run nothing that builds the site (`npm run build`, `npm test`, `npm run test:e2e`,
`board:check`) and do not commit. The coordinator moves a finished, reviewed folder to
`boards/<id>/`, runs `npm run board:check -- <id>` (it builds the pages and saves screenshots;
one run at a time), looks at the screenshots, does the mirror check, and makes one commit that
adds `boards/<id>/` and nothing else, with the message `board: add <name>`.

Stop and report, without committing, when: a pin cannot be sourced; sources disagree and the
recipe does not rank them; a needed document cannot be opened; the data format cannot express
something true about the board; or a needed shape is not in the library. The coordinator
parks the board in `research/board-queue.json` with your note. A parked board is better than
a wrong one.

## 9. Community boards

For a board with no single maker (`provenance: "community"`):

- Facts about the chip or module come from its maker. Facts about the board come from the
  open design it copies, if the recipe names one, and from the Arduino core's board
  definition.
- Whatever differs between factories (pin count, LED pin, regulator, USB chip, width) is
  written into `provenanceNote` and given a Careful warning where it touches a pin.
- Limits that depend on a part that varies are given as the chip's own limits, and the page
  says the board's parts may lower them.
- The model is of the most common version. `variant` and `modelNote` say which.

After changing the model of a board pictured on a family tile (`picture` in `src/data/families.json`), or the viewer's look, run `npm run pictures:families` and commit the files it writes.
