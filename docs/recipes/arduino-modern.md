# Recipe: Arduino, newer lines

Read `docs/recipes/README.md` first, then `docs/recipes/arduino-classic.md`: the docs pages,
the Tech Specs data and the core's variant files work the same way here, and its decisions
apply unless this file says otherwise. Research map: `research/scouting/arduino-modern.json`
(every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `arduino-uno-r4-minima` | Arduino UNO R4 Minima | ABX00080 | Pilot. |
| `arduino-uno-r4-wifi` | Arduino UNO R4 WiFi | ABX00087 | After the Minima. Its own file, not derived: the parts differ too much. |
| `arduino-nano-esp32` | Arduino Nano ESP32 | ABX00083, the board without pins | |
| `arduino-nano-33-ble` | Arduino Nano 33 BLE Rev2 | ABX00071, the board without pins | |
| `arduino-nano-33-ble-sense` | Arduino Nano 33 BLE Sense Rev2 | ABX00069, the board without pins | Derived from the Nano 33 BLE: same layout, more sensors. |
| `arduino-nano-every` | Arduino Nano Every | ABX00028, design V4.0, the board without pins | |
| `arduino-mkr-wifi-1010` | Arduino MKR WiFi 1010 | ABX00023, board V2.0 | |
| `arduino-pro-mini` | Arduino Pro Mini | SparkFun DEV-11113, 5 V and 16 MHz, board v14 | Arduino has retired it and says SparkFun designed and made it: `maker` is `sparkfun`. |

## Decisions already made

- **Number used in code:** what a sketch types, as in the classic recipe.
- **Top of the flat drawing:** the USB end. Each board's file has its own frame, so the
  `--top` value is given per board under Geometry; do the mirror check every time.
- **Nano-shaped boards sold with and without pins:** model the board without pins. Its rows
  are style `castellated`. `modelNote` says the version with pins has them pointing down, and
  the with-pins part number is an alias.
- **Rev2 boards:** the Nano 33 BLE and BLE Sense pages are the Rev2 boards on sale. The
  end-of-life first versions are aliases, and what changed goes under "Where sources
  disagree".
- **Pro Mini:** rows and the six-hole serial row are style `holes`. One page, for the 5 V
  and 16 MHz board. The 3.3 V and 8 MHz board is an alias, and the first watch-out says two
  versions exist and how to tell them apart.
- **UNO R4 WiFi LED matrix:** one part with 96 `led` shapes at the positions the 3D file
  gives.
- **UNO R4 logic level:** `filters.logic` is `5`. On the WiFi board the pins that belong to
  the ESP32-S3 module work at 3.3 V: they are Careful, and a watch-out says so.
- **MKR WiFi 1010:** `filters.shape` is `breadboard`. Its battery and I2C sockets are headers
  with style `socket` and their pins listed.
- **Chip limits behind a refusing website:** Nordic's product specification refuses scripted
  requests. Use the radio module maker's datasheet (u-blox NINA-B3) for limits, and leave
  out any value only the Nordic document states.
- **Licence:** Arduino's files are CC BY-SA 4.0 and SparkFun's Pro Mini files are CC BY-SA
  3.0. The README credits the maker and names the licence.

## Where each kind of fact comes from

`<slug>` is the docs page name (step 1), `<SKU>` the variant's part number and `<directory>` the page data's `result.pageContext.directory`.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| SKUs, status, download list, source folder | `https://docs.arduino.cc/page-data/hardware/<slug>/page-data.json` | JSON: `result.data.product.childMdx.frontmatter` (SKUs, `status`), `result.data.downloads.edges` and `result.data.interactive.edges` (`publicURL`), `result.pageContext.directory` | `https://docs.arduino.cc/hardware/<slug>/` is an empty shell to scripts. `status` "end-of-life" marks a retired revision. |
| Identity: name, MCU, clock, memory, nominal VIN | Tech Specs: `result.data.techspecs.fields.content` in the page data, same text as `https://raw.githubusercontent.com/arduino/docs-content/main/content/<directory>/tech-specs.yml` | YAML | Its board sizes are rounded, include the USB overhang or carry typos: card fact only. |
| Recommended operating conditions, part list by designator, header pin tables, power tree, revision history | `https://docs.arduino.cc/resources/datasheets/<SKU>-datasheet.pdf`, generated from `https://raw.githubusercontent.com/arduino/docs-content/main/content/<directory>/datasheet/en-datasheet.md` (older boards: `datasheet.md`) | Read the Markdown; link the PDF | Pin tables have copy-paste errors. No board here has an absolute-maximum table. |
| Printed labels, MCU port or GPIO per pin, alternate functions, default bus marks, per-pin current notes, LED and strapping warnings | `https://docs.arduino.cc/resources/pinouts/<SKU>-full-pinout.pdf` | PDF, 2 to 4 pages; text with `pypdf` (letters sometimes come out spaced) | Page 2 or 3 ("Advanced") shows internal parts. Footer: "Last update" and the CC BY-SA 4.0 notice. |
| Which MCU pin drives each on-board part | `https://docs.arduino.cc/resources/schematics/<SKU>-schematics.pdf`; Altium cad zips also hold `Schematic <SKU>.PDF` | PDF | Part numbers are often strokes, not text: take them from the BOM or the topology table. |
| Number used in code, default buses, `LED_BUILTIN`, PWM pins, internal pins | The core's `variants/<V>/pins_arduino.h` with `variant.cpp` (or `.c`, `.h`) and `boards.txt`; exact URLs in the board's `pinDefinitions` in the map | C source on raw.githubusercontent.com | Nano ESP32: `espressif/arduino-esp32`, variant `arduino_nano_nora`. |
| Outline, holes, header pads, part centres and turns | `<SKU>-cad-files.zip` and `<SKU>-step.zip` from the page data; stable copy at `https://raw.githubusercontent.com/arduino/docs-content/main/content/<directory>/downloads/<file>` | Altium PcbDoc, STEP AP214 (mm), Gerber (mm) with Excellon drill (inch), Eagle XML, Eagle centroid `.mnt`/`.mnb` | Origin at the board's lower-left corner, CAD y up. Files and tools per board under Geometry. |
| Check of outline, hole size and spacing, header height | Mechanical drawing in `content/<directory>/datasheet/assets/` (also in the datasheet's "Mechanical Information") | PNG, or SVG with text as paths (render with `pymupdf`) | The UNO R4 WiFi and Minima drawings are one file. |
| Part numbers and package sizes | BOM in the cad zip: UNO R4 CSV (`Manufacturing files/BOM/Bill of Materials-...csv`), Nano 33 BLE Rev2 xlsx, Nano Every CSV; Eagle element values on the MKR and Pro Mini | CSV, XLSX, Eagle XML | Descriptions sometimes give sizes (ESP32-S3-MINI-1 15.4 x 20.5 x 2.4 mm, LQFP64 10 x 10 mm, inductor 4.5 x 4.5 x 1.8 mm). |
| Body size and height | The STEP body; otherwise the part maker's datasheet, as in the classic recipe | STEP, PDF | Otherwise estimate and label. |
| Chip absolute maximum, I/O drive, strapping pins | Chip makers: Renesas RA4M1, Espressif ESP32-S3 and ESP32-S3-MINI-1, u-blox NORA-W10, NINA-B3, NINA-W10, Microchip ATmega4809, SAMD21, ATmega328P, MIC5205, TI BQ24195L | PDF | Never an Arduino page. Microchip `aemDocuments` links sometimes refuse scripts; the `/downloads/en/DeviceDoc/` form works. |
| Licence | `License.txt` in each cad zip; pinout PDF footer; `https://raw.githubusercontent.com/arduino/docs-content/main/LICENSE.md` | Text | `*-altium.zip` files and the Rev1 Nano 33 zip carry no licence file. LICENSE.md's first line says "Attribution 4.0" but its link and text are BY-SA 4.0. |
| End-of-life first versions | `https://docs.arduino.cc/page-data/hardware/nano-33-ble/page-data.json` (and `nano-33-ble-sense`), `ABX00030-cad-files.zip`, `ABX00030-full-pinout.pdf` | As above | For aliases and "Where sources disagree" only. |
| Pro Mini (retired) | `https://raw.githubusercontent.com/arduino/docs-content/main/content/retired/01.boards/arduino-pro-mini/content.md`; SparkFun DEV-11113 and DEV-11114 pages; SparkFun graphical datasheet `ProMini16MHzv2.pdf`; Eagle v14 | Markdown, HTML, PDF, Eagle 6.5 XML | Arduino's `arduino-pro-mini-reference-design.zip` is byte-identical to SparkFun's v14 files. |

## Steps

One board, research first. README sections 3 and 6 say what goes where; these are the Arduino steps.

1. Fetch `https://docs.arduino.cc/page-data/hardware/<slug>/page-data.json` with Python `urllib` and the user agent `Mozilla/5.0 (doc-check)`. Slugs: `uno-r4-minima`, `uno-r4-wifi`, `nano-esp32`, `nano-33-ble-rev2`, `nano-33-ble-sense-rev2`, `nano-every`, `mkr-wifi-1010`. Pro Mini: `https://docs.arduino.cc/page-data/retired/boards/arduino-pro-mini/page-data.json` and its `content.md`.
2. From it take every SKU and the `status` (`result.data.product.childMdx.frontmatter`), `result.pageContext.directory`, and each downloads and interactive edge as its name plus `https://docs.arduino.cc` + `publicURL`.
3. Copy the Tech Specs YAML (`result.data.techspecs.fields.content`) and take the identity facts from it: name, SKUs with and without headers, microcontroller, clock, memory, nominal VIN. Its size is a card fact only; it is a conflict with the CAD size unless it is the same number rounded, as in the classic recipe.
4. Make a new empty folder in your scratch directory and download into it: `<SKU>-datasheet.pdf`, `<SKU>-schematics.pdf`, `<SKU>-full-pinout.pdf`, the cad, step and altium zips from step 2, and the datasheet Markdown. Nothing from it goes into the repository.
5. Take the revision from the last row of the Markdown's "Revision History" table and quote its date as written (the table mixes dd/mm/yyyy and mm/dd/yyyy). Never cite the PDF footer's "Modified" date.
6. List each zip without extracting executables and quote its `License.txt`. Find the files Geometry names for this board; if they are not there, stop and report.
7. Write each header's pins in order from the datasheet pin table, which numbers them along each connector. On the UNO R4 boards split its 14- and 18-pin connectors into the four physical strips (Pitfalls).
8. Check every pin against the full-pinout PDF (Pro Mini: SparkFun's graphical datasheet): printed label into `printed` (from the silk layer where the board file has one, as in the classic recipe; see Questions), MCU port or GPIO and alternate functions into `functions`. Where the datasheet disagrees, the pinout and the core win; record the conflict.
9. Open the variant files named in the board's `pinDefinitions` in the map. Take each D and A number with its MCU port, `PIN_WIRE_SDA`/`PIN_WIRE_SCL` and any `Wire1` pins, `PIN_SPI_*` and `SS`, the pins `Serial` and `Serial1` use, `LED_BUILTIN` and the RGB LED pins, the PWM pins, and the internal pins on no header (they belong to parts). From `boards.txt` take the variant name, `F_CPU` and `upload.maximum_size`.
10. Recommended rows come from the datasheet's "Recommended Operating Conditions" (VIN, VUSB, temperature). For per-pin and total current cite both the Tech Specs and the pinout PDF note, and record a conflict where they differ.
11. Absolute-maximum rows come from the chip maker's datasheet (table above; NINA-B3 for the nRF52840 boards, as decided). No absolute-maximum row comes from an Arduino page.
12. Parts: designators and descriptions from the datasheet's "Board Topology" table, part numbers from the BOM or the Eagle element value, and the MCU pins each part uses from the schematic and pinout page 2 or 3.
13. Where the hardware index has an end-of-life page with the same board name (`nano-33-ble` beside `nano-33-ble-rev2`), open it, compare Tech Specs and revision history, and record each changed part as a conflict. Its SKUs become aliases.
14. Record the licences (`License.txt`, the pinout footer, the Pro Mini's Eagle frame text). Put every URL in `sources`; for a download, the `/static/<hash>/` URL you used, a note that it changes when Arduino re-uploads, and the hardware page or raw docs-content path as the stable parent. The research file is complete.
15. Run the tools Geometry names for the board, with its `--top`, on the files in your scratch folder.
16. Compare the output with the board's check values under Geometry and with the mechanical drawing. If one is off, the wrong file, layer or `--top` was used: fix that, never the numbers.
17. Take header pin positions from drill holes, Altium component records (origin is pin 1) or Eagle package pads, never from a STEP header body.
18. Body sizes and heights: the STEP where the board has one; otherwise the BOM description, the IPC package name (`QFN50P700X700X90` is 7.00 x 7.00 x 0.90 mm) or the part maker's datasheet, as in the classic recipe; otherwise estimate and label. A part past the outline (UNO R4 barrel jack, Nano USB socket) gets `overhang: true`.
19. After the first render do the mirror check against the full-pinout PDF's board picture (Pro Mini: SparkFun's graphical datasheet), then write the geometry record in the README.

## Geometry

Every file below has its origin at the board's lower-left corner with CAD y up, and every USB socket sits on the CAD left edge, so `--top left`, as in the classic recipe. The Pro Mini has no USB socket (see its entry).
Check values are site coordinates (x, z) in mm, worked out from the map's CAD numbers in the frame of README section 2: use them to check the tool, never type them in.

### `arduino-uno-r4-minima`
- Files, in `ABX00080-cad-files.zip`: Gerber `PCB.GM4` (outline), `NC Drill/PCB-RoundHoles.TXT` (holes), `Additional files/PCB(ABX00080).step` (parts).
- Run `tools/positions/gerber.py --outline PCB.GM4 --drill PCB-RoundHoles.TXT --top left`, then `tools/positions/step.py "PCB(ABX00080).step" --top left`. USB-C J3 is at CAD x 3.89.
- Heights: STEP bodies; shield headers 8.5 mm (mechanical drawing); SWD header 6.3 mm (BOM "HPH2-A-10-SGA ... H6,3").
- Trips: the drill file is in inches (`INCH,LZ`, format 2:5) and the Gerber in mm, so header holes must come out 2.54 mm apart. Tool T04 (0.85 mm) is the 32 header holes, T05 the 6 ICSP holes, T08 (3.2 mm) the 4 mounting holes. The STEP's ICSP J1 (67.44, 24.13) is a body origin, not the holes (x 63.63 and 66.17, y 25.40 to 30.48). Barrel jack J4 is centred at CAD x -1.96: `overhang: true`.
- Check: 68.58 x 53.34 mm; mounting hole at (-20.32, 24.13), 3.2 mm; first digital hole (SCL) at (-15.49, -24.13).

### `arduino-uno-r4-wifi`
- Files, in `ABX00087-cad-files.zip`: `Manufacturing files/Gerber/PCB.GM4`, `NC Drill/PCB-RoundHoles.TXT`, `Additional files/PCB(ABX00087).step` (or `UNO_R4_WIFI.step` in `ABX00087-step.zip`, which has a stable raw docs-content URL).
- Run `tools/positions/gerber.py --outline PCB.GM4 --drill PCB-RoundHoles.TXT --top left`, then `tools/positions/step.py "PCB(ABX00087).step" --top left`. USB-C J1 is at CAD x 3.89. Fallback: `tools/positions/altium.py PCB.PcbDoc --top left` (component X/Y in mil).
- Heights: STEP bodies; shield headers 8.5 mm (drawing); ESP32-S3-MINI-1 15.4 x 20.5 x 2.4 mm (BOM).
- Trips: the matrix LEDs are STEP products named `1` to `96`; they become the matrix part's 96 `led` shapes. Drill units, header bodies and the barrel jack (J5, CAD x -1.96, `overhang: true`) as on the Minima.
- Check: 68.58 x 53.34 mm; the holes either side of the Uno gap, D8 at (7.37, -24.13) and D7 at (11.43, -24.13); USB-C J1 at (-30.40, -11.20).

### `arduino-nano-esp32`
- Files: `NANO_ESP32.step` in `ABX00083-step.zip`; `PCB.PcbDoc` in `ABX00083-cad-files.zip` (Altium only: no Gerber, no BOM); drawing `top-measurements.svg`.
- Run `tools/positions/altium.py PCB.PcbDoc --top left` (outline, edge rows, parts), then `tools/positions/step.py NANO_ESP32.step --top left` (bodies and heights). USB-C J1 is at CAD x 3.64.
- Heights: STEP bodies. Board thickness is not stated (the Altium layer stack sums to about 1.59 mm).
- Trips: the STEP's JP1 (30.34, 1.27) and JP2 (12.69, 16.51) are body origins, not pin 1. M1, U1, E1 and X1 all resolve to (28.82, 14.08): that is M1's position; take any of the others from the PcbDoc. The USB-C socket overhangs the short edge (the Tech Specs' 45 mm includes it).
- Check: 43.18 x 17.78 mm; edge pads at z ±7.62 from x -17.78 to 17.78; module M1 at (7.23, -5.19).

### `arduino-nano-33-ble`
- Files, in `ABX00071-cad-files.zip`: `Additional files/NANO33BLE.step`, `Manufacturing files/NC Drill/NANO33BLE.TXT`, Gerber `NANO33BLE.GKO` (or the GM layer whose extents are 43.18 x 17.78 mm); drawing `Outline.png`.
- Run `tools/positions/gerber.py --outline NANO33BLE.GKO --drill NANO33BLE.TXT --top left`, then `tools/positions/step.py NANO33BLE.step --top left`. Micro-USB J1 is at CAD x 1.28.
- Heights: STEP bodies. Trips: edge pads come from the drill file, not the STEP header bodies; the micro-USB socket overhangs the short edge.
- Check: 43.18 x 17.78 mm; four holes R0.83, 40.64 mm apart along x and 15.24 mm across; module U1 at (13.96, 0).

### `arduino-nano-33-ble-sense`
- Files: `NANO33BLE_SENSE.PcbDoc` in `ABX00069-cad-files.zip`, the only CAD (no STEP, Gerber or BOM); drawing `outline.png`.
- Run `tools/positions/altium.py NANO33BLE_SENSE.PcbDoc --top left`. Micro-USB J1 is at CAD x 1.28 (50.4 mil).
- Heights: the Altium records mostly have none. Shared parts from the Nano 33 BLE Rev2 STEP (U2, U7 and U6 agree within 0.05 mm); sensors from their makers' datasheets, or estimate and label.
- Trips: units are mil; header records have pin 1 as origin; the edge-row footprint is named `PINHD-1X14_5VF` but has 15 pads, so count pads.
- Check: 1700 x 700 mil (43.18 x 17.78 mm); JP2 pin 1 at (-17.78, 7.62), JP3 pin 1 at (17.78, -7.62); module U1 at (13.96, 0).

### `arduino-nano-every`
- Files, in `ABX00028-cad-files.zip` (V4.0): `NANOEveryV4.0_Documentation/NANOEveryV4.0.mnt` (top) and `NANOEveryV4.0.mnb` (bottom), and the V4.0 `.dxf`. The Eagle V3.0 `.brd` in `ABX00028-altium.zip` is a cross-check only: older layout, no licence file.
- Run `tools/positions/dxf.py <the V4.0 .dxf> --top left` (outline, holes, edge pads), then `tools/positions/table.py NANOEveryV4.0.mnt --top left` and the same for the `.mnb`. Micro-USB J1 is at CAD x 2.97.
- Heights: none in the centroid file (it names the packages); the part makers' datasheets, as in the classic recipe, or estimate and label.
- Trips: centroid lines read `name x y rot value-package`, mm from the lower-left corner, and carry no outline: the centre must come from the 43.18 x 17.78 mm outline, not the spread of parts. U1 is turned 135 degrees. Do not mix in V3.0 positions (J1 moved from x 1.28 to 2.97). J2 on the bottom is unfitted test pads: leave it out. The BOM's "DNM" on JP2/JP3 is the header strip; the castellated pads remain.
- Check: 43.18 x 17.78 mm; holes (1.651 mm) at x ±20.32, z ±7.62; U1 at (10.13, 0).

### `arduino-mkr-wifi-1010`
- Files: `MKRWiFi1010V2.0.brd` (Eagle 9 XML) in `ABX00023-cad-files.zip`; drawings `mkrwifif1010_outline.png` and `mkrwifif1010_mountingHoles.png`.
- Run `tools/positions/eagle.py MKRWiFi1010V2.0.brd --top left`. Micro-USB J1 is at CAD x 1.10.
- Heights: no STEP; part makers' datasheets as in the classic recipe (the SAMD21's `QFN50P700X700X90` is 7.00 x 7.00 x 0.90 mm), or estimate and label.
- Trips: pad positions come from each element's library package. Element origins are not row centres: J3 (22.13, 2.34) and J5 (55.15, 22.66, `R180`) are 13 pitches apart. J2's 2x3 SMT pads are unfitted: leave them out.
- Check: 61.5 x 25.0 mm; holes (2.25 mm) at x ±28.50, z ±10.25; U1 at (-4.55, 0).

### `arduino-pro-mini`
- Files: `Arduino-Pro-Mini.brd` (Eagle 6.5 XML) in SparkFun's `Arduino-Pro-Mini-v14.zip` or Arduino's identical `arduino-pro-mini-reference-design.zip`. No STEP and no drawing.
- Run `tools/positions/eagle.py Arduino-Pro-Mini.brd --top up`, pending Questions: there is no USB socket, and the FTDI row JP1, where a USB-serial adapter plugs in, is on the CAD top edge (y 31.75 of 33.02).
- Heights: the board is 0.8 mm thick (SparkFun "0.8mm Thin PCB"); parts from their makers' datasheets as in the classic recipe, or estimate and label.
- Trips: JP7 (`MR90`), JP6 (`MR270`) and JP1 (`MR0`) are mirrored to the bottom layer, so their package pads are mirrored too: check each row's pin order against SparkFun's graphical datasheet. U1 is turned 315 degrees. The interior pairs JP2 and JP3 carry A4/A5 and A6/A7.
- Check, with `--top up`: 17.78 x 33.02 mm; long rows at z ±7.62; U1 at (2.54, 0).

## Shapes these boards need

| Part on the board | Shape | Header style |
|---|---|---|
| USB-C socket, Hirose CX90B-16P (UNO R4 boards, Nano ESP32) | `usb-c` | |
| Micro-USB socket, Hirose ZX62-AB-5PA (Nano 33 BLE, Sense, Every, MKR) | `usb-micro` | |
| DC jack 2.1 x 5.5 mm, 4UCON 19TW-746 (UNO R4) | `barrel-jack`, `overhang: true` | |
| UNO R4 shield strips 1x8, 1x6, 1x10, 1x8 | none: the header draws them | `female-up`, one header per strip |
| 2x3 ICSP header (UNO R4), 2x3 ESP32-S3 header J6 and 1x3 JOFF (OFF, GND, VRTC) on the WiFi | none | `male-up`; `rows: 2` for the 2x3 ones |
| 2x5 1.27 mm SWD header J2 (Minima) | none | `male-up`, `rows: 2`, `pitch` 1.27; pins on bus `debug` |
| Nano 1x15 edge rows | none | `castellated` (decided) |
| MKR 1x14 pin rows | none | not settled: see Questions |
| Pro Mini 1x12 rows, 1x6 FTDI row, 1x2 interior pairs | none | `holes` (decided) |
| JST sockets: SH Qwiic 4-pin (WiFi J2), SH ESLOV 5-pin (MKR J4), PH 2-pin LiPo (MKR J7) | `jst` | `socket` (MKR decided; WiFi see Questions) |
| Radio module with printed antenna: ESP32-S3-MINI-1-N8, NORA-W106-10B, NINA-B306, NINA-W102 | `module` with a `can` on it, as in the worked example; `antenna` for the printed antenna end | |
| 12 x 8 LED matrix (WiFi) | one part with 96 `led` (decided) | |
| Leaded square chips: RA4M1 LQFP64, ATmega4809 TQFP48, ATmega328P TQFP32 | `chip-leaded` | |
| Leadless chips: SAMD21, ATSAMD11, BQ24195L, ATECC508A, MP2322, ISL854102, TXB0108, GD25B128 flash (package not stated); the encapsulated buck module MPM3610 (Nano Every) | `chip` | |
| LGA sensors: BMI270, BMM150, LPS22HB, HS3003, APDS-9960 | `chip` | |
| MEMS microphone MP34DT06JTR (Sense) | `microphone` | |
| Five-lead regulators AP2112K-3.3, MIC5205; SGM2205 (WiFi U5, package not stated: check its datasheet) | `chip-soic` | |
| Reset button | `button` | |
| Single LEDs (power, TX, RX, `LED_BUILTIN`) | `led` | |
| RGB LED (Nano ESP32 DL1, Nano 33 DL3, MKR DL4) | `led-rgb` | |
| 32.768 kHz crystal (MKR Y1, Nano ESP32 Y1), Pro Mini resonator Q1 | `crystal-smd` | |
| Buck inductor 4.5 x 4.5 x 1.8 mm (UNO R4 L3) | `inductor` | |

## Pitfalls

1. Tech Specs values are not limits. The MKR's "Input Voltage (nominal) 5-7V" would damage it; its datasheet gives VIN 5.5 V maximum. Limits come from the datasheet and the chip maker.
2. Datasheet pin tables carry copy-paste errors: the Nano ESP32's D0/RX is described as "Digital pin 1" and D13 typed "NC"; the MKR text says the 5V pin supplies nothing while its table says "+5V Power Out". The full-pinout PDF and the core show the truth.
3. Sibling boards do not share pin tables: the Minima's D10 is P112, the WiFi's P103; CAN is on D4/D5 on the Minima, D10/D13 on the WiFi. Each board's own `variant.cpp` decides.
4. Arduino's fork `arduino/arduino-esp32` has no Nano ESP32 variant. The numbers are in `espressif/arduino-esp32` `variants/arduino_nano_nora`.
5. No board here has an absolute-maximum table, and the Nano and MKR "Recommended Operating Conditions" give only temperature (power "TBC"). Absolute maximums come from the chip maker's datasheet; never invent a row.
6. Per-pin current differs between Tech Specs and the pinout PDF (Nano 33 BLE 10 mA against 15 mA out, 5 mA in, 25 mA total; Nano Every 20 mA against "40mA, 20mA recommended"). Show both and record the conflict.
7. Rev1 and Rev2 Nano 33 boards share a name and a core variant but not their chips (Rev1 LSM9DS1, HTS221, MPM3610; Rev2 BMI270 + BMM150, HS3003, MP2322). The Sense Rev2 revision history shows the change; a Rev1 tutorial is not a source.
8. A STEP designator's own transform is identity; its placement is on its first child. Some designators share one placement, and a header body's origin is not pin 1. A reader that takes only the designator's transform puts parts at the file origin: if `step.py` does, stop and report.
9. The UNO R4 BOM lists JANALOG as one 14-way part and JDIGITAL as one 18-way part. They are 8+6 and 10+8 strips, with the 4.06 mm gap between the digital strips (drill file x 41.66 to 45.72).
10. Tech Specs sizes are not board sizes: Nano 18 x 45 mm against 17.78 x 43.18 mm; UNO R4 "68.85 mm" against 68.58 mm. The CAD outline and the mechanical drawing are the truth.
11. File names lie: `ABX00028-altium.zip` holds Eagle V3.0 files while the cad zip is V4.0; the ABX00030/31 Altium download is an encrypted `.gpg` that cannot be opened.
12. The datasheet PDF footer "Modified" is the day the PDF was generated. Cite the last Revision History row of the Markdown.
13. `docs.arduino.cc` hardware and retired pages are empty to scripts: use `page-data.json` or the docs-content Markdown. `/static/<hash>/` download URLs change when Arduino re-uploads a file: record the stable parent too.

## Per-board notes

The full source list for each board is its entry in `research/scouting/arduino-modern.json` (`boards[]`, by `name`).

### `arduino-uno-r4-minima`
- Watch-outs: 8 mA per pin and 60 mA in total (pinout PDF); VIN 6 to 24 V (datasheet); `Serial` is native USB and D0/D1 are `Serial1` (`pins_arduino.h`); power-header pin 1 is BOOT, not NC as on the R3 (datasheet analog table). Notes: CAN on D4 (TX) and D5 (RX) (`pins_arduino.h`); the SWD header is 1.27 mm pitch (BOM).
- Conflicts: width 68.85 mm (Tech Specs) against 68.58 mm; datasheet revision 3 (28/03/2024) "Update Rated Current", while Tech Specs and pinout now both say 8 mA; the drawing is the WiFi's file and shows only shared features.
- Difficulty: medium. A good pilot: full CAD set (Gerber, drill, STEP, BOM) and one `Wire` bus. Blocks: nothing.

### `arduino-uno-r4-wifi`
- Watch-outs: two logic levels: the RA4M1 header pins are 5 V, the ESP32-S3 side (J6, Qwiic) is 3.3 V and not 5 V tolerant (datasheet "Pin Voltage"; pinout PDF warning); 8 mA per pin, far below the R3's 20 mA (Tech Specs; datasheet "Pin Current"); VIN 6 to 24 V (datasheet).
- Careful and notes: the Qwiic socket is `Wire1` on 26/27 at 3.3 V, not A4/A5 (datasheet "The Qwiic I2C bus object is Wire1"); `Serial` goes to USB through the ESP32-S3 (internal pins 22/23) and D0/D1 are `Serial1` (`pins_arduino.h`); CAN on D10 (TX) and D13 (RX) needs an external transceiver (`pins_arduino.h`); A0 is the 12-bit DAC and A1 to A3 the op-amp +, - and out (datasheet analog table); power-header pin 1 is BOOT; the matrix runs on RA4M1 pins 28 to 38, on no header (`variant.cpp`): part pins, not header pins.
- Conflicts: width as on the Minima; this pinout PDF has no per-pin current note while the Minima's says 8 mA and 60 mA; the datasheet treats JANALOG/JDIGITAL as 14- and 18-pin connectors; revision dates mix formats ("10/29/2025" beside "20/10/2026").
- Difficulty: large: two logic levels, the 96-LED matrix, J6, JOFF and Qwiic. Blocks: the RA4M1 per-pin absolute maximum is in the Renesas datasheet (reachable, not yet read). The map's matrix and logic-level blockers are settled by the decisions.

### `arduino-nano-esp32`
- Watch-outs: 3.3 V logic, not 5 V tolerant (datasheet "Pin Voltage"); no 5 V pin, VBUS gives 5 V only on USB power (datasheet "VBUS"); pin numbers depend on the IDE menu, "By Arduino pin (default)" or "By GPIO number (legacy)", and examples written with GPIO numbers break on the default (`boards.txt`, `pins_arduino.h`). `code` follows the default; GPIO names from the pinout go in `functions`.
- Careful: B0 (JP1 pin 3, GPIO46) and B1 (JP1 pin 13, GPIO0) are strapping pins wired to the red and green LED (pinout PDF); D1/TX0 has a 499 ohm series resistor (pinout PDF). Notes: D13 is SCK and `LED_BUILTIN` (`pins_arduino.h`); only 5 PWM outputs at once (Tech Specs).
- Conflicts: datasheet table errors (JP1 pin 1 typed "NC"; JP2 pins 14 and 15 described as "Digital pin 1" and "Digital pin 0"; BOOT0/BOOT1 where pinout and silkscreen say B0/B1; "VBUS" against the pinout's "VUSB"); first-batch boards have an RGB LED with green and blue swapped (pinout PDF); the pinout shows two "Last update" dates.
- Difficulty: medium: two numbering schemes, strapping pins on the header, Altium without Gerbers. Blocks: nothing.

### `arduino-nano-33-ble`
- Watch-outs: 3.3 V only, not 5 V tolerant; position 12 is VUSB, not connected unless the VUSB jumper is closed (datasheet section 1 and pin table); on USB power VIN sits behind a Schottky diode and a regulator needing at least 4.5 V, so USB must give 4.8 to 4.96 V (datasheet power-tree note).
- Careful: D0 is TX (P1.03) and D1 is RX (P1.10), the reverse of the Uno (`pins_arduino.h` `PIN_SERIAL_TX 0`; pinout "~D0/TX"); A4/A5 have pull-ups and are the I2C pins, not for analog input (datasheet 2.2); D13 is `LED_BUILTIN` and SCK, switched through MOSFET Q1 (pinout page 3). Note: the sensors use `Wire1` (P0.14/P0.15) and are powered from P0.22 (pinout page 3).
- Conflicts: per-pin current 10 mA (Tech Specs) against 15 mA out, 5 mA in, 25 mA total (pinout); PWM "all digital pins (4 at once)" (Tech Specs) against D3, D5, D6, D9, D10 (datasheet) and `~` on every D pin (pinout); VIN 5 to 18 V (Tech Specs) against 5 to 21 V (Rev1 pinout); Rev1 (ABX00030) had the LSM9DS1 and MPM3610, and the Rev1 datasheet lists MP2322 although its Eagle board has MPM3610.
- Difficulty: medium. Blocks: nothing; nRF52840 limits come from NINA-B3, as decided. The micro-USB part number comes from the Rev1 Eagle file: confirm it in the Rev2 BOM xlsx, which the scouting did not open.

### `arduino-nano-33-ble-sense`
- Derived from the Nano 33 BLE: the same headers, pins, watch-outs and Careful pins. Add the four extra sensors (microphone, gesture sensor, pressure sensor, temperature and humidity sensor) and their internal pins.
- Careful: the sensors are powered from P0.22 (`PIN_ENABLE_SENSORS_3V3`, 33), and code that switches it off stops every sensor (pinout page 3). Note: the microphone uses PDM on internal pins 27 to 29, not header pins (`pins_arduino.h`).
- Conflicts: revision history row 3 (10/11/2022) "LSM9DS1 -> BMI270+Bmm150, HTS221 -> HS3003, MPM3610 -> MP2322", so Rev1 tutorials name chips this board lacks; PWM "5" (Tech Specs) against the BLE Rev2's "all digital pins (4 at once)"; "APDS-9660" (datasheet) against "APDS9960" (Tech Specs); per-pin current as on the BLE.
- Difficulty: medium: Altium only, sensor heights unknown. Blocks: no STEP or Gerber (the PcbDoc route works); the sensor datasheets were not opened; Nordic as on the BLE.

### `arduino-nano-every`
- Watch-outs: 5 V logic; 40 mA absolute maximum per pin, 20 mA recommended, 100 mA per port group, 200 mA per package (pinout PDF); `Serial` is USB through the SAMD11 bridge (internal pins 24/25) and D0/D1 are `Serial1`.
- Careful: header pins A4 and A5 are each wired to two MCU pins (A4 = PA2 SDA and PF2 AIN12; A5 = PA3 SCL and PF3), and `Wire` uses SDA 22 and SCL 23, not 18/19 (pinout "PA2/PF2"; `pins_arduino.h`). Notes: the default SPI SS is D8 (`PIN_SPI_SS 8`); PWM only on 3, 5, 6, 9, 10, so D11 has none (`digitalPinHasPWM`).
- Conflicts: 20 MHz (datasheet, Tech Specs) against 16 MHz in the core (`boards.txt`); per-pin current 20 mA (Tech Specs) against "40mA, 20mA recommended" (pinout); CAD V3.0 against V4.0 (J1 at x 1.28 and 2.97); reset button T-1185AP1C (datasheet) against PTS820 (centroid); the datasheet's reference list cites SAMD21, NINA-W10, ATECC608A and LSM6DSL, none on the board, and its topology lists "J2 Bridge?".
- Difficulty: small. Blocks: nothing; heights are datasheet values or labelled estimates.

### `arduino-mkr-wifi-1010`
- Watch-outs: VIN must not exceed 5.5 V (datasheet), so the limit row says so and the Tech Specs "5-7V nominal" is a conflict; 3.3 V only, not 5 V tolerant (datasheet); 7 mA per pin (pinout, Tech Specs); a LiPo needs at least 1024 mAh because the minimum charge current is 512 mA (datasheet; Tech Specs).
- Careful and notes: A0 is 15 in code, not 14 (`variant.h`); SPI SS is D4, I2C is D11/D12, `Serial1` is D13 (RX) and D14 (TX), `LED_BUILTIN` is D6 (`variant.h`); the RGB LED belongs to the NINA module and is driven through the WiFiNINA library, not `digitalWrite` (the map names no source: find one or leave it out).
- Conflicts: VIN as above; the datasheet's 5V-pin text (copied from the Nano 33 BLE) against its own table's pin 28 "+5V Power Out"; "two 28 pin connectors" against two 1x14 rows; Tech Specs "PMW Pins: 13 (0 - 8, 10, 12, A3, A4)" against `PIN_ATTR_PWM` in `variant.cpp`; the Tech Specs weight of 32 g looks wrong.
- Difficulty: medium: Eagle only, no STEP, two sockets with listed pins. Blocks: the 1x14 rows' style (Questions); pad positions need the Eagle library packages.

### `arduino-pro-mini`
- First watch-out (decided): two versions, DEV-11113 at 5 V and 16 MHz and DEV-11114 at 3.3 V and 8 MHz, on the same board with a different regulator and resonator (SparkFun README). The map quotes nothing on how to tell them apart: find it in SparkFun's pages or hookup guide, or report it.
- Watch-outs: no USB, so programming needs a USB-serial adapter of the same voltage on the FTDI row, and GRN/DTR resets the chip through a 100 nF capacitor (Arduino page); unregulated power goes to RAW only, VCC is the regulated rail and the chip's absolute maximum VCC is 6 V (SparkFun graphical datasheet); the regulator gives at most 150 mA (SparkFun).
- Careful and notes: A4/A5 (I2C) and A6/A7 are on interior holes (SparkFun graphical datasheet), and A6/A7 are analog input only (the map names no source); the wrong IDE option (5 V 16 MHz or 3.3 V 8 MHz) breaks serial and timing (`boards.txt` cpu menu); 40 mA per pin is the chip's absolute maximum and 20 mA the recommended value (SparkFun graphical datasheet); clones copy the name with other layouts, and only SparkFun v14 is sourced.
- Conflicts: RAW range (Arduino "up to 12VDC" and 5 to 12 V in its table; SparkFun page "5V up to 12V"; graphical datasheet "5V-16V (6V-12V recommended)"); bootloader 0.5 kB (Arduino text) against 2 KB (its table) and a 30720 B sketch maximum (`boards.txt`); analog inputs 8 (Arduino text, SparkFun) against 6 (Arduino table).
- Difficulty: small. Blocks: which source wins when Arduino and SparkFun disagree, and the top end (Questions). The map's header-style and one-file blockers are settled by the decisions.

## Questions for the coordinator, with answers

1. Pro Mini top end: it has no USB socket. `--top up` puts the FTDI row, where the USB-serial adapter connects, at the top. Does that count as "the USB end"?
2. Pro Mini ranking: where Arduino's retired page and SparkFun disagree (RAW range, analog-input count, bootloader size), which ranks higher? `maker` is `sparkfun`, but no decision ranks the two. And are SparkFun's product pages, which are its shop, allowed under the classic recipe's rule against store pages?
3. Pro Mini rows: the Eagle file places JP6, JP7 and JP1 on the bottom layer. Do these `holes` headers take `face: "bottom"`, as the tool will report, or stay `top`?
4. MKR WiFi 1010 1x14 rows: the datasheet says only "assembled with pin headers", and the map says the direction (male, pointing down) still needs confirming from a product photo. Which style, from which source?
5. Nano 33 BLE and Sense: the SWD test pads on the underside are not marked unfitted. Left out like empty footprints, or a header with style `smt-pad` and `face: "bottom"`?
6. UNO R4 WiFi Qwiic socket J2: a header with style `socket` and its pins listed, as decided for the MKR's sockets?
7. `tools/positions/` does not exist yet. The map's tested readers (STEP child placements, Altium Components6, Eagle, Excellon) sit only in a session scratchpad (map openQuestions 7). Do the tools take them over before the pilot?
8. Licence: the map says board data built from Arduino CAD (CC BY-SA 4.0) and SparkFun CAD (CC BY-SA 3.0) must be share-alike (map openQuestions 6). Does the site's data licence cover the Pro Mini's 3.0 source?
9. Printed labels: the classic decision takes them from the silk layers, but the map names the full-pinout PDF as their authority, and the Nano ESP32 and Nano 33 BLE Sense have no Gerber silk layer. Is the pinout PDF enough where no silk layer can be read?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Yes: on the Pro Mini the six-hole serial row, where the USB-serial adapter plugs in, counts as
   the USB end. `--top up` stands if the mirror check agrees.
2. The Pro Mini's maker is SparkFun, so SparkFun's documents rank above Arduino's retired page.
   SparkFun's own product pages are the maker's pages and may be cited; the rule against store
   pages is about pages that refuse scripted requests.
3. `holes` and `castellated` headers are always `face: "top"`: a plated hole is on both faces,
   whatever side the board file places the footprint on.
4. The MKR rows are `male-down` if Arduino's own drawing or product photo shows pins pointing
   down; otherwise `holes`. Quote the source either way.
5. Leave the Nano 33 SWD test pads out (README: what counts as a header pin).
6. Yes: the UNO R4 WiFi's Qwiic socket is a header with style `socket`, its four pins listed, bus
   kind `i2c`.
7. Yes. The scouts' readers are in `research/scouting/scripts/`, and plan 1b builds the position
   tools from them before any board page is written.
8. The README names CC BY-SA 3.0 for the Pro Mini's files. The site's data licence is the
   owner's decision at publication and does not block the build.
9. Yes: where no silk layer can be read, Arduino's full-pinout PDF is the source for `printed`.
