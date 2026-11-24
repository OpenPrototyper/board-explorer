# Recipe: BBC micro:bit

Read `docs/recipes/README.md` first. Research map: the micro:bit entry and the micro:bit
parts of `research/scouting/strong-makers-a.json` (every source in it was opened on
2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `microbit-v2` | BBC micro:bit V2 | V2.2x, the version on sale: nRF52833 with the nRF52820 interface chip. Geometry from the V2 drawings; the front, the edge and the outline are the same in every V2 source. | Pilot and only board. |

## Decisions already made

- **Top face** is the front: the LEDs and the two buttons. The chips, the speaker and the
  battery socket are on the back and get `face: "bottom"`.
- **Top of the flat drawing:** the USB edge, with the edge connector at the bottom, as the
  Foundation draws it.
- **The edge connector** is one header along z with style `edge`, pitch 1.27 mm, and one pin
  entry per contact in order from the left. The large rings (0, 1, 2, 3V, GND) carry `span`
  for the positions they cover. `modelNote` says the rings are plated on both faces and the
  small strips on the back are not connected.
- **Number used in code:** the edge name, `P0`. The pin intro says once that MicroPython
  writes `pin0`.
- **The 5x5 LED display** is one part with 25 `led` shapes. The pins it shares with the edge
  connector are Careful, with the reason.
- **Chip facts** come from tech.microbit.org's own tables. Nordic's product specification
  refuses scripted requests; do not cite what you could not open.
- **Area around the interface chip on the back** differs between V2.00 and V2.2x. Model it
  from the V2.2x schematic's part list at the V2 drawing's positions and mark those
  positions as approximate in the README.
- **Licence:** the schematics are CC BY-SA 4.0. The README credits the Micro:bit Educational
  Foundation and links their licence page.

## Where each kind of fact comes from

URL patterns: shared pages are `https://tech.microbit.org/hardware/<topic>/`, with V2 and V1 in
tabs inside one HTML file, V2 first. Revision pages are `.../hardware/<major>-<minor>-revision/`.
Hardware files are `<hw>/<folder>/<file>`, `<hw>` being
`https://raw.githubusercontent.com/microbit-foundation/microbit-v2-hardware/main`, one folder
per revision (`V2.00`, `V2.21`) with a schematic PDF and a BOM CSV and no layout. Drawings sit
under `https://tech.microbit.org/assets/images/` with a hash in the name. Copy file names from
the table; they differ between folders.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, chips, memory, part models, power summary, overall size, part heights | `https://tech.microbit.org/hardware/2-2-revision/`; `/2-0-revision/` only for V2.00 differences | HTML; one item/details table per part, a power table, a Mechanical row | The Mechanical row links the reference-design repository, a different board. |
| Edge positions in order, edge name, net, nRF52833 pad, functions, start-up direction, pulls | `https://tech.microbit.org/hardware/edge-connector/`, first `<table>` under "Pins and signals" | Raw HTML. 40 rows = 40 positions at 1.27 mm, left to right on the front. Columns `schem`, `MCU`, `s/w`, `functions`, `dir`, `pull?`. Bold function = default, brackets = use with caution | Second table is V1, third is the column legend. Skip `mod`. |
| Uncoupling the display and buttons, P12, PWM and NFC limits | Same page: notes under the V2 table and "Uncoupling default functionality" | HTML text | The notes are partly V1 text. |
| GPIO drive | Same page, "GPIO capabilities" table | HTML, transcribed from nRF52833 PS v1.2 | Cite this page, not Nordic. |
| Pins not on the edge (speaker P0.00, mic P0.05, run-mic P0.20, logo P1.04, internal I2C, UART to the interface chip, sensor interrupt P0.25), test points | `https://tech.microbit.org/hardware/schematic/`, section "V2 pinmap" | HTML table; cross-check each pin against the schematic PDF | `UART_INT_TX`/`RX` are named from the interface chip's side. |
| Internal and external I2C, on-board addresses | `https://tech.microbit.org/hardware/i2c/`, V2 tab | HTML with V2/V1 tabs | Addresses 0x19, 0x1E, 0x70, 0x72. |
| Code names, pad of each `Pn`, default SPI/I2C/UART pins | `https://github.com/lancaster-university/codal-microbit-v2/blob/master/model/MicroBitIO.h` | C header, `MICROBIT_PIN_*` and named defines; read the raw copy (step 6) | MIT. No first-party Arduino core exists. |
| MicroPython pin names | `https://github.com/microbit-foundation/micropython-microbit-v2/blob/master/src/codal_port/microbit_pin.c` | C source | Pin intro only: `pin0`..`pin20`, `pin_logo`, `pin_speaker`. |
| Part numbers and designators | `<hw>/V2.21/Bill%20of%20Materials%20MicroBit_V2.2.1.csv`; V2.00: `<hw>/V2.00/Bill.of.Materials-BBC-microbit_V2.0.0.csv` | CSV, one row per part | Battery connector differs from the revision pages. |
| Nets, the pins each part uses, schematic licence | `<hw>/V2.21/MicroBit_V2.2.1_nRF52820%20schematic.PDF`; V2.00: `<hw>/V2.00/MicroBit_V2.0.0_S_schematic.PDF` | PDF, 3 Altium sheets; text extracts with `pypdf` | J1 "Expansion connector" is on sheet 2. The title block prints CC BY-SA 4.0. |
| Front geometry: outline, ring centres, LED grid, buttons, holes, heights | `https://tech.microbit.org/assets/images/microbit-v2-assembly-front-e8f614f153f5c6c8fbe4f12be9aa1ad4.png` | PNG dimensioned in mm, with a side view | No tool reads it (see Geometry). |
| Back part positions and footprints | `https://tech.microbit.org/assets/images/microbit-v2-assembly-back-1a15a1a3646ade1cf6b4752ddc4ab7d9.png` | PNG, 6271 x 5229 px, no dimensions; scale from the 51.60 mm width | Silk says V2.00. Mirrored relative to the front. |
| Supply range, absolute maximum, power paths, back-powering, current budgets, V2 changes | `https://tech.microbit.org/hardware/power-supply/` (per-chip table), the revision page power table, and the support article `https://support.microbit.org/support/solutions/articles/19000119053-guidance-on-using-the-latest-micro-bit-revision-for-accessory-makers` | HTML | The three disagree on budgets and range. The article also states the separate I2C buses and the lozenge pads on the 3V net. |
| Licences | `https://github.com/microbit-foundation/microbit-v2-hardware/blob/main/LICENSE.md` (schematics, BOMs); `https://github.com/microbit-foundation/dev-docs/blob/main/LICENSE.MD` (tech-site text and drawings) | Markdown | dev-docs: badge says CC BY-SA 4.0, heading says BY-NC-SA 4.0. Trademarks are licensed separately (hardware repo README). |

## Steps

Work in `boards/microbit-v2/`. Every download goes to your scratch directory.

1. In `research/scouting/strong-makers-a.json`, open the `boards` entry "BBC micro:bit V2
   (V2.00 and V2.2x)". Start `research.json` `sources` from its `sources`, reopening each link,
   minus the reference design and the Nordic product specification.
2. Open `https://tech.microbit.org/hardware/2-2-revision/`. From the item/details tables record
   the target MCU (nRF52833, Cortex-M4F, 512 KB flash, 128 KB RAM, 64 MHz), interface MCU,
   motion sensor, microphone, speaker, buttons, USB and battery sockets, the power table and the
   Mechanical row (51.60 x 42.00 x 11.65 mm; button 4.55, speaker 3.00, JST 5.50 mm above the
   board); do not follow its link. From `/hardware/2-0-revision/` record only what differs
   (interface MCU MKL27Z256VFM4), for `modelNote`.
3. Save the edge page: `curl -s https://tech.microbit.org/hardware/edge-connector/ -o edge.html`.
   Parse the first `<table>` after "Pins and signals" with a short Python `html.parser` script;
   it must have 40 rows. Keep `schem`, `MCU`, `s/w`, `functions` (bold and brackets kept as
   marks), `dir` and `pull?`; drop `mod`.
4. Collapse the rows into header pins: the consecutive rows of one ring become one pin whose
   `span` is its row count (rings 0, 1, 2: 4; +V_TGT and GND: 6, guard strips included). You
   get 21 pins whose spans add to 40, in this order: P3, ring 0 (P0), P4 to P7, ring 1 (P1), P8
   to P12, ring 2 (P2), P13 to P16, 3V, P19, P20, GND. Each pin is one fact quoting its row.
5. Read the notes under the V2 table and "Uncoupling default functionality" (LED columns,
   buttons, P12, the PWM limit, NFC). Keep only what the V2 pages in step 7 agree with.
6. Open `https://raw.githubusercontent.com/lancaster-university/codal-microbit-v2/master/model/MicroBitIO.h`.
   Check each `MICROBIT_PIN_Pn` against the `MCU` column (P0 = P0_02, P19 = P0_26, P20 = P1_00);
   a mismatch means stop. Default buses: SPI MOSI P0_13 (P15), MISO P0_01 (P14), SCK P0_17
   (P13); external I2C SCL P0_26 (P19), SDA P1_00 (P20). The `INT_*`, `UART_*`, `BUTTON_*`,
   `LOGO_TOUCH`, `SPEAKER`, `MIC_IN`, `RUN_MIC`, `ROW*` and `COL*` defines give the parts' pins.
7. Open `microbit_pin.c` (the pin intro says once that MicroPython writes `pin0`),
   `/hardware/schematic/` ("V2 pinmap", test points), `/hardware/i2c/` (V2 tab: separate buses,
   addresses) and the support article (separate I2C, lozenge pads on the 3V net).
8. Download both BOM CSVs and schematic PDFs. From the V2.21 BOM take the part number and
   designator of every visible part; from the V2.00 BOM only what differs. Extract schematic
   text with `python3 -c "import pypdf,sys; print('\n'.join(p.extract_text() for p in pypdf.PdfReader(sys.argv[1]).pages))" sch.pdf`
   and record the nets each part uses (J1 on sheet 2) and the title block's licence line.
9. Limits: operating range and absolute maximum from the power-supply page's per-chip table
   (nRF52: 1.7 to 3.6 V, 3.9 V absolute); current budgets from the power-supply page, the
   revision page power table and the support article; GPIO drive from the edge page's "GPIO
   capabilities" table. Enter every disagreement listed under Per-board notes.
10. Licences: read both licence files in the table; record the dev-docs badge and heading as
    two facts. Research is complete when all 21 edge pins, every default bus, every limit row
    and every visible part has a fact with its quote, and every listed conflict is entered.
11. Download the front assembly PNG. Record as geometry facts: outline 51.60 x 42.00, PCB
    1.6 +/-0.16, the five ring centres, the LED grid (columns 17.80 to 33.80 mm from the left,
    rows 12.00 to 28.00 mm from the bottom, 4.0 mm pitch), button centre lines at 5.86 and
    45.74 mm from the left, two holes 1.54 mm in from each side at 20.96 mm up, the heights.
12. Convert by hand: `x = 21.00 - y_bottom`, `z = 25.80 - x_left` (mm from the drawing's bottom
    and left edges). This puts the USB edge at -x (what `--top up` would do) and the drawing's
    left at +z. Do not use the map's `x = x_left - 25.80, z = 21.00 - y_bottom`: another frame.
13. Outline: a `polygon`, the rounded rectangle with five notches between the rings on the
    bottom edge. A radius or notch the drawing does not dimension is measured against the
    51.60 mm width and labelled in the README.
14. Edge header: style `edge`, along z, pitch 1.27, origin at the centre of the P3 position,
    stepping toward -z. Check it against Geometry anchor 2; if the rings miss, the spans are wrong.
15. Front parts: the display (25 `led` shapes, matched to `ROWn`/`COLn` nets via the drawing's
    designators D2 to D50 and the schematic), buttons A and B on their centre lines (A from the
    drawing's labels), the touch logo. Reset (SW3) takes the face of the drawing that shows it.
16. Download the back assembly PNG. Scale is 51.60 mm over the board's width in pixels. The
    image is mirrored relative to the front: with the USB edge at its top, `z = x_back - 25.80`
    (`x_back` from the image's left edge), `x` as in step 12. Measure U2, U5, U6, U4, U3, SP1,
    J3, J2 and the lozenge pads (all `face: "bottom"`) and the antenna area the drawing labels.
17. Interface-chip area: the V2.2x schematic's parts at the V2 back drawing's positions, marked
    approximate in the README. Heights: buttons 4.55, speaker 3.00, JST 5.50; others estimated.
18. Write the README geometry rows and `board.json`, run the checks, and do the mirror check:
    P3 and ring 0 at +z, the GND ring at -z, the USB socket at -x.

## Geometry

### `microbit-v2`

- **Positions from:** the front assembly drawing (PNG, dimensioned in mm, with a side view)
  and the back assembly drawing (PNG, 6271 x 5229 px, no dimensions), both linked from
  `https://tech.microbit.org/hardware/schematic/`. `microbit-v2-hardware` has no layout or CAD.
- **Tool:** read from the dimensioned drawing by hand (steps 11 to 17); no position tool
  applies. The reference-design repository's Eagle, Altium, KiCad and STEP files are of a
  60 x 54 mm module board; never run a tool on them.
- **Heights:** the revision page Mechanical row (overall 11.65 mm; buttons 4.55, speaker 3.00,
  JST 5.50 above the board) and the front drawing's side view (buttons 4.55). The BOM gives
  speaker 9 mm, buttons 6 mm, 32 MHz crystal 3.2 x 2.5 x 0.6. Anything else is estimated.
- **What trips you up:** the board is 42.00 along x and 51.60 along z, the reverse of how the
  Foundation quotes it. The outline is a polygon. The back drawing is mirrored and marked
  V2.00. The map's centre formula is in another frame. The edge table repeats each ring's row.
- **Anchors** (site coordinates, mm):
  1. `size` x 42.00, z 51.60, t 1.6; the outline spans x -21.00 to +21.00, z -25.80 to +25.80.
  2. Ring 0 (P0) centre at x +14.14, z +21.59; ring 2 (P2) at z 0; the GND ring at z -21.59.
     An edge header with its origin at z +24.765 and the step 4 spans lands them there.
  3. LED display: corner LEDs at x -7.00 and +9.00, z +8.00 and -8.00 (centre x +1.00, z 0).

## Shapes these boards need

| Part on the board (map's shape kind) | Shape | Header style |
|---|---|---|
| Edge connector J1 (`edge-connector-rings`) | none: the header draws it | `edge` |
| USB socket J3, micro-USB B, back (`usb-micro-b-socket`) | `usb-micro` | |
| Battery socket J2, 2-pin 2 mm, back (`battery-connector-jst-ph-2`) | `jst` | |
| Speaker SP1 MLT-8530, back (`magnetic-speaker-smt`) | `speaker` | |
| Microphone U4, back (`mems-microphone`) | `microphone` | |
| Buttons A, B and reset, SW1 to SW3 (`tactile-button-6mm`) | `button` | |
| LED display, front (`led-matrix-5x5`) | 25 `led` shapes in one part | |
| Single indicator LED, 0603 (`led-0603`) | `led` | |
| nRF52833 U2 and interface chip U5, back (`aqfn-qfn-chip`) | `chip` | |
| Motion sensor U6 LSM303AGR, back (`lga-sensor`) | `chip` | |
| Regulator U3 NCP114, uDFN-4, back (`small-ic-son-soic`) | `chip` (no legs, so not `regulator`) | |
| 32 MHz crystal X1 (`crystal-smd`) | `crystal-smd` | |
| Battery pads, two lozenges, back (`battery-pads-lozenge`) | `pad` | |
| Bluetooth antenna, PCB trace (`pcb-antenna`) | `antenna` | |
| Touch logo, front (`touch-logo-pad`) | `pad` | |

No part needs `box`.

## Pitfalls

1. **The "Mechanical" link is another board.** It points to `microbit-reference-design`, whose
   README says it is not the micro:bit's size or shape (60 x 54 mm). Truth: front assembly drawing.
2. **V1 text sits inside the V2 pages.** A scraper sees both tabs; the edge notes still say
   P19/P20 serve the motion sensor and describe a 3x9 LED matrix. Truth: i2c page V2 tab, support article.
3. **Ring rows repeat.** Counting the 40 rows as 40 pins puts every ring in the wrong place.
   Truth: the front drawing's ring centres (Geometry anchor 2).
4. **`mod` is not a position.** It is the reference-design module pin number. Truth: row order.
5. **UART names are from the interface chip's side.** `UART_INT_TX` in the pinmap is the
   nRF52833's RX. Truth: `MicroBitIO.h` (`UART_TX` P0_06, `UART_RX` P1_08).
6. **The back drawing is mirrored.** Measured as if it were the front, every back part lands on
   the wrong side. Truth: the front drawing for left and right, then the mirror check.
7. **Bold and brackets carry meaning.** Bold = default function, brackets = use with caution;
   the third table on the edge page is the legend. A parser that strips markup loses both.
8. **Arduino names are not primary.** No first-party Arduino core exists; third-party nRF5
   cores are not sources. Truth: `MicroBitIO.h` and the edge names.
9. **The power figures disagree.** Edge current, peripheral budget and supply range differ
   across the power-supply page, revision page and support article. Enter each as a conflict.
10. **Nordic blocks scripts.** docs.nordicsemi.com returns 403 and the tech site's
    infocenter.nordicsemi.com links are dead. No impersonation tools, no mirrors.
11. **The back drawing is V2.00.** Its interface-chip area shows V2.00 parts. Truth for V2.2x:
    the V2.21 BOM and schematic.
12. **The battery connector has two part numbers.** WB200SW-02SR01 (both BOMs) vs JST
    S2B-PH-SM4-TB (revision pages). Show the conflict.
13. **The tech-site licence is ambiguous.** dev-docs `LICENSE.MD` badge says CC BY-SA 4.0, its
    heading BY-NC-SA 4.0. Quote both; the credit wording is open (Questions 6).

## Per-board notes

### `microbit-v2`

Full source list, parts and traps: the `boards` entry "BBC micro:bit V2 (V2.00 and V2.2x)" in
`research/scouting/strong-makers-a.json`.

**Watch-outs and Careful warnings**, most damaging first:

- Signal pins are 3.3 V nominal (about 3 V on batteries) and the nRF52 absolute maximum is
  3.9 V: not 5 V tolerant {power-supply page}.
- The 3V ring is an output and an input; back-powering needs a regulated supply and a
  protection diode {power-supply page}. The lozenge pads are on the same 3V net {support article}.
- P3, P4, P6, P7, P10 drive LED columns; P5 and P11 are buttons A and B with external 4K7
  pull-ups. Other uses need the display or buttons disabled {edge page "Uncoupling default
  functionality"; revision page}.
- P12 is reserved for accessibility mode and "should not be used for anything else" {edge
  notes}. Warning level: Questions 3.
- Only 3 pins can output PWM at once: `pwm` with `limited: true` and a `tagFootnote` {edge notes}.
- P8 and P9 are the NFC pins, disabled by default; P9 is bracketed in the V2 table {edge page}.
- P19 (SCL) and P20 (SDA) are the external I2C bus with 4.7k pull-ups on the board, not shared
  with the motion sensor on V2 {i2c page; support article}.
- USB serial runs through the interface chip on P0.06 and P1.08, not the edge {`MicroBitIO.h`}.

**Revisions.** V2.00 used the KL27 (MKL27Z256VFM4) interface chip; V2.2x uses the nRF52820-QDAA,
with a limited run on the nRF52833-QDAA {2-2-revision page; BOMs}. The V2.21 BOM adds X2, L1,
D74 and C43.

**Conflicts to enter:** edge current 190 mA (revision power table, support article,
power-supply page "USB powering") vs 270 mA (power-supply overview); peripheral budget 90 mA
(revision page) vs 110 mA (support article) vs 30 mA worst case (power-supply overview);
operating range 1.8 to 3.6 V (revision page) vs 1.7 to 3.6 V (power-supply per-chip table);
battery connector; board size 51.60 x 42.00 vs the BOM's rounded "42x52mm"; edge notes vs the
V2 pages (follow the V2 pages); the dev-docs licence badge vs heading.

**Difficulty: large.** A 40-position edge connector with spans, a display on five edge pins,
back parts measured on an undimensioned mirrored V2.00 drawing, conflicting power pages, no CAD.

**Blocks.** Of the map's three blockers, the card-edge model is covered by design 18.4 (`edge`,
`span`) and the decisions (`modelNote` for both faces); if the schema does not accept them yet,
stop and report. The decisions settle the Nordic PS. Open: Questions 2 to 6.

## Questions for the coordinator, with answers

1. **Axes by hand.** README section 2 says never convert axes by hand, but no position tool
   can read a PNG. Step 12 gives `x = 21.00 - y_bottom`, `z = 25.80 - x_left`, which follows
   the decisions; the map's formula does not. Keep the hand formula, or write the readings
   into a placement CSV in the drawing's frame and run `tools/positions/table.py --top up`?
2. **No ranking among Foundation pages.** README rule 3 needs one. Which wins for edge current,
   peripheral budget and operating range (power-supply page, revision page, support article),
   and for the battery connector (BOM or revision pages)?
3. **P12.** Reserved for accessibility mode; the map calls it a do-not-use candidate, but
   README defines `do-not-use` as stopping or damaging the board. `careful` or `do-not-use`?
4. **Guard strips.** The map counts 6 positions each for 3V and GND, "big ring + guard
   strips". One pin of span 6, or a ring pin plus separate strip pins? Both centre the ring.
5. **Edge header x.** The drawing gives ring centres 6.86 mm above the bottom edge (x +14.14);
   nothing dimensions the small strips. Which x is the header's origin?
6. **Drawing licence.** The decisions cover the schematics (CC BY-SA 4.0). The drawings fall
   under dev-docs `LICENSE.MD`, which says both BY-SA and BY-NC-SA. What does the credit say?

**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Type the drawing readings into a CSV in the drawing's frame and run `tools/positions/table.py`
   (README section 6). Do not use either hand formula.
2. Ranking: the defaults in README rule 3. Limits take the safer value (190 mA on the edge
   connector, the lowest peripheral budget, 1.8 to 3.6 V) with the others under "Where sources
   disagree". The battery connector's part number comes from the V2.21 bill of materials.
3. P12 is `careful`, with the Foundation's words: reserved for accessibility mode.
4. One pin entry with `span: 6` for 3V and for GND, as step 5 says.
5. Every contact sits on the ring-centre line, 6.86 mm above the bottom edge. The README says the
   small strips run from the edge.
6. Credit line in the README: "Dimensions read from drawings published by the Micro:bit
   Educational Foundation at tech.microbit.org. Their dev-docs licence file names both CC BY-SA
   4.0 and CC BY-NC-SA 4.0. No drawing is copied here."
