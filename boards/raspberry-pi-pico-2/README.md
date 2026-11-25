# Raspberry Pi Pico 2: build notes

`board.json` in this folder is the board's data file, written from `research.json` (every fact
with its source and quote; F1 to F225 confirmed by a second reader on 2026-11-24, F119 removed by
that reader; F226 to F228, added in fix round 1 at the reviewer's request, checked by the builder
in a fresh copy of each source, then read word for word in fresh downloads by the fix round 2
reviewer, who left it to the coordinator to mark them read; F181's quote completed in fix round 2
and checked by the builder only, see "Fix round 2"). These notes record where the geometry came from, how sure each number is, what is an
estimate, the licence of every file read, and what was left out. The variant modelled is the bare
Pico 2 (order code SC1631) with an RP2350A, castellated pins and no headers fitted, as sold now
with A4 chips (Pico 2 datasheet release 5, built 3 July 2026; RP2350 datasheet release 9).

Coordinates are millimetres from the centre of the outline, seen from above: `x` along the pin
rows (USB end negative, debug-pad end positive), `z` across them (pin 1 side positive, pin 21 to
40 side negative). Shapes stand on the top face; `h` is the height of the body's top above it.

## Numbering of the 40 edge pins

Raspberry Pi numbers the 40 edge pins as one connector, J0: 1 to 20 down the left from the USB
end, 21 to 40 back up the right (datasheet Figure 4, research F34; schematic J0 `CON_PICO_40W`,
F178, F35 to F74). As the recipe says, J0 is two one-row headers: `j0-left` (pins 1 to 20, from
the USB end, `step: 1`) and `j0-right` (pins 21 to 40, from the far end, `step: -1`,
`firstNumber: 21`), so the site numbers GP16 as 21 and VBUS as 40, as Figure 4 does. The debug
pads are a third header, `j2` (`CON_PICO_3W`, F178), SWCLK, GND, SWDIO from left to right seen
from the top (Figures 2 and 4, F75 to F77). No pin was renumbered or reordered.

Every pin's `name`, `printed` and `code` was compared by script with F35 to F77 by the number the
site shows (`firstNumber` counted in), and every GPIO's `functions` with F81 to F106: no
difference. The pin order was also checked by eye on Figure 2 (rendered at 110 dpi) and Figure 4.

## Files read for the model

None of these files is copied into this repository. They were downloaded on 2026-11-25 into new
empty folders under the scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Pico 2 datasheet, release 5 (`RP-008299-DS`, 3,016,817 bytes, SHA-256 `cbcfaf88...f675`), Figure 3 (printed p. 7), Figures 1, 2, 4 (pp. 3, 4, 8), Figure 12 (p. 21) | https://pip.raspberrypi.com/documents/RP-008299-DS | Outline, pin rows, mounting holes, debug pads (Figure 3 vector paths measured with pymupdf `get_drawings()`); pin and debug pad order (Figures 2 and 4); designators by place (Figure 12); chip pin-1 dots and the diode band (Figure 1 top photo at 600 dpi and Figure 12) | CC BY-ND 4.0 (colophon, p. 1). Numbers read, nothing copied, linked. |
| Pico 2 STEP model, `rpi_pico2.step` (12,391,657 bytes, SHA-256 `d49ada10...a24f`) inside `RP-009061-CA` (2,215,615 bytes) | https://pip.raspberrypi.com/documents/RP-009061-CA | Part centres, footprints, heights, pin-1 and cathode marks | `LICENSE.txt` in the zip: MIT, "Copyright (c) 2025 Raspberry Pi Ltd", "provided here for guidance only and without guarantee of accuracy". Measured only, not copied. |

Both byte counts match the ones the research recorded on 2026-11-24, so the files have not changed.
Facts for the page (part numbers from the datasheet's schematic, SDK defines, chip limits) come
from `research.json`; the licences of those files are at the end.

## How positions were measured

**Parts, from the STEP model.** The file is centred, Z up, with the USB end toward +Y (F198).
Run from the repository root, as the recipe and research give it:

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py rpi_pico2.step --top up
```

Looking down from +Z, the USB end is the top edge of the maker's view, and `--top up` puts it at
-x. The tool printed size 51.0 × 21.0, `outline` null, `holes` empty, 372 solids, and one warning:
"board: solid 'rpi_pico2_PCB', 0.910 thick; its box is taken as the outline's box". No part or pad
lies outside the board. The anchors hold: the crystal's body is at (7.5, 2.9), the recipe's
anchor; the pin 1 pad is at x −24.13 on the +z side; the debug pads are at the +x end.

The STEP names solids by body (`Package`, `Body`, `Chassis`, ...), not by designator. Each part
below is the group of solids that share one centre, matched to a designator by place with Appendix
C, Figure 12 (F187). Part numbers come from the datasheet's schematic (F165 to F175), never from
the STEP's model names.

**Heights.** The recipe for this board says a height is the box top minus 0.99 mm, where the
part bodies start (the PCB solid is 0.91 mm, solder mask and print reach 0.99, F198). `step.py`
measures from the top of the 0.91 mm PCB solid, so every height below is the tool's `height`
minus 0.08 mm, rounded half up to 0.01 mm.

**Outline, pin rows, holes and debug pads, from Figure 3.** The recipe says to take these from
Figure 3, not the STEP (which has no holes and gives pad centres, not hole centres). Figure 3 is a
top view with USB at the top. Readings were typed in the drawing's own frame (millimetres from the
lower-left corner, y up) and converted with the table tool:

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
| HOLE-FAR-LEFT, HOLE-FAR-RIGHT | 4.8, 16.2 | 2.0 | 2.1 | 2.1 | Measured: 2.00 mm from the far edge (no printed value at that end) |
| SWD-D1, SWD-D2, SWD-D3 | 7.96, 10.5, 13.04 | 1.6 | | | Printed 1.6 from the far edge to the pad holes; 2.54 pitch; middle pad on the centre line (measured) |

Tool output, used as written in `board.json`: PIN1 (−24.13, 8.89), PIN20 (24.13, 8.89), PIN21
(24.13, −8.89), PIN40 (−24.13, −8.89), holes (−23.5, ±5.7) and (23.5, ±5.7), SWD-D1 (23.9, 2.54),
SWD-D2 (23.9, 0), SWD-D3 (23.9, −2.54). No warnings. These are the recipe's anchors exactly, and
they agree with the STEP's pads: pad centres at x −24.13 to 24.13 in 2.54 mm steps, z ±9.295
(2.41 mm deep pads running to the edge, so their centres sit 0.405 mm outside the 8.89 hole
line); debug pads at x 24.3 (2.4 mm deep pads, hole 0.4 mm further in), z 2.54, 0, −2.54.

**Scale of Figure 3.** 5.3007 pt per mm, from the 17.78 mm row spacing (94.246 pt between the
two columns of 1 mm pin holes). Checks at that scale: pin 1 to pin 20 is 255.890 pt = 48.27 mm
(printed 48.26); pin pitch 13.468 pt = 2.541 mm; the outline is 111.326 × 270.431 pt = 21.00 ×
51.02 mm (printed 21 × 51); pin columns 1.611 mm in from each long edge (printed 1.61); pin 1
1.379 mm from the USB edge and pin 20 1.364 mm from the far edge; mounting holes ⌀2.090 mm
(printed 2.1), 11.394 mm apart across (printed 11.4), 4.804 mm from each long edge (printed 4.8),
2.003 mm from each short edge (printed 2 at the USB end), rows 47.01 mm apart; debug pad holes
1.597 mm from the far edge (printed 1.6), at −2.547, +0.007 and +2.547 mm across, ⌀0.987 mm.

**Headers in `board.json`:**

| Header | Axis | Origin (x, z) | Step | First number | Style | From |
|---|---|---|---|---|---|---|
| `j0-left`, pins 1 to 20 | x | −24.13, 8.89 | +1 | 1 (default) | castellated | PIN1 and PIN20 above |
| `j0-right`, pins 21 to 40 | x | 24.13, −8.89 | −1 | 21 | castellated | PIN21 and PIN40 above |
| `j2`, debug pads SWCLK, GND, SWDIO | z | 23.9, 2.54 | −1 | 1 (default) | castellated | SWD-D1 to D3 above; order from Figures 2 and 4 (D1 SWCLK on the left seen from the top) |

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 51 × 21 mm | Datasheet section 3 text and Figure 3 (F21, F188), product brief (F28) | Printed |
| Thickness | 1 mm | Datasheet section 3 ("51×21 mm 1 mm thick PCB", F21). The STEP's PCB solid is 0.91 mm (F198); the recipe takes the datasheet's value | Printed |
| Corner radius | 0.5 mm | **Estimate, measured, not printed:** Figure 3's corner arcs span 2.615 pt, 0.49 mm | ±0.05 mm |
| Mounting holes | ⌀2.1 at (±23.5, ±5.7) | Figure 3 (see above) | USB-end pair printed; far pair measured, ±0.05 mm |
| Colours | green mask `#1F6B3A`, gold pads `#D4AF37`, light print `#E9EDF5` | Figure 1 photo (white print on green, gold castellations, F30) | From the photo |

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up, before any turn. Every centre and size
is the box around all the STEP solids of that part (body, legs and marks together), as `step.py`
printed it; every height is the tool's height minus 0.08 mm (see "Heights").

| Part id | Designator, part number | STEP solids | Centre | w × d × h | Shape, rot | How sure |
|---|---|---|---|---|---|---|
| `rp2350` | U1, RP2350A (schematic RP2350A0A2) | `Package`, `Pins`, `EP`, `Logo`, `Pin1Indicator` | 0.5, 0 | 7.02 × 7.02 × 0.86 | `chip`, 0 | From the file (package 7.0 × 7.0; the pin box is 7.02). Pin-1 mark at (−2.3, 2.8), the −x, +z corner |
| `flash` | U3, W25Q32RVXHJQ | `Package`, `Pins`, `EP`, `Pin1Indicator` | −6.4, 4.2 | 2.0 × 3.0 × 0.36, turned: 3.0 along x, 2.0 along z | `chip`, 270 | From the file. Pin-1 mark at (−5.3, 4.8), the +x, +z corner, which `rot` 270 gives |
| `crystal` | X1, Abracon ABM8-272-T3 | `Body`, `Lid`, `Pads`, `PinIndicator` | 7.5, 2.9 | 2.5 × 3.2 × 0.81 | `crystal-smd`, 0 | From the file; the recipe's anchor (7.5, 2.9) exactly |
| `usb` | J1, 690-005-298-486 | `Chassis`, `Back`, `Contacts` | −23.76, 0 | 6.08 × 8.0 × 2.70 | `usb-micro`, 180, overhang | From the file: the chassis box holds the other two. Its front is at x −26.80, 1.30 mm past the edge, as Figure 3 prints (1.3 typ); width 8.0 as Figure 3. Its box starts 0.715 mm below the tool's board top (the through-hole legs); the height is its top above the board |
| `bootsel` | SW1, TP-1221U-K9K5325 | `Plastic_Body`, `Metal_Plate`, `Plastic_Plunger`, `Contacts` | −13.5, 3.5 | 4.5 × 3.4 × 2.51 | `button`, 0 | From the file (the body is 4.2 × 3.4; the legs make it 4.5 along x; the plunger top is the height) |
| `led` | D2, green LED (no part number) | `White_Body`, `Lens`, `Contacts` | −20.7, 5.7 | 0.8 × 1.6 × 0.61 | `led`, 0 | From the file |
| `regulator` | U2, RT6150B-33GQW | `Package`, `Pins`, `EP`, `Pin1Indicator` | −14.6, −2.9 | 2.5 × 2.5 × 0.76 | `chip`, 180 | From the file. Pin-1 mark at (−13.7, −3.8), the +x, −z corner, which `rot` 180 gives |
| `inductor` | L1, 2.2 µH (no part number) | `Body`, `Pins` | −14.6, −6.0 | 2.5 × 2.0 × 1.21 | `inductor`, 0 | From the file |
| `core-inductor` | L2, 3.3 µH (no part number) | `Body`, `Pins`, `Pin1Indicator` | −6.5, −2.0 | 1.6 × 2.0 × 1.01 | `inductor`, 0 | From the file |
| `power-diode` | D1, PMEG6010ELR | `Package`, `Pins`, `CathodeIndicator` | −18.9, −6.0 | 3.5 × 1.7 × 1.01 | `diode`, 0 | From the file. Cathode mark at x −17.99, the +x end, where the `diode` band is drawn at `rot` 0 |

The tool's own `height` values were U1 0.935, U3 0.435, X1 0.885, J1 2.78, SW1 2.585, D2 0.685,
U2 0.835, L1 1.285, L2 1.085, D1 1.085.

**Pin-1 marks and the band, checked against Raspberry Pi's pictures.** Figure 12 draws a dot at
U1's corner toward the USB end on the pin 1 side, at U2's corner away from USB on the pin 21 to 40
side, and at U3's corner away from USB on the pin 1 side, and draws D1's band at the end away from
USB. The Figure 1 top photo (600 dpi) shows the same dots on U1, U2 ("Q3M") and U3, and D1's band
at the end away from USB. All four agree with the STEP marks above.

**Box shapes.** None. Every part uses a library shape (design 18.6) from the recipe's table.

**Not drawn**, though the STEP has them: C1 and C2 (47 µF, beside U2), Q1 (DMG1012T at −7.2,
−6.35; the recipe draws it only if a watch-out names it, and none does), the other resistors and
capacitors, seven 1.5 mm pads on the underside (the test points, left out by the recipe), and two
1.0 mm pads on the top at (−17.9, 5.8) and (19.5, −6.0) that no Raspberry Pi document names.

## Estimates and readings that are not printed values

1. **Corner radius 0.5 mm (estimate):** measured from Figure 3's corner arcs (0.49 mm). No source
   prints it.
2. **Far-end mounting holes 2.0 mm from the far edge (measured):** 2.003 mm on Figure 3; only the
   USB-end 2 mm is printed. The product brief's drawing repeats the same numbers (F197).
3. **Debug pad positions across the board (measured):** the middle pad on the centre line and the
   outer two at ±2.54 mm, from Figure 3's vector paths (−2.547, +0.007, +2.547 mm before rounding
   to the 2.54 mm pitch of the SMT footprint, Figure 5, F196). The 1.6 mm from the edge is printed.
   The STEP's debug pads sit at z 2.54, 0, −2.54 too.
4. **Printed text on the chips:** the shape convention runs a chip's text along +x with pin 1 at
   the −x, +z corner. On the real board the text on U1 and U3 runs along −x (it reads from the far
   end toward USB in the Figure 1 photo), with pin 1 where the table above puts it, so no `rot`
   matches both. `rot` follows the pin-1 mark; the drawn text runs the other way from the real one.
   U2's mark and text are consistent with `rot` 180.
5. **Pin positions:** none estimated. All 43 come from printed dimensions through `table.py`,
   except the across-board place of the debug pads (item 3, measured on the maker's drawing and
   matched by the STEP).
6. **Heights and sizes:** none estimated; all from the STEP model, by the recipe's height rule.

## Mirror check

Not rendered by the site: the task forbids building it, so `npm run board:check` and its
screenshots were not run. Checked from the data instead, against Raspberry Pi's own pictures, and
by drawing `board.json` with a throwaway matplotlib script in the scratch folder (−x at the top,
+z on the left, each pad labelled with its number from `firstNumber` and its name) beside Figure 2
and Figure 12: USB at the top; 1 GP0 top left, 20 GP15 bottom left, 21 GP16 bottom right, 40 VBUS
top right; the LED (z +5.7) left of the USB socket and BOOTSEL (z +3.5) below it on the left, as
the documentation's board layout says (F186); D1 (z −6.0) top right, near pin 39, where Figure 1
prints "39" beside it; U2 and L1 on the right, U3 left of centre, L2 in the middle, U1 in the
centre and X1 below it to the left, as Figure 12 places them; the debug pads read SWCLK, GND,
SWDIO from left to right at the far end, as in Figure 2. All match. The screenshot mirror check is
still to do when the coordinator runs `board:check`.

## Pin decisions

- **Names** follow Figure 2. `printed` is set only where the underside print in Figure 1 differs
  from the name: GP26_A0, GP27_A1, GP28_A2 and 3V3 (pin 36, named 3V3(OUT)). The top side prints
  only 1, 2 and 39 (no 40, F78), plus LED, USB, BOOTSEL and DEBUG. The recipe's "1, 2, 39, 40" is
  the Pico's; `pinIntro` says 1, 2 and 39.
- **Categories.** GP26 to GP28 are `digital` with `analog-in` (their pin-table names are GPIO
  names). RUN, 3V3_EN and ADC_VREF are `control`; AGND and the seven GND pads on J0 and the one on
  J2 are `ground`; 3V3(OUT), VSYS and VBUS are `power`; SWCLK and SWDIO are `bus` with bus kind
  `debug`.
- **Buses.** `default: true` only on the C/C++ SDK defaults (`pico2.h`, F112 to F114): UART0 TX GP0,
  RX GP1; I2C0 SDA GP4, SCL GP5; SPI0 RX GP16, CSn GP17, SCK GP18, TX GP19. SPI TX is labelled MOSI
  and RX MISO, as Raspberry Pi's MicroPython guide names the same pins when the Pico 2 runs the bus
  (F111), and `pinIntro` says so. SWCLK and SWDIO carry `default: true` on their `debug` role, as on
  the pilot: Serial Wire Debug is their only, fixed job.
- **MicroPython's default bus pins are not stated as fact.** Research F116 and
  `conflictsBetweenSources[8]` word it as "Raspberry Pi's MicroPython uses" GP8/GP9 and GP4/GP6/GP7.
  The quotes are from Raspberry Pi's MicroPython guide (built 2024-12-04), and the pilot's reviewer
  found that MicroPython itself takes its I2C and SPI defaults from the SDK board header. So, as on
  the pilot, `pinIntro` says the marked defaults are the C/C++ SDK's and tells the reader to give
  the pins when setting up an I2C or SPI bus in MicroPython, and the conflicts entry says what the
  guide shows, with its build date.
- **Functions** are the RP2350 datasheet Table 3 columns F0 to F11 in order, empty cells dropped
  (F81 to F106), plus ADC0 to ADC2 on GP26 to GP28 (F107, Figure 2). They were taken from
  `research.json` by script, not retyped. HSTX appears on GP12 to GP19 and the second UART (F11) on
  GP2, 3, 6, 7, 10, 11, 14, 15, 18, 19, 22, 26, 27.
- **Tags.** `pwm` on all 26 GPIOs; `analog-in` on GP26 to GP28; `5v-tolerant` with `limited: true`
  on GP0 to GP22, explained in `tagFootnote` (recipe Answer 7, F149 to F151), with the Careful
  watch-out `five-volt`. The footnote says "only while the board's 3.3 V supply is on", not the
  recipe's "only while the board is powered": Table 1680 ties 5.5 V to IOVDD at 3.3 V (F149), and
  grounding 3V3_EN switches that supply off while VSYS stays powered (F129), so the footnote names
  both ways the supply can be off (fix round 2, finding 2). GP26 to GP28 are standard pads, not fault
  tolerant (F107, F149), so they have no 5 V tag and their warning says "never 5 V". No `interrupt`
  tag: every GPIO can interrupt (F110), and `pinIntro` says so once. No pin is `input-only` (F124).
- **Warnings** (all Careful) on the pins the recipe names: RUN, GP26, GP27, GP28, AGND, ADC_VREF,
  3V3_EN, VBUS. No pin gets a "read at reset" warning: the boot ROM reads only the flash
  chip-select (BOOTSEL) and flash SD1, which are not header pins (F120, research `leftOut[3]`).
- **`type`** is left out on SWCLK and SWDIO: the research gives no direction for them.
- **`sharedWith`**: VBUS with the USB socket and the power diode; VSYS with the power diode and
  the regulator; 3V3(OUT) and 3V3_EN with the regulator (research `notesForBuilder[10]`, F127 to
  F130, F174, F179, F182). No header GPIO is wired to a part on the board.
- **The LED in code** is `Pin(25)` in MicroPython (F31, the GPIO number, with F117) and
  `PICO_DEFAULT_LED_PIN` 25 in the C/C++ SDK (F32). `Pin("LED")` is not shown: no Raspberry Pi
  source names the Pico 2 for it (F119 removed, `leftOut[12]`).
- **The RISC-V cores** are one feature line and one sentence on the RP2350 part (F14), as the
  recipe asks; `filters.core` is "Arm Cortex-M33 or Hazard3 RISC-V" so a search for RISC-V finds
  the board, and `filters.armCortex` is true.

## Left out

- Q1 (DMG1012T), C1 and C2 (47 µF), the other passives, and two unnamed 1.0 mm top pads in the
  STEP: recipe rules; no watch-out needs them.
- Underside test pads TP1 to TP7: recipe decision. (TP7 is the 1.1 V core supply, do not use.)
- The Pico 2 with headers' header strips and keyed debug connector: one sentence in `modelNote`,
  as decided.
- Arduino pin numbers: Raspberry Pi publishes no Arduino core (recipe decision).
- Current per GPIO pin: Raspberry Pi gives none; the drive row says "Not specified by Raspberry
  Pi" (research `leftOut[0]`).
- Absolute maximum voltage for VBUS, VSYS and 3V3_EN: no Raspberry Pi document gives one; the row
  says "Not specified by Raspberry Pi" (`leftOut[1]`).
- How much current VBUS can deliver to other circuits, and the regulator's own current rating
  (`leftOut[2]`).
- The recipe's per-board advice "Beginners stay at 3.3 V": no source in `research.json` says it.
- What the crystal does on this board (the RP2350's clock): no research fact says it; the part
  says only what a crystal is.
- Part numbers of L1, L2 and D2: the schematic gives values only and no bill of materials is
  published (`leftOut[4]`). The STEP's model names are not used.
- Makers of J1, SW1, U2, D1 and Q1: the schematic prints part numbers only (`leftOut[5]`). Only
  Winbond (flash) and Abracon (crystal) are named, so only those two parts have a "Maker" fact.
- Package names and sizes for U2 and U3 as facts (the Pico's page has them from its bill of
  materials): no Pico 2 source gives them. The shapes take their sizes from the STEP.
- Which RP2350 stepping a given board has, other than reading the chip marking or asking the SDK
  (`leftOut[6]`).
- Board revisions: the schematic is Rev 5, 19 July 2024; no source describes earlier revisions or
  the "r4" in the documentation's pinout image name (`leftOut[7]`).
- PCB layout, Gerber or KiCad files: not published (`leftOut[8]`); shown as a conflict instead.
- A sentence saying "there is no reset button": no source says it in words (`leftOut[11]`). The
  page says the schematic's only button is BOOTSEL (F136) and that RUN to ground resets (F133).
- `Pin("LED")` for the Pico 2's LED (`leftOut[12]`).
- Order codes as aliases: they appear once, in `features`.

## Known but not shown on the page

From `research.json` (`alsoWorthKnowing` and facts not used on the page), all sourced there:

- Test points: TP4 is GPIO23 (do not use), TP5 GPIO25 and the LED, TP6 BOOTSEL (short low at
  power-up for USB mode), TP7 the 1.1 V core supply (do not use).
- With USB as the only supply, VSYS and VBUS may be joined to remove the diode drop.
- Driving GPIO23 high lowers regulator ripple and so ADC noise.
- That the reference Raspberry Pi suggests for ADC_VREF is a 3.0 V shunt reference (a part that
  holds a pin at one voltage by passing current to ground) such as the LM4040, and that R7 can be
  removed to power the ADC from a separate voltage such as 2.5 V (F227, F228). Since fix round 2
  the ADC_VREF pin says, without naming a shunt reference, that the pin is wired to 3.3 V through
  200 Ω, that holding it at 3.0 V draws about 1.5 mA, that the ADC is qualified only with 3.0 V or
  3.3 V there, and that 3.0 V gives a 0 V to 3.0 V range; "down to about 2 V" is in the conflicts.
- `machine.ADC(4)` reads the RP2350's temperature sensor in MicroPython.
- SMT pads under the USB socket and BOOTSEL for use as a soldered-down module; the board is one
  0.1 inch pitch wider than a 40-pin DIP.
- The SWD port can reset the board and load code without any button press. Erratum E9 also
  touches the SWD pads on A2 chips, without ill effect because they are pulled up.
- The USB boot code is in the RP2350's ROM and cannot be overwritten.
- MicroPython's REPL is on USB; the UART REPL is off by default.
- Typical VBUS current: 5.47 mA idle in USB boot mode, about 12.4 to 12.7 mA running simple
  examples, 388 µA with RUN held low (not guaranteed maxima).
- The RP2350's pads start with input off and isolation latched until software enables them; the
  SDK's `gpio_set_function()` does it. A RUN double tap can select BOOTSEL only if enabled in OTP.
- PWM channel pairs on the header (GP0 and GP16, ... GP12 and GP28); HSTX only on GP12 to GP19.
- Security features (TrustZone, signed boot, 8 kB OTP, SHA-256, TRNG, glitch detectors).
- MTBF 182 000 hours; prices US$5.00 (SC1631) and US$6.00 (SC1632) in the datasheet's table.
- The C/C++ SDK runs the chip at 150 MHz by default (F15) and still supports A2 chips (F208);
  boot stage 2 is the W25Q080 driver, a driver choice, not the flash part.
- 2 timers with 4 alarms and an always-on timer (F24, F25): left off the features list because
  the Pico 2 W datasheet gives the same chip one timer (a conflict the page does not need).
- ESD 2 kV HBM (4 kV on the fault-tolerant pins), 500 V CDM; junction −40 to 125 °C, storage up to
  150 °C; the chip alone is rated −40 to 85 °C ambient.
- ADC: 9 to 9.5 effective bits, at least 100 kΩ input impedance.
- Q1's job: it stops GPIO29's ADC pin leaking into the 3.3 V net when 3V3_EN has switched the
  supply off. The VBUS sense divider is 5.6 kΩ and 10 kΩ; ADC_VREF reaches the ADC through R9
  1 Ω, with C13 4.7 µF (the page names only R7's 200 Ω); the board adds the two 27 Ω USB
  resistors.
- Second supplies Raspberry Pi names as working through a diode into VSYS: one lithium-ion cell,
  three AA cells, or any fixed supply of about 2.3 V to 5.5 V.
- RUN can be left unconnected or tied to 3.3 V when no reset is needed (shown, shortened, as the
  RUN pin's note).
- Product brief safety notes: no water or conductive surface while running, hold it by the
  corners while powered; an external supply must be a limited power source or PS2 under
  IEC 62368-1.
- Raspberry Pi's pinout sheet is shared with the first Pico.

## Conflicts between sources

The research file lists 19 (the last two added in fix round 1). The page shows seven: default I2C
and SPI pins, VSYS range, highest temperature, highest voltage on GP26 to GP28 (3.6 V from the
board datasheet against the RP2350's supply plus 0.5 V, 3.8 V; the lower value wins), voltage on
ADC_VREF (the RP2350's 1.62 V to 3.63 V ADC supply range against the board datasheet's 3.0 V and
3.3 V; the narrower guidance wins), RP2350 chip version, design files. Not shown:

- Erratum E9 fixed "on A4" (PCN 32, the recipe) or "by A3" (RP2350 datasheet): not a
  contradiction, A4 keeps the A3 fix. The watch-out says A3 and A4 chips are fixed.
- Order code label: the datasheet's table calls SC1632 "Raspberry Pi Pico with headers" without
  the 2; the portal says "Pico 2 with headers". The page follows the portal.
- Timer count: this board's datasheet and the RP2350 datasheet say two timers, the Pico 2 W
  datasheet one. Not on the page (see above).
- ADC_VREF filter: the datasheet's text says 201 Ω into 2.2 µF, the schematic R7 200 Ω and C13
  4.7 µF. The page says "200 Ω", as the schematic (F183) and section 5.3's own shunt-reference
  sentence (F227, "the 200 Ω filter resistor") do, and gives no capacitor value.
- The MicroPython LED name: the guide's sentence names Pico and Pico W, not Pico 2.
- Pin 36 is "3V3(OUT)" in the pinout and "3V3" in the pin list and print: name 3V3(OUT), printed
  3V3. Pin 33 is shown as both GND and AGND in Figure 2: the page uses AGND.
- The Fritzing part's descriptions have typos (pin 7 "I2C0 SDA" for SCL, "SPIO", "CP20",
  "DEGUG"); it was used only to confirm pin order.
- Figure 2 shows fewer functions per pin than the RP2350 table; the page uses the table.
- Board thickness: 1 mm in the datasheet, a 0.91 mm PCB solid in the STEP. The page uses 1 mm.
- L1, L2 and D2: the STEP's model names suggest part numbers the schematic does not give.
- Clock: "up to 150 MHz" (board datasheet) and "at 150 MHz" (chip datasheet, brief, SDK default)
  agree; the page says "up to 150 MHz".

## Licences of the files read

| Source | Licence |
|---|---|
| Pico 2 datasheet, RP2350 datasheet, PCN 32, Python SDK book | CC BY-ND 4.0 (each colophon). The Python SDK book's code examples are BSD-3-Clause. |
| STEP zip `RP-009061-CA` (and `RP-009062-CA`, listed only) | `LICENSE.txt`: MIT, Copyright (c) 2025 Raspberry Pi Ltd, with a "guidance only" disclaimer. The datasheet (section 1.1) and the documentation page (line 332) also grant use of the Pico 2 design files "for any purpose". |
| Fritzing zip `RP-008300-DS` | No licence file inside; covered by the same design-file grant. |
| Product brief `RP-008302-DS`, pinout `RP-008301-DS` | No licence printed; the brief prints only a trademark line. Linked only. |
| pico-sdk `pico2.h`, `platform_defs.h` | BSD-3-Clause (`LICENSE.TXT`, SPDX line in each file). |
| `about_pico.adoc` | Documentation repository `LICENSE.md`: its first sentence names CC Attribution 4.0 but it links to and reproduces CC BY-SA 4.0. |
| Product Information Portal category pages | Indexes; no licence. |

Sources in `research.json` that the page does not cite: `pico2h-step` (the headers variant's
model, not measured), `pico2-fritzing` (pin order check only), `pico-sdk-platform-defs` (the
150 MHz default, not shown), `pico2w-datasheet` (the timer conflict, not shown), `docs-licence`
and `pico-sdk-licence` (licences, recorded above).

## Fix round 1 (2026-11-25)

A reviewer checked the files and sent eight findings. What changed for each one. Geometry, pins,
pin order, names, functions, parts, shapes and positions are unchanged, so no position tool was run
again. `research.json` gained three facts (F226 to F228), their check entries and two conflicts
(`conflictsBetweenSources[17]` and `[18]`); no existing fact, quote, locator or verdict changed.

Re-read for this round, each into a new empty scratch folder or from the round's own copy:

- RP2350 datasheet `RP-008373-DS`, downloaded fresh: release 9, build date 19/11/2026, build
  version f6dffdf503a8, 11,097,563 bytes (the size `research.json` records), SHA-256
  `b048edd5...c537`. Section 14.9.1 on PDF page 1336 (printed 1335), read with pymupdf.
- Pico 2 datasheet `RP-008299-DS`, this round's copy (SHA-256 `cbcfaf88...f675`, the same file
  as on 2026-11-24). Section 5.3 on PDF page 15 (printed 14), read with pymupdf.

| # | Kind | Finding | What was done |
|---|---|---|---|
| 1 | wrong | ADC_VREF warning gave the RP2350's 1.62 V to 3.63 V as if any value were fine, and left out the 200 Ω path | Warning now: "The ADC is qualified only with 3.0 V or 3.3 V on this pin, which is joined to the 3.3 V supply through a 200 Ω resistor: the reference Raspberry Pi suggests is a 3.0 V shunt reference, which draws about 1.5 mA through that resistor." (F228, F183, F227; `pico2-datasheet` only.) Note: "It is the ADC's supply and reference, so a 3.0 V reference here limits readings to 0 V to 3.0 V. The 200 Ω resistor also gives readings an offset of about 30 mV." (F131, F227, F139.) The two section 5.3 sentences were only in `alsoWorthKnowing[3]` and `[4]`; the pilot's round 4 would not rest a claim there, so they are now facts F227 and F228, quoted word for word from the page. The 1.62 V to 3.63 V range moved to a new conflict, "Voltage on ADC_VREF", with the 2.97 V note and "should work down to about 2 V" (README rule 3: the narrower guidance wins). `rp2350-datasheet` left the pin's `src`, since no sentence on the pin cites it now. |
| 2 | polish | GP26 to GP28 absolute-maximum row: the RP2350's own IOVDD + 0.5 V not under "Where sources disagree" | New conflict "Highest voltage on GP26 to GP28": the board datasheet's 3.3 V plus about 300 mV (F137) against the RP2350's supply plus 0.5 V, 3.8 V at 3.3 V by arithmetic (F149, `notesForBuilder[18]`); the page uses the lower value, 3.6 V. The row keeps `rp2350-datasheet` for its −0.5 V minimum, and its note adds "The RP2350 datasheet's own maximum is the supply plus 0.5 V, 3.8 V on this board; this page uses the lower value." Same entry added to `research.json`. |
| 3 | polish | AGND warning named no catch and no action | Now: "Analog readings on GP26 to GP28 are measured against this pin, which has its own ground plane under them, so connect an analog sensor's ground here." (F132.) The note is unchanged. |
| 4 | polish | `watchOuts[0]` did not say what happens above the limits | New fact F226 (RP2350 datasheet 14.9.1, the two sentences directly above Table 1680): "Stresses beyond the absolute maximum ratings listed in the following table can cause permanent damage to the device." Table 1680 has rows for the standard and the fault-tolerant IO, which F107 maps to GPIO26 to GPIO29 and GPIO0 to GPIO25. Watch-out adds: "A voltage beyond the RP2350's absolute maximum ratings, such as 5 V on GP26 to GP28, or on any GPIO pin while the board is unpowered, can damage the chip for good." 5 V is above both 3.8 V (standard, F149) and 3.63 V (fault tolerant, unpowered, F149). It says "can", as the source does. Removed from "Left out". |
| 5 | polish | `watchOuts[2]` first sentence uncited | `{pico2-datasheet}` added (F137). |
| 6 | polish | Summary cited only its last sentence | Each sentence cites its own source: RP2350 chip `{pico2-datasheet}` (F1); no headers, fits a breadboard `{pico-docs} {pico2-datasheet}` (F5, F191); Micro-USB powers it and loads code `{pico2-datasheet}` (F26). |
| 7 | polish | RUN warning two sentences | Warning: "Connecting it to ground resets the RP2350." (F133.) The pull-up moved to the note, which stays at two sentences: "It has a pull-up of about 50 kΩ to 3.3 V inside the chip, and can be left unconnected when you need no reset. The board's only button is BOOTSEL." (F133, F225, F136.) |
| 8 | polish | `pcn-32` listed before the drawings, board file and code | Moved after `pico-sdk-board-header`, before the two portal pages. Order now: brief, docs, Python SDK book, Pico 2 datasheet, RP2350 datasheet, pinout, STEP, SDK header, PCN 32, portal pages. |

## Fix round 2 (2026-11-25)

A reviewer sent eight findings: one unsupported, seven polish. What changed for each one. Geometry,
pins, pin order, names, functions, parts, shapes and positions are unchanged, so no position tool
was run again. In `research.json` only F181's quote and four `secondPass` notes changed (F181,
F226, F227, F228); no claim, value, source, locator or verdict changed, and no fact was added.

Re-read for this round: the Pico 2 datasheet `RP-008299-DS`, downloaded fresh into a new empty
scratch folder (3,016,817 bytes, SHA-256 `cbcfaf88...f675`, the same file as before), PDF pages 15
and 16 (sections 5.3 and 5.4) read with pymupdf, and Appendix B (PDF page 21) rendered at 600 dpi
around U2.

| # | Kind | Finding | What was done |
|---|---|---|---|
| 1 | polish | `watchOuts[0]` names GP26 to GP28 but does not light them | `gp26`, `gp27` and `gp28` added to its `pins`, so it now lights all 26 GPIOs. The text and title are unchanged: the text already says GP26 to GP28 are not 5 V tolerant, so a reader who opens GP26 sees that warning. |
| 2 | polish | `tagFootnote` and two limit rows said "board powered", but 5 V tolerance needs the 3.3 V supply on, which grounding 3V3_EN switches off | `tagFootnote`: "5 V tolerant* holds only while the board's 3.3 V supply is on {rp2350-datasheet}. That supply is off while the board is unpowered, and also while 3V3_EN is connected to ground {pico2-datasheet}. With it off, keep these pins below 3.63 V {rp2350-datasheet}." (F149, F151, F129.) Rows renamed "Voltage on GP0 to GP22, 3.3 V supply on" and "..., 3.3 V supply off"; the second gains the note "The 3.3 V supply is off while the board is unpowered, and also while 3V3_EN is connected to ground. {pico2-datasheet}" (F129). The same wording was in the recommended row "Voltage GP0 to GP22 read as high" ("Above 3.63 V only while the board is powered"), changed to "only while that supply is on" for the same reason. |
| 3 | polish | RP2350 "Chip marking" fact left out the A3 chips | Now: "Ends in A4 on boards made after the July 2025 change, though some boards made during the change have A3 chips; the datasheet's photo and schematic show A2 {pcn-32} {pico2-datasheet}" (F205, F204). It says the boards "have A3 chips", as PCN 32 does ("made with RP2350A A3 stepping"), not how an A3 chip is marked, which PCN 32 does not print. |
| 4 | polish | `watchOuts[3]` cited only after its last sentence | Each of the three sentences now ends with `{pico2-datasheet}`: the first rests on F129 and F128 (VSYS up to 5.5 V), the second on F129, the third on F133. Wording unchanged. |
| 5 | polish | ADC_VREF warning used "qualified" and "shunt reference" unexplained, in one long sentence, without saying the catch plainly | Warning (one sentence): "This pin is already wired to the 3.3 V supply through a 200 Ω resistor, so anything you connect to it fights that supply: holding it at 3.0 V draws about 1.5 mA through the resistor, all the time {pico2-datasheet}." (F183 R7 200 Ω; F227 "continuous current through the 200 Ω filter resistor (3.3 V-3.0 V)/200 = ~1.5 mA"; F228, R7 is removed to feed the pin a separate voltage.) Note (two sentences): "Raspberry Pi has qualified the ADC (tested it to its specification) only with 3.0 V or 3.3 V here, and with 3.0 V here the ADC reads only 0 V to 3.0 V {pico2-datasheet}. The resistor also gives readings an offset of about 30 mV {pico2-datasheet}." (F228, F227, F139.) "Shunt reference" is no longer on the page; the 1.5 mA is given for holding the pin at 3.0 V, which is the datasheet's own sum, (3.3 V − 3.0 V) / 200 Ω. The note's old opening "It is the ADC's supply and reference" was dropped to keep it to two sentences; the pin's `functions` still says "ADC supply and reference" (F131). |
| 6 | unsupported | The VBUS, VSYS, 3V3_EN row said "3V3_EN has no range of its own" | Now "Raspberry Pi gives no range for 3V3_EN: it is pulled up to VSYS, and connecting it to ground switches off the 3.3 V supply and the RP2350." (`leftOut[1]`, F182, F129.) |
| 7 | polish | F181's quote cut out the words that carry the claim, and its `secondPass` note was a schematic note | F181's quote now gives the four section 5.4 sentences in full, checked by script to appear word for word in the fresh copy's PDF page 16 (printed 15). The `secondPass` note now says what was read: those sentences, which support the regulator sentence on the page (PS low, the default, is PFM, which "saves considerable power" at light loads; PS high is PWM, which "reduces the output ripple considerably at light loads ... but at the expense of much worse efficiency"), and, for the fact's `value`, Appendix B at 600 dpi: GPIO23 goes to U2 PS (pin 7), TP4, and R8 100K to ground, with the schematic note "PS=0: PFM mode (default, best efficiency) / PS=1: PWM mode (improved ripple but much worse efficiency at light loads)". The note says this is the builder's check and not yet the second reader's. The page sentence is unchanged. |
| 8 | polish | README still listed F226 to F228 as unread | The intro now says the fix round 2 reviewer read all three word for word in fresh downloads. Their `secondPass` notes record the same, with the file sizes and pages the reviewer gave, and say marking them read is left to the coordinator, as the reviewer asked. |

## Validator

`npm run board:validate -- raspberry-pi-pico-2 --dir wip/boards/raspberry-pi-pico-2` prints
`raspberry-pi-pico-2: OK. pins 43, headers 3, parts 10, shapes 10, sources 11, watch-outs 6, limit
rows 20`.
