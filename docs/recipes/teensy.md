# Recipe: PJRC Teensy

Read `docs/recipes/README.md` first. Research map: the Teensy entries and the PJRC parts of
`research/scouting/strong-makers-a.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `teensy-4-0` | Teensy 4.0 | TEENSY40 as made today | Pilot. |
| `teensy-4-1` | Teensy 4.1 | TEENSY41, with the Ethernet chip fitted | After the 4.0. It shares the 4.0's method, not its file. |

## Decisions already made

- **As sold:** both boards are sold without pins, so the edge rows are style `holes`. One
  sentence in `modelNote` says a version with pins exists.
- **Underside pads** (pins 24 to 33 on the 4.0, USB host and memory-card pads) are headers
  with style `smt-pad` and `face: "bottom"`, one pin entry per pad.
- **Number used in code:** the Arduino pin number printed on PJRC's pinout card.
- **Top of the flat drawing:** the USB end, as on PJRC's cards.
- **Positions:** PJRC publishes no board file. Read every position from the dimensioned
  drawings (`dimensions_teensy40.png`, `dimensions_teensy41.png`) and the pad sizes on the
  product pages. Forum models are not sources.
- **Pin order:** confirm every pin against the rendered pinout card, both rows, before
  writing it down. The research map's order was taken from text and says so.
- **Not 5 V tolerant:** this is the first watch-out. No pin gets `5v-tolerant`.
- **Teensy 4.1 extras:** the memory-card socket is a part (`microsd`); the Ethernet pads are
  a `rows: 2` header at 2.0 mm pitch; the USB host row is a header.

## Where each kind of fact comes from

`NN` is `40` or `41`. The cards are numbered differently: `KK` and `R` are `10` and `2` for the
4.0, `11` and `4` for the 4.1. Each board has one long store page with fixed anchors `#specs`,
`#digital`, `#analog`, `#power` and `#tech`.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, specs, parts fitted today | `https://www.pjrc.com/store/teensyNN.html`, `#specs` and the "Design Changes" list in `#tech` | HTML. Design Changes is dated: "manufactured after <month year>" | Ranks above the schematic for which part is fitted. |
| Signal voltage, current per pin, power pins | Same page, `#digital`, `#analog`, `#power` | HTML prose | Ranks above `techspecs.html` (Pitfall 5). |
| Printed labels, pin order, functions per pin | Front card `https://www.pjrc.com/teensy/cardKKa_revR_web.pdf` | Vector PDF. Extracted text is out of order: read the page as a picture | Ranks above the map's pin lists, which came from text. |
| Underside pads, VIN/VUSB cut pads; 4.1 SD, QSPI, USB host and Ethernet names | Back card `https://www.pjrc.com/teensy/cardKKb_revR_web.pdf` | As the front card | |
| Code numbers, analog map, PWM pins, default SPI, I2C and serial pins, LED pin | `https://github.com/PaulStoffregen/cores/blob/master/teensy4/pins_arduino.h` | C header. Read only the `ARDUINO_TEENSY40` or `ARDUINO_TEENSY41` block | Download from `https://raw.githubusercontent.com/PaulStoffregen/cores/master/teensy4/`. |
| Pin number to i.MX RT pad | `https://github.com/PaulStoffregen/cores/blob/master/teensy4/core_pins.h` | C header. `CORE_PINn_CONFIG` in the board's own block | Pins 34-39 map to different pads on the 4.1. |
| Chip absolute maximum, operating ranges, GPIO drive | `https://www.pjrc.com/teensy/IMXRT1060CEC_rev4.pdf` (NXP Rev. 4, 04/2024, PJRC's mirror) | PDF, 119 pages. Table 7 pp. 23-24, Table 10 pp. 25-26, GPIO drive pp. 37-40 | NXP's own URL returns 404. |
| Chip package size | Same datasheet, page 1 | PDF | DVL6 (4.0) 10 x 10 mm, 0.65 pitch; DVJ6 (4.1) 12 x 12 mm, 0.8 pitch. No height. |
| Outline, PCB, hole grid, USB and button size and height, underside pad blocks | `https://www.pjrc.com/teensy/dimensions_teensyNN.png` | PNG dimensioned in mm, read by eye | Linked from `#tech`. |
| Hole diameters, underside pad sizes | Store page, Dimensions text | HTML | 0.965 mm; 0.762 mm for the 4.1 Ethernet holes. Pad sizes for the 4.0 only. |
| Part centres and footprints the drawing lacks | `https://www.pjrc.com/teensy/parts_placement_teensyNN_top.png` and `_bottom.png` | PNG renders, measured, scaled by the 2.54 mm pad pitch | Only once question 1 is answered. |
| Designators and nets | `https://www.pjrc.com/teensy/schematicNN.png` | PNG | Shows pre-2022 parts; correct it with Design Changes. |
| Cross-check: chip part, current output, PWM total, EEPROM | `https://www.pjrc.com/teensy/techspecs.html` | HTML table, one column per model | Not an authority. Differences are conflicts. |
| Licence | None on the store pages, `techspecs.html`, `pinout.html`, cards, drawings or schematic | | All rights reserved: state facts, link. The core headers carry an MIT-style notice with an extra clause 2. |

## Steps

For board `NN`. Every download goes to your scratch directory.

1. Download every file in the table above (raw `pins_arduino.h` and `core_pins.h`). The 4.0
   also has `https://www.pjrc.com/store/test_points_teensy40.png`; the 4.1 has
   `https://www.pjrc.com/store/teensy41_changes_march2022.jpg` (the March 2022 change).
2. Store page, `#tech`, "Design Changes": copy every dated entry. PJRC uses no revision
   letters, so the newest date (4.0: after August 2022; 4.1: after March 2023) goes into
   `variant`. Note the current part for each designator the list changes.
3. Store page, `#specs`: identity facts (600 MHz Cortex-M7, flash, RAM, EEPROM, pin counts).
4. Store page, `#digital`, `#analog`, `#power`: "not 5V tolerant", "recommended maximum output
   current is 4mA", VIN and VUSB joined with cut pads, the 3.3V pin's 250 mA recommended
   maximum, the VBAT coin cell. From the Dimensions text: hole diameters and, on the 4.0, the
   underside pad sizes.
5. Front card, read as a picture: walk each long row from the USB end, then the 5-hole end row,
   then the hole beside the USB socket. Each hole is one pin with its printed label and printed
   functions. Where your board's `headers` text in the map differs, the card wins.
6. Back card: one pin per underside pad with its printed name (4.0: pins 24-33, USB host D+ and
   D-, the memory-card pads; 4.1: question 3). Note the VIN/VUSB cut pads, and on the 4.1 the
   USB host row and Ethernet hole names.
7. `pins_arduino.h`, your board's block: `NUM_DIGITAL_PINS` (40 / 55); A0-A13 = pins 14-27 (4.1
   also A14-A17 = 38-41) for `analog-in`; `digitalPinHasPWM` for `pwm`; `LED_BUILTIN` 13; SS 10,
   MOSI 11, MISO 12, SCK 13, SDA 18, SCL 19, `PIN_SERIAL_RX` 0 and TX 1 for default `buses`.
   Check every `code` number against the card.
8. `core_pins.h`, block `defined(ARDUINO_TEENSY40)` or `defined(ARDUINO_TEENSY41)`: record each
   pin's `CORE_PINn_CONFIG` pad (pin 0 = `GPIO_AD_B0_03`) as a fact, to check functions with.
9. Limits: Table 7 and Table 10 of `IMXRT1060CEC_rev4.pdf` for the chip, GPIO drive on pages
   37-40. Board rows: VIN 3.6 to 5.5 V (front card), 3.3V pin 250 mA, 4 mA per pin (store page).
10. Parts: designators and nets from `schematicNN.png` for each part in the Shapes table. Swap in
    each Design Changes successor and enter every swap in `conflictsBetweenSources`.
11. `techspecs.html`, your board's column: chip part, current output, PWM total, EEPROM. Enter
    each difference from the store page as a conflict.
12. Licence facts as in the table above. The research file is complete when every pin of every
    header, every limit row and every part has a quoted fact, and every conflict in Per-board
    notes is entered.
13. Open `dimensions_teensyNN.png`. The edge the USB socket is on becomes the top of the flat
    drawing (the `--top` value wherever a tool takes one). In the drawing's own frame, write down
    the outline, PCB, every hole, the USB socket, the button and the underside pad blocks; on the
    4.1 also the USB host row, the Ethernet block and the PSRAM/flash blocks.
14. Headers from those numbers: every through hole is `holes`, every underside pad `smt-pad` with
    `face: "bottom"` and the store page's pad size. Each header's pin count must match the card.
15. Parts the drawing does not place (U1 to U4, Y1, Y2, the LEDs; on the 4.1 also U5, U6, J2):
    stop at question 1. If allowed, measure them on the placement renders, scaled by the 2.54 mm
    pad pitch, after finding the USB end and pin 0 on the bottom render to see how it is
    mirrored. Label each as measured. Heights as Geometry gives them; the rest are estimates.
16. Turn the readings into site coordinates as question 2 is answered, check them against the
    anchors in Geometry, and do the mirror check against the front card.

## Geometry

No position tool applies to either board: there is no PJRC board file. Tool for both: read
from the dimensioned drawing by hand (question 2).

### `teensy-4-0`

- **Positions from:** `dimensions_teensy40.png`, linked from `#tech` on `teensy40.html`, PNG in
  mm. Hole diameter and underside pad sizes from that page's Dimensions text: pins 24-33
  2.794 x 0.889, USB host 3.048 x 1.016, memory card 2.000 x 0.600.
- **Heights:** USB socket 3.07 mm and Program button 1.8 mm (drawing); PCB 1.57 mm. U1 body
  10 x 10 mm (NXP page 1), height not given. Every other height is an estimate.
- **Trips a script:** both the drawing and the placement renders are raster images; nothing
  can be parsed. The width is written "17.78 +/-0.6": use 17.78.
- **Anchors:** board 35.56 x 17.78 mm. The 14 holes of each long row start 1.27 mm from each
  end at 2.54 mm, so they run x = -16.51 to +16.51, at z = +7.62 and -7.62. USB socket 7.5 mm
  wide, 5.0 deep, 3.07 high, 0.7 mm past the board edge: `rot` 180, `w` 5.0, `d` 7.5,
  `overhang: true`.

### `teensy-4-1`

- **Positions from:** `dimensions_teensy41.png`, linked from `#tech` on `teensy41.html`, PNG in
  mm. Hole diameters from that page: 0.965 mm (59 holes), 0.762 mm (6 Ethernet holes). The page
  gives no underside pad sizes (question 3).
- **Heights:** USB socket and button from this drawing; do not reuse the 4.0's numbers. PCB
  1.57 mm. U1 body 12 x 12 mm (NXP page 1), height not given. The microSD socket's size is in
  no source the map opened: estimate it unless the drawing gives it.
- **Trips a script:** as the 4.0. The placement renders are 600 px wide for 60.96 mm, about
  9.8 px/mm; fix the scale from the pad pitch. The PSRAM/flash blocks on the drawing are empty
  footprints and are not parts.
- **Anchors:** board 60.96 x 17.78 mm. Long-row holes, 24 at 2.54 mm from 1.27 mm off each end,
  run x = -29.21 to +29.21 at z = +7.62 and -7.62. The USB host row is dimensioned at 13.97 and
  11.43 mm on the drawing.

## Shapes these boards need

The research map's kind is in brackets.

| Part on the board | Shape | Header style |
|---|---|---|
| U1 i.MX RT1062, MAPBGA196 (`bga-chip`) | `chip` | |
| U2 GD32E230F8 bootloader chip; 4.1 U6 DP83825I Ethernet chip (`aqfn-qfn-chip`) | `chip` | |
| U3 flash, U4 regulator; 4.1 U5 TPD3S014 USB host power switch (`small-ic-son-soic`) | `chip` if no legs show on the top render, `chip-soic` if legs show on two sides. The map names the family (USON, WSON, SOT, uDFN), not each package | |
| Q1, D1/D2, F1 on the power path (`small-ic-son-soic`) | Left out unless a watch-out names them; then as U3, and `fuse` for F1 | |
| Y1 24 MHz and Y2 32.768 kHz crystals (`crystal-smd`) | `crystal-smd` | |
| Pin 13 LED and red bootloader LED, D3 and D4 on the 4.0 (`led-0603`) | `led` | |
| J1 USB Micro-B socket (`usb-micro-b-socket`) | `usb-micro`, `rot` 180, `overhang: true` | |
| S1 Program button (`tactile-button-small`) | `button` | |
| 4.1 J2 microSD socket (`microsd-slot`) | `microsd` | |
| 4.1 C33 100 uF on the USB host supply (`electrolytic-or-bulk-capacitor`) | Left out unless a watch-out names it; then `capacitor-can` if the render shows a cylinder, else `capacitor` | |
| Long edge rows, 2 x 14 or 2 x 24 (`male-pin-header-1xN`) | header | `holes`. The map's `male-down` is the version with pins |
| 5-hole end row, the hole beside USB | header | `holes` |
| 4.1 USB host row, 5 at 2.54 mm | header | `holes` |
| 4.1 Ethernet block, 2 x 3 at 2.0 mm (`pin-header-2x3-2mm`) | header, `rows: 2`, `pitch` 2.0 | `holes` |
| 4.0 underside pads: pins 24-33, USB host D+/D-, memory card (`smt-pad-row-bottom`) | header, `face: "bottom"` | `smt-pad` |
| 4.1 underside pads (`smt-pad-row-bottom`) | header, `face: "bottom"`; which pads: question 3 | `smt-pad` |
| 4.1 optional PSRAM and flash footprints | Left out: empty footprints | |

## Pitfalls

1. **Pin order from text.** Text pulled from the card PDFs is out of order, and the map's row
   lists were built that way. The rendered front card is the truth.
2. **The wrong block of the core.** `pins_arduino.h` and `core_pins.h` hold both boards in
   `ARDUINO_TEENSY40` and `ARDUINO_TEENSY41` blocks; pins 34-39 map to different pads on the
   4.1. Read only your board's block.
3. **Parts from the schematic.** `schematicNN.png` still shows TLV75733P, BAT54C and
   MKL02Z32VFG4. The store page's Design Changes list names what is fitted today.
4. **Copying the 4.0 into the 4.1.** Regulator, diodes, chip package, analog map and pin pads
   differ. The 4.1 page's Power Consumption paragraph says "Teensy 4.0 consumes approximately
   100 mA": it was copied from the 4.0 page, so do not cite it for the 4.1.
5. **PJRC disagrees with itself.** Current per pin: 4 mA (store page) vs 10 mA
   (`techspecs.html`). PWM: 31 and 35 (store page and `digitalPinHasPWM`) vs 27 and 31
   (`techspecs.html`). Enter both sides as conflicts.
6. **Code numbers.** The number in code is the printed one (0-39, 0-54), not a port name. A0 is
   pin 14; on the 4.1 A14-A17 are pins 38-41 (`pins_arduino.h`).
7. **The chip maker's site.** NXP's datasheet URL returns 404. Use PJRC's mirror
   `IMXRT1060CEC_rev4.pdf`, never a third-party mirror or a browser-impersonation tool.
8. **Two numbers for one memory.** Flash is a 2 or 8 Mbyte chip with 1984K or 7936K usable.
   EEPROM is "1K" or "4K (emulated)" on the store pages, 1080 or 4284 bytes in
   `techspecs.html`. Quote each with its source and say which the fact means.
9. **Licence.** No PJRC page, card, drawing or schematic states one, and "Teensy" is a
   registered trademark. State facts and link; copy nothing.

## Per-board notes

### `teensy-4-0`

Full source list: `boards[1]` ("Teensy 4.0") in the research map.

Watch-outs and Careful warnings:
- 3.3 V only and not 5 V tolerant, analog pins too (store page `#digital`, `#analog`; card).
- VIN and VUSB are joined: do not feed VIN while USB is plugged in unless the underside pads
  are cut (store page `#power`; back card).
- The 3.3V pin: 250 mA recommended maximum for external use, not an input (store page; card).
- Pin 13 is both the orange LED and SPI SCK (`pins_arduino.h`; `schematic40.png`).
- The Program button enters the bootloader; it is not reset (store page `#programming`).
- Pins 24-33, USB host and memory-card signals are underside pads, not breadboard pins; USB host
  has no power switch, so do not hot-plug (store page).
- On/Off and VBat are not GPIO. The map gives no source: find the sentence or leave it out.

Revisions and conflicts:
- `schematic40.png` vs Design Changes: U1 MIMXRT1062DVL6B since December 2021; U4 AP7366 (was
  TLV75733P) and D1/D2 BAS40-05V (was BAT54C) since March 2022; U2 GD32E230F8 (was
  MKL02Z32VFG4) since June 2022; R4 470K since August 2022.
- Current per pin and PWM (31 vs 27): Pitfall 5. EEPROM and flash: Pitfall 8.
- VIN: "3.6 to 5.5 volts" (card) vs "5V power may be applied" (store page). Before August 2022,
  start-up could fail when VUSB-VIN was below 4.1 V (Design Changes).
- The store page says SparkFun now makes Teensy and lists no SparkFun design change.
- The map counts 16 underside pads, but its own list adds to 20 (10 + 2 + 8). Count them on the
  back card.

Difficulty: medium, because every position and the pin order are read by eye from PNGs and PDFs.
Questions 1 and 2 block it; the map's blockers are settled by `smt-pad` and the decisions.

### `teensy-4-1`

Full source list: `boards[2]` ("Teensy 4.1") in the research map.

Watch-outs and Careful warnings:
- As on the 4.0: 3.3 V only, pin 13 LED and SCK, Program is not reset, VIN and VUSB joined,
  3.3V pin 250 mA (`teensy41.html`; the back card says "not 5 volt tolerant").
- The Ethernet holes are 2.0 mm pitch, not 2.54, and need PJRC's MagJack kit; the `_NE` version
  has no Ethernet chip (store page).
- The built-in microSD uses 4-bit SDIO on pins 42-47 (`SD.begin(BUILTIN_SDCARD)`), not the SPI
  pins (store page; back card).
- Pins 34-41 sit at the far end of the long rows, counting backwards 41 to 33 (front card).
- The underside PSRAM/flash footprints are empty; pins 48-54 matter only if chips are added
  (`schematic41.png`; bottom placement render).

Revisions and conflicts:
- `schematic41.png` vs Design Changes: U1 MIMXRT1062DVJ6B since July 2021; NCV8186AMN330TAG
  and BAS40-05V from March 2022; U2 GD32E230F8 since June 2022; R7 470K since August 2022
  (start-up below 3.8 V VUSB-VIN); U4 TLV75533P, D1/D2 BAT54CTB6 and a new J2 since March 2023.
  The schematic still shows TLV75733P, BAT54C and MKL02Z32VFG4.
- Current per pin and PWM (35 vs 31): Pitfall 5. EEPROM and flash: Pitfall 8.
- Regulatory pages are split between SparkFun-made boards (after March 2025) and PJRC-made
  ones; no design change is listed for the move.
- The map lists the end row as On/Off to VBat on the 4.0 and VBAT to On/Off on the 4.1. Read
  the direction on each card.

Difficulty: medium. The 4.0's method plus 59 holes, a USB host row, a two-row 2.0 mm block, the
microSD socket and backwards numbering. Questions 1 to 4 block it; the map's blockers are
settled by `microsd`, the `rows: 2` decision and `smt-pad`.

## Questions for the coordinator, with answers

1. **Part centres the drawings lack.** The decision reads every position from the dimensioned
   drawings, which do not place U1 to U6, Y1, Y2, the LEDs or the 4.1's J2. The map measures
   them on PJRC's own `parts_placement_teensyNN_top.png` and `_bottom.png`. May builders too?
2. **No tool reads a drawing.** README section 2 forbids turning axes by hand, but every
   position here is read by hand from a PNG. Should builders type the readings into a placement
   CSV for `tools/positions/table.py --top <USB edge>`, or convert by hand?
3. **Teensy 4.1 underside.** The map counts 7 SMT pads without naming them, and says the back
   card shows "bottom pads 42-54". Pins 42-47 run to the microSD socket; 48-54 sit on empty
   PSRAM/flash footprints, which README section 4 leaves out. Which become pins, and how does
   the microSD part list 42-47 if they are on no header?
4. **Ethernet numbering.** The map names the six holes (TX+, TX-, RX+, RX-, LED, GND) but gives
   no pin numbers. Which hole is pin 1, and is the order `zigzag` or `by-row`?

**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Yes. Measure them on PJRC's placement renders, scaled by the 2.54 mm pitch, and label each
   "measured from <render>" in the README.
2. Readings go into a CSV in the drawing's frame and through `tools/positions/table.py`
   (README section 6).
3. Pins 42 to 47 reach only the memory-card socket: they are not pin entries. Name them in the
   `microsd` part's facts and text, and leave that part's `pins` list without them. Pads 48 to 54
   belong to the empty memory-chip footprints and are left out, with one sentence in
   `modelNote`. Only pads the back card labels as pins and that a wire can be soldered to are
   pin entries.
4. Number the Ethernet holes in reading order on PJRC's back card, two rows, `order: "by-row"`,
   and say in the README that the numbering is the site's.
