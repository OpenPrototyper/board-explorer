# Raspberry Pi Pico: build notes

`board.json` in this folder is the board's data file, written from `research.json` (every fact
with its source and quote; F1 to F203 confirmed by a second reader on 2026-11-24; F204, added in
fix round 3 at the reviewer's request, checked by the builder in a fresh copy of its source and
not yet read by the second reader). These notes
record where the geometry came from, how sure each number is, what is an estimate, the licence of
every file read, and what was left out. The variant modelled is the Rev3 bare board with the
RP2040, castellated pins and no headers fitted (datasheet release 22, built 19 November 2026).

Coordinates are millimetres from the centre of the outline, seen from above: `x` along the pin
rows (USB end negative, debug-pad end positive), `z` across them (pin 1 side positive, pin 21 to
40 side negative). Shapes stand on the top face; `h` is the height of the body's top above it.

## Numbering of the 40 edge pins

Raspberry Pi numbers the 40 edge pins as one connector, J0: 1 to 20 down the left from the USB
end, 21 to 40 back up the right (datasheet Figure 4, research F23; bill of materials and
Appendix B number J0 1 to 40, F157, F24 to F63). As the recipe says, J0 is two one-row headers:
`j0-left` (pins 1 to 20, from the USB end) and `j0-right` (pins 21 to 40, from the far end,
`step: -1`). `j0-right` has `firstNumber: 21` (schema `src/schema/board.ts`, recipe README
section 4 "Pins"), so the pin list, the poster and the datasheet table number GP16 as 21 and
VBUS as 40, as Figure 4 does. No pin was renumbered or reordered.

This was the blocker of the first build (the format then numbered every header from 1). It is
gone: `src/lib/pins.ts` `pinNumber` counts from `firstNumber`, and `PinList.astro`,
`datasheet.ts` and `poster.ts` all use it.

## Files read for the model

None of these files is copied into this repository. They were downloaded to a scratch folder
outside it, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Pico datasheet, release 22 (`RP-008307-DS`), Figure 3 dimensions drawing (p. 6), Figures 1, 2, 4 (pp. 3, 4, 7) | https://pip.raspberrypi.com/documents/RP-008307-DS | Outline, pin rows, mounting holes, debug pads (Figure 3, vector paths measured with pymupdf `get_drawings()`); pin order and debug pad order (Figures 2 and 4); diode band and chip pin-1 mark (Figure 1 top photo, rendered at 500 to 1200 dpi); underside print (Figure 1) | CC BY-ND 4.0 (colophon, p. 1). Numbers read, nothing copied, linked. |
| Pico STEP model, `Pico-R3.step` inside `RP-008311-DS` (SolidWorks 2021, STEP AP203, 2021-01-22) | https://pip.raspberrypi.com/documents/RP-008311-DS | Part centres, footprints and heights | The zip has no licence file. The datasheet section 1.1 and the documentation page (`about_pico.adoc` line 170) grant use of the Pico design files, STEP file and Fritzing parts "for any purpose, with or without fee". Measured only, not copied. |

Facts for the page (part numbers from the Rev3 bill of materials in `RP-008379-DS`, SDK
defines, chip limits) come from `research.json`; the licences of those files are at the end.

## How positions were measured

**Parts, from the STEP model.** The file has Y as its height axis and the USB end toward
Z = -51, with its corner at the origin. Run from the repository root:

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py Pico-R3.step --top up --up y
```

With `--up y` the tool looks down from +Y with X to the right and -Z up, so the USB end is the
top edge of the maker's view and `--top up` puts it at -x, where Raspberry Pi's pinout puts it
(Figure 2, USB at the top). Warnings: one, "board: solid 'PICO_REF_BOARD.STEP', 1.000 thick;
its box is taken as the outline's box". The tool's board box is 51.0 × 21.0 mm, the datasheet's
size. The STEP models no header pads, debug pads or holes, so its `holes` list is empty.

**Outline, pin rows, holes and debug pads, from Figure 3.** Figure 3 is a top view with USB at
the top. Readings were typed in the drawing's own frame (millimetres from the lower-left corner,
y up) and converted with the table tool:

```
python3 -I tools/positions/table.py fig3-readings.csv --board 21 51 --top up --y up
```

| ref | x | y | w | h | Where the reading comes from |
|---|---|---|---|---|---|
| PIN1 | 1.61 | 49.63 | | | Printed 1.61 from the long edge; (51 − 48.26) / 2 = 1.37 from the USB edge |
| PIN20 | 1.61 | 1.37 | | | Printed 48.26 from pin 1 |
| PIN21 | 19.39 | 1.37 | | | Printed 17.78 between the rows |
| PIN40 | 19.39 | 49.63 | | | Same |
| HOLE-USB-LEFT, HOLE-USB-RIGHT | 4.8, 16.2 | 49.0 | 2.1 | 2.1 | Printed 4.8 from the long edge, 11.4 apart, 2 from the USB edge, ⌀2.1 |
| HOLE-FAR-LEFT, HOLE-FAR-RIGHT | 4.8, 16.2 | 2.0 | 2.1 | 2.1 | Measured: the hole rows are 47.00 mm apart on the drawing (no printed value) |
| SWD-D1, SWD-D2, SWD-D3 | 7.96, 10.5, 13.04 | 1.6 | | | Printed 1.6 from the far edge to the pad holes; 2.54 pitch; middle pad on the centre line (measured −0.01 mm) |

Tool output, used as written in `board.json`: PIN1 (−24.13, 8.89), PIN20 (24.13, 8.89), PIN21
(24.13, −8.89), PIN40 (−24.13, −8.89), holes (−23.5, ±5.7) and (23.5, ±5.7), SWD-D1 (23.9, 2.54),
SWD-D2 (23.9, 0), SWD-D3 (23.9, −2.54). No warnings. These are the recipe's anchors exactly.

**Scale of Figure 3.** 0.21586 mm per point, from the 17.78 mm row spacing (82.37 pt between the
two columns of 1 mm pin holes). Checks at that scale: pin 1 to pin 20 is 223.62 pt = 48.27 mm
(printed 48.26); pin pitch 11.75 pt = 2.536 mm; the hole pairs are 52.87 pt = 11.41 mm apart
across (printed 11.4); the outline is 97.06 × 236.04 pt = 20.95 × 50.95 mm (printed 21 × 51);
the debug pad holes sit 1.60 mm from the far edge (printed 1.6) and 2.53 and 2.54 mm either side
of the middle one.

**Headers in `board.json`:**

| Header | Axis | Origin (x, z) | Step | First number | Style | From |
|---|---|---|---|---|---|---|
| `j0-left`, pins 1 to 20 | x | −24.13, 8.89 | +1 | 1 (default) | castellated | PIN1 and PIN20 above |
| `j0-right`, pins 21 to 40 | x | 24.13, −8.89 | −1 | 21 | castellated | PIN21 and PIN40 above |
| `j2`, debug pads SWCLK, GND, SWDIO | z | 23.9, 2.54 | −1 | 1 (default) | castellated | SWD-D1 to D3 above; order from Figures 2 and 4 (D1 SWCLK on the left seen from the top) |

Pins 1 to 20 and 21 to 40 are both "J0" (the 40-pin footprint, `CON_PICO_40W`, not fitted) in
the bill of materials; the debug pads are J2 (`CON_PICO_3W`, not fitted).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 51 × 21 mm | Datasheet Figure 3 and text, product brief | Printed |
| Thickness | 1 mm | Datasheet section 2 text ("51×21 mm 1 mm thick"); the STEP board solid is also 1.000 | Printed |
| Corner radius | 0.5 mm | **Measured, not printed:** the corner arcs of Figure 3's outline are about 2.2 pt, 0.48 mm | ±0.1 mm |
| Mounting holes | ⌀2.1 at (±23.5, ±5.7) | Figure 3 (see above) | USB-end pair printed; far pair measured, ±0.05 mm |
| Colours | green mask `#1F6B3A`, gold pads `#D4AF37`, light print `#E9EDF5` | Figure 1 photo (white print on green, gold castellations) | From the photo |

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up. Every centre, size and height is the
bounding box of the named STEP solid (the body's box, not its placement origin), as printed by
`step.py`. Designators come from the maker named in each solid's file name matched against the
bill of materials (research fact F177), and from Appendix C, Figure 20 (component locations).

| Part id | Designator | STEP solid | Centre | w × d × h | Shape, rot | How sure |
|---|---|---|---|---|---|---|
| `rp2040` | U1, RP2040 | `PICO_REF_MICROCONTROLLER.STEP` | 0.5, 0 | 7 × 7 × 0.9 | `chip`, 0 | From the file |
| `flash` | U3, W25Q16JVUXIQ | `PICO_WINBOND.STEP` | −6.4, 3.8 | 3 × 2 × 0.6 | `chip`, 0 | From the file; pin-1 corner not known (see estimates) |
| `crystal` | X1, AEL X12M000000S096 | `PICO_AEL.STEP` | 9.05, 2.3 | 2.5 × 3.2 × 0.6 | `crystal-smd`, 0 | From the file; the recipe's anchor (9.05, 2.3) exactly |
| `usb` | J1, EDAC 690-005-298-486 | `PICO_REF_USB.STEP` #1 to #5 | −24.0, 0 | 5.6 × 8.0 × 2.73 | `usb-micro`, 180, overhang | From the file: the box around all five solids (body #1 is 5.0 × 7.58 × 2.52; the front lip #2 reaches 2.73; the lower lip #3 starts 0.21 below the top face). The front is at x −26.8, 1.3 mm past the edge, as Figure 3 prints (1.3 typ); the width 8.0 matches Figure 3's 8 |
| `bootsel` | SW1, TP-1221U-K9K5325 | `PICO_REF_SWITCH.STEP` | −13.5, 3.5 | 4.25 × 3.2 × 2.5 | `button`, 0 | From the file (the bill of materials describes it as 4.2 × 3.4 mm) |
| `led` | D2, QSME-C194 | `PICO_REF_LED.STEP` | −20.7, 5.7 | 0.8 × 1.6 × 0.6 | `led`, 0 | From the file (the bill of materials gives 1.6 × 1.15 × 0.55 mm; the 3D file wins, recipe section 6.3) |
| `regulator` | U2, RT6150B-33GQW | `PICO_RICHTEK.STEP` | −14.6, −2.9 | 2.5 × 2.5 × 0.75 | `chip`, 0 | From the file; pin-1 corner not known (see estimates) |
| `inductor` | L1, SRN2512-2R2M | `PICO_BOURNS.STEP` | −14.6, −6.0 | 2.5 × 2.0 × 1.2 | `inductor`, 0 | From the file |
| `power-diode` | D1, MBR120VLSFT1G | `PICO_REF_ONSEMI.STEP` | −18.9, −6.0 | 3.6 × 1.65 × 0.95 | `diode`, 0 | From the file; band direction read from the photo (see estimates) |

Not drawn, though the STEP has them: C1 and C2 (`PICO_MURATA.STEP` at −17.1, −2.9 and −12.1,
−2.9; passives), and Q1 (`PICO_DIODES.STEP` at −7.2, −6.4; the recipe draws it only if a
watch-out names it, and none does).

No part uses `box`.

## Estimates and readings that are not printed values

1. **Corner radius 0.5 mm**: measured from Figure 3's outline arcs (about 0.48 mm). No source
   prints it.
2. **Far-end mounting holes 2.0 mm from the far edge**: measured (47.00 mm between the hole rows
   on Figure 3). Only the USB-end 2 mm is printed.
3. **Debug pad positions across the board**: the middle pad on the centre line and the outer two
   at ±2.54 mm, measured on Figure 3's vector paths (−2.55, −0.01, +2.52 mm before rounding to the
   printed 2.54 mm pitch of the SMT footprint, Figure 5). The 1.6 mm from the edge is printed.
4. **Diode band toward +x (`rot` 0)**: read from the Figure 1 top photo at 1200 dpi, where a
   darker stripe shows at the end of D1 away from the USB socket. The photo is small; treat the
   direction as likely, not certain.
5. **Pin-1 corner of U2 and U3 (`rot` 0)**: no source or photo shows a pin-1 mark on these two
   chips. They are drawn at `rot` 0 by default.
6. **U1 marking direction**: Figure 1 shows the RP2040's pin-1 dot at the corner toward the USB
   end and the pin 1 side, which is the shape convention's −x, +z corner at `rot` 0. The chip's
   printed text on the real board runs across the board (along z), so the drawn text, which the
   convention runs along x, is turned a quarter from the real one. No `rot` matches both.
7. **Pin positions**: none estimated. All 43 come from printed dimensions through `table.py`,
   except the across-board place of the debug pads (item 3, measured on the maker's drawing).
8. **Heights**: none estimated; all are from the STEP model.

## Mirror check

Not rendered by the site: the task forbids building it, so `npm run board:check` and its
screenshots were not run. Checked from the data instead, against Raspberry Pi's own pictures: USB is at −x
(top of the flat drawing); pin 1 (GP0) is at +z (left) at the USB end and pin 40 (VBUS) at −z
(right), as in Figure 2 and Figure 4; the LED (z +5.7) is left of the USB socket and BOOTSEL
(z +3.5) is below the socket on the left, as the documentation's board layout says and Figure 1
shows; D1 (z −6.0) is on the right near pin 39, where Figure 1 prints "39" beside it and Appendix
C puts D1 at top right; the debug pads read SWCLK, GND, SWDIO from left to right at the far end,
as in Figure 2.

Round 2 also drew `board.json` with a throwaway matplotlib script in the scratch folder (−x at
the top, +z on the left, each pad labelled with its number from `firstNumber` and its name) and
compared it with Figure 2 side by side: 1 GP0 top left, 20 GP15 bottom left, 21 GP16 bottom
right, 40 VBUS top right, USB at the top, LED and BOOTSEL on the left, D1 on the right by 39,
SWCLK, GND, SWDIO left to right at the bottom. All match. The screenshot mirror check is still to
do when the coordinator runs `board:check`.

## Pin decisions

- **Names** follow Figure 2. `printed` is set only where the underside print in Figure 1 differs
  from the name: GP26_A0, GP27_A1, GP28_A2 and 3V3 (pin 36, named 3V3(OUT)). The top side prints
  only 1, 2 and 39 (not 40), plus LED, USB, BOOTSEL and DEBUG.
- **Numbering.** Raspberry Pi numbers the pins 1 to 20 down the left and 21 to 40 up the right
  (Figure 4). Following the recipe, that is two headers; the right header lists pin 21 (GP16)
  first, at the far end, and has `firstNumber: 21`, so the site numbers it 21 to 40 as its
  title, its label and Figure 4 do. See "Numbering of the 40 edge pins" at the top.
- **Categories.** GP26 to GP28 are `digital` with `analog-in` (their pin-table names are GPIO
  names). RUN, 3V3_EN and ADC_VREF are `control`; AGND and the eight GND pads are `ground`;
  3V3(OUT), VSYS and VBUS are `power`; SWCLK and SWDIO are `bus` with bus kind `debug`.
- **Buses.** `default: true` only on the C/C++ SDK defaults (`pico.h`): UART0 TX GP0, RX GP1;
  I2C0 SDA GP4, SCL GP5; SPI0 RX GP16, CSn GP17, SCK GP18, TX GP19. SPI TX is labelled MOSI and
  RX MISO, as Raspberry Pi's MicroPython guide names the same pins; that holds when the Pico runs
  the bus (is its controller, F100), and `pinIntro` says so. Other bus roles are in
  `functions`. SWCLK and SWDIO also carry `default: true` on their `debug` role: Serial Wire Debug
  is their only, fixed job (F64, F66, F129, F130). That default comes from the hardware, not from
  `pico.h`, so `pinIntro` says only that the marked UART, I2C and SPI defaults are the SDK's.
- **MicroPython's default bus pins are not stated on the page** (fix round 1, finding 2).
  Raspberry Pi's MicroPython guide (`RP-008355-DS`, build date 2024-12-04, research F105, F194)
  shows `I2C(0)` on GP8/GP9 and `SPI(0)` on GP4/GP6/GP7. The reviewer found that MicroPython
  itself has taken its I2C and SPI defaults from the pico-sdk board header since September
  2022 (MicroPython `ports/rp2/machine_i2c.h` and `machine_spi.c`), which on the Pico gives
  GP4/GP5 and GP16/GP18/GP19, the SDK's pins. MicroPython's source is not a Raspberry Pi
  document (recipe README rule 1), so the page cannot cite it, and the guide cannot be followed
  as fact either. `pinIntro` now says the marked UART, I2C and SPI defaults are the C/C++ SDK's and tells the
  reader to give the pins when setting up an I2C or SPI bus in MicroPython, because the guide
  shows other pins. The conflicts entry says what each source shows, with the guide's build
  date, and the same advice. Sent to the coordinator.
- **Functions** are the RP2040 datasheet Table 2 columns F1 to F9 exactly, plus ADC0 to ADC2 on
  GP26 to GP28 (Table 636, Figure 2). They were taken from `research.json` by script, not retyped.
- **Tags.** `pwm` on all 26 GPIOs, `analog-in` on GP26 to GP28. No `interrupt` tag: every GPIO can
  interrupt (RP2040 datasheet 2.19.3), and `pinIntro` says so once. No pin is `5v-tolerant` or
  `input-only`. No tag is `limited`, so there is no `tagFootnote`.
- **Warnings** (all Careful) on the pins the recipe names: RUN, GP26, GP27, GP28, AGND, ADC_VREF,
  3V3_EN, VBUS. No pin gets a "read at reset" warning: the boot ROM reads only the flash
  chip-select (BOOTSEL), which is not a header pin.
- **`type`** is left out on SWCLK and SWDIO: the research gives no direction for them.
- **`sharedWith`**: VBUS with the USB socket and the power diode; VSYS with the power diode and
  the regulator; 3V3(OUT) and 3V3_EN with the regulator. No header GPIO is wired to a part on the
  board.

## Left out

- Q1 (DMG1012T MOSFET between the VSYS divider and GPIO29), C1 and C2 (47 µF), and the other
  passives: recipe rules; no watch-out needs them.
- Underside test pads TP1 to TP6: recipe decision.
- The Pico H's header strips and keyed debug connector: one sentence in `modelNote`, as decided.
- Arduino pin numbers: Raspberry Pi publishes no Arduino core (recipe decision).
- Current per GPIO pin: Raspberry Pi gives none; the drive row says "Not specified by Raspberry
  Pi".
- Absolute maximum voltage for VBUS, VSYS and 3V3_EN: no Raspberry Pi document gives one; the row
  says "Not specified by Raspberry Pi".
- How much current the VBUS pin can deliver to other circuits on USB power: no source opened
  states it.
- Which RP2040 revision (B0, B1, B2) a Pico sold today carries: no source states it; shown as a
  conflict instead.
- Board revisions before Rev3, and what "R3a" in the layout file's name changed: no source
  describes them.
- The "3.8" dimension in Figure 3: its extension lines touch no labelled feature; not used.
- MicroPython's current default I2C and SPI pins: no Raspberry Pi source states them correctly
  (see "Pin decisions"); the page tells the reader to give the pins in code instead.
- Order codes as aliases: Raspberry Pi's portal lists five codes for the Pico without saying which
  is which, so they appear once, in `features`, and not as search aliases.
- A "read at reset" warning on any header pin: no source names one, and the boot ROM reads only
  the flash chip-select (BOOTSEL), which is not a header pin (research `leftOut` item 3, F109).
- Advice to put a level shifter between a 5 V sensor or an Uno and the Pico: no source in
  `research.json` says it (round 3, finding 1). The 3.3 V watch-out keeps the two sourced facts:
  the pins run at 3.3 V and may go at most 0.5 V above that supply.
- "Never wire 3V3_EN straight to a GPIO pin, which takes at most 3.8 V": a sound deduction from
  F117 and F132, but no source says it (round 3, finding 6).
- That Raspberry Pi has "recommended" the Abracon ABM8-272-T3 crystal "since February 2024": the
  datasheet's 02 February 2024 history entry (F182) names no part, and the p. 4 sentence says only
  that the Pico provides that crystal (round 3, finding 2). The page reports the p. 4 sentence.
- "Never connect VBUS to a GPIO pin": a sound deduction from F115 (VBUS is 5 V) and F132 (a pin
  takes at most the IO supply plus 0.5 V), but no source says it, so it is treated as 3V3_EN's
  sentence was (round 4, finding 2).
- What the crystal does on this board (the RP2040's clock, on its XIN and XOUT pins): only
  `notesForBuilder[8]` says it, with no quote (round 4, finding 4). The part's summary now says
  only what a crystal is.
- What L1 does inside the regulator's circuit, beyond what an inductor is: no research fact
  describes it (F149 is the bill-of-materials row, F148 the regulator's row). The part says what an
  inductor is, that the regulator turns VSYS into 3.3 V, and that L1 is part of the regulator's
  circuit (round 4, finding 9; round 5, finding 1).
- How often the regulator switches: the "1MHz" in the bill of materials (F148) is a part
  attribute, not how the board runs. With GPIO23 low, the Pico's default (F160), the regulator is
  in pulse frequency modulation mode, which at light load switches only now and then (datasheet
  section 4.4), so no single rate is true. Removed from the inductor in round 5 (finding 1).

## Known but not shown on the page

From `research.json` (`alsoWorthKnowing` and facts not used on the page), all sourced there:

- Test points: TP4 is GPIO23 (do not use), TP5 GPIO25 and the LED, TP6 BOOTSEL; shorting TP6 low
  at power-up enters USB mode.
- With USB as the only supply, VSYS and VBUS may be joined to remove the diode drop.
- An LM4040 3.0 V shunt reference on ADC_VREF improves accuracy but limits the range to 3.0 V.
- `machine.ADC(4)` reads the RP2040's temperature sensor in MicroPython.
- SMT pads under the USB socket and BOOTSEL, for use as a soldered-down module; the board is one
  0.1 inch pitch wider than a 40-pin DIP. (The page says only that the pins have 1 mm through-holes
  and castellated edges, from F12 and F170; it does not say why.)
- The USB boot code is stored in the RP2040's ROM, so it cannot be overwritten by accident
  (`alsoWorthKnowing[10]`). It was on the RP2040 part until round 3.
- The SWD port can reset the board and load code without any button press.
- The C/C++ SDK runs the chip at 125 MHz by default; 200 MHz needs a 1.15 V core supply.
- MicroPython's REPL is on USB; the UART REPL on GP0 and GP1 is off by default.
- The RT6150 is an 800 mA part, but the 3V3 pin's recommended load stays under 300 mA.
- ADC: 8.7 effective bits, at least 100 kΩ input impedance; ADC_AVDD 1.62 to 3.63 V, with
  performance compromised below 2.97 V.
- Erratum RP2040-E5 (B0 and B1 chips): an optional SDK workaround for a USB enumeration fault uses
  GP15 during USB resets; it is off by default and B2 fixes it in hardware.
- Erratum RP2040-E6 (B0 and B1 chips): the digital inputs of GP26 to GP29 stay on after reset; the
  Pico SDK and the B2 boot ROM turn them off.
- With no valid program in flash, the boot ROM drops to USB mode after 0.5 s by itself.
- ESD rating 2 kV HBM (4 kV on GPIO0 to GPIO25), 500 V CDM. Junction −40 to 125 °C, storage up
  to 150 °C; the chip alone is rated −40 to 85 °C ambient. (The fault tolerance of GPIO0 to
  GPIO25, below 3.63 V while unpowered, is now on the page in the analog-pins watch-out.)
- Raspberry Pi guarantees availability until at least January 2028 (datasheet, product brief).
- The board adds the two 27 Ω USB resistors; boot stage 2 in the SDK is the W25Q080 driver.
- The Pico H's debug connector is a keyed 3-pin JST-style socket that fits the Raspberry Pi Debug
  Probe.

## Conflicts between sources

The research file lists 14. The page shows six: default I2C and SPI pins, VSYS range, highest
temperature, lowest temperature, crystal part number, RP2040 chip revision. Not shown:

- Pin 36 is "3V3(OUT)" in the pinout and "3V3" in the pin list and print: the page uses
  3V3(OUT) with `printed` 3V3.
- Pin 33 is shown as both GND and AGND in Figure 2: the page uses AGND (pin list and print).
- Order codes: Appendix A gives SC0915 and SC0916 to the Pico and SC0917 to the Pico H; the portal
  lists five codes without a mapping. The page lists the portal's five.
- Clock speed: 133 MHz is the board rating; the SDK default is 125 MHz.
- The Fritzing part's descriptions have typos (pin 7 "I2C0 SDA" for SCL, "SPIO", "CP20",
  "DEGUG"); it was used only to confirm pin order.
- Figure 2 shows fewer functions per pin than the RP2040 table; the page uses the table.
- Board revision naming: "Rev3" in the datasheet, "R3a" in the layout file name; the page models
  Rev3.
- The documentation repository's licence file names CC Attribution 4.0 in its first sentence but
  links to and reproduces CC BY-SA 4.0.

## Licences of the files read

| Source | Licence |
|---|---|
| Pico datasheet, RP2040 datasheet, Python SDK book | CC BY-ND 4.0 (each colophon). The Python SDK book's code examples are BSD-3-Clause. |
| Design files zip `RP-008379-DS` (bill of materials) | `LICENSE.txt`: "Permission to use, copy, modify, and/or distribute this design for any purpose with or without fee is hereby granted." |
| STEP zip `RP-008311-DS`, Fritzing zip `RP-008310-DS` | No licence file inside; covered by the design-file grant in the datasheet (section 1.1) and the documentation page (line 170). |
| Product brief `RP-008308-DS`, A4 pinout `RP-008309-DS` | No licence printed; the brief prints only a trademark line. Linked only. |
| pico-sdk `pico.h`, `platform_defs.h` | BSD-3-Clause (`LICENSE.TXT`, SPDX line in each file). |
| `about_pico.adoc` | Documentation repository `LICENSE.md`: CC BY-SA 4.0 (the licence the file links to and reproduces). |
| Product Information Portal category page | An index; no licence. |

Sources in `research.json` that the page does not cite: `pico-fritzing` (pin order check only),
`pico-sdk-platform-defs` (the 125 MHz default, not shown), `docs-licence` and `pico-sdk-licence`
(licences, recorded above).

## Fix round 1 (2026-11-24)

What changed for each reviewer finding. Geometry, pins, parts and shapes are unchanged.

| # | Finding | What was done |
|---|---|---|
| 1 | Right row numbered 1 to 20 by the site | Blocked in round 1 (the schema had no start number). Fixed in round 2: `firstNumber: 21` on `j0-right`. |
| 2 | MicroPython default bus pins stated as fact | `pinIntro` no longer states them; it says the marked defaults are the SDK's and to give the pins in MicroPython. `conflicts[0]` says what each source shows, with the guide's build date, and gives the same advice. See "Pin decisions". |
| 3 | Analog watch-out read as if other pins take more voltage | Now says the other GPIO pins and the debug pads do not leak, so a voltage can be put on them unpowered (F124), below 3.63 V on GP0 to GP22 (F139), and that no pin takes 5 V (F132). |
| 4 | Pull resistor range in `typ` | Now `min` 50, `max` 80 (F136); the note is gone. |
| 5 | Output voltage levels left out for a wrong reason | Added to "What a pin can drive": high at least 2.62 V (maximum given as the supply, 3.3 V), low 0 to 0.5 V, at the drive setting's current (F135). |
| 6 | "Any GPIO pin" 3.8 V against GP26 to GP28 3.6 V | Row renamed "Voltage on GP0 to GP22". |
| 7 | 85 °C read as a prediction | "The board itself may be at most 85 °C, counting its own heat." (F142) |
| 8 | AGND sensor sentence cited only the datasheet | Split: the ground-plane and joining sentences cite `pico-datasheet` (F120), "Use it as the ground for analog sensors" cites `pico-docs` (F122). |
| 9 | AEL photo clause uncited | `{pico-datasheet}` added. |
| 10 | Order codes "for the Pico" | Now "in its Pico category" (F6; SC0917 is the Pico H's). |
| 11 | More than one name for the USB part and pin 36 | "USB socket" and "Micro-USB socket" are now "Micro-USB port" (the part's name); "the 3V3 pin" is now "3V3(OUT)" in the limits row and the regulator text. The absolute-maximum row "RP2040 IO supply, the 3.3 V rail" is now "The 3.3 V supply, the RP2040's IO supply", the name the rest of the page uses. |
| 12 | "Stay inside the recommended ranges" covered 3V3_EN | Note now says to keep VBUS and VSYS in their ranges, and that 3V3_EN has no range: it is pulled up to VSYS, and grounding it switches off the 3.3 V supply and the RP2040 (F117). |
| 13 | 3V3_EN warning did not say what 5.5 V means | Added "Never wire it straight to a GPIO pin, which takes at most 3.8 V" (F132); `rp2040-datasheet` added to the pin's `src`. |
| 14 | `research.json` `leftOut` contradicted the page on the reset button | The `leftOut` entry is removed: the page's "no reset button" rests on F123 (the bill of materials lists only SW1, BOOTSEL), so it is not left out. No fact in `research.json` was changed. |

## Round 2 (2026-11-25)

The format gained the optional header field `firstNumber`. The one change to `board.json` is
`"firstNumber": 21` on `j0-right`; nothing else in `board.json` or `research.json` changed. No
review finding was open apart from finding 1 above.

Checked again in this round, all in a new scratch folder:

- **Files.** `RP-008311-DS` (STEP zip, 266,009 bytes) and `RP-008307-DS` (datasheet, 18,120,505
  bytes) downloaded fresh into new empty folders. `Pico-R3.step` and the datasheet have the same
  SHA-256 as the round 1 copies, so the files have not changed.
- **STEP tool**, same command as above (`--top up --up y`): output identical to round 1, one
  warning (the board solid, 1.000 thick, taken as the outline's box).
- **Table tool** on the Figure 3 readings, same command as above: the same pin, hole and debug
  pad positions, no warnings. Figure 3's vector paths re-measured: pin columns 82.37 pt apart
  (17.78 mm), pin 1 to pin 20 223.62 pt (48.27 mm), hole rows 217.75 pt (47.00 mm), debug pad
  holes 11.75 pt apart (2.536 mm) with the middle one on the centre line.
- **Pins**, by script against `research.json`: all 40 edge pins' `name`, `printed` and `code`
  against F24 to F63 by the number the site now shows (`firstNumber` counted in), every GPIO's
  `functions` against F70 to F95, and the debug pad order against F64 to F66. No difference.
- **Validator:** `npm run board:validate -- raspberry-pi-pico --dir wip/boards/raspberry-pi-pico`
  prints `raspberry-pi-pico: OK. pins 43, headers 3, parts 9, shapes 9, sources 10, watch-outs
  6, limit rows 17`.

Known out of date in `research.json` at the end of round 2: F105's claim ("Raspberry Pi's
MicroPython uses different default I2C and SPI pins"), `conflictsBetweenSources[4]`
("MicroPython's I2C(0) and SPI(0) without pin arguments use other pins") and `notesForBuilder[3]`
said what the guide says as if MicroPython did it. Corrected in round 3 (finding 9).

## Round 3: review fixes (2026-11-25)

A reviewer checked the round 2 files and sent nine findings. What changed for each one. Geometry,
pins, pin order, parts, shapes, sources and positions are unchanged, so no file was downloaded
again and no position tool was run again in this round.

| # | Kind | Finding | What was done |
|---|---|---|---|
| 1 | unsupported | `watchOuts[0]` level-shifter sentence had no source | Removed; listed under "Left out". The watch-out keeps its two cited sentences (F11, F132). |
| 2 | unsupported | Crystal called "recommended since February 2024" | `conflicts[4]` now says the datasheet's text says the Pico provides an Abracon ABM8-272-T3 crystal, with no date or "recommended". `parts[2].body[0]` says the same and cites each sentence separately. The page still follows the bill of materials (F151). `research.json` `conflictsBetweenSources[2]` reworded to match: the 02 February 2024 entry (F182) names no part, so it is not tied to the p. 4 sentence. |
| 3 | polish | AGND warning turned "can be connected" into "only when"; pin 33 also a GND not said | Warning is one sentence: the ground reference for GP26 to GP28, with its own ground plane, which can be joined to the other grounds when the ADC is unused or its accuracy does not matter (F120). New note: "It is also a ground pin. Use it as the ground for analog sensors." (F122, `pico-docs`). |
| 4 | polish | 50 mA totals in the recommended table | Both rows moved to "What a pin can drive", after "Current from one GPIO pin", as research `notesForBuilder[14]` places them. Not moved to absolute maximum: the values come from RP2040 Table 646 "Digital IO characteristics", not from the absolute-maximum Table 643. Limit rows still 17. |
| 5 | polish | Title "All the pins share 50 mA" | Now "All the GPIO pins share 50 mA". |
| 6 | polish | 3V3_EN warning three sentences, middle one a deduction | One sentence: pulled up to VSYS through 100 kΩ, so it sits at up to 5.5 V, not 3.3 V, and grounding it switches off the 3.3 V supply and the RP2040 (F117). The GPIO sentence is removed and listed under "Left out"; `rp2040-datasheet` removed from the pin's `src`. This undoes fix round 1, row 13. |
| 7 | polish | Two claims resting only on `alsoWorthKnowing` | RP2040 `body[1]` (boot code in ROM) removed. `features[8]` now says the pins have 1 mm holes that are also castellated (F12, F170), not that the board can be soldered flat. Both added to "Known but not shown". |
| 8 | polish | SRAM, QSPI and "500 ksps" not explained | `features[0]`: "264 kB of SRAM, the chip's working memory". `features[1]`: "2 MB of flash memory for your programs" (QSPI dropped here; the flash part's facts spell it out as "Quad SPI (QSPI)"). `features[3]`: "a 12-bit ADC (analog-to-digital converter, which measures voltages) that takes up to 500,000 readings a second" (F14, "500 ksps"). |
| 9 | polish | `research.json` said MicroPython itself uses GP8/GP9 and GP4/GP6/GP7 | F105 `claim` and `value` now say the guide shows those pins; `conflictsBetweenSources[4]` and `notesForBuilder[3]` reworded the same way. F100's claim had the same wording ("In Raspberry Pi's MicroPython defaults") and now reads "In the default SPI pin table of Raspberry Pi's MicroPython guide". No quote, source, locator or `secondPass` verdict changed. |

**Validator:** `npm run board:validate -- raspberry-pi-pico --dir wip/boards/raspberry-pi-pico`
prints `raspberry-pi-pico: OK. pins 43, headers 3, parts 9, shapes 9, sources 10, watch-outs 6,
limit rows 17`.

## Round 4: review fixes (fix round 2, 2026-11-25)

A reviewer checked the round 3 files and sent twelve findings. What changed for each one. Geometry,
pins, pin order, names, functions, parts, shapes, sources and positions are unchanged, so no file
was downloaded again and no position tool was run again. `research.json` is unchanged.

| # | Kind | Finding | What was done |
|---|---|---|---|
| 1 | wrong | `watchOuts[0]` gave every pin the 0.5 V margin | Now: "GP0 to GP22 may go at most 0.5 V above that supply {rp2040-datasheet}. GP26 to GP28 may go only about 300 mV above it {pico-datasheet}." (F132, F124; the safer value wins for GP26 to GP28, as in `limits.absoluteMax[1]` and `[2]`.) |
| 2 | unsupported | VBUS warning "Never connect it to a GPIO pin" | Removed; listed under "Left out". `rp2040-datasheet` removed from the warning and the pin's `src`. The warning is now "5 V straight from the Micro-USB port, not 3.3 V, while USB is plugged in, and 0 V otherwise" (F115). |
| 3 | unsupported | ADC_VREF "anything connected here changes every analog reading" | Now: "It is the ADC's supply and reference, and the ADC reads from 0 V up to its supply, so a reference connected here sets the top of the analog range" (F119, F141). The 3.0 V shunt example was not added: it is only in `alsoWorthKnowing[3]`, and round 3 removed claims that rested only there. It stays under "Known but not shown". |
| 4 | unsupported | Crystal "the RP2040's timing reference" | Role removed; listed under "Left out". Summary: "A 12 MHz crystal, a part that vibrates at a precise rate" (F151; the clause explains the word "crystal", README section 5, and claims no job on this board). |
| 5 | polish | `features[8]` said the holes are cut open at the edge | Now "with 1 mm through-holes and castellated edges (half-holes along the board's edge)" (F12, F170). The "Known but not shown" note on F12 and F170 is reworded to match. |
| 6 | polish | AGND warning read as a note | Warning now says why: "Analog readings on GP26 to GP28 are measured against this pin, so ground analog sensors here: it is a noise-free ground, with its own ground plane" (F120, F122). The joining sentence moved to the note: "It is also a ground pin {pico-docs}. It can be joined to the other grounds when the ADC is unused or its accuracy does not matter {pico-datasheet}." Wording keeps "can be joined", not "only when" (round 3, finding 3). |
| 7 | polish | GP26 to GP28 absolute-maximum row had no minimum | `min` −0.5 added, `rp2040-datasheet` added to the row's `src` (F132); the note says the minimum is the RP2040's limit for all its IO pins. |
| 8 | polish | Flash body read as three ways to reprogram | Now: "It can be reprogrammed in two ways: in USB mode, which the BOOTSEL button starts, or through the debug pads" (F9, F111). "USB mode" is the name the BOOTSEL part already uses. |
| 9 | polish | Inductor had no body and no word on what it does | Summary: "A 2.2 µH inductor, a coil that stores energy in its magnetic field, which the 3.3 V regulator works with" (F149; the middle clause explains the word). New body: the regulator switches about a million times a second (1 MHz) as it turns VSYS into 3.3 V, and the inductor is part of that circuit (F148, F116, F149). A "Maker: Bourns" fact replaces the maker name the summary used to carry. L1's exact job in the circuit has no research fact: listed under "Left out". |
| 10 | polish | PWM, interrupt, ripple and light load not explained; "PWM outputs" and "PWM channels" | PWM explained where it first appears on each page (`pinIntro` on the board page, `features[3]` on the datasheet page): "pulse-width modulation, a signal switched on and off fast, for example to dim an LED". `pinIntro` now says "16 PWM channels" (F14, F98) and explains interrupt in its own sentence: "which makes your code react the moment the pin goes high or low" (F99). Regulator: "high lowers the ripple (a small, fast wobble) on the 3.3 V supply when the board draws little current" (F160). |
| 11 | polish | `limits.note` said a second supply "needs" a Schottky diode | Now: "The simplest safe way to add a second supply is to feed it into VSYS through its own Schottky diode" (F128, the datasheet's own wording). |
| 12 | polish | SWCLK and SWDIO bus roles lacked `default: true` | Added to both. "Pin decisions" says why. |

**Validator:** `npm run board:validate -- raspberry-pi-pico --dir wip/boards/raspberry-pi-pico`
prints `raspberry-pi-pico: OK. pins 43, headers 3, parts 9, shapes 9, sources 10, watch-outs 6,
limit rows 17`.

## Round 5: review fixes (fix round 3, 2026-11-25)

A reviewer checked the round 4 files and sent five findings. What changed for each one. Geometry,
pins, pin order, names, functions, parts, shapes, sources and positions are unchanged, so no
position tool was run again. `research.json` gained one fact, F204, and its check entry; no
existing fact was changed.

| # | Kind | Finding | What was done |
|---|---|---|---|
| 1 | wrong | Inductor body said the regulator switches at 1 MHz | Rate removed. Body: "The regulator turns VSYS into 3.3 V {pico-datasheet}. This inductor is part of the regulator's circuit {pico-design-files}." (F116, F149). `pico-datasheet` added to the part's `src`, since the body cites it. The 1 MHz is a bill-of-materials attribute (F148); in the default power-save mode (GPIO23 low, F160) the regulator switches only now and then at light load (datasheet 4.4, p. 20, re-read in the round 2 copy). Listed under "Left out". |
| 2 | unsupported | `conflicts[5]` called RP2-B2 "the current marking" | Now: "the RP2040 datasheet's marking specification shows RP2-B2 {rp2040-datasheet}" (F187's quote). F187's `claim` in `research.json` still says "current marking"; its quote does not. Left as is (facts are not changed in a fix round) and reported to the coordinator. |
| 3 | polish | `watchOuts[0]` did not say what happens above the limit | New fact F204 (RP2040 datasheet 5.5.3.1, printed p. 590, the sentence directly above Table 643): "Stresses beyond the absolute maximum ratings listed in the following table can cause permanent damage to the device." Re-read in a fresh copy of release 13 (build date 19/11/2026, 6,780,766 bytes); held in memory, not saved, because the scratch volume's quota was full. Table 635 (p. 588) makes GPIO26 to GPIO29 "Standard Digital and ADC input", so Table 643 (Standard and Fault Tolerant) covers every header GPIO. Watch-out adds: "A voltage beyond the RP2040's absolute maximum ratings, such as 5 V on any GPIO pin, can damage the chip for good {rp2040-datasheet}." It says "can", as the source does, not "damages". |
| 4 | polish | Temperature row's −20 °C is not an air figure | Row name kept. Note now: "−20 °C is the board's lowest operating temperature. 70 °C is Raspberry Pi's recommended maximum for the air around the board. The board itself may be at most 85 °C, counting its own heat." (F142.) |
| 5 | polish | `pinIntro` dropped F100's condition and gave every default to the SDK | Now "UART, I2C and SPI pins marked as defaults are the C/C++ SDK's" (the debug pads' default is the hardware's, see "Pin decisions"), and "When the Pico runs the SPI bus, SPI TX is the data it sends (MOSI) and SPI RX the data it receives (MISO)" (F100). |

**Validator:** `npm run board:validate -- raspberry-pi-pico --dir wip/boards/raspberry-pi-pico`
prints `raspberry-pi-pico: OK. pins 43, headers 3, parts 9, shapes 9, sources 10, watch-outs 6,
limit rows 17`.
