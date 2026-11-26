# Raspberry Pi Pico 2 W: build notes

`board.json` in this folder is the board's data file, written from `research.json` in this folder
(F1 to F243, all confirmed by the second reader on 2026-11-25). These notes record where the
geometry came from, how sure each number is, what is an estimate, the licence of every file read,
and what was left out. The variant modelled is the bare Pico 2 W with an RP2350A and an Infineon
CYW43439, castellated pins and no headers fitted, as sold now with A4 chips (PCN 32, F217;
Pico 2 W datasheet release 3, built 19 November 2026; RP2350 datasheet release 9). The schematic
`RP-008306-DS` is Rev 2 of 19 July 2024 and shows the earlier A2 chip, RP2350A0A2 (F4, F175);
PCN 32 calls the A4 board "this new product revision" without a revision number, so the page's
`variant` names the chip, not a board revision.

Coordinates are millimetres from the centre of the outline, seen from above: `x` along the pin
rows (USB end negative, antenna end positive), `z` across them (pin 1 side positive, pin 21 to
40 side negative). Shapes stand on the top face; `h` is the height of the body's top above it.

## Numbering of the 40 edge pins

Raspberry Pi numbers the 40 edge pins as one connector, J0: 1 to 20 down the left from the USB
end, 21 to 40 back up the right (datasheet Figure 4, F31, F32; schematic J0 `CON_PICO_40W`, F73).
As the recipe says, J0 is two one-row headers: `j0-left` (pins 1 to 20, from the USB end,
`step: 1`) and `j0-right` (pins 21 to 40, from the far end, `step: -1`, `firstNumber: 21`), so
the site numbers GP16 as 21 and VBUS as 40, as Figure 4 does. The debug pads are a third header,
`j2`, numbered as the schematic numbers J2: pin 1 SWCLK (the square pad), pin 2 GND, pin 3 SWDIO,
left to right seen from the top with USB up (F74 to F77, F238). No pin was renumbered or
reordered.

Every pin's `name` and `code` was compared by script with F33 to F72 by the number the site
shows (`firstNumber` counted in), and every GPIO's `functions` with F83 to F108 (RP2350 Table 3,
columns F0 to F11, empty cells dropped, then `ADC0` to `ADC2` for GP26 to GP28 from F109): no
difference.

## Files read for the model

None of these files is copied into this repository. They were downloaded on 2026-11-25 into new
empty folders under the scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Pico 2 W datasheet, release 3 (`RP-008304-DS`, 3,040,543 bytes), Figure 3 (printed p. 6) and Appendix B Figure 12 (printed p. 20) | https://pip.raspberrypi.com/documents/RP-008304-DS | Outline, corner radius, pin rows, holes and debug pads from Figure 3; every part centre and outline from Figure 12, both as vector paths with pymupdf `get_drawings()`; pin-1 dots and the diode band from a 500 dpi render of Figure 12 | CC BY-ND 4.0 (F224). Numbers read, nothing copied, linked. |
| Pico W STEP model, `PicoW.stp` (5,153,513 bytes) inside `RP-008318-DS` (838,467 bytes) | https://pip.raspberrypi.com/documents/RP-008318-DS | Centres, sizes and heights of J1, SW1, D2 and SH1; size and height of U2 | No licence file in the zip; the Pico W datasheet's design-file grant (section 1.1) covers it, antenna excluded (F234). Measured only. |
| Pico 2 STEP model, `rpi_pico2.step` (12,391,657 bytes) inside `RP-009061-CA` (2,215,615 bytes) | https://pip.raspberrypi.com/documents/RP-009061-CA | Heights of U1, U3, X1 and D1, and the body sizes of X1 and D1, all parts with the same part number as on this board (F243) | `LICENSE.txt` in the zip: MIT, Copyright (c) 2025 Raspberry Pi Ltd, for guidance only (F233). Measured only. |

The Pico 2 W has no STEP, layout, Gerber or Fritzing file of its own (research conflict 15;
`pip-category`). The datasheet's "STEP 3D" link opens the non-wireless Pico 2 model (recipe
pitfall 4); it is used here only for heights, as recipe Answer 4 allows.

## How positions were measured

**No tool-readable file of this board exists**, so, as recipe Answer 5 says, the readings were
typed into a CSV in the drawing's own frame (origin at the bottom-left corner, `x` across to the
right, `y` up toward USB, millimetres, `w` and `h` along those axes) and run through the position
tool from the repository root:

```
python3 -I tools/positions/table.py pico2w-readings.csv --board 21 51 --top up --y up
```

`--top up` puts the USB end (the top of Raspberry Pi's pinout picture, Figure 2) at the top of
the flat drawing. The tool printed no warnings. The CSV (24 rows, kept in the scratch folder
`~/.cache/board-explorer-scratch/build/raspberry-pi-pico-2-w/geom/`):

```
ref,x,y,w,h,layer
PIN1,1.61,49.63,1.6,1.6,top
PIN20,1.61,1.37,1.6,1.6,top
PIN21,19.39,1.37,1.6,1.6,top
PIN40,19.39,49.63,1.6,1.6,top
MH_TL,4.8,49.0,2.1,2.1,top
MH_TR,16.2,49.0,2.1,2.1,top
MH_BL,4.8,2.0,2.1,2.1,top
MH_BR,16.2,2.0,2.1,2.1,top
SWCLK,11.0841,19.8,1.5748,1.5748,top
SWD_GND,13.6241,19.8,1.5748,1.5748,top
SWDIO,16.1641,19.8,1.5748,1.5748,top
J1,10.50,49.03,7.50,5.30,top
SW1,7.00,38.98,3.39,4.41,top
D2,4.80,46.18,1.60,0.81,top
D1,15.95,44.68,2.00,2.79,top
U2,13.00,40.49,4.16,3.16,top
L1,16.64,40.49,2.00,2.49,top
U3,7.00,34.78,2.99,2.00,top
L2,12.50,34.99,2.00,1.60,top
U1,10.50,27.99,7.00,7.00,top
X1,6.05,21.30,3.19,2.39,top
J2,13.60,19.80,7.58,2.00,top
SH1,10.50,13.19,12.19,10.39,top
ANT_KEEPOUT,10.50,4.50,14.00,9.00,top
```

**Where each reading came from.**

- Pin rows, holes and debug pads: Figure 3 and its printed dimensions (F201 to F208). Scale fixed
  by the outline's vector edges, 21.00 mm = 102.24 pt (4.869 pt per mm); the long side then
  measures 50.96 mm against 51 printed. Measured on the vectors: pad-hole circles at 1.62 to
  1.65 mm and 19.38 mm from the left edge (printed 1.61 mm in), first and last pad holes 1.39 and
  49.61 mm up (printed 1.37 mm from each end); mounting-hole circles 2.06 mm across at 4.78 and
  16.19 mm across, 2.04 and 48.99 mm up (printed 2.1 mm, 11.4 mm apart, 2 mm from the ends); the
  three debug-pad holes at 11.09, 13.63 and 16.16 mm across, 19.79 mm up. The CSV takes the
  printed values: pin centres 1.61 mm in and 1.37 mm from the ends, holes 4.8 mm in and 2 mm from
  the ends, debug pads at the SMT footprint drawing's exact centres (F208).
- Parts: Appendix B Figure 12 only (F211), never Figure 3, whose part outlines are the Pico W's
  (F235, conflict "Part layout in the dimensions drawing"). Scale fixed by the outline's vector
  edges on that page, 21.00 mm = 153.11 pt (7.291 pt per mm); the long side measures 50.98 mm.
  Each centre is the middle of the part's drawn outline (the outline lines' midpoints), so it is
  the centre of the body or land pattern drawn, not a placement origin. The 12 part readings agree
  with the research file's F211 to 0.01 mm. Q1 is not drawn (recipe: only if a watch-out names
  it, and none does). Round 1 had a Q1 row with a 1.60 x 0.80 outline, which does not match F211's
  1.80 x 1.00; the row was removed with the part, and the tool was run again on the 24 rows (no
  warnings, every other position unchanged).
- Antenna keep-out: Figure 7, 14 mm across by 9 mm up from the far edge, centred (F209, F238);
  the tool put it at x 21, z 0, 9 x 14. The drawn antenna is smaller, inside it (Parts table).

**Anchors** (recipe Geometry): pin 1 came out at x −24.13, z 8.89; pin 21 at 24.13, −8.89; the
holes at x ±23.5, z ±5.7; SW1 at x −13.48, z 3.5 against the recipe's −13.5, 3.5. All match.

**3D files.** Run from the repository root with the recipe's `--top up` (default `--up z`):

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py PicoW.stp --top up
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py rpi_pico2.step --top up
```

Warnings: `PicoW.stp` "board: solid 'SOLDERMASK_TOP', 0.013 thick; its box is taken as the
outline's box"; `rpi_pico2.step` "board: solid 'rpi_pico2_PCB', 0.910 thick; its box is taken as
the outline's box". In `PicoW.stp` the tool's heights are above the board's top face. In
`rpi_pico2.step` they are above the top of the 0.91 mm PCB solid, which is 0.08 mm below where
the board's top face is in that file (the recipe's "box top minus 0.99"), so 0.08 was subtracted
from every height taken from it. `PicoW.stp` put J1 at −23.822, 0, SW1 at −13.5, 3.5, D2 at
−20.695, 5.705 and SH1 at 12.3, 0, the places Figure 12 shows on the Pico 2 W (within 0.3 mm), so
those four take the STEP centres as well as sizes, as the recipe decides.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 51 × 21 mm | Figure 3 printed dimensions, F201 | Printed |
| Thickness | 1 mm | Datasheet, F202 | Printed |
| Corner radius | 0.5 mm | Vector outline: the straight edges stop 0.50 mm short of each corner on both Figure 3 and Figure 12 | ±0.05 mm, measured |
| Pin 1 | x −24.13, z 8.89 | Rows 17.78 mm apart, pin 1 to pin 20 48.26 mm, F203, F204 | Printed |
| Pin 21 | x 24.13, z −8.89 | Same | Printed |
| Holes | x ±23.5, z ±5.7, d 2.1 | F205 | Printed |
| Debug pads | x 5.7; z −0.584, −3.124, −5.664 | SMT footprint centres, F207, F208 | Printed |
| Mask, silk, pads | green `#1F6B3A`, `#E9EDF5`, gold `#D4AF37` | Figure 1 top photo, research notes | By eye |

## Parts

Centres are (x, z). Sizes are w along x, d along z, before turning; h up from the top face.

| Part | Designator, part number | Centre | Size w × d × h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| `rp2350` chip | U1, RP2350A0A2 on the schematic | −2.49, 0 | 7 × 7 × 0.86 | Centre and 7 mm outline from Figure 12. Height 0.935 − 0.08 from `rpi_pico2.step` (same part number, F243). Pin-1 dot at the USB end on the pin 1 side (−x, +z), so `rot` 0. | ±0.05 mm; height from another board's model |
| `radio` can | SH1 SHJJ-031306 over U4 CYW43439KUBG | 12.3, 0 | 10 × 12 × 1.69 | `PicoW.stp` SH1 (recipe). Figure 12's outer outline is 10.39 × 12.19 at 12.31, 0. | ±0.1 mm |
| `antenna` | printed antenna | 21.4, 0 | 7.6 × 8.8 × 0 (flat) | Drawn inside the Figure 7 keep-out (x 21, 9 × 14), at the +x edge between the holes as the recipe asks: x 17.6 to 25.2 (clear of the can, which ends at 17.3, and 0.3 mm short of the edge), z ±4.4 (clear of the far holes, whose edges are at z ±4.65). **The size is an estimate**: no document draws the antenna's copper. The 14 × 9 mm keep-out is stated in the part's text, not drawn. | Estimate; inside the printed keep-out |
| `flash` chip | U3 W25Q32RVXHJQ | −9.28, 3.5 | 2 × 3 × 0.36 | Centre and outline (2.0 along x, 2.99 across) from Figure 12. Height 0.435 − 0.08 from `rpi_pico2.step` (same part number). Pin-1 dot at −x, +z, `rot` 0. | ±0.05 mm; height from another board's model |
| `crystal` (`crystal-smd`) | X1 ABM8-272-T3 | 4.2, 4.45 | 2.5 × 3.2 × 0.81 | Centre from Figure 12 (outline 2.39 × 3.19). Body 2.5 × 3.2 and height 0.885 − 0.08 from `rpi_pico2.step` (same part number). | ±0.05 mm; height from another board's model |
| `usb` (`usb-micro`) | J1 690-005-298-486 | −23.82, 0 | 6.06 × 7.99 × 2.68, `rot` 180, overhang | `PicoW.stp` J1#1 shell box (recipe). Its front is 1.35 mm past the edge; Figure 3 prints 1.3 mm typical and Figure 12 draws 1.29 mm. Height is the shell's top above the top face (the box also reaches 0.81 mm below it, through the board). | ±0.1 mm |
| `bootsel` (`button`) | SW1 TP-1221U-K9K5325 | −13.5, 3.5 | 4.25 × 3.2 × 2.49 | `PicoW.stp` SW1 (recipe). Figure 12 outline 4.41 × 3.39 at −13.48, 3.5. | ±0.1 mm |
| `led` | D2, green | −20.695, 5.705 | 0.73 × 1.6 × 0.67 | `PicoW.stp` D2 body (D2#2 0.725 × 1.6) and top (D2#5, 0.667) (recipe). Figure 12 outline 0.81 × 1.60 at −20.68, 5.70. | ±0.1 mm |
| `regulator` chip | U2 RT6154AGQW | −14.99, −2.5 | 3 × 4 × 0.79 | Centre from Figure 12 (outline 3.16 × 4.16). Body 3 × 4 and height 0.787 from `PicoW.stp` U2 (recipe Answer 4). **How the part number was matched, and why this is an estimate:** this board's U2 is RT6154AGQW (F178). `PicoW.stp` does not name its U2 (checked: the part has no product name or value in the file), and no fact quotes the Pico W's own schematic or BOM. The match rests on the Pico 2 W datasheet's powerchain figures (F241), which name U2 RT6154AGQW beside the Pico W's D1 (MBR120VLSFT1G) and R10 (10K), so the research reads them as copied from the Pico W; and on Raspberry Pi's connectivity guide for Pico W-series boards naming the RT6154A (F180). That is an inference, so the size and height are labelled estimates in `modelNote`. `PicoW.stp` places it 0.4 mm away, at −14.59, −2.27: the Pico 2 W's own drawing wins for position. Figure 12 marks pin 1 with a notch on the +z side; `rot` 0. | Position ±0.05 mm; size and height estimate (another board's model, part match inferred) |
| `inductor` | L1, 1 µH, no part number | −14.99, −6.14 | 2.49 × 2 × 1.0 | Centre and outline from Figure 12. **Height 1.0 mm is an estimate**: no part number, so no model of the same part exists (recipe Answer 4 cannot apply). | Position ±0.05 mm; height estimate |
| `core-inductor` (`inductor`) | L2, 3.3 µH, no part number | −9.49, −2.0 | 1.6 × 2 × 1.0 | Centre and outline from Figure 12. **Height 1.0 mm is an estimate**, as for L1. | Position ±0.05 mm; height estimate |
| `power-diode` (`diode`) | D1 PMEG6010ELR | −19.18, −5.45 | 2.6 × 1.7 × 1.0, `rot` 0 | Centre from Figure 12 (body outline 2.79 × 2.00). Body 2.6 × 1.7 and height 1.085 − 0.08 from `rpi_pico2.step` (same part number). The cathode band is drawn at the antenna end (+x), so `rot` 0. Not from `PicoW.stp`: that file models the Pico W's MBR120VLSFT1G at −18.9, −6.0, 0.6 mm away (conflict 12 in the research file). | ±0.05 mm; height from another board's model |

Turns: every part sits square to the board on Figure 12; none needed a turn the format cannot
express.

Not drawn: J2 is three bare pads (`NF` on the schematic, F196), drawn as the `holes` header, not
a part. U4 and X2 are inside the shield. Q1 (DMG1012T, the VSYS measuring switch) is not drawn:
the recipe draws it only if a watch-out names it, and none does. Resistors, capacitors, ferrite beads and the antenna's
small capacitors are left out (README section 4). No `box` shape was used.

## Estimates and readings that are not printed values

- **L1 height, 1.0 mm: estimate.** No part number is published for L1, so no 3D file of the same
  part exists.
- **L2 height, 1.0 mm: estimate.** Same reason.
- Heights of U1, U3, X1 and D1, and the body sizes of X1 and D1, are taken from the Pico 2's 3D
  model, a different board, for parts with the same part number (recipe Answer 4). Centres, sizes
  and heights of J1, SW1, D2 and SH1, and the size and height of U2, from the Pico W's 3D model
  (recipe). Neither is this board's own model, which does not exist.
- Corner radius 0.5 mm: measured on the vector outline, not printed.
- Part centres: measured from Figure 12's vector outlines, about ±0.05 mm; not printed values.
- **U2 body 3 × 4 × 0.787 mm: estimate.** From `PicoW.stp`, whose U2 is not named in the file; the
  part-number match is inferred from the datasheet's powerchain figures (Parts table, U2 row).
- **Antenna shape, 7.6 × 8.8 mm at x 21.4: estimate.** An area inside the printed keep-out,
  between the far holes and beyond the can; the copper's shape is not published.
- Colours: read by eye from the Figure 1 photo.

## Mirror check

On the flat drawing (USB end at the top, +z on the left): pin 1 is top left and pin 40 top right,
the LED is left of the USB port, BOOTSEL below the port on the left, the debug pads below the chip
with SWCLK on the left, and the shield and antenna at the bottom. Raspberry Pi's pinout
(Figure 2), Figure 12 and the documentation's layout description (F156) show the same, so the
data is not mirrored. The coordinator still does the render check.

## Pin decisions

- `name` from the pinout (Figure 2, the pinout sheet): `3V3(OUT)` for pin 36 and `AGND` for
  pin 33 (research conflicts 19 and 20).
- **No `printed` on any pin.** The only underside photo in the Pico 2 W datasheet is the Pico W's
  (F81, F82), and recipe Answer 6 allows `printed` only from a picture of this board. The pin
  intro says only that the top prints 1, 2 and 39 (F80).
- `code` is the GPIO number (recipe; F29, F30). Arduino numbers left out (recipe).
- Defaults (`default: true`) only on the C/C++ SDK pins: UART0 GP0/GP1, I2C0 GP4/GP5, SPI0 GP16 to
  GP19 (F115 to F118). SPI roles written as TX = MOSI, RX = MISO (F114).
- Tags: `pwm` on all 26 GPIOs; `analog-in` on GP26 to GP28; `5v-tolerant` with `limited: true`
  on GP0 to GP22 only (Answer 7; F109, F159 to F161), explained in `tagFootnote`. No `interrupt`
  tag: every GPIO can interrupt (F112), said once in `pinIntro`. No `input-only`.
- Categories: GP26 to GP28 `digital` with `analog-in`; RUN, 3V3_EN and ADC_VREF `control`; AGND
  and the seven GND pins `ground`; 3V3(OUT), VSYS, VBUS `power`; SWCLK and SWDIO `bus` with bus
  kind `debug`, the debug GND `ground`.
- Careful warnings: GP26 to GP28 (300 mV above 3.3 V, leak when unpowered, F145), AGND (F141),
  ADC_VREF (F140, F148, F195), 3V3_EN (F138), RUN (F142), VBUS (F136,
  F149). No pin is read at reset (F131), so no reset warning. No header GPIO is wired to a part
  on the board.
- GPIO23, GPIO24, GPIO25 and GPIO29 are not pins (Answer 2): they appear in the `rp2350`,
  `radio` and `led` parts and the `radio-pins` watch-out (F120 to F128). None of
  the Pico 2's text for those GPIOs (SMPS, VBUS sense, LED, VSYS) was used.
- `sharedWith`: VBUS to `usb`, `power-diode` and `radio` (WL_GPIO2 senses it through R10/R1,
  F194); VSYS to `power-diode`, `regulator` and `rp2350` (GPIO29 reads it through Q1 and the R5/R6
  divider, F192) (F178, F190); 3V3_EN and
  3V3(OUT) to `regulator` (F178); RUN, ADC_VREF, SWCLK and SWDIO to `rp2350` (F144, F195, F196).

## Watch-outs, in order

1. GP0 to GP22 take 5 V only while the board is on; GP26 to GP28 never (Answer 7; F145, F146,
   F159 to F161). The unpowered limit is the board datasheet's 3.3 V (safer than 3.63 V).
2. Power from USB or VSYS (F137, F149 to F152).
3. Two pins can stop the RP2350: 3V3_EN and RUN (F138, F142).
4. The LED is on the wireless chip, not the RP2350; GP23, 24, 25, 29 run the radio; VSYS reading
   (F120, F121, F125, F126, F130).
5. A2 chips and erratum E9 (F217 to F219), Careful, as the recipe decides. It lights GP0 to GP22 and GP26 to GP28, the
   Bank 0 GPIOs on the edge (F218).
6. Keep metal away from the antenna (F209, F210).

The 100 mA total GPIO current (F166) is in the drive limits and their note rather than a seventh
watch-out (the README allows six).

## Left out

- `printed` on every pin: no picture of this board's underside (see Pin decisions).
- Which of SC1633 and SC1634 is the bare board: no source pairs them; both are listed unpaired.
- Current per GPIO pin, absolute maxima for VBUS, VSYS and 3V3_EN, the regulator's own current
  rating, the current VBUS can supply: no Raspberry Pi document gives them; the limit rows say
  "Not specified by Raspberry Pi" where a beginner will ask.
- Board current draw with and without Wi-Fi: release 3 of the datasheet has no figures.
- Part numbers of L1, L2 and D2, and the makers of U2, U3, J1, SW1, D1 and Q1: the schematic gives
  values or part numbers only, no BOM is published. The flash's maker (Winbond) is not stated
  beside the right part number, so the flash part has no maker fact.
- The antenna trace geometry: not published; an estimated area inside the keep-out is drawn.
- Q1, the VSYS measuring switch (DMG1012T): not drawn as a part (recipe: only if a watch-out
  names it). Its job is still on the page: the `radio-pins` watch-out says VSYS reads only with
  GPIO25 high, and the `rp2350` part says GPIO29 measures VSYS.
- ADC_VREF with a 3.0 V shunt reference (range 0 V to 3.0 V, about 1.5 mA drawn): only in the
  research file's also-worth-knowing, with no fact entry and no quote for the 1.5 mA, so the
  ADC_VREF warning and note no longer say it.
- AGND "is also a ground pin" (documentation): no fact entry, only in research conflict 20, so
  the AGND note no longer says it.
- Wi-Fi range, transmit power and data rate: no board document states them.
- Board revisions before Rev 2: no source describes them.
- That code for the Pico 2's LED on GP25 does not light this board's LED: no fact gives the
  Pico 2's LED pin (only the builder notes say it). The page says only that the LED is on the
  wireless chip, not on an RP2350 pin (F130), and that GPIO25 is the radio's chip select (F120).
- That voltages beyond the RP2350's absolute maximum ratings damage the chip permanently: no
  fact quotes that sentence of the RP2350 datasheet; the limit table keeps the values (F158, F159).
- That the board has no reset button: no source says it in words. The page says only that RUN to
  ground resets the RP2350.
- The USB drive name in BOOTSEL mode for the Pico 2 W: no source names it.
- Arduino pin numbers: recipe decision.
- Underside test points TP1 to TP6: recipe decision (in the research file's also-worth-knowing).
- Heights of L1 and L2 from a source: estimated instead (above).
- The timer count and HSTX are not shown as features; the timer difference is still in the
  conflicts, which now ends "This page gives no timer count".
- `type` on SWCLK and SWDIO: no fact gives their direction (the sources call them the Serial Wire
  Debug clock and data, F153, F154, and give pull-ups and resistors, but no input, output or
  input/output), so the field is left out rather than filled from memory. The debug GND has `G`.
- A reason beyond the offset for the ADC_VREF warning (for example what happens if another supply
  drives the pin): no fact says. The warning now names the catch the datasheet does give, the
  30 mV offset from the 200 Ω feed (F148, F195), and the note says what the pin is (F140).

## Known but not shown on the page

From the research file's `alsoWorthKnowing`: VSYS and VBUS may be joined when USB is the only
supply; WL_GPIO1 high lowers ripple; a 3.0 V shunt reference on ADC_VREF (see Left out); the ADC offset trick; the temperature sensor on ADC 4; SMT
soldering of the board as a module; one 0.1 inch wider than a DIP-40; SWD can load code without
buttons; USB boot code is in ROM; battery charger example; wireless software licensing; the
wireless parts inside the shield; pad reset state; E9 on the SWD pads; PWM channel pairs (the
pin intro says GP0 and GP16 share one); security features; reels of 480; safety instructions;
the JST debug connector of the version with headers (in `modelNote` only); boot stage 2 driver;
the MTBF figure and its placeholder caption; schematic and datasheet dates; FB1.

## Conflicts between sources

The research file lists 29. The page shows 15: flash part, power diode part, operating
temperature, GPIO voltage while unpowered, VSYS range, Wi-Fi standard, part layout in the
dimensions drawing, debug connector, underside print, crystal, PWM channels, timers, core
regulator, available until, default I2C and SPI pins. Not shown, because nothing on the page
depends on them: the VBUS sense divider values (2), the ADC_VREF filter values (3; the warning
uses the schematic's 200 Ω), the GPIOs-used-inside wording (10; the page follows section 2.1),
"same layout as the Pico W" (12; covered by the part layout entry), design files and links (15),
chip stepping (16; covered by the A2 watch-out and the RP2350 facts), the design-file licence
(18), the pin 36 and pin 33 names (19, 20), the Fritzing descriptions (22), the pinout's partial
function lists (23), order codes (24), the documentation typo (25) and the ADC limit, which is
not a contradiction (27; the absolute-maximum row shows the RP2350's IOVDD + 0.5 V, 3.8 V, as
the research note says, and its note and the GP26 to GP28 warning give the safer 300 mV figure).

## Licences of the files read

| Source | Licence |
|---|---|
| Pico 2 W datasheet, RP2350 datasheet, Pico W datasheet, Pico 2 datasheet, connectivity book, Python SDK book, PCN 32 | CC BY-ND 4.0 (F224, F228, F229, F230). Facts and numbers read; nothing copied; linked. |
| Pico 2 W design (schematic, layout) | Open for any use except the antenna, Abracon/ProAnt patented (F225); the schematic prints "© Raspberry Pi 2024" and the antenna note (F227). |
| Product brief, pinout sheet | No licence printed (research `leftOut`). Linked only. |
| `PicoW.stp` | No licence file; Pico W datasheet section 1.1 grant, antenna excluded (F234). Measured only. |
| `rpi_pico2.step` | MIT (F233). Measured only. |
| pico-sdk headers | BSD-3-Clause (F231). |
| Documentation repository (`about_pico.adoc`) | CC BY-SA 4.0 (F232). |

## Validator

`npm run board:validate -- raspberry-pi-pico-2-w --dir wip/boards/raspberry-pi-pico-2-w` on
2026-11-25: `raspberry-pi-pico-2-w: OK. pins 43, headers 3, parts 12, shapes 12, sources 16,
watch-outs 6, limit rows 20`.
