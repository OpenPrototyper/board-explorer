# Raspberry Pi Pico W: build notes

`board.json` in this folder is the board's data file, written from `research.json`. That file holds every
fact with its source and quote, and its second pass confirmed all 219 facts on 2026-11-24. These notes
record where the geometry came from, how sure each number is, what is an estimate, the licence of every
file read, and what was left out. The variant modelled is the Rev3 bare board with the RP2040 and the
CYW43439, castellated pins and no headers fitted (datasheet `RP-008312-DS` release 8, built 19 November
2026, the release the research read).

Coordinates are millimetres from the centre of the outline, seen from above: `x` along the pin rows
(USB end negative, antenna end positive), `z` across them (pin 1 to 20 side positive, pin 21 to 40 side
negative). Shapes stand on the top face; `h` is the height of the body's top above it.

`board.json` was written by a script in the scratch folder
(`~/.cache/board-explorer-scratch/build/raspberry-pi-pico-w/scripts/make_board.py`). It copies
every GPIO's `functions` from research facts F74 to F100 and every pin's `name`, `printed` and `code` from
F27 to F66, and asserts the pin order. Nothing in the pin table was retyped.

## Numbering of the 40 edge pins

Raspberry Pi numbers the 40 edge pins as one connector, J0: 1 to 20 down the left from the USB end, 21 to
40 back up the right (datasheet Figure 4, F26; Appendix B J0 pins 1 to 40, F27 to F66). As the recipe
says, J0 is two one-row headers: `j0-left` (pins 1 to 20, from the USB end, `step: 1`) and `j0-right`
(pins 21 to 40, from the far end, `step: -1`, `firstNumber: 21`), as in the finished Pico page. No pin was
renumbered or reordered. The debug pads are J2, numbered as the schematic numbers them (pin 1 SWCLK, the
square pad; pin 2 GND; pin 3 SWDIO; F67 to F69).

## Files read for the model

None of these files is copied into this repository. Each was downloaded with Python `urllib` into its
own new, empty folder under `~/.cache/board-explorer-scratch/build/raspberry-pi-pico-w/downloads/`,
read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Pico W STEP zip `RP-008318-DS` (838,467 bytes, SHA-256 `fc282d072183f645718b3c1b0f456117b23b681c6b17073a8aa7131b53dba367`), holding `PicoW.stp` (5,153,513 bytes, STEP AP214, exported 2023-08-11) | https://pip.raspberrypi.com/documents/RP-008318-DS | Part centres, footprints and heights of J1, SW1, U1, U2, D1, D2, X1, SH1 | No licence file in the zip. The datasheet section 1.1 grants use of the design files "for any purpose with or without fee", except the antenna (F208). Measured only. |
| Pico W datasheet `RP-008312-DS` release 8, build date 19/11/2026 (19,413,549 bytes, SHA-256 `ea1b76c6413f1afda7ea6fe5b3d3ba14fceafe92aa935590c5181220253bcd29`) | https://pip.raspberrypi.com/documents/RP-008312-DS | Figure 14 (Appendix C, component locations, vector paths) for U3 and L1 and a cross-check of five STEP parts; Figure 7 (antenna keep-out, raster); Figure 1 (photo, embedded raster 3139 x 2640 px: chip marks and orientation, and the antenna area, see "Antenna area"); the printed dimensions of Figures 3 and 5 as the research records them | CC BY-ND 4.0 (colophon, F206). Numbers read, nothing copied, linked. |
| Pico STEP zip `RP-008311-DS` (266,009 bytes), holding only `Pico-R3.step` and a `__MACOSX` metadata file | https://pip.raspberrypi.com/documents/RP-008311-DS | The height of its one Winbond solid, `PICO_WINBOND.STEP`, used as the estimate for U3's height (see "U3 height") | **Not recorded.** The zip holds no licence file, and `research.json` has no entry for this zip. F215 is the `LICENSE.txt` of a different zip (`RP-008379-DS`, the Pico design files) and is not evidence for this one. Measured only, nothing copied. Not a source in `research.json`, so the page neither names nor cites it. |

## How positions were measured

**Parts, from the STEP model.** `PicoW.stp` has Z up and the USB end toward +Y (F195), so the tool's
default `--up z` is right. Run from the repository root:

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py PicoW.stp --top up
```

`--top up` puts the USB end at -x, where Raspberry Pi's pinout puts it (Figure 2, USB at the top).
Warnings: one, "board: solid 'SOLDERMASK_TOP', 0.013 thick; its box is taken as the outline's box". The
tool's board box is 51.0 x 21.0 mm, the datasheet's size; heights count from the top of that solder-mask
layer. The STEP models no header pads, debug pads or holes, so its `holes` list is empty.

Anchors (recipe, Geometry): X1 came out at x 4.91, z 4.695 (anchor 4.91, 4.7). J1 is at -x, its front at
x -26.85, 1.35 mm past the -25.5 edge (Figure 3 prints 1.3 typical). D2 is at z +5.71, left of the USB
socket as the documentation's layout says (F136); SW1 at (-13.5, 3.5), below the socket on the left.
Not mirrored.

**Pin rows, holes and debug pads, from printed dimensions.** Readings were typed in the
drawing's own frame (millimetres from the lower-left corner, y up, USB at the top) and converted with the
table tool:

```
python3 -I tools/positions/table.py fig3.csv --board 21 51 --top up --y up
```

| ref | x | y | w | h | Printed value it comes from |
|---|---|---|---|---|---|
| PIN1 | 1.61 | 49.63 | | | 1.61 from the long edge (F186); (51 - 48.26) / 2 = 1.37 from the USB edge (F187) |
| PIN20 | 1.61 | 1.37 | | | 48.26 from pin 1 (F187) |
| PIN21, PIN40 | 19.39 | 1.37, 49.63 | | | 17.78 between the rows (F186) |
| HOLE x 4 | 4.8, 16.2 | 49.0, 2.0 | 2.1 | 2.1 | 11.4 apart, centred; 2 from each short edge, both printed on the Pico W drawing; ⌀2.1 (F188) |
| SWD-E (SWCLK), F (GND), G (SWDIO) | 11.0841, 13.6241, 16.1641 | 19.8 | 1.5748 | 1.5748 | Figure 5 pad centres, "ORIGIN BOTTOM LEFT" (F191); the middle pad's 7.3759 from the right edge and 19.8 match Figure 3 (F190) |
| ANT-KEEPOUT | 10.5 | 4.5 | 14 | 9 | 14 mm x 9 mm (F193); centred across the far edge in Figure 7 (see below). Converted for comparison only: not drawn |

Tool output, used as written in `board.json`, no warnings: PIN1 (-24.13, 8.89), PIN20 (24.13, 8.89), PIN21
(24.13, -8.89), PIN40 (-24.13, -8.89); holes (±23.5, ±5.7); SWCLK (5.7, -0.584), GND (5.7, -3.124), SWDIO
(5.7, -5.664). The keep-out row came out at (21.0, 0.0), 9.0 along x by 14.0 along z; it is not drawn (see
"Antenna area"). Pin 1 and the holes are the recipe's anchors exactly.

Figure 7 is a 317 x 500 px raster. Its hatched box is centred across the board (left edge 27 px in from the
board's left edge, right edge 25 px in from its right edge) and runs from the far edge inward. Its measured
size is about 14.6 x 9 mm against the 21 mm board width. The page gives the printed 14 x 9 mm only in words,
as the keep-out area (F193).

**Antenna area, measured from the Figure 1 photo.** No file gives the antenna's copper (research
`leftOut[9]`), and the printed 14 x 9 mm keep-out is larger than the room between the far holes (see "Antenna
area" under Parts). The drawn area was therefore read from the top photo of Figure 1, the datasheet's embedded
raster at full resolution (3139 x 2640 px; the top photo has the USB end at the right and the pin 1 to 20 row
along its top edge). Scale and origin come from the four mounting holes, whose centres a script found as dark
discs: the far holes at (178.7, 323.2) and (179.3, 981.7) px, the USB-end holes at (2877.9, 323.3) and (2873.1,
975.8) px. The far and USB-end holes are 47 mm apart along the board (F188), so 57.4 px/mm along it. The two
far holes are 11.4 mm apart across it, so 57.76 px/mm. The far holes' printed position (2.0 mm from the far
edge, 4.8 and 16.2 mm from the top edge) fixes the origin. Checked on the same scale, the board's far edge
falls at -0.08 mm. The first six pin holes of each row (found as dark discs) fall at 1.38 to 14.15 mm along
(printed 1.37 to 14.07, F187) and at 1.55 to 1.60 and 19.32 to 19.41 mm across (printed 1.61 and 19.39,
F186), all within 0.08 mm. Colour
profiles in drawing millimetres (x from the far edge, y down from the top edge) gave:

- the gold rings of the far holes: top ring from y 3.30 to 6.38 (hole 3.68 to 5.88), bottom ring from 14.74 to
  17.78 (hole 15.12 to 17.30), read along x 2.0, with x 1.5 and 2.5 agreeing to within 0.1 mm;
- along y 8.0, 10.5 and 13.0: the outline trace of the bare copper area at x 3.8 to 4.2, the bare area to x
  7.45, the row of vias in front of the shield can at x 7.6 to 7.9, and the can's metal from x 8.05.

The drawn area runs from the far edge to x 7.45 (the end of the bare area, before the via row). Across the
board it runs between the two rings, y 6.38 to 14.74. It includes the bare area between the holes, with the
four antenna capacitors, and the inner part of the bare copper area behind it. It also takes in the small
via-stitched corners beside the rings, which the stylised meander does not try to follow. Typed into
`work/ant-photo.csv` in the drawing's own frame, with check rows, and converted:

```
python3 -I tools/positions/table.py ant-photo.csv --board 51 21 --top right --y down
```

| ref | x | y (down) | w | h | Output (x, z), w x d |
|---|---|---|---|---|---|
| ANT-AREA | 3.725 | 10.56 | 7.45 | 8.36 | (21.775, -0.06), 7.45 x 8.36 |
| CHK-HOLE-FAR-TOP | 2.0 | 4.8 | 2.1 | 2.1 | (23.5, 5.7) |
| CHK-HOLE-FAR-BOTTOM | 2.0 | 16.2 | 2.1 | 2.1 | (23.5, -5.7) |
| CHK-PIN1 | 49.63 | 1.61 | | | (-24.13, 8.89) |
| CHK-PIN20 | 1.37 | 1.61 | | | (24.13, 8.89) |

No warnings. The check rows land on the holes, pin 1 and pin 20 exactly, so `--top right` keeps the frame
unmirrored. The z of -0.06 is the measurement as read (the two rings are not quite symmetric in the photo) and
was not rounded to 0. The `antenna` builder fills nine tenths of the area, so the drawn meander runs from x
18.42 to 25.13 and z -3.82 to 3.70. That leaves 0.83 mm to the edge of each far hole (z ±4.65), clear of their
rings, and 1.12 mm to the shield can's +x side (17.3, STEP). An overlay of both rectangles on the photo
(`work/ant-overlay.png`, scratch only) shows the meander inside the bare area between the rings. Accuracy
about ±0.15 mm (the photo's scale differs by 0.6 % between its two directions).

**U3 and L1, from Figure 14 (Appendix C).** The STEP leaves out U3, L1 and Q1. Figure 14 is a vector
drawing: the board outline is four lines at x 85.84 and 238.83 pt and y 177.87 (USB end) and 549.44 pt,
152.99 x 371.57 pt, so 7.2852 pt/mm across and 7.2857 pt/mm along. Each part's outline was read as the box
of its 0.54 pt outline segments (pymupdf `get_drawings()`), scaled to millimetres from the upper-left
corner (y counted down) and converted with the table tool:

```
python3 -I tools/positions/table.py fig14.csv --board 21 51 --top up --y down
```

| ref | x | y (down) | w | h | Outline in page points |
|---|---|---|---|---|---|
| U3 | 7.190 | 16.810 | 3.001 | 2.000 | x 127.29 to 149.15, y 293.06 to 307.63; pin-1 dot at (129.29, 295.05) |
| L1 | 16.500 | 10.893 | 2.000 | 2.499 | x 198.76 to 213.33, y 248.13 to 266.34; end bands at the two y ends |
| CHK-U1 | 10.500 | 23.952 | 6.999 | 7.000 | check row |
| CHK-U2 | 12.762 | 10.905 | 4.144 | 3.143 | check row (silk outline, larger than the body) |
| CHK-X1 | 5.797 | 30.417 | 3.213 | 2.405 | check row |
| CHK-SW1 | 6.988 | 11.989 | 3.404 | 4.595 | check row |
| CHK-SH1 | 10.500 | 37.798 | 12.190 | 10.405 | check row (outer outline) |

Output, no warnings: U3 (-8.69, 3.31), w 2.0, d 3.0; L1 (-14.607, -6.0), w 2.5, d 2.0. The check rows came
out at U1 (-1.548, 0), U2 (-14.595, -2.262), X1 (4.917, 4.703), SW1 (-13.511, 3.512), SH1 (12.298, 0); the
STEP gives (-1.55, 0), (-14.59, -2.27), (4.91, 4.695), (-13.5, 3.5), (12.3, 0). Figure 14 and the STEP agree
to within 0.02 mm, so U3 and L1 are placed to about that.

**U3 height, an estimate read from the Pico STEP.** `Pico-R3.step` holds one Winbond solid, named only
`PICO_WINBOND.STEP`:

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py Pico-R3.step --top up --up y
```

`PICO_WINBOND.STEP`: 3.0 x 2.0 x 0.6 mm, base 0. One warning, the board solid (1.000 thick) taken as the
outline's box. Only the height, 0.6 mm, is used. U3's position and its 3.0 x 2.0 mm size come from Figure
14 (the table above). The solid's name gives no part number. That it is the W25Q16JVUXIQ the Pico W
schematic gives U3 (F166) is an inference from the non-wireless Pico's bill of materials (research
`alsoWorthKnowing[27]`, `pico-design-files`, row 28), which no page source states. So the page calls U3's
height an estimate (fix round 2, finding 3), not a value from another board's file for the same part number.

## Headers in `board.json`

| Header | Axis | Origin (x, z) | Step | First number | Style | From |
|---|---|---|---|---|---|---|
| `j0-left`, pins 1 to 20 | x | -24.13, 8.89 | +1 | 1 (default) | castellated | PIN1, PIN20 |
| `j0-right`, pins 21 to 40 | x | 24.13, -8.89 | -1 | 21 | castellated | PIN21, PIN40 |
| `j2`, debug pads SWCLK, GND, SWDIO | z | 5.7, -0.584 | -1 | 1 (default) | holes | SWD-E to SWD-G; pitch 2.54 (Figure 5 centres 2.54 apart) |

The debug pads sit right of the centre line, below the RP2040: "below the microcontroller and to the
right" (F136). Style `holes`, as the recipe decides for W boards.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length x width | 51 x 21 mm | Datasheet section 2 and Figure 3 (F13, F185) | Printed |
| Thickness | 1 mm | Datasheet section 2, "51 mm x 21 mm x 1 mm" (F13). The STEP models 0.97 mm (F195) | Printed |
| Corner radius | 0.5 mm | **Measured, not printed:** Figure 14's outline lines stop 3.64 pt (0.50 mm) short of each corner, joined by arcs | ±0.05 mm |
| Mounting holes | ⌀2.1 at (±23.5, ±5.7) | Figure 3 (F188) | Printed |
| Colours | green mask `#1F6B3A`, gold pads `#D4AF37`, light print `#E9EDF5` | Figure 1 photo (F22) | From the photo |

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up. "STEP" means the box of the named solids in
`PicoW.stp` as `step.py` printed it (the body's box, not a placement origin).

| Part id | Designator, part number | From | Centre | w x d x h | Shape, rot | How sure |
|---|---|---|---|---|---|---|
| `rp2040` | U1, RP2040 | STEP `U1` | -1.55, 0 | 7 x 7 x 0.94 | `chip`, 0 | From the file |
| `radio` | SH1 over U19, CYW43439KUBG | STEP `SH1` | 12.3, 0 | 10 x 12 x 1.69 | `can`, 0 | From the file (12 x 10 x 1.7 in the model, F196) |
| `antenna` | the PCB antenna (no designator) | **Measured from the Figure 1 photo**, through `table.py` | 21.775, -0.06 | 7.45 x 8.36 x 0 | `antenna`, 0 | ±0.15 mm on the area as read; which copper is the radiator is not known, see "Antenna area" |
| `flash` | U3, W25Q16JVUXIQ | Figure 14 position and outline; **height an estimate**, read from the Pico STEP's Winbond solid | -8.69, 3.31 | 2 x 3 x **0.6** | `chip`, 0 | Position and size ±0.05 mm; height an estimate (see "U3 height") |
| `crystal` | X1, 12 MHz | STEP `X1` | 4.91, 4.695 | 2.5 x 3.2 x 0.9 | `crystal-smd`, 0 | From the file; the recipe's anchor |
| `usb` | J1, 690-005-298-486 | STEP `J1#1`, the largest of the seven J1 solids and the box around the other six | -23.82, 0 | 6.06 x 7.99 x 2.68 | `usb-micro`, 180, overhang | From the file. The box starts 0.81 mm below the top face (the socket's pins); `h` is the top above the face. Width 7.99 matches Figure 3's 8 |
| `bootsel` | SW1, TP-1221U-K9K5325 | STEP `SW1` | -13.5, 3.5 | 4.25 x 3.2 x 2.49 | `button`, 0 | From the file. Shape only: no research fact gives SW1's size, so the page states none (see "Left out") |
| `led` | D2 (no part number on the schematic) | STEP `D2#1` to `D2#5`, the box around all five (body `#2` 0.725 x 1.6, lens `#5` top at 0.667, end caps `#1`, `#3`) | -20.695, 5.705 | 0.725 x 1.65 x 0.67 | `led`, 0 | From the file. The `led` shape draws its end caps inside `d`, so `d` is the whole length |
| `regulator` | U2, RT6154AGQW | STEP `U2` | -14.59, -2.27 | 4 x 3 x 0.79 before turning (3 along x, 4 along z on the board) | `chip`, 270 | From the file; `rot` from the pin-1 mark, see below. Shape only: no research fact gives U2's size, so the page states none |
| `inductor` | L1, 1 µH (no part number) | Figure 14 | -14.61, -6.0 | 2.5 x 2.0 x **1.2** | `inductor`, 0 | Position ±0.05 mm; size from the outline; **height an estimate** |
| `power-diode` | D1, MBR120VLSFT1G | STEP `D1#1` to `D1#4`, the box around all four (body `#4` 2.7 x 1.65 x 0.967, end leads `#1`, `#2`, band `#3`) | -18.9, -6.0 | 3.6 x 1.65 x 0.97 | `diode`, 0 | From the file. The `diode` shape draws its tinned ends inside `w`, so `w` is the whole length, leads included |

No part uses `box`.

**Turns and marks.**

- `rp2040`, `rot` 0: Figure 14 puts U1's pin-1 dot at the USB end on the pin 1 side, and the Figure 1 photo
  shows the dot at that corner, which is the shape convention's -x, +z corner. The chip's printed text
  ("RP2-B2 21/42 PAK107.00") runs across the board (along z) in the photo, so the drawn text, which the
  convention runs along x, is a quarter turn from the real one. No `rot` matches both; the pin-1 corner wins.
- `flash`, `rot` 0: Figure 14's pin-1 dot is at U3's -x, +z corner, and the photo's silk dot sits at the
  same corner.
- `regulator`, `rot` 270: Figure 14 draws U2's pin-1 notch in the middle of its +z side, and the photo's
  silk dot sits at its +x, +z corner, with the leads on the ±x sides and the printed text running along z.
  `rot` 270 puts the shape's pin-1 corner at +x, +z and its text along z. Read from the photo: likely, not
  certain.
- `power-diode`, `rot` 0: the STEP models the cathode band as its own thin solid (`D1#3`, 0.325 x 1.534 mm,
  on top of the body) at x -18.04, the +x end of the body. The `diode` shape puts its band at +x. The
  photo is too small to show a band on D1.
- `usb`, `rot` 180: the opening faces -x, past the board's USB edge.
- `crystal`, `bootsel`, `led`, `inductor`, `antenna`, `radio`: no front or mark the shapes draw.

**Antenna area.** No file gives the antenna's copper (research `leftOut[9]`; the STEP leaves it out and the
Allegro layout needs Cadence). The recipe decides: "`antenna`, flat, 14 x 9 mm at the +x edge between the
holes". Those two halves cannot both hold. The printed 14 x 9 mm area (F193) is a cutout or keep-out for the
carrier board, not the copper. Centred across the far edge it runs from z -7 to +7, so the far mounting holes
(z ±5.7, ⌀2.1) lie inside it, and its inner 0.8 mm (x 16.5 to 17.3) runs under the shield can. Drawn at that
size, the meander crossed both holes and the can (review finding, fix round 1). The page now keeps the
recipe's place, at the +x edge between the holes, and takes the size from the photo, where the bare area has
the holes at its corners (research `notesForBuilder[19]`): 7.45 x 8.36 mm, between the holes' rings, from the
far edge to the via row in front of the can (method under "How positions were measured"). The 14 x 9 mm is
stated only in words, as the keep-out area: in the antenna part's facts and body, in the antenna watch-out
and in `modelNote`. Which copper in the photo is the radiating element (the bare area between the holes, the lighter
copper area behind it, or both) no source says; the drawn area is "the antenna's place", not its trace.

**Needs the coordinator's sign-off.** This overrides the size in the recipe's decision ("`antenna`, flat, 14 x 9 mm
at the +x edge between the holes"; fix round 2, finding 7). Either approve the 7.45 x 8.36 mm area, or correct the
recipe row for all W boards: 14 mm across cannot fit between holes 11.4 mm apart, centre to centre (F188), and the
same holds on the Pico 2 W.

**Not drawn.** Q1 (DMG1012T, the MOSFET GPIO25 switches to connect the VSYS divider to GPIO29): the recipe
draws it only if a watch-out names it, and none does; the VSYS watch-out names GPIO25 and GPIO29 instead.
Figure 14 places it at about x 16.99, y 17.74 mm from the drawing's upper-left corner (outline x 203.10 to
216.11 pt, y 300.52 to 313.70 pt, legs included; not converted, since it is not drawn), a SOT-523 outline
about 1.8 x 1.8 mm with one leg toward USB and two toward the antenna (the photo agrees). Had it been
drawn, `chip-soic` would draw a 1.8 x 1.8 mm part with five legs, not three (its three-leg form needs `d`
under 0.9 of `w`): noted for the coordinator. Also not drawn: the passives, the RF filter FL1 and the radio's
crystal X2 under the can, and the underside test pads TP1 to TP6 (recipe decision).

## Estimates and readings that are not printed values

1. **L1 height, 1.2 mm: estimate.** No Pico W document gives L1 a part number (research `leftOut[6]`), so
   no maker's file gives its height. 1.2 mm is the height of the Pico's inductor in `Pico-R3.step`
   (`PICO_BOURNS.STEP`, SRN2512-2R2M), a different part with the same 2.5 x 2.0 mm outline.
2. **Corner radius 0.5 mm:** measured on Figure 14's outline arcs. No source prints it.
3. **Antenna area, 7.45 x 8.36 mm at (21.775, -0.06): measured from the Figure 1 photo**, scaled by the
   dimensioned mounting holes, about ±0.15 mm. It stands for the antenna's place between the far holes, not
   its copper trace, which no file gives (see "Antenna area").
4. **U3 height, 0.6 mm: estimate.** Read from `PICO_WINBOND.STEP` in `Pico-R3.step`, whose part number no
   page source gives (see "U3 height"). U3's 2 x 3 mm size and its position come from Figure 14. `modelNote`
   says the flash chip's and the inductor's heights are estimates, and no longer names `Pico-R3.step`.
5. **U2 `rot` 270** is read from the photo's silk dot and Figure 14's notch; likely, not certain.
6. **U1 printed text direction**: drawn along x, real along z (see "Turns and marks").
7. **Pin positions**: none estimated. All 43 come from printed dimensions through `table.py`.
8. **Heights**: all from `PicoW.stp` except L1 (item 1) and U3 (item 4), which are estimates. The antenna
   has none (`h` 0; the builder ignores it).

## Mirror check

Not rendered by the site: the task forbids building it, so `npm run board:check` and its screenshots were
not run. `board.json` was drawn with a throwaway matplotlib script in the scratch folder (-x at the top, +z
on the left, each pad labelled with its number counted from `firstNumber` and its name) and compared with
Figures 2, 4 and 14 and the Figure 1 photo: 1 GP0 top left, 20 GP15 bottom left, 21 GP16 bottom right, 40
VBUS top right; USB at the top; the LED left of the USB socket and BOOTSEL below it on the left (F136); D1
on the right beside pin 39, where the photo prints "39"; the debug pads SWCLK, GND, SWDIO left to right
below the RP2040 and right of centre, SWCLK nearest the pin 1 to 20 row (F67, Figure 7); the shield can and
the antenna at the far end. All match. Redrawn after fix round 1: the antenna now sits between the two far
holes and clear of the shield can, and nothing else moved. The screenshot mirror check is still to do when
the coordinator runs `board:check`.

## Pin decisions

- **Names** follow Figure 2. `printed` is set only where the underside print in this board's own Figure 1
  differs from the name (research `notesForBuilder[0]`, recipe Answer 6): GP26_A0, GP27_A1, GP28_A2, and 3V3
  on pin 36 (named 3V3(OUT)). The top prints only 1, 2 and 39 (F70), which `pinIntro` says.
- **Categories.** GP26 to GP28 are `digital` with `analog-in` (their pin-table names are GPIO names). RUN,
  3V3_EN and ADC_VREF are `control`; AGND, the seven GND pins and the debug GND are `ground`; 3V3(OUT), VSYS
  and VBUS are `power`; SWCLK and SWDIO are `bus` with bus kind `debug`.
- **Buses.** `default: true` only on the C/C++ SDK defaults in `pico_w.h` (F105 to F107): UART0 TX GP0, RX
  GP1; I2C0 SDA GP4, SCL GP5; SPI0 RX GP16, CSn GP17, SCK GP18, TX GP19. SPI TX is labelled MOSI and RX
  MISO (F104); `pinIntro` says that holds when the Pico W runs the bus. SWCLK and SWDIO carry `default:
  true` on their `debug` role, as on the Pico page: Serial Wire Debug is their only job.
- **MicroPython's default bus pins are not stated on the page.** The research (F109, `conflictsBetweenSources[14]`,
  `notesForBuilder[3]`) says MicroPython's `I2C(0)` and `SPI(0)` use GP8/GP9 and GP4/GP6/GP7. Its quote is
  the MicroPython guide's tables (built 2024-12-04), and the Pico page's reviewer found that MicroPython
  itself has taken its defaults from the SDK board header since 2022, a source the page cannot cite. So, as
  on the Pico page, `pinIntro` says the marked defaults are the C/C++ SDK's and tells the reader to give the
  pins in MicroPython, and the conflict entry says what the guide shows, with its build date.
- **Functions** are RP2040 Table 2 columns F1 to F9 exactly (F74 to F99), plus ADC0 to ADC2 on GP26 to GP28
  (F100), copied by script.
- **Tags.** `pwm` on all 26 GPIOs, `analog-in` on GP26 to GP28. No `interrupt` tag: every GPIO can
  interrupt (F103), and `pinIntro` says so once. No pin is `5v-tolerant` or `input-only`. No tag is
  `limited`, so there is no `tagFootnote`.
- **Warnings** (all Careful) on the pins the recipe names: RUN, GP26, GP27, GP28, AGND, ADC_VREF, 3V3_EN,
  VBUS. Each is one sentence with its catch. RUN's internal pull-up moved to its note. AGND's warning is
  F132's first sentence, that it is the ground reference for the analog pins, and its note carries the analog
  ground plane and when it may join digital ground (F132). ADC_VREF's warning gives the catch: the pin is
  fed from 3.3 V through R7, 200 Ω (F178, F131; the 200 Ω follows the schematic, `conflictsBetweenSources[11]`),
  and the datasheet's two ways to fit a better reference are a 3.0 V shunt reference such as the LM4040 to
  ground, which limits readings to 0 V to 3.0 V (`alsoWorthKnowing[5]`, datasheet section 3.3), or removing
  R7 and feeding the pin from a separate voltage (F219). Its note gives the qualification at 3.0 V and 3.3 V,
  working down to about 2 V (F219), and the RP2040's 3.63 V maximum with the 2.97 V caveat (F155). The
  RP2040's 1.62 V minimum is not on the page (see "Left out"). No "read at reset" warning: the boot ROM
  reads only the flash chip-select (F120, `leftOut[4]`).
- **`type`** is left out on SWCLK and SWDIO, as on the Pico page.
- **`sharedWith`**: VBUS with the USB socket, the power diode and the wireless chip (VBUS reaches WL_GPIO2
  through R10, F177); VSYS with the power diode, the regulator and the RP2040 (VSYS reaches GPIO29, ADC3,
  through R5 and Q1, F175); ADC_VREF with the RP2040 (it feeds ADC_AVDD through R9, F178); 3V3(OUT) and
  3V3_EN with the regulator. The RP2040 part lists VSYS and ADC_VREF in its `pins` to match, as the wireless
  chip part lists VBUS. No header GPIO is wired to a part on the board other than the RP2040 itself.
- **GPIO23, GPIO24, GPIO25, GPIO29** (recipe Answer 2) are in the RP2040 part, the wireless chip part, the
  LED part, `pinIntro` and the "LED is not on GPIO25" watch-out, never in the pin list. None of the Pico's
  text for them (SMPS mode, VBUS sense, LED) is used.

## Left out

- What happens to a pin above the absolute maximum rating (on the Pico page, "can damage the chip for
  good", from the RP2040 datasheet sentence above Table 643): `research.json` has no fact for that
  sentence. The 3.3 V watch-out says no GPIO pin takes 5 V and gives the 3.8 V absolute maximum (both from
  F145, cited `{rp2040-datasheet}`). It does not say what exceeding the rating does. A fact for RP2040
  datasheet 5.5.3.1 (printed p. 590), added to `research.json` by a researcher, would let the page say it.
  This builder may not change the research file. Raised again in fix round 2 (finding 5): **a research gap
  for the coordinator to close.** With that fact, the `signals-3v3` watch-out would end like the Pico page's,
  "A voltage beyond the RP2040's absolute maximum ratings, such as 5 V on any GPIO pin, can damage the chip
  for good {rp2040-datasheet}".
- "Ground analog sensors at AGND" (fix round 2, finding 2): the builder's own advice. F132 says only that AGND
  is the ground reference for GPIO26 to 29, with its own analog ground plane, and that it may join digital
  ground when the ADC is unused or its accuracy does not matter. The warning now says the first; the note
  says the rest.
- "An external reference on ADC_VREF sets the top of the analog range" (fix round 2, finding 1): no research
  fact says it for ADC_VREF. F154 gives the ADC range as 0 V to ADC_AVDD, a chip pin that ADC_VREF reaches
  through R9 (F178), and the sentence left out the catch that the pin is already fed from 3.3 V. The page now
  gives only the datasheet's two ways (`alsoWorthKnowing[5]`, F219) and the LM4040's 0 V to 3.0 V range.
- That the Pico's `PICO_WINBOND.STEP` solid is the same part, W25Q16JVUXIQ, as the Pico W's U3 (fix round 2,
  finding 3). The solid's name has no part number; the link rests on the Pico's bill of materials
  (`alsoWorthKnowing[27]`), which the page does not cite. `modelNote` no longer names `Pico-R3.step` or makes
  the claim, and calls U3's height an estimate.
- The size of SW1 (BOOTSEL) and of U2 (the regulator) as page facts. The first build printed "4.25 × 3.2
  mm" and "4 × 3 mm" citing `{picow-step}`. No research fact gives either size (F196 and F197 give only
  centres and SW1's height), so both facts are removed. The shapes still use the STEP boxes from `step.py`.
  The BOOTSEL part's fact is now its schematic designator, SW1 (F172). (The Pico page gives the same switch
  as 4.2 × 3.4 mm from the Pico's bill of materials, a source this page does not use for SW1.)
- The RP2040's 1.62 V minimum for the ADC supply (F155). On its own it reads as "any reference from 1.62 V
  is fine". The board datasheet says the ADC is qualified only at 3.0 V and 3.3 V and should work down to
  about 2 V (F219), and the RP2040 datasheet says performance suffers below 2.97 V (F155). The page gives
  those, plus the 3.63 V maximum.
- "Fits a breadboard" in words: no fact says it. The `breadboard` filter stays, as on the Pico page; it
  rests on the 2.54 mm pitch and the 17.78 mm row spacing (F186, F187).
- Q1, the passives, FL1, X2 and the test pads: see "Not drawn".
- Current per GPIO pin: Raspberry Pi gives none; the drive row says "Not specified by Raspberry Pi"
  (`leftOut[0]`).
- Absolute maximum voltages of VBUS, VSYS and 3V3_EN: none given; the row says "Not specified by Raspberry
  Pi" (`leftOut[1]`).
- How much current VBUS can deliver to other circuits, and the board's current draw with or without Wi-Fi:
  no source opened states them (`leftOut[2]`, `[3]`).
- Part numbers of D2 (the LED), L1 and X1: the schematic gives none (`leftOut[5]` to `[7]`). The STEP's
  model names (AVAGO_QSM, XTAL320X250X100) are not used, as the recipe says.
- The regulator's maker: no Pico W document names it (`leftOut[8]`). Makers of J1, D1, SW1 and Q1 appear only
  in the non-wireless Pico's bill of materials (`alsoWorthKnowing[27]`); not used, to keep every part fact
  on a Pico W document. Package names taken from STEP model names (RT-WDFN-14AL, SOD123FL) are not used
  either.
- Wi-Fi range, transmit power and data rate: no board document gives them (`leftOut[10]`).
- Board revisions before Rev3: no source describes them (`leftOut[11]`).
- The debug pad hole diameter: not dimensioned (`leftOut[12]`). The `holes` style draws its own.
- "No reset button" in words: no source says it (`leftOut[15]`). The BOOTSEL part says only "To reset the
  RP2040, connect RUN to ground" (F133).
- Arduino pin numbers: Raspberry Pi publishes no Arduino core (recipe decision, `leftOut[14]`).
- Order codes as aliases: the portal lists two codes without saying which is which (F6); they appear once, in
  `features`.
- The product brief's handling warnings (non-conductive surface, hold by the corners while powered, F217):
  sourced, but the six watch-outs went to pins and parts a beginner wires up. Could replace the antenna
  watch-out if the coordinator prefers.
- The RP2040 revision in the photo (RP2-B2, F200) and the SDK's dropped B0/B1 support (F201): not needed on
  the page.

## Known but not shown on the page

From `research.json` (`alsoWorthKnowing` and facts not used), all sourced there: the test points TP1 to TP6
and TP6's use for USB mode; joining VSYS and VBUS on USB-only power; driving WL_GPIO1 high for less ADC
noise; PWM mode under heavy load; the LM4040's 1.5 mA current draw (the LM4040 itself and removing R7
are now on the page, in the ADC_VREF warning); the ADC's built-in offset of about 30 mV from the 200 Ω filter
(F140, on the page until fix round 2, when the ADC_VREF note made room for F219's qualification limit);
`machine.ADC(4)` for the temperature sensor; the ADC's 8.7 effective
bits and erratum RP2040-E11 (F218); soldering the board flat as a module; one 0.1 inch wider than a 40-pin
DIP; SWD loading code without buttons; USB boot code in ROM; the 1.1 V core regulator; 125 MHz SDK default
and 200 MHz at 1.15 V (F204, F205); the UART REPL off by default; fixed radio SPI pins; `PICO_BOARD=pico_w`;
the wireless libraries' free commercial licence; the same layout as the Pico 2 W; the 480-unit reels;
launch prices and EANs; ESD and junction temperature ratings (F146, F160).

## Conflicts between sources

The research file lists 22. The page shows ten: default I2C and SPI pins, Wi-Fi standard, VSYS range,
voltage on an unpowered pin, highest voltage on GP26 to GP28, GPIOs used inside the board, crystal part
number, Micro-USB port part number, debug pads (with Figure 6, the paste stencil, named against Figures 3 and
5), and how long the board will be made. Its two dates can both be true, so the entry says so. The page states
the datasheet's January 2028 in `features`, so "this page gives January 2028" refers to something on the page.

- **Voltage on an unpowered pin** names the header pins GP0 to GP22 and "the debug pads", the page's names for
  them (fix round 2, finding 9). The datasheet's own words are GPIO0 to GPIO25 and the debug pins (F139); GPIO23
  to 25 are not on the edge of this board.
- **Highest voltage on GP26 to GP28** is new in fix round 2 (finding 6). It is not one of the 22 in
  `conflictsBetweenSources`; it comes from facts F138 (the board datasheet: IOVDD plus about 300 mV) and F145
  (RP2040 Table 643, "Absolute maximum ratings for digital IO": IOVDD plus 0.5 V, 3.8 V at 3.3 V). F100 and
  F124 (Table 636) type GPIO26 to 28 as "Digital IO / Analogue", so Table 643 covers them. The limits row keeps
  the safer 3.6 V (README rule 3).

Not shown:

- Design-file licence: the datasheet excludes the antenna, the documentation page does not (README only).
- The schematic PDF the datasheet says is in the design-files zip is not there (F210).
- Order codes: the datasheet pairs SCO918/SCO919 (letter O) with Pico W and WH; the portal lists SC0918,
  SC0919 unpaired. The page lists the portal's two.
- ADC_VREF filter: 201 Ω in the text, 200 Ω (R7) in the schematic. The page says 200 Ω.
- Pin 36 is "3V3(OUT)" in the pinout and "3V3" in the list and print; pin 33 is GND and AGND in Figure 2.
- Fritzing descriptions have typos; used for order only.
- Figure 2 shows fewer functions than the RP2040 table; the page uses the table.
- Clock speed: 133 MHz rating, 125 MHz SDK default.
- Board revision naming: Rev3 in the datasheet, R2 and R3-2 in the design file names.
- Temperature: the brief and the datasheet agree for the Pico W (-20 to 70 °C); not a conflict.
- The documentation repository's licence file names CC Attribution 4.0 but reproduces CC BY-SA 4.0.

## Licences of the files read

| Source | Licence |
|---|---|
| Pico W datasheet, RP2040 datasheet, connectivity book, Python SDK book | CC BY-ND 4.0 (each colophon; F206, F207, F211, F212). The Python SDK book's code is BSD-3-Clause. |
| STEP zip `RP-008318-DS`, Fritzing zip `RP-008316-DS` | No licence file inside; covered by the design-file grant in datasheet section 1.1, antenna excluded (F208). |
| Design files zip `RP-008380-DS` | No licence file (F210); same grant. Listed only, not opened. |
| Pico STEP zip `RP-008311-DS`, used only for the U3 height estimate | **Not recorded.** No licence file inside, and no entry in `research.json`. F215 is the `LICENSE.txt` of `RP-008379-DS`, a different zip, so it does not show this one's licence. Measured only, nothing copied, not linked from the page. |
| Product brief `RP-008313-DS`, A4 pinout `RP-008315-DS` | No licence printed (`leftOut[13]`). Linked only. |
| pico-sdk `pico_w.h`, `platform_defs.h` | BSD-3-Clause (F213). |
| `about_pico.adoc` | CC BY-SA 4.0, the licence its repository's `LICENSE.md` reproduces (F214). |
| Product Information Portal category page | An index; no licence. |

Sources in `research.json` that the page does not cite: `picow-design-files`, `picow-fritzing`,
`pico-sdk-platform-defs`, `pico-design-files`, `docs-licence`, `pico-sdk-licence`.

## Fix round 1 (2026-11-25)

What changed for each review finding. All text changes were made in `make_board.py`, and `board.json` was
regenerated from it. A field-by-field diff against the first build shows only these changes.

1. **Antenna shape (wrong).** It is now 7.45 x 8.36 mm at (21.775, -0.06), between the far holes' rings and
   short of the can, measured from the Figure 1 photo through `table.py` (see "Antenna area, measured from
   the Figure 1 photo"). It was the 14 x 9 mm keep-out, through both holes and under the can. `modelNote`
   says how the antenna is drawn.
2. **ADC_VREF warning (wrong).** It is now one sentence from F219 and F131: a reference here sets the top of
   the range; the ADC is qualified only at 3.0 V and 3.3 V and should work down to about 2 V. The note gives
   the 3.63 V maximum with F155's 2.97 V caveat. The 1.62 V minimum is left out. *Replaced in fix round 2, item 1.*
3. **BOOTSEL "Size" (unsupported).** Removed; replaced by "On the schematic: SW1" (F172).
4. **Regulator "Size" (unsupported).** Removed.
5. **modelNote, flash chip.** It now says the flash chip's size and height come from the non-wireless Pico's
   3D model, `Pico-R3.step`, which has a flash chip with the same part number. No citation: the file is not
   a research source. *Replaced in fix round 2, item 3.*
6. **3.3 V watch-out.** "No GPIO pin takes 5 V" now cites `{rp2040-datasheet}` (F145), and the rating is
   given as 3.8 V. What happens above the rating is still not stated: no research fact (see "Left out").
7. **Antenna watch-out.** It now opens "Keep the 14 × 9 mm area at the far end of the board clear".
8. **Lifetime conflict.** It now says both dates can be true but differ. The page states January 2028 in
   `features`.
9. **Debug pads conflict.** It now names Figures 3 and 5, and adds Figure 6 (paste stencil), which draws
   the pads on the far edge (research `conflictsBetweenSources[10]`).
10. **Radio body.** SPI runs on GPIO24, GPIO25 and GPIO29; GPIO23 switches the chip on (F110, F114).
11. **AGND warning.** It is now the catch, "ground analog sensors here" (F132). The analog ground plane
    moved to the note, which says it runs under the analog signals, as the source does. *Replaced in fix
    round 2, item 2.*
12. **Voice.** A citation now follows each fact sentence in the summary, the stop-pins watch-out and the
    BOOTSEL body (split into its two sources). The same fix went into every other field where one key closed
    two or more fact sentences: pin notes, `pinIntro`'s first sentence, part summaries and bodies, `tryIt`,
    the limits notes, the UART0 sentence of the I2C conflict. Only keys were added there; no wording changed.
    RUN's warning is one sentence, with its pull-up moved to the note. VBUS's warning has a verb ("It carries
    5 V ..."). Sentences that state the page's own choice ("This page follows ...") carry no key.

## Fix round 2 (2026-11-25)

All changes again went into `make_board.py`, and `board.json` was regenerated from it. A field-by-field
diff against the round 1 file shows only the changes below (the conflict list shifts by one where the new
entry was inserted).

1. **ADC_VREF warning (unsupported).** "An external reference connected here sets the top of the analog
   range" is gone (see "Left out"). The warning now gives the catch and the datasheet's two ways: "It is fed
   from the 3.3 V supply through a 200 Ω resistor, R7: for a better reference, the datasheet suggests a 3.0 V
   shunt reference (a part that holds a voltage steady), such as the LM4040, from this pin to ground, which
   limits readings to 0 V to 3.0 V, or removing R7 and feeding the pin from a separate voltage" (F178, F131,
   `alsoWorthKnowing[5]`, F219; all `{picow-datasheet}`). F219's qualification limit moved to the note, which
   keeps F155's 3.63 V and 2.97 V. The 30 mV offset (F140) left the note, so the R7 fact is not repeated and
   the note stays at two sentences; it is listed under "Known but not shown".
2. **AGND warning (unsupported).** "so ground analog sensors here" is removed. The warning is now "It is the
   ground reference for the analog pins GP26 to GP28" (F132). The note is unchanged.
3. **modelNote (unsupported).** The claim that `Pico-R3.step` has a flash chip with the same part number is
   removed, and the file is no longer named. The flash chip and the inductor are "placed and sized from the
   datasheet's component drawing" (Figure 14 gives U3's 3.0 x 2.0 mm outline and L1's 2.5 x 2.0 mm), and
   "their heights are estimates". The README now labels U3's 0.6 mm as an estimate (item 4 of the estimates).
4. **VSYS on ADC3 (polish).** The watch-out now says "VSYS divided by 3, on analog channel 3 (ADC3)", the
   RP2040 part's own wording (F110, F176).
5. **What happens above the rating (polish, research gap).** Not changed: still no research fact. Flagged
   for the coordinator under "Left out".
6. **GP26 to GP28 maximum (polish).** New conflict entry "Highest voltage on GP26 to GP28" gives the RP2040's
   3.8 V for these pins against the board datasheet's IOVDD plus about 300 mV. The limits row is unchanged.
7. **Antenna size (polish, sign-off).** Not changed. "Antenna area" now asks the coordinator to approve the
   measured 7.45 x 8.36 mm or correct the recipe row for all W boards.
8. **sharedWith (polish).** VSYS adds `rp2040` (R5 and Q1 to GPIO29, F175). ADC_VREF gets `sharedWith:
   ["rp2040"]` (R9 to ADC_AVDD, F178). The RP2040 part gains `pins: ["vsys", "adc-vref"]`.
9. **Unpowered pin conflict (polish).** It names GP0 to GP22 and "the debug pads", as the limits row does.
10. **Pico STEP zip licence (polish, README).** Both rows now say the licence is not recorded: no file in
    the zip, no research entry, and F215 belongs to `RP-008379-DS`.

## Validator

`npm run board:validate -- raspberry-pi-pico-w --dir wip/boards/raspberry-pi-pico-w` prints
`raspberry-pi-pico-w: OK. pins 43, headers 3, parts 11, shapes 11, sources 10, watch-outs 6, limit rows 18`.
