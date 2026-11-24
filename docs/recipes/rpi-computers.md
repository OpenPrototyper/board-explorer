# Recipe: Raspberry Pi computers

Read `docs/recipes/README.md` first. Research map: `research/scouting/rpi-computers.json`
(every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `raspberry-pi-4-model-b` | Raspberry Pi 4 Model B | Geometry from the published DXF (revision 1.1); name the current revision and what changed in `variant` and `modelNote` | Pilot: it has the best files. |
| `raspberry-pi-5` | Raspberry Pi 5 | Revision 1.1, as in the STEP file and drawing | |
| `raspberry-pi-zero-2-w` | Raspberry Pi Zero 2 W | The plain board: the 40-pin footprint is bare holes | |

## Decisions already made

- **Board type** is `sbc`. `filters.linux` is true and `filters.shape` includes `hat-40`.
- **Number used in code:** the GPIO number (BCM numbering), `17` for GPIO17. The position
  number on the header is the physical pin number, which the page shows beside every pin.
- **Top of the flat drawing:** the microSD end, so the USB and Ethernet sockets are at the
  bottom and the 40-pin header runs down the right side. The DXF and STEP frames put the
  origin at the bottom-left corner with the 40-pin header along the top edge, so run the
  position tool with `--top left`.
- **The 40-pin header** is one header with `rows: 2`, `order: "zigzag"`, style `male-up` on
  the Pi 4 and Pi 5 and `holes` on the Zero 2 W. The Zero 2 WH is one sentence in `modelNote`.
- **Small connectors that carry power or signals a beginner plugs into** are headers with
  their pins listed: the 2x2 PoE header, and on the Pi 5 the fan, UART and battery sockets
  (style `socket`). Camera, display and PCIe flat-cable connectors are parts only (`fpc`).
- **Citations for documentation facts:** link the page on raspberrypi.com that a reader
  opens. That site refuses scripted requests, so confirm the wording in the documentation's
  source on GitHub and record that URL in `research.json` beside the fact.
- **Product change notices** are first-party and may be the source for a part number.
- **Limits Raspberry Pi does not publish** (current per GPIO pin on the Pi 4 and 5, the 3V3
  pins' budget) get a row with no number and the note "Not specified by Raspberry Pi".
- **Pi 5 positions** come from the STEP file with `tools/positions/step.py` (it downloads a
  large geometry library on first use; allow a few minutes). If that fails, use the 1:1
  drawing.
- **Zero 2 W:** the drawing's outlines are not labelled. A part whose identity cannot be
  settled from the schematic and the drawing together is left out, and the README says so.

## Where each kind of fact comes from

- PIP category page, listing every file and a PCN subcategory: `https://pip.raspberrypi.com/categories/<n>-<slug>`.
  Pi 4 `545-raspberry-pi-4-model-b` (PCN `560-pcn`), Pi 5 `892-raspberry-pi-5` (PCN `1129-pcn`), Zero 2 W `584-raspberry-pi-zero-2-w`.
- Any PIP file: `https://pip.raspberrypi.com/documents/<RP-ID>`. IDs are `RP-NNNNNN-XX`: `DS` datasheet, brief or drawing;
  `CA` CAD; `PC` or `PP` change notice (PCN); `WP` white paper. The link answers 302 to a `pip-assets` file whose name
  carries a revision suffix (`-DS-10-`): cite the short link and record the resolved name.
- Docs source: `https://raw.githubusercontent.com/raspberrypi/documentation/master/documentation/asciidoc/computers/<folder>/<file>.adoc`
  (paths below start after `computers/`). The one rendered page the map records: `https://www.raspberrypi.com/documentation/computers/raspberry-pi.html`.
- Device tree: `https://raw.githubusercontent.com/raspberrypi/linux/rpi-6.18.y/arch/<arch>/boot/dts/broadcom/<file>`, `<arch>`
  `arm64` for the Pi 5 and `arm` for the others. pinctrl: `https://raw.githubusercontent.com/raspberrypi/utils/master/pinctrl/<file>.c`.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity: SoC, CPU clock, RAM, wireless, ports, input power, temperature, production lifetime | Product brief: Pi 4 `RP-008344-DS`, Pi 5 `RP-008348-DS`, Zero 2 W `RP-008359-DS` | PDF. The Specification table is text (pypdf); the "Physical specification" page is a picture (rasterise) | Revised often. Compare with the models page and `processors/<soc>.adoc`; each disagreement is a conflict. |
| Revisions, model numbers, part substitutions | The PCNs in the board's PCN subcategory; `raspberry-pi/revision-codes.adoc` | PDF text plus comparison photos | PCNs name parts no other file names. `revision-codes.adoc` lags (no Pi 5 rev 1.7). |
| What each connector is, pin count, pitch, where it is | Models page: `sbcs/sbc-models.adoc` (Pi 4, Pi 5), `zero/zero-models.adoc` | AsciiDoc tables | Says "JST-SH 1.25 mm" for the Pi 5 fan; `frequency-management.adoc` says 1 mm. |
| Header pin order 1 to 40, power and ground pins | `raspberry-pi/gpio-on-raspberry-pi.adoc` (40-row table) | AsciiDoc table | Check against `hdr_gpios[]` in `pinctrl/gpiolib.c` lines 258-289, and J8 on the reduced schematic (Pi 4, Zero 2 W). |
| Line names in code | `gpio-line-names` in `bcm2711-rpi-4-b.dts`, `bcm2712-rpi-5-b.dts`, `bcm2710-rpi-zero-2-w.dts` | DTS text | Header lines are `ID_SDA`, `ID_SCL`, `GPIO2` to `GPIO27`; the docs table says GP0 to GP27. |
| Default I2C, SPI and UART pins; console UART | Pi 5 `bcm2712-rpi.dtsi` + `rp1.dtsi`; Pi 4 `bcm2711-rpi-ds.dtsi` + `bcm2711-rpi-4-b.dts`; Zero 2 W `bcm2710-rpi-zero-2-w.dts`; prose `configuration/interfaces.adoc` | DTS text; AsciiDoc | Zero 2 W: the `arm64` copy only `#include`s the `arm` file. |
| Alternate functions (PWM, extra buses, PCM, GPCLK) | Pi 5 `RP-008370-DS` Table 4; Pi 4 `RP-008341-DS` Table 5 (with default pulls); Zero 2 W `RP-008249-DS` | PDF tables; cross-check `pinctrl/gpiochip_rp1.c`, `gpiochip_bcm2835.c` | The docs send Pi 5 readers to the CM5 datasheet `RP-008180-DS`, which matches RP1 apart from naming. The scout did not read `RP-008249-DS`. |
| GPIO electrical: VIL, VIH, VOL, VOH, pulls, drive strength, safe current | `gpio-on-raspberry-pi.adoc` "Voltage specifications" (one table per SoC family); `raspberry-pi/gpio-pad-controls.adoc` "Safe current"; Pi 4 also `RP-008341-DS` Table 3 | AsciiDoc tables; PDF | The sources disagree (Pitfalls 3 to 5). |
| Supply, USB budget, typical current, undervoltage, absolute maximum | `raspberry-pi/power-supplies.adoc`; the brief's input-power line; Pi 4 `RP-008341-DS` sections 4.1 and 5.3, Table 2 | AsciiDoc table; PDF | Only the Pi 4 has an absolute maximum (VIN -0.5 to 6.0 V). |
| HAT rules: ID pins, GPIO2/3 pull-ups, STANDBY state, back-feeding | HAT+ specification `RP-008281-DS` | PDF | Says "~2 kΩ" pull-ups where the docs say 1.8 kΩ. |
| Outline, holes, connector positions | Pi 4 DXF `RP-008342-DS`; Pi 5 drawing `RP-008347-DS`; Zero 2 W drawing `RP-008358-DS` and test pads `RP-008361-DS` | See Geometry | Every drawing says "approximate, for reference only". |
| 3D positions and heights | Pi 5 STEP `RP-010083-CA`; Pi 4 "Z=" labels on `RP-008343-DS`; Zero 2 W none | STEP AP214 in a zip; PDF labels | STEP solids carry no names. |
| Part numbers of chips and connectors | Reduced schematic (Pi 4 `RP-008345-DS`, Zero 2 W `RP-008360-DS`); PCNs; `sbc-models.adoc` (VL805) | PDF with vector text (pypdf extracts it) | Pi 5 has none (the legacy schematic URL is 404). No source names the Pi 4 or Pi 5 radio chip. |
| Small connector pinouts and ratings | PCIe `RP-008298-DS`; debug UART `RP-008189-DS`; fan `raspberry-pi/frequency-management.adoc`; battery `raspberry-pi/rtc.adoc`; button `raspberry-pi/power-button.adoc` | PDF; AsciiDoc | PCIe: 5 V on pins 1-2, 500 mA each. Debug: 1.0 mm JST-SH, 3 pins. |

## Steps

1. Open the board's PIP category page; a script with a generic User-Agent can read it. Record every document and
   subcategory (PCN, Mechanical, Compliance) with its RP-ID, short link and resolved `pip-assets` file name.
2. Download the brief, drawing(s), DXF or STEP zip, reduced schematic, datasheet and every PCN into a new empty folder
   in your scratch directory. Extract text with `uv run --with pypdf python3 -I <script> <file>`; rasterise picture-only
   pages (brief "Physical specification", PCN photos, schematics) with `uv run --with pymupdf`. Fetch the table's `.adoc`s.
3. Identity: copy the brief's Specification table. Each disagreement with the models page or `processors/<soc>.adoc`
   (`bcm2711`, `bcm2712`, `rp3a0`) goes in `conflictsBetweenSources`, with both quotes.
4. Revisions: from every PCN ("Mechanical" and "Identification" too) tabulate PCB revision, `/proc/cpuinfo` model
   revision, change and date; check `revision-codes.adoc`; write `variant` and `modelNote` as the Boards table says.
5. Header pins: copy the 40-row table of `gpio-on-raspberry-pi.adoc`. Confirm pin-to-GPIO with `hdr_gpios[]` (`gpiolib.c`
   lines 258-289), names with the DTS `gpio-line-names`, and on the Pi 4 and Zero 2 W J8 on the reduced schematic.
6. Pin flags: GPIO0 and GPIO1 (pins 27, 28) `do-not-use`, HAT ID EEPROM only. GPIO2 and GPIO3 `careful`, fixed pull-ups
   to 3.3 V. 5V (pins 2, 4) is wired straight to the supply, power in and out; 3V3 (pins 1, 17) is power out with no
   published limit. No `analog-in`, `touch` or `dac` tags. `pwm` on GPIO12, 13, 18, 19 from the alternate-function
   table, and on the Pi 5 also GPIO14, 15 (RP1 PWM0).
7. Default buses, from the DTS: I2C1 on GPIO2, 3; SPI0 MISO 9, MOSI 10, SCLK 11, CE0 8, CE1 7; the UART on GPIO14, 15
   (which UART: `interfaces.adoc`). `rpi-6.18.y` will move: record the commit SHA or date by every DTS citation.
8. Limits: the "Voltage specifications" table for the SoC family (BCM2711; RP1; BCM2835/2836/2837/RP3A0),
   `gpio-pad-controls.adoc`, `power-supplies.adoc` and the brief. The only absolute maximum is Pi 4 datasheet Table 2.
   Anything unpublished gets a row with no number and "Not specified by Raspberry Pi".
9. Small headers: the 2x2 PoE header's pins; on the Pi 5 also the fan (`frequency-management.adoc`: 1 +5V, 2 PWM,
   3 GND, 4 Tach), debug UART (`RP-008189-DS`) and battery (`rtc.adoc`) sockets. No source for a pin order: stop.
10. Parts: designators and part numbers from the reduced schematic and the PCNs. `partNumber` stays empty for the Pi 4
    and Pi 5 radio, the Pi 4 Ethernet PHY and rev 1.1 PMIC U2, and the Pi 5 PMIC ("Dialog PMIC" only).
11. Conflicts: every board carries per-pin GPIO current and the GPIO2/3 pull-up (Pitfalls 3, 4), each with both quotes.
12. Licences, from the map's `licence` field: docs CC BY-SA 4.0; newer PIP datasheets, specifications and PCNs CC BY-ND
    4.0, for use with Raspberry Pi products only; the Pi 4 datasheet, 2021 Pi 4 PCNs, drawings, DXF, schematics, test-pad
    sheet and briefs all rights reserved; Pi 5 STEP MIT; DTS GPL-2.0 (Pi 5 file GPL-2.0 OR MIT); pinctrl BSD-3-Clause.
    Note each PIP file's checked date and resolved revision. `research.json` is complete; geometry precedes `board.json`.
13. Check each drawing's scale from its hole spacing. Run the board's tool (next section) with `--top left`, and check
    the outline it reports is the board (85 x 56, Zero 2 W 65 x 30), not the file's extents.
14. Name the boxes against the board's `positionsFrom` list in the map, the drawing, the models page and the PCN
    photos. Name a chip only where a source ties that name to that place.
15. MicroSD slot `face: "bottom"` on the Pi 4 and Pi 5. USB, Ethernet and the microSD card: `overhang: true`. Four
    holes, `d` 2.7, centres 3.5 mm in from the edges. Heights as the next section says; label every estimate.
16. Mirror check: 40-pin pin 1 (3V3, square pad, inner row) is at the microSD end on the right side of the flat
    drawing, so its `x` and `z` are both negative. On the Pi 4 and Pi 5, USB-C is on the left (`z` positive).

## Geometry

Every board file below has its origin at the bottom-left corner of a top view, the 40-pin header along the top edge and
the microSD end on the left. Anchors give the file frame (mm) and the site coordinates `--top left` should print.

**Raspberry Pi 4 Model B.** File: DXF `RP-008342-DS` from the PIP category page (545); ASCII DXF AC1021, `INSUNITS=4`
(mm). Tool: `tools/positions/dxf.py <scratch>/<RP-008342-DS file>.dxf --top left`.
- Heights: "Z=" labels on the PDF `RP-008343-DS` (header 8.5, Ethernet 13.5, USB stacks 16.0, USB-C 3.2, micro-HDMI 3.0,
  FPC 5.5, A/V 6.0, SoC 2.4). Read labels off a raster; never measure on this PDF. `RP-001185-MD` is the same file.
- Trips: the board is layer `BOARD_OUTLINE` (0..85 x 0..56); the file's extents reach x = 88. Layer `0` circles are
  holes (r 1.35) and keep-out rings (r 3.0). `PARTS_TOP`/`PARTS_BOTTOM` outlines carry no names: take J-designators and
  port names from `SILK_TOP` text by position. `PINS_TOP` holds pads; pin 1 is the 1.6 mm square pad. The microSD body
  is on `PARTS_BOTTOM`, with a 3.95 x 11 card area past x = 0. The file is PCB R4 (rev 1.1).
- Anchors: board 85 x 56. J8 pin 1 (8.37, 51.23), site (-34.13, -23.23); even row at y 53.77. USB-C J1 centre
  (11.2, 2.45), 8.65 x 7.4, site (-31.3, 25.55).

**Raspberry Pi 5.** File: zip `RP-010083-CA` (13.3 MB) from the PIP category page (892), holding `rpi-5b_no_graphics.step`
(77.6 MB, STEP AP214, mm) and `LICENSE.txt`; extract into its own empty folder (`RP-010082-CA` adds only colours). Tool:
`tools/positions/step.py <folder>/rpi-5b_no_graphics.step --top left`. If it fails, use the 1:1 drawing `RP-008347-DS`:
its board view is one compound path, so measure on a raster (px per mm = zoom x 72 / 25.4).
- Heights: from the STEP, whose z origin is the board's underside. The board solid is z 0.03 to 1.31 and parts sit at
  about 1.34, so height above the top face is top z minus 1.31. The drawing's side-view heights are not all assigned.
- Trips: 2689 unnamed solids (`OBJ0`...), so expect that many boxes; header pins are separate from the header body
  (50.8 x 5.08 x 2.54). Extents are x -0.45..88.05, y -1.20..56.00; the board is the PCB solid 0..85 x 0..56. The
  Ethernet PHY is a 6 x 6 chip turned 45° and shows as an 8.49 mm box. The microSD slot hangs below z 0.
- Anchors: board 85 x 56. 40-pin body centre (32.5, 52.5), site (-10.0, -24.5). USB-C centre (11.2, 2.46),
  8.94 x 7.32, top z 4.60, site (-31.3, 25.54).

**Raspberry Pi Zero 2 W.** File: drawing `RP-008358-DS` from the PIP category page (584), a vector PDF at 1:1 (holes
58.04 x 23.02 apart). No DXF or STEP exists. Tool: none; read from the dimensioned drawing by hand (`pymupdf`
`get_drawings()` returns holes, corner arcs and part rectangles as separate paths, or rasterise at a known zoom).
Record values in the drawing's frame until question 2 is answered.
- Heights: none published (question 3). Underside test pads: `RP-008361-DS`, a bottom-view table, so `x_top = 65 - x`.
- Trips: dimensioned are the holes, J8 (29 mm right of the left hole), mini-HDMI (centre 12.4 from the left edge) and
  the two micro-USB (41.4 OTG, 54 PWR IN). The SD slot, the 15 x 15 outline at the centre, the other chips and the CSI
  connector are unlabelled: the Zero 2 W decision applies. Holes measure 2.68 with 5.99 keep-out rings (printed ø2.7,
  ø6). Corner arcs measure 3.0 mm but no radius is printed: label it as measured.
- Anchors: board 65 x 30. J8 centre (32.5, 26.5), site (0.0, -11.5). Mini-HDMI centre site x -20.1.

## Shapes these boards need

| Part on the board | Shape (design 18.6) | Header style (18.4) |
|---|---|---|
| 40-pin header, 2x20, pins up (Pi 4, Pi 5) | none: drawn by the header | `male-up`, `rows: 2`, `order: "zigzag"` |
| 40-pin footprint, bare plated holes (Zero 2 W J8, "DNF") | none: drawn by the header | `holes`, `rows: 2`, `order: "zigzag"` |
| PoE 2x2 header (Pi 4 J14, Pi 5) | none: drawn by the header | `male-up`, `rows: 2` |
| Fan 4-pin, debug UART 3-pin, battery 2-pin JST-SH (Pi 5) | none: drawn by the header | `socket` |
| RUN/GLOBAL_EN J2, 3 positions (Pi 4) | question 1 | question 1 |
| USB-C power socket (Pi 4, Pi 5) | `usb-c` | |
| Micro-HDMI (Pi 4, Pi 5) | `hdmi-micro` | |
| Mini-HDMI (Zero 2 W J6) | `hdmi-mini` | |
| Micro-USB, PWR IN and OTG (Zero 2 W) | `usb-micro` | |
| Ethernet MagJack (Pi 4, Pi 5) | `rj45` | |
| Stacked dual USB-A (Pi 4, Pi 5) | `usb-a-stack` | |
| 3.5 mm 4-pole A/V jack (Pi 4) | `audio-jack` | |
| Camera, display and PCIe flat-cable connectors (15-pin 1 mm, 22-pin 0.5 mm, PCIe 16-pin 0.5 mm) | `fpc` | |
| MicroSD slot | `microsd`, `face: "bottom"` on Pi 4 and Pi 5, top face on Zero 2 W | |
| SoC with metal heat spreader (BCM2711, BCM2712) | `chip-lid` | |
| DRAM, RP1, VL805, Ethernet PHY, PMIC, RP3A0 system-in-package | `chip` | |
| Wi-Fi/Bluetooth radio under a shield | `can` | |
| PCB trace antenna (a copper area, not a part) | `antenna`, only where a source locates it | |
| Power button, pressed from the side (Pi 5) | `button-side` | |
| PWR and ACT LEDs | `led` | |
| Zero 2 W power inductors L1, L2; 19.2 MHz crystal X1 | `inductor`; `crystal`. Left out unless a watch-out names them | |
| Mounting holes | none: board `holes` `{ x, z, d }` | |
| Underside test pads (Zero 2 W, Pi 4) | `pad`, `face: "bottom"` (question 5) | |

## Pitfalls

1. **Pin number is not GPIO number.** Pin 11 is GPIO17 (`gpio-on-raspberry-pi.adoc`, `hdr_gpios[]`).
2. **GPIO is 3.3 V and not 5 V tolerant** (`gpio-on-raspberry-pi.adoc`, WARNING); no Pi has analog, DAC or touch pins.
3. **Per-pin current conflicts within the docs.** `gpio-on-raspberry-pi.adoc` and `power-supplies.adoc` say "up to 16 mA"
   for all; `gpio-pad-controls.adoc` says "Not specified" for BCM2711 and RP1. All say 50 mA total.
4. **Pull-ups on GPIO2/3:** 1.8 kΩ (`gpio-on-raspberry-pi.adoc`) against "~2 kΩ" (HAT+ spec `RP-008281-DS`).
5. **Drive strength is not a current limit** (`gpio-pad-controls.adoc`): RP1's 12 mA setting sinks up to 40.5 mA.
6. **No 3V3 pin budget is published**, only a design note of about 3 mA per GPIO pin (`gpio-pad-controls.adoc`).
7. **The rendered docs return 403** to urllib, WebFetch and ctx_fetch_and_index. Read the GitHub `.adoc`.
8. **Unstable links.** Cite `https://pip.raspberrypi.com/documents/<RP-ID>`, never a `datasheets.` or `pip-assets` URL.
9. **Pi 4 revision drift.** The DXF (silk "PCB-R4") and schematic (18 June 2019) are rev 1.1; production is rev 1.5.
10. **Scale.** The Pi 4 PDF is about 2.05:1 with no text layer; the Pi 5 and Zero 2 W PDFs are 1:1 (1 pt = 0.35278 mm).
11. **Overhang moves the centre.** Sockets pass the edge (Pi 4 DXF to x = 88, Pi 5 STEP to 88.05, microSD card x < 0).
12. **HDMI0 is the micro-HDMI next to USB-C** (Pi 4 DXF `SILK_TOP`: "HDMI0" at x = 21.8, "HDMI1" at x = 35.3).

## Per-board notes

### `raspberry-pi-4-model-b` (map `boards[1]`)

- Watch-outs: GPIO14/15 carry the mini UART (`serial0 = uart1`) because the PL011 serves Bluetooth, and `enable_uart=1`
  fixes `core_freq=250` (`interfaces.adoc`, `configuration/reference.adoc`, `bcm2711-rpi-ds.dtsi`). Rev 1.1 boards
  reject some USB-C supplies and e-marked cables (`RP-001246-PC`). HDMI0 is next to USB-C (DXF silk). Drive strengths
  are 1-8 mA, half BCM2835's (`gpio-pad-controls.adoc`). 3.3 V may be off while 5 V is on, in STANDBY (HAT+ spec).
- Revisions: R4 = 1.1 (DXF, schematic); R5 = 1.2, USB-C CC fix (`RP-001246-PC`); R6 = 1.4, adds DA9121 (`RP-001247-PC`);
  R9 = 1.5, DA9090 PMIC, Oct 2021 (`RP-001248-PC`); R11, 1 and 2 GB, same as R9 (`RP-009063-PP`); R13a, optional rear
  RAM, still 1.5 (`RP-009677-PC`). `revision-codes.adoc` has no 1 GB 1.5 and no 3 GB rows.
- Conflicts: CPU 1.8 GHz (brief, models page) against 1.5 GHz (datasheet, `bcm2711.adoc`); RAM options (datasheet 2.1,
  its introduction, brief); USB 1.1 A (datasheet 5.3) against 1.2 A; GPIO table (datasheet Table 3 against the docs); two
  4K displays at 60 Hz (datasheet) or 30 Hz (models page); LPDDR4-2400 against 3200 MHz; PSU 3 A or 2.5 A against 3.0 A.
- Difficulty: medium. The DXF gives every position and the PDF every height; the work is matching unnamed outlines to
  silk text, and the rev 1.1 to 1.5 gap. The map names the 8 x 8 chip at (59.5, 24.0) only "probably" VL805.
- Blocks: J2 (question 1) and the rev 1.5 PMIC (question 6). Thickness is unpublished: estimate and label.

### `raspberry-pi-5` (map `boards[0]`)

- Watch-outs: the console UART is the 3-pin debug connector (UART10, `/dev/ttyAMA10`); GPIO14/15 is UART0 only when
  enabled (`interfaces.adoc`, `bcm2712-rpi.dtsi`). Header GPIO belongs to RP1, drive 2/4/8/12 mA
  (`gpio-pad-controls.adoc`). A 3 A supply cuts total USB current to 600 mA (`power-supplies.adoc`). Attaching a HAT
  can reset the PMIC: disconnect power first (`power-button.adoc`). Off, it draws 1-1.4 W unless `POWER_OFF_ON_HALT=1`
  (`power-supplies.adoc`). PCIe: 5 V on pins 1-2, 500 mA each (`RP-008298-DS`). From the Pi 4 (`sbc-models.adoc`):
  MIPI is 22-pin 0.5 mm, so cables differ; there is no A/V jack; the PoE header sits between Ethernet and CSI/DSI.
- Revisions: PCB rev 3 = 1.0; rev 4 = 1.1, D0 stepping, "No mechanical changes" (PCN 22 `RP-006041-PC`); rev 7: PHY
  BCM54213 to MXL86110, optional rear RAM, new firmware (PCN 65 `RP-010685-PC`). PCN 44 `RP-009659-PC`: MagJack 0.3 mm
  longer, into the PCB. PCN 46 and PCN 53 were not opened.
- Conflicts: PCN 65 says `/proc/cpuinfo` reports "Raspberry Pi 5 Model B+ Rev 1.7"; `revision-codes.adoc` lists only 1.0
  and 1.1. GPU 800 MHz (brief, models page) against 960 MHz, Vulkan 1.2 against 1.3 (`bcm2712.adoc`). Fan pitch 1 mm
  (`frequency-management.adoc`) against 1.25 mm (models page). The STEP names no revision.
- Difficulty: large. About 20 parts hide in 2689 unnamed solids; with no reduced schematic, on-board nets (pull-ups, J2,
  J5) come only from docs and DTS; four small headers besides the 40-pin one.
- Blocks: the turned Ethernet PHY (question 4) and J2 (question 1).

### `raspberry-pi-zero-2-w` (map `boards[2]`)

- Watch-outs: no header is soldered (`zero-models.adoc`). PWR IN micro-USB at 54 mm, OTG data at 41.4 mm (`RP-008358-DS`,
  `zero-models.adoc`). Video is mini-HDMI (`RP-008360-DS` J6). GPIO14/15 carry the mini UART (`interfaces.adoc`, DTS).
  No low-voltage warning on the Zero range (`power-supplies.adoc`). Composite video only on the TV test pad (brief,
  `RP-008361-DS`). Wi-Fi 2.4 GHz only, Bluetooth 4.2 (brief). GPIO 16 mA per pin, 50 mA total (`gpio-pad-controls.adoc`).
- Revisions: one PCB revision, 1.0 (code 902120, schematic `RPI-ZERO2W_R1`). PCN 38 `RP-009258-PC`: radio SYN43436SXKUBG
  to SYN43436PXKUBG, nothing changes outside. PCN 21 was not opened.
- Conflicts: PSU 2.5 A (brief) against 2 A (`power-supplies.adoc`); composite video in the brief, not in the docs.
- Difficulty: medium. Few parts and a 1:1 drawing, but no file a tool reads, no heights, unlabelled outlines. J5 (JTAG
  pads) is not fitted, so it is left out.
- Blocks: positions and heights (questions 2 and 3).

## Questions for the coordinator, with answers

1. Pi 4 J2 (3 positions, "RUN IS 3V3, GLOBAL_EN IS 5V", fitted pins unconfirmed) and Pi 5 J2 (power-button pads,
   `power-button.adoc`) are in no decision. `holes` header, part, or left out as an empty footprint?
2. Zero 2 W: no file any position tool reads, yet README section 2 and design 18.8 forbid converting axes by hand. How
   do positions read off `RP-008358-DS` become site coordinates?
3. Zero 2 W heights: none published. May builders use the connector makers' datasheets (J1 690-005-298-486, J6
   JTHDC-19F02A, J12 M00-718-001-022), as README 6.3 lets a recipe allow, or estimate them all?
4. The Pi 5 Ethernet PHY is turned 45° (STEP); `rot` is defined for 0, 90, 180, 270. Draw it at 0, leave it out, or stop?
5. Underside test pads (Zero 2 W: 23 in `RP-008361-DS`, including the TV composite pad; Pi 4: TP labels on DXF
   `SILK_BOTTOM`): model them (`pad`, or an `smt-pad` header on the bottom face), or leave them out?
6. Pi 4: the page names rev 1.5 (DA9090 PMIC, PCN R9) but positions are rev 1.1, where U2 is unnamed and the map does
   not place the DA9090. Put it at U2, or leave it out?
7. The decisions cite "the page on raspberrypi.com", but the map records only `computers/raspberry-pi.html` and scripts
   cannot open the site. Which URL do facts from the models pages, `interfaces.adoc` and `processors/` cite?
8. Builders wait for Plan 1b: the schema lacks `male-up`, `holes`, `socket` and `rows`; `tools/positions/` is absent.


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. A position Raspberry Pi documents for users to wire to (Pi 4 J2 RUN and GLOBAL_EN, Pi 5 J2
   power-button pads) is a header with its pins listed: `holes` for plated holes, `smt-pad` for
   flat pads. If the documents do not say what a position is for, leave it out.
2. Readings from the drawing go into a CSV in the drawing's frame and through
   `tools/positions/table.py` (README section 6).
3. Yes: the connector maker's datasheet for the exact part number gives body size and height
   (README section 6). Anything else is a labelled estimate.
4. Draw the PHY square to the board at its centre; the README says it is fitted at 45 degrees.
5. Leave numbered test pads out. A pad Raspberry Pi documents as an output for users (the Zero 2
   W's TV pad) is an `smt-pad` header on the bottom face with that one pin.
6. Place the DA9090 at U2's outline only if a PCN says it uses the same place; otherwise leave the
   PMIC out and say so in `modelNote`.
7. A `.adoc` file under `documentation/asciidoc/<section>/<folder>/` is part of the page
   `https://www.raspberrypi.com/documentation/<section>/<folder>.html`. Link that page (add the
   section's anchor only if the `.adoc` declares one), and record the GitHub `.adoc` URL beside it
   in `research.json` as the copy you read.
8. Noted. Plan 1b lands the format and tools before any board page is written; research can
   start now.

**After the Pi 4 pilot (coordinator, 2026-11-24).** The 2x2 PoE headers (Pi 4 J14, Pi 5) have no
published pin order: they are parts, not headers (README section 4), drawn with the `box` shape
and a labelled height estimate; the part's text names the four signals by schematic pin number
and says the header is for a PoE HAT only. Read every product change notice in the board's PCN
category, not only the ones the map lists (the Pi 4 has seven). A chip whose name appears only
in a photo marking is left out unless a document ties it to the place.
