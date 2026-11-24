# Recipe: Arduino, classic line

Read `docs/recipes/README.md` first. Research map: `research/scouting/arduino-classic.json`
(every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `arduino-uno-r3` | Arduino Uno R3 | A000066, Rev3: through-hole ATmega328P in a socket | Pilot. Already fact-checked in `research/board-sources.json`: start `research.json` from that entry and confirm it again. |
| `arduino-nano` | Arduino Nano | A000005: ATmega328P, FT232RL, Mini-B USB | |
| `arduino-mega-2560-r3` | Arduino Mega 2560 Rev3 | A000067 | |
| `arduino-leonardo` | Arduino Leonardo | A000057, with headers | |
| `arduino-due` | Arduino Due | A000062 (the downloads carry A000056 in their names: same board) | Last: most pins, most work. |

## Decisions already made

- **Number used in code:** what a sketch types. `13`, `A0`.
- **Top of the flat drawing:** the USB end, as on Arduino's own pinout posters. In the Eagle
  files the USB socket is on the left, so run the position tool with `--top left`, then do
  the mirror check.
- **Board size:** the Eagle outline. A Tech Specs figure that is the same number rounded is
  not a conflict. One that differs by more (the Nano's 45 mm against 43.18 mm) is recorded
  under "Where sources disagree".
- **Nano main chip:** `chip-leaded` (the TQFP in Arduino's datasheet drawing) at the board
  file's position, with a conflict entry saying the board file shows a QFN.
- **Heights:** the part maker's datasheet for the exact part number in the `.sch` counts as a
  primary source for that part's body size and height. Otherwise estimate and label.
- **Printed labels:** take pin labels from the silk layers into `printed`. No logo, wordmark
  or designer name goes anywhere in the data.
- **Empty footprints** (JP2, JP5, the Leonardo's spare QFN pads) are left out. Parts on the
  underside (the Nano's FT232RL and regulator) get `face: "bottom"`.
- **Shield headers** are `female-up`. The Nano's rows are `male-down`. Each 2x3 ICSP block is
  a real header (`rows: 2`, `male-up`) with its six pins listed. On the Leonardo and the Due
  it is the only place SPI comes out: say so in a watch-out.
- **Tags:** pins the board marks with `~` get `pwm`; pins that can trigger an interrupt get
  `interrupt`. A0 and up are category `analog`.
- **Arduino Due:** the page is "Arduino Due", `variant` A000062, with A000056 as an alias.
- **Leonardo:** Arduino publishes no datasheet for it. Limits come from the ATmega32U4
  datasheet and the Tech Specs tab; rows nobody states say "Not specified by Arduino".
- **Retired pages for sibling boards** may back up a fact but are never its only source.
- **Store pages and ftdichip.com** refuse scripted requests. Do not use them. A fact that
  lives only there is left out and listed in the README.

## Where each kind of fact comes from

`SLUG`, `FILE_SKU`, `DS_SKU` and `VARIANT` for each board are in the second table. Paths that
start with `/` are on `https://docs.arduino.cc`; code paths are on
`https://raw.githubusercontent.com/arduino/`.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Product name, SKU list, core, list of downloads | `/page-data/hardware/SLUG/page-data.json` | JSON. `result.data.product.childMdx.frontmatter` (title, sku, core); `result.data.downloads.edges` and `result.data.interactive.edges` (file names, `/static/HASH/` URLs); `result.data.datasheet.childMdx.frontmatter.identifier` (null: no datasheet); `result.pageContext.directory` | `/hardware/SLUG/` is rendered by JavaScript and shows no specs to a plain fetch. Cite it as the readable page and as the parent of every download. |
| Headline specs: MCU, USB type, I/O voltage, nominal VIN, current per pin, memory, clock, length, width, weight | Tech Specs tab | `result.data.techspecs.fields.content` in the same JSON (YAML-like text); the same text is `tech-specs.yml` in the docs-content folder | Its board size is rounded; the Eagle outline is the size (decisions). |
| Pin numbers in code, default Serial, I2C and SPI pins, PWM pins, interrupt pins, `LED_BUILTIN`, analog numbers, port and bit | AVR: `ArduinoCore-avr/master/variants/VARIANT/pins_arduino.h`. Due: `ArduinoCore-sam/master/variants/arduino_due_x/variant.h` (macros) and `variant.cpp` (per-pin table) | C source. ArduinoCore-avr tag 1.8.8 is identical to master; ArduinoCore-sam has no tags, so cite master | Beats every PDF on PWM and bus pins. |
| Flash and RAM left for sketches, bootloader size, clock, IDE menu choices | `boards.txt` of the same core | key=value: `BOARD.build.variant`, `upload.maximum_size`, `upload.maximum_data_size`, `build.f_cpu`, `menu.cpu.*` | Due keys start `arduino_due_x_dbg.` and `arduino_due_x.`. |
| Header order, pads, pitch, outline, holes, part positions, rotation, side, designators | Eagle `.brd` in `FILE_SKU-cad-files.zip` (hardware page, Downloads) | Eagle XML: mm, origin at a board corner, +y up. Read it with `tools/positions/eagle.py` | The zip URL holds a `/static/HASH/` that changes when Arduino updates the file: cite the hardware page. CC BY-SA 4.0. |
| Part numbers and nets | Eagle `.sch` in the same zip; `/resources/schematics/FILE_SKU-schematics.pdf` | XML parts: name, value, deviceset. The Nano, Leonardo and Due PDFs have no text layer: render the page to read it | The Nano `.sch` has a malformed attribute on line 177: use a regex or a recovering parser. |
| Printed pin labels | `.brd` `plain/text` on layers 21 and 25 (top silk), 22 and 26 (bottom silk) | Eagle XML text with x, y. Cross-check with page 1 of the full-pinout PDF | The silk is the design file; shipping boards may differ slightly. |
| Arduino's pin poster: port names, ADC channels, CIPO/COPI names, current per pin and on 3V3, VIN note | `/resources/pinouts/FILE_SKU-full-pinout.pdf` | PDF with a text layer: `pypdf` for text; render page 1 at about 80 dpi with `pymupdf` to see the `~` markers | Has errors (Pitfalls). Record its "Last update" date. |
| Recommended operating conditions, Board Topology part list, power tree, mechanical drawing, side views | `/resources/datasheets/DS_SKU-datasheet.pdf` (titled "User Manual") | PDF built from `content/hardware/<docs-content folder>/datasheet/en-datasheet.md` in `github.com/arduino/docs-content`: search the Markdown. Drawings are images: render at 110 dpi or more | Weakest source for pin facts. None exists for the Leonardo. Record its "Modified" date. |
| Chip absolute maximum ratings, current per pin and in total, voltage tolerance, package | Microchip, on `ww1.microchip.com`: ATmega328P DS40002061B; ATmega2560 Atmel-2549 p355; ATmega32U4 Atmel-7766 p383; ATmega16U2 doc7799; SAM3X8E Atmel-11057 p1378 (Table 45-1) and p1379-1380 | PDF | For the ATmega2560 use Atmel-2549: DS40002211A is AES-encrypted. |
| Part heights | Due datasheet p24 side views; Nano datasheet p11 side view; header value `8x1F-H8.5` (8.5 mm) in the `.brd` and `.sch`; then the part maker's datasheet for the exact `.sch` part number | PDF drawing read by eye; Eagle value | Otherwise estimate and label (decisions). |
| Licence of each file | `License.txt` in the CAD zip; the CC BY-SA line on every full-pinout PDF; the schematic PDF title block or margin; `LICENSE.md` of docs-content | Text | Hardware files CC BY-SA 4.0. Core code LGPL 2.1. Microchip datasheets and the User Manual PDFs print no open licence: facts and links only. |
| Behaviour notes: auto-reset, USB fuse, Leonardo port re-enumeration | Retired docs pages, read through `/page-data/retired/.../page-data.json` | JSON | A retired page for a sibling board only backs up a fact (decisions). |

| Page id | `SLUG` | `FILE_SKU` | `DS_SKU` | `VARIANT` | Eagle file | docs-content folder |
|---|---|---|---|---|---|---|
| `arduino-uno-r3` | `uno-rev3` | A000066 | A000066 | `standard` (`uno.*`) | `UNO-TH_Rev3e` | `uno/boards/uno-rev3` |
| `arduino-nano` | `nano` | A000005 | A000005 | `eightanaloginputs` (`nano.*`), which includes `../standard/pins_arduino.h` | `NanoV3.3` | `nano/boards/nano` |
| `arduino-mega-2560-r3` | `mega-2560` | A000067 | A000067 | `mega` (`mega.*`) | `MEGA2560_Rev3e` | `mega/boards/mega-2560` |
| `arduino-leonardo` | `leonardo` | A000057 | none (404) | `leonardo` (`leonardo.*`) | `Leonardo_Rev3d` | `hero/boards/leonardo` (no datasheet folder) |
| `arduino-due` | `due` | A000056 | A000062 | `arduino_due_x` (ArduinoCore-sam) | `DUE_V02g` | `mega/boards/due` |

## Steps

1. Read the board's entry in `research/scouting/arduino-classic.json` and the `arduino-uno-r3` entry of `research/board-sources.json`, which is a finished source, fact and conflict list for this maker. For the Uno, start `boards/arduino-uno-r3/research.json` from that entry and open every source again; drop its `store-page` source (decisions) and see Questions for the facts that rested on it.
2. Make a new empty folder for the board in your scratch directory. Fetch `https://docs.arduino.cc/page-data/hardware/SLUG/page-data.json` with `curl` and a generic User-Agent. Record title, sku list and core; copy the whole Tech Specs text into your notes; record the file names and `/static/HASH/` URLs under downloads and interactive, the datasheet identifier and `pageContext.directory`.
3. Download `/resources/datasheets/DS_SKU-datasheet.pdf`, `/resources/schematics/FILE_SKU-schematics.pdf` and `/resources/pinouts/FILE_SKU-full-pinout.pdf`. `FILE_SKU` is the prefix of the download names. A null datasheet identifier means a 404 (Leonardo). Record each page count, the datasheet's "Modified" footer date and the pinout's "Last update" date.
4. Download `FILE_SKU-cad-files.zip` from its `/static/HASH/` URL into its own new empty folder. List it, skip `__MACOSX`, and extract only `.brd`, `.sch` and `License.txt`. Read `License.txt`; where it is missing or empty (the Due), take the licence from the schematic and pinout PDFs. Ignore the Altium archives.
5. Open `boards.txt` and record the board's `build.variant`, `upload.maximum_size`, `upload.maximum_data_size`, `build.f_cpu` and any `menu.cpu` options.
6. Open the pin file named in the second table. Record `NUM_DIGITAL_PINS`, `NUM_ANALOG_INPUTS`, `PIN_SPI_SS`/`MOSI`/`MISO`/`SCK`, `PIN_WIRE_SDA`/`SCL`, `LED_BUILTIN`, `digitalPinHasPWM`, `digitalPinToInterrupt`, `PIN_A0` onwards, `SERIAL_PORT_*` and the port and bit arrays. For the Due, read the macros in `variant.h` and each pin's PIO port, bit and `PIN_ATTR_PWM` or `PIN_ATTR_TIMER` in `variant.cpp`.
7. Read the `.sch` parts list (name, value, deviceset). Skip passives, `TP_` test points, fiducials, `FRAME` and parts valued DNP or NM. Match each remaining part to its `.brd` element. Check part numbers against the schematic PDF: its text layer on the Mega, a rendered page on the Nano, Leonardo and Due, and both on the Uno (partial text layer).
8. List the headers by their `.brd` element names and pad order, not by the datasheet's connector tables. For each pin in order take the number in code from step 6, the name and functions from the full-pinout PDF, and `printed` from the silk text on layers 21 and 25.
9. Extract the full-pinout PDF text with `pypdf`, render page 1 with `pymupdf` at about 80 dpi to read the `~` markers and label order, and record the notes box: current per I/O pin, current on 3V3, VIN range.
10. Read the datasheet, or its `en-datasheet.md`: Recommended Operating Conditions, Board Topology, connector tables and Mechanical Information. Render the drawing pages at 110 dpi or more and read the dimensions by eye. A datasheet pin table never beats the code or the CAD. The Leonardo has no datasheet: its limits come from Tech Specs and the ATmega32U4 datasheet.
11. Open the chip datasheet from the first table and record the absolute maximum ratings with page numbers. For the Due, map each pin's PIO port and bit from step 6 to I/O group 1 or 2 (SAM3X datasheet p1379-1380, footnotes 2 and 3).
12. Build `conflictsBetweenSources`. Compare Tech Specs, datasheet, pinout PDF and CAD on: VIN range, current per pin, board size, hole size, topology part numbers against the `.sch`, MCU package, MISO/MOSI against CIPO/COPI, and `~` markers against `digitalPinHasPWM`.
13. Find each part's body size and height as Geometry says for the board, and note the source or that it is an estimate. Record each vendor file's licence. `research.json` is complete when every pin, limit, part and conflict has a source key, a locator and a quote.
14. Run `tools/positions/eagle.py <Eagle file>.brd --top left` on the `.brd` from step 4. Compare its outline, one hole and one part with the anchors under Geometry.
15. Leave out empty footprints and DNP or NM parts. Parts the tool reports on the bottom (an Eagle rot containing `M`) get `face: "bottom"`. The USB-B socket, the barrel jack and the Nano's mini-USB socket get `overhang: true`. Use the body sizes from step 13, not the tool's footprint boxes.
16. After the first render, do the mirror check against page 1 of the full-pinout PDF: USB at the top, pin 1 of every header on the same side.

## Geometry

For all five boards the file is the Eagle `.brd` (Eagle XML) inside `FILE_SKU-cad-files.zip`, linked from the
hardware page's Downloads at a `/static/HASH/` URL, and the tool is
`tools/positions/eagle.py <file>.brd --top left`. Arduino publishes no STEP or 3D file; the docs
`pinout.png` and store photos are not geometry sources. The Uno, Mega, Leonardo and Due outlines
are 12 layer-20 wires, 3 of them curved: check that the tool prints the curved corner and not a
plain rectangle. Footprint boxes are pads plus silk, not bodies.

Anchors are the map's numbers in Eagle's frame: mm from the outline centre, +y up, USB on the
left. With `--top left` the tool must print site x equal to Eagle x and site z equal to minus
Eagle y. If it does not, stop and report.

- **`arduino-uno-r3`**: `UNO-TH_Rev3e.brd` (Eagle 9.3.1). Anchors: outline 68.58 x 53.34 mm; hole at (31.75, 8.89), 3.2 mm drill; ZU4 DIP-28 at (12.06, -10.29), R180. Heights: shield headers 8.5 mm (`8x1F-H8.5`); other parts from the part maker's datasheet for the `.sch` part number, else estimated. Watch for: JP2 2x2 is not fitted; there are two 2x3 elements, `ICSP` at the far end for the ATmega328P and `ICSP1` near the USB for the ATmega16U2.
- **`arduino-nano`**: `NanoV3.3.brd` (Eagle 7.7.0); the outline is 4 straight wires. Anchors: outline 43.18 x 17.78 mm; holes at (±20.32, ±7.62), 1.651 mm drill; J1 pin 1 (TX1) at (17.78, 7.62), the end away from the USB. Heights: datasheet p11 side view, board 1.6 mm, plastic spacer 2.5 mm, 18.6 mm overall. Watch for: IC1 FT232RL (MR0), IC2 LM1117 (MR270), C2, C5, D1, RP1 and RP2 are on the bottom; IC3 is turned 45 degrees (R225, see Questions); `A000005-altium.zip` is a second copy of these Eagle files, so use the CAD zip.
- **`arduino-mega-2560-r3`**: `MEGA2560_Rev3e.brd` (Eagle 9.3.0), six 3.2 mm holes. Anchors: outline 101.6 x 53.34 mm; XIO 2x18 pin 1 at (43.21, 24.14), element R270; IC3 TQFP-100 at (0.03, 1.69). Heights: headers 8.5 mm (`8x1F-H8.5`, `18x2F-H8.5`). Watch for: the datasheet drawing (p13-14) is rounded (99 mm long, holes "Ø3mm"), so it is no use for positions; JP5 2x2 is not fitted.
- **`arduino-leonardo`**: `Leonardo_Rev3d.brd` (Eagle 9.3.0), four 3.2 mm holes at the Uno positions. Anchors: outline 68.58 x 53.34 mm; JP1 1x10 centre at (-4.06, 24.13); U2 TQFP-44 at (12.70, -10.16), R180. Heights: headers 8.5 mm; no Arduino drawing exists. Watch for: U1 QFN-44 sits at the same spot as U2 and is "NOT USED" on the schematic, so skip U1; J1 micro-USB is R270.
- **`arduino-due`**: `DUE_V02g.brd` (Eagle 9.3.0), six 3.2 mm holes at the Mega positions. Anchors: outline 101.6 x 53.34 mm; hole at (45.72, -24.13); U1 LQFP-144 at (-1.90, -0.64). Heights: datasheet p24 side views, barrel jack 11.18 mm above the board top (12.83 mm with the board), headers 8.3 mm; a different header height in the `.sch` value is a conflict. Watch for: USB1 (micro-AB, native) and USB2 (micro-B, programming) both sit at x = -49.40; CN2 is 2x5 at 1.27 mm pitch; BR1 is DNP and JP5 is not fitted.

## Shapes these boards need

| Part on the board (map's kind) | Shape | Header style |
|---|---|---|
| USB Type-B socket, Uno and Mega (`usb-b-socket`) | `usb-b` | |
| 2.1 mm DC jack, all but the Nano (`barrel-jack`) | `barrel-jack` | |
| Micro-USB B socket: Leonardo J1, Due USB2 (`micro-usb-b-socket`) | `usb-micro` | |
| Micro-USB AB socket: Due USB1 (`micro-usb-ab-socket`) | `usb-micro` | |
| Mini-USB B socket: Nano J3 (`mini-usb-b-socket`) | `usb-mini` | |
| Shield headers 1x6, 1x8, 1x10 (`female-header-strip`) | none: a header entry | `female-up` |
| XIO 2x18 block, Mega and Due (`female-header-2x18`) | none: a header entry | `female-up`, `rows: 2` |
| Nano J1 and J2, 1x15 (`male-pin-header-strip`) | none: a header entry | `male-down` |
| 2x3 ICSP blocks and the Due's `SPI` block (`pin-header-2x3`) | none: a header entry | `male-up`, `rows: 2` |
| Due CN2 JTAG, 2x5 at 1.27 mm (`pin-header-2x5-1.27`) | none: a header entry (Questions) | `male-up`, `rows: 2`, `pitch: 1.27` |
| Due DEBUG 1x4 (`pin-header-1x4`) | none: a header entry (Questions) | `male-up` |
| ATmega328P DIP-28 in its socket, Uno (`dip-chip-in-socket`) | `chip-dip` | |
| TQFP: ATmega2560, ATmega32U4, Nano ATmega328P (`tqfp-chip`) | `chip-leaded` | |
| SAM3X8E LQFP-144, Due (`lqfp-chip`) | `chip-leaded` | |
| ATmega16U2 MLF32, Due MPM3610 module (`qfn-chip`); not the Nano MCU (decisions) | `chip` | |
| FT232RL SSOP-28, Nano underside (`ssop-chip`) | `chip-soic` | |
| SOT-223 regulators (`sot-223-regulator`) | `regulator` | |
| SOT-23, SOT-23-5, MSOP-8, SC70-5 parts: LP2985, LMV358, MOSFETs (`small-smd-ic`) | `chip-soic`; the Nano's SS1P3L diode D1 is `diode` | |
| 47 uF SMD electrolytic (`electrolytic-capacitor`) | `capacitor-can` | |
| Moulded SMD capacitor, case A or B (`tantalum-capacitor`) | `capacitor` | |
| HC-49 SMD crystal, QS package (`crystal-can`) | `crystal` | |
| 3.2 x 2.5 mm crystal, 32.768 kHz crystal (`smd-crystal-small`) | `crystal-smd` | |
| CSTCE16M0V53-R0 ceramic resonator (`ceramic-resonator`) | `crystal-smd`: nearest shape; it is a resonator, not a crystal | |
| RESET (TS42) and small 157SW buttons (`tactile-button`) | `button` | |
| 0805 LEDs: ON or PWR, L, TX, RX (`led`) | `led` | |
| 1812 resettable fuse (`ptc-fuse`) | `fuse` | |
| SMB rectifier M7 (`diode-smb`) | `diode` | |

## Pitfalls

1. Datasheet pin tables are wrong in places (Nano "Micro-B" and "+3V3" as "5V USB Power"; Mega "D0/Tx1"; Due "D21/SCL1", "D20/SDA1", "D0/TX0"). The truth is `pins_arduino.h` or `variant.h`, and the `.brd`.
2. The pin posters are wrong in places too: the Mega poster puts `~` on D0 and D1 (PWM is 2-13 and 44-46); the Due poster says DAC2/D66 and DAC1/D67 (DAC0 = 66, DAC1 = 67). The truth is the pin file.
3. Copying the Uno's bus pins to another board: SPI is D50-D53 on the Mega, the ICSP header only on the Leonardo and the `SPI` header only on the Due; I2C is D20/D21 on the Mega and D2/D3 on the Leonardo; the Due's SDA1/SCL1 by AREF are 70/71. The truth is each board's pin file.
4. The datasheet header tables merge physical headers into one numbered connector (Uno "JDIGITAL" 18 pins; Mega and Due "24-pin" = POWER + ADCL + ADCH and "26-pin" = JP6 or PWMH + PWML + COMMUNICATION). The truth is the `.brd` element names.
5. VIN range and current per pin disagree inside Arduino's own documents on every board (VIN 6-20, 7-12, 7-15, 6-16 V; 10, 20, 40 mA). Show each as a conflict naming its document; 40 mA is the chip's absolute maximum (Microchip datasheet).
6. An Eagle rot containing `M` (MR0, MR90) means the bottom side; missing it puts the Nano's FT232RL and regulator on top. The truth is the `.brd`.
7. Eagle package boxes are footprints, not bodies, and the USB-B, barrel jack and mini-USB overhang the board edge. The truth is the part maker's datasheet or Arduino's side views.
8. The Leonardo `.brd` has two MCU footprints at one spot; U1 QFN-44 is "NOT USED" (schematic PDF). Also skip parts valued DNP or NM, `FRAME`, fiducials and `TP_` test points (`.sch`).
9. The SKU differs between files: the Due's Tech Specs and datasheet say A000062 and every other Due file A000056; the Leonardo frontmatter lists A000052 and A000057 and there is no datasheet. The truth is the page-data frontmatter and download names.
10. A plain fetch of `/hardware/SLUG/` has no Tech Specs because the page is built by JavaScript. Use `/page-data/hardware/SLUG/page-data.json`; retired and language-reference pages work the same way.
11. CAD zip URLs carry a hash that changes. Cite the hardware page; the PDFs have stable `/resources/` URLs.
12. Newer Arduino documents say CIPO/COPI where the code and older documents say MISO/MOSI. Use one name and mention the other (pinout PDF note).
13. The Altium archives are `.zip.gpg` (encrypted) and the Nano's `A000005-altium.zip` holds Eagle files. No STEP exists, and `pinout.png` and store photos are vendor artwork, not geometry. The truth is the `.brd`.
14. Scripted fetches fail: store.arduino.cc gives 429; ftdichip.com and some Microchip `aemDocuments` URLs give 403; GitHub `blob/` pages give 503, so cite `raw.githubusercontent.com`; DS40002211A needs the `cryptography` package, so use Atmel-2549.

## Per-board notes

### `arduino-uno-r3`

Map entry `boards[0]`. Small: the fact-checked pilot. Blockers: none.
- Traps already in the `research/board-sources.json` entry and still valid (map): VIN 6-20 V appears only on the store page and the retired long-pins page, while the datasheet says 7-12 V; pins 0 and 1 are shared with the ATmega16U2; SDA and SCL by AREF are the same pins as A4 and A5; auto-reset; 500 mA USB fuse; do not feed the 5V or 3V3 pins.
- The Uno tutorial `intro-to-board` page data says 40 mA per I/O pin: that is the chip's absolute maximum, not the 20 mA of the pinout PDF and Tech Specs. Record it as a conflict.
- `ICSP` near the board edge programs the ATmega328P; `ICSP1` near the USB programs the ATmega16U2 (`.brd`). Each is its own header.
- Conflicts that still hold: VIN range; regulator part number (schematic NCP1117ST50T3G, datasheet topology SPX1117M3-L-5); datasheet clock wording; CIPO/COPI against MISO/MOSI. Datasheet "Modified: 19/11/2026"; pinout "Last update: 12 Nov, 2026".

### `arduino-nano`

Map entry `boards[1]`. Medium: parts on the underside, the MCU package conflict, and a datasheet that is wrong in many places. The map's two blockers (package; FTDI) are settled by the decisions; the 45-degree chip is in Questions.
- A6 and A7 are analog input only: no port (pinout PDF shows ADC[6] and ADC[7] with no Px name) and the `standard` port tables stop at pin 19, so `digitalRead` and `digitalWrite` do not work on them. Tag them `input-only`.
- Printed labels: REF (AREF), RST (RESET), TX1 (D1), RX0 (D0); the silk marks PWM with `*` (layer 25), the pinout PDF with `~`.
- The 3V3 pin comes from the FT232RL's 3V3OUT (schematic), 50 mA (pinout PDF). The FTDI datasheet is not used.
- The FT232RL, regulator and diode are on the underside, so they belong in the Underside view.
- IDE: "ATmega328P" and "ATmega328P (Old Bootloader)" are separate menu choices (`nano.menu.cpu`); both leave 30720 bytes for sketches.
- Datasheet errors: "Micro-B USB cable" (it is Mini-B), the "+3V3" row described as "5V USB Power", two rows numbered 12, port B called "Serial Wire Debug", "20 Digital" (Tech Specs: 14). VIN: datasheet p2 "7-15V ... (pin 30)", pinout 7-12 V, Tech Specs 7-12 V nominal; "pin 30" and "pin 27" are the old 1-30 numbering.
- Conflicts: MCU package (decisions); size 45 x 18 (Tech Specs), 43.2 x 18 (drawing), 43.18 x 17.78 mm (Eagle); holes 1.651 mm drill (Eagle) against 1.8 mm (drawing); the datasheet power text names a 3.3 V regulator that the schematic does not have.

### `arduino-mega-2560-r3`

Map entry `boards[2]`; the map's shapeKinds call it `arduino-mega-2560-rev3`, but the page id is `arduino-mega-2560-r3`. Medium: 86 header positions plus two ICSP blocks, every source present. Blockers: none.
- SPI is D50-D53 and the ICSP header, not D10-D13; shields that expect SPI on D11-D13 need the ICSP header (`pins_arduino.h`).
- SDA and SCL by AREF are the same pins as D20 and D21 on COMMUNICATION (pinout PDF shows PD1 and PD0 at both).
- TX3/RX3 are 14/15, TX2/RX2 16/17, TX1/RX1 18/19 (silk, pinout); Serial on 0 and 1 is shared with the ATmega16U2.
- PWM is 2-13 and 44-46 (`pins_arduino.h`), not D0 and D1 as the poster marks. Analog pins are 54-69 in code (A0 = 54).
- XIO 2x18: pins 1 and 2 are +5V and pins 35 and 36 are GND (datasheet p12-13), so it is not 36 I/O pins.
- Datasheet errors: "D0/Tx1", "D21/SCL Digital input 21/I2C Dataline", D14-D21 listed as if on the digital connector, "Four 8-bit PWM Channels", F1 called "Chip Capacitor" (schematic: MF-MSMF050-2 500mA PTC).
- Conflicts: VIN 7-12 V (datasheet p5, Tech Specs) against 6-20 V (pinout); size 101.5 x 53.3, 101.6 x 53.34 and 99 x 53 mm; holes 3.2 mm against "Ø3mm" and "Ø2mm"; `~` on D0 and D1; F1. The `.sch` value reads ATMEGA2560-15AU, the device ATMEGA2560-16AU. The silk says "Arduino.org" (layer 21): leave it out.

### `arduino-leonardo`

Map entry `boards[3]`. Small: the Uno layout with one MCU and no USB-serial chip. The map's blocker is the missing datasheet, which leaves a thin limits table (Questions); the store page is not used.
- A000052 is the same board without headers (frontmatter); the model is A000057.
- I2C is on D2 (SDA) and D3 (SCL), not A4 and A5; SDA and SCL by AREF are the same pins as D2 and D3 (pinout PDF, `pins_arduino.h`).
- SPI is only on the ICSP header (pins 14-17); D11-D13 are not SPI, so Uno shields that use them for SPI do not work (`pins_arduino.h`).
- `Serial` is the USB port and pins 0 and 1 are `Serial1` (`pins_arduino.h`, retired Leonardo and Micro guide). The USB port disappears and returns on every reset, so serial monitors must reconnect (retired guide).
- A6-A11 are D4, D6, D8, D9, D10 and D12, printed beside the digital numbers; PWM includes D13 (3, 5, 6, 9, 10, 11, 13); interrupts are 0, 1, 2, 3 and 7 (`pins_arduino.h`).
- A sketch that sends Keyboard or Mouse input all the time makes re-programming hard (Tech Specs note). Tech Specs say "Micro USB (USB-B)": it is a micro-USB B socket.
- Conflicts: current per pin 10 mA (Tech Specs), 20 mA (pinout), 40 mA (ATmega32U4 absolute maximum p383; retired Leonardo ETH page, a sibling); VIN 7-12 V (Tech Specs) against 6-20 V (pinout); two MCU footprints.

### `arduino-due`

Map entry `boards[4]`. Large: 3.3 V logic, current limits by pin group mapped through `variant.cpp` for 54 and more pins, two USB ports, JTAG. Blockers: none hard; the SKU is settled by the decisions.
- 3.3 V logic, not 5 V tolerant: SAM3X input absolute maximum 4.0 V (Table 45-1, p1378); the datasheet safety note says more than 3.3 V on any I/O pin can damage the board. This is the main beginner trap (Questions).
- Current by pin group at 3.0-3.6 V: group 1 sources 15 mA and sinks 9 mA, group 2 sources 3 mA and sinks 6 mA, 130 mA in total (SAM3X p1378-1380). D2 (PB25) and D13, the LED pin (PB27), are group 2.
- SDA1 and SCL1 by AREF are pins 70 and 71 (`Wire1`, TWI0, PA17 and PA18), not D20 and D21 (`Wire`, TWI1); the datasheet mislabels them "D21/SCL1" and "D20/SDA1".
- SPI is only on the central 2x3 `SPI` header (74/75/76), with chip selects on 10, 4 and 52 (`variant.h`); it is not on D11-D13. `ICSP1` is the ATmega16U2's.
- Two USB ports: programming (USB2, micro-B, through the ATmega16U2) and native (USB1, micro-AB, the SAM3X's own), two entries in the IDE (sam `boards.txt`). The ERASE button wipes the program flash.
- CANRX and CANTX need an external CAN transceiver (Tech Specs); DAC0 doubles as CANRX1 and D53 as CANTX1 (`variant.cpp` comment). IOREF is 3.3 V, so shields that read it switch to 3.3 V logic.
- Datasheet errors: "USB Type-B" and "two USB-B connectors" (both are micro-USB); a "6-pin JTAG connector" with a 10-pin table (`.brd` CN2 is 2x5 at 1.27 mm); 26-pin table row 18 "D0/TX0" (it is RX0).
- Conflicts: SKU (decisions); current 9 and 3 mA by group (Tech Specs) against 8 mA (datasheet p6) against the SAM3X figures, with the 130 mA total agreed; VIN 7-12 V supply and 6-16 V permissible (datasheet p8) against 7-12 V nominal; pinout "DAC2/D66" and "DAC1/D67" against DAC0 = 66 and DAC1 = 67 (`variant.h`, silk); size 101.52 x 53.3 (p23 text), 101.60 x 53.34 (p23 drawing, Eagle), 101.5 x 53.3 mm (Tech Specs); no licence text in the CAD zip.

## Questions for the coordinator, with answers

1. Uno pilot: the `arduino-uno-r3` entry in `research/board-sources.json` cites `store-page`, and the map says VIN 6-20 V appears only there and on the retired long-pins page (a sibling board). Under the decisions such facts have no allowed source. Move every fact that rests on `store-page` to "Left out", or keep any?
2. Nano MCU angle: IC3 is R225 in `NanoV3.3.brd` and the datasheet drawing shows the TQFP turned 45 degrees. Design 18.4 defines `rot` in right-angle steps, and shapes without a front use it only to swap `w` and `d`. Draw `chip-leaded` square to the board with a note, or does the format need 45 degrees?
3. PWM tag: the decision tags pins "the board marks with `~`". The Nano silk marks PWM with `*`, and the map ranks `digitalPinHasPWM` above every printed mark. Take `pwm` from `digitalPinHasPWM` on all five boards?
4. Leonardo A6-A11 are D4, D6, D8, D9, D10 and D12 on the digital header. The decision "A0 and up are category `analog`" meets README's rule that general pins that can also read analog are `digital` with `analog-in`. Which category?
5. Leonardo limits: the decision names Tech Specs and the ATmega32U4 datasheet. The full-pinout PDF also gives 20 mA per pin, 50 mA on 3V3 and VIN 6-20 V. May those fill limits rows (the 3V3 current has no other source), or appear only as conflicts?
6. Due voltage: the map says every I/O pin should carry a Careful warning for 3.3 V logic. README gives Careful to pins with a catch, and group 2 pins already need one for their lower current. Careful on every pin, or a watch-out plus Careful only where a pin differs?
7. Due interrupts: the map names no source for which Due pins can trigger an interrupt (it records PWM and timer attributes from `variant.cpp`). Which document sets `interrupt` on the Due?
8. Due CN2 (2x5, 1.27 mm, JTAG) and DEBUG (1x4): the map lists them as male headers but does not say they are fitted on the board as sold, and does not name the DEBUG pins. Draw them as headers with pins (bus kind `debug`), or leave them out?

**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Drop `store-page` as a source for any page fact. The Uno's "6 to 20 V" stays only as a "Where
   sources disagree" entry citing the store page as it was quoted on 2026-11-24 (README rule 3);
   the limits rows use the datasheet's 7 to 12 V and 20 V maximum.
2. Draw `chip-leaded` square to the board; the README says it is fitted at 45 degrees.
3. Yes: `pwm` comes from `digitalPinHasPWM` on all five boards. The printed mark goes in no field.
4. A6 to A11 on the Leonardo's digital header are `digital` with an `analog-in` tag. "A0 and up
   are `analog`" applies only to the pins on the analog header.
5. Yes. Arduino's own full-pinout PDF may fill limits rows, with a conflict entry wherever it
   disagrees with another source.
6. A watch-out says the Due works at 3.3 V and that 5 V damages it. Careful goes only on pins
   with a further catch (group 2's lower current).
7. Arduino's `attachInterrupt()` reference page (docs.arduino.cc, language reference) lists the
   interrupt pins for every board in this recipe. It is the source for the `interrupt` tag on
   all five.
8. Draw CN2 and DEBUG only if Arduino's datasheet drawing or full-pinout shows them fitted, as
   `rows: 2` and single-row headers with bus kind `debug` and pin names from the schematic.
   Otherwise leave them out and say so in the README.
