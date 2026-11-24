# Recipe: Raspberry Pi Pico family

Read `docs/recipes/README.md` first. Research map: `research/scouting/rpi-pico.json` (every
source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `raspberry-pi-pico` | Raspberry Pi Pico | Rev3 bare board, RP2040 | Pilot. |
| `raspberry-pi-pico-w` | Raspberry Pi Pico W | Rev3 bare board, RP2040 and CYW43439 | Derived from the Pico: re-check every pin, the LED, the debug pads and the limits. |
| `raspberry-pi-pico-2` | Raspberry Pi Pico 2 | Bare board, RP2350A, the A4 chips made now | Derived from the Pico. |
| `raspberry-pi-pico-2-w` | Raspberry Pi Pico 2 W | Bare board, RP2350A and CYW43439 | Derived from the Pico W. Last: it has no 3D file of its own. |

## Decisions already made

- **One page per board.** The versions sold with pins fitted (H, WH, "with headers") are one
  sentence in `modelNote` and an alias.
- **As sold:** the two long rows are style `castellated`. The debug pads are a third header:
  `castellated` across the end on the Pico and Pico 2, `holes` in the middle of the board on
  the W boards.
- **Number used in code:** the GPIO number, as MicroPython and the Pico SDK use it (`15` for
  the pin printed GP15). Raspberry Pi publishes no Arduino core, and a community core is not
  a primary source: leave Arduino numbering out.
- **Top of the flat drawing:** the USB end, as in Raspberry Pi's pinout diagram. The STEP
  files put the USB end toward +Y, so run `tools/positions/step.py` with `--top up`.
- **The LED on W boards** is driven by the radio chip, not by a header pin. Say so in the
  LED part and in a watch-out, with the name used to reach it in code.
- **The three GPIOs the W boards use inside** (radio control, VSYS sensing) go in the parts
  that use them and in a watch-out. They are not header pins, so they are not in the pin
  list.
- **Pico 2 W geometry:** positions measured from the datasheet's vector drawings, plus the
  Pico W's STEP values for parts the documentation says are in the same place. `modelNote`
  and the README say exactly that.
- **RP2350 chip versions:** the page describes boards with A4 chips. A Careful watch-out
  covers the older A2 chips' erratum E9 and how to tell which chip a board has.
- **`filters.armCortex`** is true for all four. The Pico 2 pages say in one sentence that
  the chip can also run its RISC-V cores.
- **Underside test pads** are left out.
- **Licence:** the datasheets are CC BY-ND. Read facts and numbers, link, copy nothing.
- **raspberrypi.com product pages** refuse scripted requests. Use the product brief PDFs.

## Where each kind of fact comes from

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Variants and names, debug connector place and type, shared layouts | Docs source `about_pico.adoc`: Models, Debug connector (SWD) table, Board layouts, Resources | AsciiDoc. Read `https://raw.githubusercontent.com/raspberrypi/documentation/master/documentation/asciidoc/microcontrollers/pico-series/about_pico.adoc`; cite the `github.com/raspberrypi/documentation/blob/master/...` page | Branch `master` (`develop` is 404). Its Wi-Fi standard and VSYS range are wrong; the board datasheet wins. |
| Which documents exist, order codes | PIP category page `https://pip.raspberrypi.com/categories/<n>`: 610 Pico, 686 Pico W, 1005 Pico 2, 1264 Pico 2 with headers, 1088 Pico 2 W, 1262 PCNs | HTML list | Cite every file as `https://pip.raspberrypi.com/documents/<RP-ID>`, never a pip-assets name. Order codes come from here, not from Appendix A. |
| Identity, key features, the on-board parts sentence, design-file grant | Board datasheet, About; the product brief stands in for the product page | PDF text, `uv run --with pymupdf` | Release and build date are on page 2. |
| Pin order 1 to 40, the 3 SWD pins, pin names | Board datasheet Figure 2 (pinout), Figure 4 (pin numbering), the named-pin list in Mechanical specification | Figures are outlined vector art: rasterise at 110 dpi or more and read. The named-pin list is text | Fritzing `.fzp` checks order only. |
| Printed labels | Board datasheet Figure 1 photo | Raster photo in the PDF | Names are printed on the underside; the top prints only 1, 2, 39, 40. The Pico 2 datasheet shows both sides. |
| Functions of each GPIO | Chip datasheet: RP2040 `RP-008371-DS` section 1.4.3 Table 2 (F1 to F9); RP2350 `RP-008373-DS` section 1.2.3 Table 3 (F0 to F11) | PDF text, extractable | GPIO29 (ADC3) is VSYS/3 inside the board. |
| Default bus pins, number in code, LED pin, flash size | pico-sdk `https://github.com/raspberrypi/pico-sdk/blob/master/src/boards/include/boards/<file>`: `pico.h`, `pico_w.h`, `pico2.h`, `pico2_w.h` | C header, raw text | `PICO_DEFAULT_UART/I2C/SPI_*`. SDK `TX` is MOSI, `RX` is MISO. |
| GPIOs used inside the board | Board datasheet Mechanical specification list | PDF text; confirm with `PICO_SMPS_MODE_PIN`, `PICO_VBUS_PIN`, `PICO_VSYS_PIN`, `CYW43_DEFAULT_PIN_WL_*`, `CYW43_WL_GPIO_*` in the SDK header | |
| Board supply, temperature, 3V3 output current, VSYS, VBUS, 3V3_EN, RUN | Board datasheet Recommended operating conditions and the pin descriptions after the named-pin list | PDF text | Product briefs give other temperatures: record both, the page follows the datasheet. |
| Chip limits: absolute maxima, IO levels, total GPIO current, drive strength, 5 V tolerance | RP2040 datasheet section 5.5.3, Tables 643 and 646; RP2350 datasheet section 14.9, Tables 1680 and 1683, section 14.9.4.1 | PDF text | Board datasheets give these only by reference. |
| Outline, thickness, holes, pin rows, USB overhang, SWD place, antenna keep-out | Board datasheet Figure 3 and Mechanical specification text; W boards section 2.2.1 Keep-out area | Vector drawing with outlined numbers: read the raster, or measure paths with pymupdf `get_drawings()` | |
| Part centres, footprints, heights | The board's STEP zip (Geometry below); designators from the datasheet's Component locations appendix | STEP inside a zip | No STEP exists for Pico 2 W. |
| Part numbers | Pico: BOM `.xlsx` in design zip `RP-008379-DS`. Pico W, Pico 2: datasheet Schematic appendix. Pico 2 W: schematic `RP-008306-DS` | XLSX; PDF. Only `RP-008306-DS` has a text layer; read the appendices at about 300 dpi | Never from a STEP model name or from datasheet prose. |
| Revisions, chip versions, licences | Datasheet Release history appendix; PCN 32 `RP-008978-PC`; RP2350 datasheet appendix D (erratum E9). Licences: datasheet page 2 and section 1.1, `LICENSE.txt` in the zips, pico-sdk `LICENSE.TXT`, docs repo `LICENSE.md` | PDF text, text files | CC BY-ND 4.0 documents; open grant for design files (W boards: antenna excluded); MIT Pico 2 STEP zips; BSD-3-Clause pico-sdk; CC BY-SA 4.0 docs repo. |

## Steps

1. Open the docs source (raw link above). Take the board's row in Models (`aliases`, the header
   variant for `modelNote`), its Debug connector line, Board layouts and the Resources PIP IDs.
2. Open the board's PIP category page and list every document (datasheet, product brief, A4 pinout,
   STEP zip, design-files zip, Fritzing zip, schematic). Cite each one you use by its ID link.
3. Download the datasheet and brief with `urllib` into a new empty scratch folder; extract text with
   `uv run --with pymupdf`. Record Release, Build date and the licence sentence from page 2.
4. Read in order: About (key features, parts sentence, design-files grant), Mechanical specification
   (size, holes, named pins, power and control pins, GPIOs used inside, test points), Recommended
   operating conditions, Applications information, Ordering, Release history.
5. Rasterise Figures 1 to 4, the SMT footprint and Component locations at 110 dpi or more, and the
   Schematic appendix at about 300 dpi. Their text is outlines: read it from the image.
6. Write the 40 header pins and 3 SWD pins from Figures 2 and 4, and `printed` from the Figure 1
   underside (Question 6; the pinout says `3V3(OUT)`, the board prints `3V3`). Pins 1 to 20 run
   down the left from the USB end, 21 to 40 up the right; check every name against step 5 of the
   map's `procedure`. Check the order, never the descriptions, with the Fritzing `.fzp`.
7. Take `functions` from the chip function table. Tag `pwm` on all 26 GPIOs and `analog-in` on
   GP26 to GP28. RP2350 only: HSTX on GP12 to GP19 and the extra UART in F11.
8. Open the SDK header. Mark `default: true` on UART0 TX GP0 / RX GP1, I2C0 SDA GP4 / SCL GP5 and
   SPI0 RX GP16 / CSn GP17 / SCK GP18 / TX GP19 (all four boards); SDK `TX` is MOSI (COPI), `RX` is
   MISO (CIPO). `code` is the GPIO number. Take the flash size and the LED define too.
9. Check the datasheet's GPIOs used inside the board against the SDK defines. Pico, Pico 2: GP23
   SMPS power save, GP24 VBUS sense, GP25 LED, GP29 VSYS/3. W boards: GP23 WL_ON, GP24 radio data
   and IRQ, GP25 radio CS, GP29 radio clock and VSYS/3; LED, SMPS and VBUS sense on WL_GPIO0, 1, 2.
10. Warnings from the pin descriptions: 3V3_EN (37), RUN (30), ADC pins (31, 32, 34), AGND (33),
    ADC_VREF (35), VBUS (40). Test-point facts go in `alsoWorthKnowing`.
11. Limits. Board datasheet: Recommended operating conditions (temperature, VBUS 5 V ±10 %, VSYS
    1.8 V to 5.5 V), 3V3 load under 300 mA. Chip datasheet: IOVDD and VPIN maxima, VIH/VIL/VOH/VOL
    at 3.3 V, total IOVDD current (RP2040 50 mA, RP2350 100 mA), drive settings 2/4/8/12 mA (not
    limits), RP2350 5 V tolerance (powered only, never the ADC pins).
12. Parts: U1, U2, U3, X1, J1, SW1, D1, D2, L1, Q1; Pico 2 adds L2; W boards add the CYW43439 under
    SH1 (U19 on Pico W, U4 on Pico 2 W). Part numbers from the BOM or schematic (table above).
13. Compare the datasheet with the brief, docs page, schematic and STEP; read the release history,
    and for RP2350 boards PCN 32 and E9. Write every difference into `conflictsBetweenSources`.
14. Record the licence of every file you read (last table row). `research.json` is complete.
15. Download the STEP zip into a new empty scratch folder, unzip it and run
    `tools/positions/step.py <file> --top up`. (Pico 2 W: use its method under Geometry.)
16. Check the output against the anchors under Geometry. A wrong z sign is a mirrored board; a USB
    socket not at -x is a wrong frame. Either way, stop and report.
17. Match each body to a designator with the Component locations appendix and keep only the parts
    README section 4 asks for. Write the outline, holes and headers from Figure 3, not the STEP.
18. A height is the top of the body above the PCB's top face, never the height of the box: the USB
    box includes the pins through the board.

## Geometry

All four boards, from Figure 3 of the board's own datasheet:

- Outline 51 mm along x by 21 mm along z, PCB 1 mm thick (the datasheet's value, not the STEP's).
  The USB socket overhangs the -x edge by 1.3 mm (typical).
- Long rows: two headers, `axis: "x"`, `pitch: 2.54`, `castellated`. Pins 1 to 20: `origin`
  x -24.13, z 8.89 (an anchor), `step` 1. Pins 21 to 40: `origin` x 24.13, z -8.89, `step` -1. The
  map's notes say "axis z" for these rows and "axis x" for SWD: its own frame, not the site's.
- SWD: a third header, `axis: "z"`, pitch 2.54, order from Figure 4. SWCLK and SWDIO are `bus`
  with bus kind `debug`; GND is `ground`.
- Holes: x ±23.5, z ±5.7, d 2.1 (11.4 mm apart, 2.0 mm in from each short edge). Anchors: the
  outline, pin 1, and the part named for each board below.
- If `step.py` cannot read a file, report it. For its maintainer: names need `STEPCAFControl_Reader`
  with `XCAFDoc_ShapeTool`; `Sequence_TDF_Label` is in `OCP.OCP.collections`; boxes need
  `CornerMin`/`CornerMax`, not `Bnd_Box.Get`.

**Pico.** `Pico-R3.step` in zip `RP-008311-DS` (category 610): SolidWorks AP203, corner origin, Y is
height, USB toward Z = -51, parts named by vendor. Run `step.py --top up` as decided, though this
file is not USB-toward-+Y (Question 1). SWD pads (SMT footprint figure): 2.54 mm pitch, 1.6 mm wide,
6.68 mm overall. The Allegro `.brd` needs Cadence: skip it. Anchor: X1 at x 9.05, z 2.3.

**Pico W.** `PicoW.stp` in zip `RP-008318-DS` (category 686): AP214, Z up, corner origin, USB toward
+Y, board top at Z 0, parts named by designator. U3, L1, Q1, passives and the SWD pads are missing:
measure them from Appendix C (scale by the 21 mm width) and Figure 3 (middle SWD pad 7.3759 mm from
the right edge, 19.8 mm above the bottom edge); heights: Question 4. Anchor: X1 at x 4.91, z 4.7.

**Pico 2.** `rpi_pico2.step` in zip `RP-009061-CA` (category 1005): FreeCAD AP214, MIT, centred
origin, Z up, PCB top at z 0.99; every part, passives included, named by model, no designators.
Height is the box top minus 0.99. Not `rpi_pico2h.step` (`RP-009062-CA`): the header variant, board
raised 2.62 mm. Anchor: X1 at x 7.5, z 2.9.

**Pico 2 W.** Read from the dimensioned drawing by hand: `RP-008304-DS` Figure 3 and Appendix B are
vector drawings; rasterise to identify parts, measure with pymupdf `get_drawings()`, scale by the
21 mm width. J1, SW1, D1, D2 and SH1 (12 x 10 x 1.7 mm) take `PicoW.stp` values, as decided. Anchor:
SW1 measures (-3.50, 13.50) (x across, y toward USB): site x -13.5, z 3.5, as on both STEP files.

## Shapes these boards need

| Part on the board (map's shape kind) | Shape | Header style |
|---|---|---|
| 40-pin edge rows J0 (`castellated-through-hole-pad-row`) | none: two 20-pin headers | `castellated` |
| SWD pads J2, Pico and Pico 2 (`swd-castellated-pads-3`) | none: 3-pin header at the +x edge | `castellated` |
| SWD pads J2, W boards (`swd-through-hole-pads-3`) | none: 3-pin header mid-board | `holes` |
| Micro-USB B socket J1 (`micro-usb-b-socket`) | `usb-micro`, `rot: 180`, `overhang: true` | |
| BOOTSEL button SW1 (`tactile-button`) | `button` | |
| RP2040 or RP2350A U1, QSPI flash U3, SMPS U2 (`qfn-chip`, `dfn-chip-small`) | `chip` | |
| SMPS inductor L1, Pico 2 core inductor L2 (`smd-power-inductor`) | `inductor` | |
| 12 MHz crystal X1 (`crystal-smd-3225`) | `crystal-smd` | |
| User LED D2 (`led-smd-0603`) | `led` | |
| VBUS-to-VSYS Schottky D1 (`diode-sod-123fl`) | `diode` | |
| MOSFET Q1 (`mosfet-sot-523`) | `chip-soic` (three legs), only if a watch-out names it | |
| Radio shield SH1, W boards (`rf-shield-can`) | `can` | |
| PCB antenna, W boards (`pcb-trace-antenna`) | `antenna`, flat, 14 x 9 mm at the +x edge between the holes | |
| Mounting holes (`mounting-hole`) | none: board `holes` | |
| Header variants: 1x20 male strips, JST SH debug socket (`male-pin-header-strip-1x20`, `jst-sh-3pin-debug-connector`) | not drawn: `modelNote` only | |
| Chip passives, underside test pads (`smd-chip-passive`, `test-pad-underside`) | left out | |

## Pitfalls

1. Pin numbers are not GPIO numbers: GP16 is pin 21, GP26 is pin 31. `code` is the GPIO number
   (datasheet Figure 4; SDK header).
2. On W boards the LED is WL_GPIO0 on the CYW43439, not GP25; `pico_w.h` and `pico2_w.h` have no
   `PICO_DEFAULT_LED_PIN` (W datasheets section 2.1).
3. GP23, GP24, GP25 and GP29 do different jobs on W and non-W boards. Never copy the Pico's
   internal-pin text to a W page (each datasheet's Mechanical specification list).
4. The Pico 2 W datasheet's "STEP 3D" link opens the non-wireless Pico 2 STEP. Pico 2 W has no STEP
   (PIP category 1088).
5. Datasheet prose and STEP names get parts wrong: the Pico 2 W datasheet says flash W25Q16JV (2 MB)
   where schematic `RP-008306-DS` says W25Q32RVXHJQ, 4 MB; `PicoW.stp` models J1 as FCI
   10103594-0001LF, the schematic says EDAC 690-005-298-486.
6. The docs page gives W boards dual-band 802.11ac and VSYS as 2 V to 5 V. The board datasheets say
   single-band 2.4 GHz 802.11n and 1.8 V to 5.5 V.
7. RP2040 table columns are F1 to F9, RP2350 F0 to F11: never copy a column index between chips.
8. The Fritzing parts have wrong descriptions (pin 7 "GP5/UART1 RX/I2C0 SDA" for I2C0 SCL, "CP20",
   "SPIO TX", "DEGUG"). Functions come from the chip table.
9. Guessed `datasheets.raspberrypi.com` names return 404, and Appendix A order codes are garbled
   ("SCO918", SC1632 without "2"). Use the PIP links and PIP's order codes.

## Per-board notes

### `raspberry-pi-pico`

Full sources: `boards[0]` in the map. Datasheet `RP-008307-DS` release 22. Small: every fact has a
primary source, and the STEP and BOM exist. Only Question 1 stands in the way.

- ADC pins take at most 3V3 + about 300 mV and leak into 3V3 when unpowered (datasheet 4.2). No pin
  is 5 V tolerant: VPIN max is IOVDD + 0.5 V (RP2040 Table 643).
- 3V3_EN (37) is pulled up to VSYS, up to 5.5 V; low switches off 3.3 V and the RP2040. RUN (30) is
  the reset, about 50 kΩ pull-up; there is no reset button (datasheet 2.1).
- VBUS (40) has 5 V only with USB in; host mode needs 5 V fed in (4.5). 3V3 (36) under 300 mA (2.1);
  all GPIOs 50 mA (RP2040 Table 646). AGND (33) is the ADC return; ADC_VREF (35) is filtered 3V3,
  about 30 mV offset (4.3). The LED is GP25 (`pico.h`).
- Conflicts: VSYS 2 to 5 V (docs) against 1.8 to 5.5 V (datasheet 2.1, 2.3); 85 °C with
  self-heating and 70 °C ambient (2.3) against the brief's -20 to +85 °C; crystal AEL X12M000000S096
  (BOM) against Abracon ABM8-272-T3 (datasheet, 02 Feb 2024); RP2040 changes in the board history.

### `raspberry-pi-pico-w`

Full sources: `boards[1]`. Datasheet `RP-008312-DS` release 8. Medium: the STEP lacks U3, L1, Q1,
passives and the SWD pads, and the schematic is outlined art. No hard blocker.

- LED: WL_GPIO0, `CYW43_WL_GPIO_LED_PIN` (`pico_w.h`); MicroPython's `Pin('LED')`: Question 3. GP23
  WL_ON, GP24 data and IRQ, GP25 CS, GP29 clock and VSYS/3 (datasheet 2.1).
- VSYS reads on ADC3 only with no SPI transfer running and GP25 high (datasheet 2.1, 3.8).
- 70 °C maximum, not 85 °C (2.3). Keep metal and ground planes off the 14 x 9 mm antenna (2.2.1).
- The Pico's RP2040 limits and pin warnings all apply (datasheet 2.1, 3.2; RP2040 Tables 643, 646).
- Conflicts: docs dual-band 802.11ac against datasheet single-band 2.4 GHz 802.11n; lifetime January
  2028 (Appendix A) against January 2036 (brief); STEP USB model FCI against schematic EDAC; no
  schematic PDF in the design zip, though the datasheet says one is alongside.

### `raspberry-pi-pico-2`

Full sources: `boards[2]`. Datasheet `RP-008299-DS` release 5. Small: the STEP is centred and has
every part. Nothing blocks it.

- Boards made before about July 2025 have RP2350 A2: erratum E9 makes an input latch at about 2.2 V
  and source about 120 µA, so pull-downs fail. Fixed on A4; the chip marking ends in A4 (RP2350
  datasheet D.5.1; PCN 32).
- GPIOs take 5 V only while powered (VPIN_FT up to 5.5 V at IOVDD 3.3 V, 3.63 V unpowered), GP26 to
  GP29 never (RP2350 Table 1680; datasheet 5.2). Beginners stay at 3.3 V.
- All GPIOs 100 mA (RP2350 Table 1683); 2, 4, 8, 12 mA are drive settings (14.9.4.1). LED GP25 (`pico2.h`).
- Conflicts: A2 to A3/A4 from July 2025 (PCN 32), photo shows A2; datasheet 1.1 calls the layout
  open but none is published ("Removed KiCad link until the file is ready", 20 Sep 2024); 85 °C
  with self-heating and 70 °C ambient (3.3); "2 x Timer" here, "1 x timer" in the Pico 2 W datasheet.

### `raspberry-pi-pico-2-w`

Full sources: `boards[3]`. Datasheet `RP-008304-DS` release 3, schematic `RP-008306-DS`. Medium: no
STEP or layout; positions come from vector drawings plus `PicoW.stp`. Questions 4 and 5 are open.

- LED and GP23, GP24, GP25, GP29 as on the Pico W; `pico2_w.h` has no `PICO_DEFAULT_LED_PIN`. VSYS
  reads on ADC3 only between wireless SPI transfers (datasheet 2.1, 3.4, 3.8).
- 70 °C maximum (2.3), although the series brief says 85 °C. Antenna keep-out 14 x 9 mm (2.2.1).
  E9 on A2 boards as on the Pico 2 (PCN 32 lists Pico 2 W and Pico 2 WH).
- 5 V only while powered, not GP26 to 29; unpowered 3.3 V (datasheet 3.2) or 3.63 V (RP2350 Table 1680).
- Conflicts: flash W25Q16JV (datasheet 1) against W25Q32RVXHJQ, 4 MB (schematic; 3.1), unfixed on
  19 Nov 2026; lifetime 2028 (Appendix A) against 2040 (brief); schematic and photos show RP2350A0A2.

## Questions for the coordinator, with answers

1. The decision says the STEP files put the USB toward +Y; the map says `Pico-R3.step` is Y-up with
   the USB toward Z = -51. Which `--top` does the Pico use, and can `step.py` read a Y-up file?
2. The decision says the W boards use "three GPIOs" inside; the map and both W SDK headers list four
   (GP23, GP24, GP25, GP29). Treat all four that way?
3. W LED in code: `CYW43_WL_GPIO_LED_PIN` (pico-sdk) is primary; `Pin('LED')` comes from
   MicroPython's `pins.csv`, which the map marks secondary. Show it?
4. Heights of parts not in the board's own STEP (Pico W: U3, L1, Q1; Pico 2 W: all but J1, SW1, D1,
   D2, SH1): from another board's STEP with the same part number, or estimated and labelled?
5. Pico 2 W has no file for a tool, and README forbids converting axes by hand. Put the measured
   centres in a CSV for `tools/positions/table.py --top up`, or convert by hand?
6. Only the Pico 2 datasheet shows the underside labels: may `printed` on the other three come from
   it? And should RP2350 GPIOs (not GP26 to GP28) carry `5v-tolerant` with `limited: true`?

**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. `tools/positions/step.py` takes `--up y|z` for files whose height axis is Y. For the Pico, run
   it with `--up y` and pick the `--top` value that puts the USB end at the top of the flat
   drawing; prove it with the anchors and the mirror check, and write the command in the README.
2. All four GPIOs the W boards use inside are handled that way.
3. Name both on the LED part: `CYW43_WL_GPIO_LED_PIN` from the SDK and `Pin("LED")` as Raspberry
   Pi's own MicroPython examples write it (cite Raspberry Pi's page). Arduino stays out.
4. Yes: a height may come from another Raspberry Pi 3D file for the same part number, and the
   README says which file.
5. CSV through `tools/positions/table.py` (README section 6).
6. `printed` comes only from a picture of that board. If no picture of a board shows its
   underside print, leave `printed` out on that board.
7. Tag `5v-tolerant` with `limited: true` on the RP2350 GPIOs other than the analog pins, explain
   it in `tagFootnote` ("only while the board is powered"), and add a Careful watch-out.
