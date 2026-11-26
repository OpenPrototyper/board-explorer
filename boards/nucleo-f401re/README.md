# NUCLEO-F401RE: build notes

`board.json` in this folder is the board's page data, and `research.json` holds every source and
fact with its quote (written by the research pass and not changed here). These notes record how
the geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: NUCLEO-F401RE as sold, board revision MB1136-F401RE-C04 (UM1724 Rev 17, Tables 34 and 35;
coordinator ruling 1), with the solder bridges as shipped (C-04 bill of materials, ruling 4). All
fitted headers are drawn: the four ARDUINO strips CN5, CN6, CN8, CN9 (female), the two 2 × 19 ST
morpho headers CN7, CN10 (male, pins on both faces) and the 6-way SWD connector CN4 (female, per the
BOM; ruling 6). The board is one outline that includes the ST-LINK part (recipe answer 4); the
snap-off line is the row of four slots across the board between CN4/CN1 and B1/B2 (research F171,
UM1724 Section 7.3 "Pre-cut PCB"). The page says the ST-LINK part can be cut off; the slots are not
drawn, because the outline format has no way to show them.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (ST-LINK and USB end negative, bottom tab positive), `z` across it (CN7 side
positive, CN10 side negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. The owner downloaded ST's files by hand to
`~/.cache/board-explorer-scratch/nucleo/` (st.com refuses scripted requests, recipe
Pitfall 5). This build copied only the pick-and-place table into its scratch folder
(`~/.cache/board-explorer-scratch/build/nucleo-f401re/downloads/1/`) and read numbers
from it there.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Pick_Place_for_MB1136.csv` (179 lines, sha256 4d3aa876c08e7a3a53e6fce92e1495cbc9b77fcdb299050b8ff0c9bbbcabccbd), in `mb1136_manufacturing.zip` > `MB1136C/Gerber/` | https://www.st.com/en/evaluation-tools/nucleo-f401re.html (CAD Resources tab, board manufacturing specifications) | Part centres (Mid X/Y), pad-1 points (Ref X/Y for headers, Pad X/Y for chips), layer | ST Open Platform License Agreement, https://www.st.com/opla (readme.txt in the zip; ruling 9). Numbers only. |
| UM1724 Rev 17 (user manual), Figure 1 p. 1, Figure 5 p. 16 | https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf | Figure 5: outline size, mounting holes, mirror check, part outlines (CN1 reaching just past the top edge, orientation of CN2, CN3, JP1, JP5, JP6, X1, X2, U3). Figure 1: board colour (white). Both rendered and looked at, not copied | UM1724 grants no licence and points to the Evaluation Product License Agreement, https://www.st.com/epla (research F166; ruling 9). Linked, not copied. |
| STM32F401xD/xE datasheet DS10086 Rev 5, Table 82 | https://www.st.com/en/microcontrollers-microprocessors/stm32f401re.html | LQFP64 body 10 × 10 mm, height 1.60 mm at most (research F156) | ST copyright, no open licence. Marked "preliminary data"; cited anyway (ruling 10). |
| MB1136 C-04 bill of materials | https://www.st.com/en/evaluation-tools/nucleo-f401re.html (CAD Resources tab) | Package and size words used for shapes: 6*6 buttons, 3.2 mm x 2.8 mm LD1, 0603 LEDs, QFP48 7X7, DFN6(3X3), SOT-223, SOT-23-5L, pin lengths 11.6 and 18.5 mm (research F139 to F155, F206) | OPLA (ruling 9). |

The drill drawing and Gerber edge strokes were read by the research pass only (facts F160 to F162,
F171 to F176); this build did not reopen them. It typed their published numbers (research F172 and
F175) into small CSV files and ran them through the same tool, as below. The GitHub sources
(stm32duino, STM32_open_pin_data, the Nucleo BSP) are BSD-3-Clause or BSD-style (research F167 to
F169); their quotes are in `research.json`.

## How positions were read

All commands were run from the repository root on 2026-11-25. `S` is
`~/.cache/board-explorer-scratch/build/nucleo-f401re`.

```
python3 -I tools/positions/table.py $S/downloads/1/Pick_Place_for_MB1136.csv --unit mil --board 2754 3247 --origin -427 -198 --top up
python3 -I tools/positions/table.py $S/out/ref.csv     --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
python3 -I tools/positions/table.py $S/out/pad.csv     --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
python3 -I tools/positions/table.py $S/out/outline.csv --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
python3 -I tools/positions/table.py $S/out/holes.csv   --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
```

- The first run gives part centres (Mid X/Y), per coordinator ruling 2.
- `ref.csv` is a copy of the table that keeps Designator, Ref X, Ref Y, Layer and Footprint, so the
  tool reads Ref X/Y (pad 1 of each header) as the position (ruling 11). Made by
  `$S/scripts/refcsv.py`.
- `pad.csv` does the same with Pad X/Y, the pad-1 point of every part. It was used only to find
  which corner of each chip carries pin 1, for `rot`. Made by `$S/scripts/padcsv.py`. Pad X/Y is
  pad 1: for CN7 and the other headers it equals Ref X/Y, and for CN1 it falls on the end contact
  of the five-contact row.
- `outline.csv` holds the eight edge corners of research F172 (mil, file frame) and `holes.csv` the
  three drill centres of research F175.

`--top up` puts the ST-LINK end, where the USB socket is, at the top of the flat drawing (recipe
answer 2). Warnings: the pick-and-place run prints one, "4 of 176 parts have their centre outside
the --board box (Designator4, Designator2, Designator1, Designator22)". Those four rows are logos,
not parts, and none is used (research notes). The other runs print no warnings.

Every number this build printed equals the research facts F172 and F175 to F205 to the last digit.

**Mirror check.** The tool puts CN1 at x −37.09 (top) and z −12.06 (right of centre), CN7 at
z +31.75/+29.21 (left), CN10 at z −29.21/−31.75 (right), B1 on the left and B2 on the right, the
bottom tab at +x. CN7 pin 1 is at the top of its outer column, CN10 pin 1 at the top of its inner
column, CN6 and CN8 pin 1 at their top ends, and CN5 pin 1 (D8) and CN9 pin 1 (D0) at their bottom
ends. All of this matches UM1724 Figure 5 (square pin-1 pads, silkscreen) and Figure 1.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 82.50 × 70.00 mm | UM1724 Figure 5 (ruling 2) | Printed dimension |
| Outline | 8-point polygon, sharp corners, bottom tab 2.007 mm deep | Research F172 through `table.py` (ruling 11) | Exact to the file; the 2 mm corner rounding of the Gerber edge is not drawn |
| Outline box | 82.474 × 69.952 mm | The Gerber edge, so the polygon sits about 0.02 mm inside the 82.50 × 70.00 size | See "Board size" conflict |
| Thickness | 1.6 mm | No ST document read states it (research leftOut) | **Estimate** (README rule) |
| Mounting holes | (−13.322, 24.130), (−12.052, −24.130), (38.748, −8.890), 3.2 mm | Drill drawing through `table.py` (F175); Figure 5 dimensions agree to 0.01 mm (F174) | Exact |
| Colour | White mask `#E6E8EC`, silk `#14213D` | UM1724 Figure 1 photo of the MB1136 ("Picture is not contractual") | Clear in the photo |

## Headers

Each header is placed from its pad 1 (Ref X/Y through `table.py`) at 2.54 mm pitch; the centre
(Mid X/Y) was used as a check: centre = pad 1 + (pins/2 − 0.5) × 2.54 for one row, and pad 1 +
9 × 2.54 along x and half a row across for the morpho headers. All seven agree to 0.001 mm.

| Header | Pad 1 | Centre (tool) | Direction | Style | Pins |
|---|---|---|---|---|---|
| CN6 | (0.648, 24.130) | (9.538, 24.130) | step +1 | `female-up` | 8 |
| CN8 | (23.508, 24.130) | (29.858, 24.130) | step +1 | `female-up` | 6 |
| CN5 | (14.364, −24.130) | (2.934, −24.130) | step −1 | `female-up` | 10 |
| CN9 | (36.208, −24.130) | (27.318, −24.130) | step −1 | `female-up` | 8 |
| CN7 | (−9.512, 31.750) | (13.348, 30.480) | step +1, rowStep −1, zigzag | `male-both` | 38 |
| CN10 | (−9.512, −29.210) | (13.348, −30.480) | step +1, rowStep −1, zigzag | `male-both` | 38 |
| CN4 | (−32.372, 26.670) | (−26.022, 26.670) | step +1 | `female-up` | 6 |

Zigzag order (pin 2 across from pin 1) is from UM1724 Table 29's odd and even columns and
Figure 17 (research F32). Header heights are drawn by the viewer's header builders; the BOM gives
8.5 mm female headers and 18.5 mm morpho pins (6 + 2.5 + 10 mm, direction not stated).

## Parts

Centres are (x, z), the centre of each part's footprint as the pick-and-place gives it (Mid X/Y),
not a placement origin. Sizes are w along x, d along z, h up, before `rot`.

| Part | Designator | Centre | Shape, size w × d × h, rot | How the size was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` | U5 STM32F401RET6 | 17.158, 2.540 | `chip-leaded` 10 × 10 × 1.6, rot 270 | Body 10 × 10 mm and 1.60 mm max from the datasheet, Table 82. Pad 1 is at (+5.90, +3.75) from the centre, so the pin-1 corner is +x, +z, which `rot` 270 gives | Position exact; size from datasheet |
| `st-link` | U2 STM32F103CBT6 | −26.022, 0.000 | `chip-leaded` 7 × 7 × 1.6, rot 0 | 7 × 7 from the BOM footprint "QFP48 7X7". Pad 1 at (−2.75, +4.25): pin-1 corner −x, +z. **Height 1.6 mm is an estimate** | Position exact |
| `usb` | CN1 | −37.092, −12.062 | `usb-mini` 9.0 × 7.7 × 4.0, rot 180, overhang | Opening toward −x (the top edge; signal pads at +3.0 mm in x). **Size and height are estimates** (the BOM gives the part number only). With 9.0 mm depth the front reaches 0.35 mm past the edge; Figure 5 also draws CN1 reaching just past the top edge, so `overhang` is set | Position exact; size estimate |
| `user-button` | B1 | −12.052, 8.255 | `button` 6 × 6 × 5.0 | 6 × 6 from the BOM ("6*6"). **Height 5.0 mm is an estimate** | Position exact |
| `reset-button` | B2 | −12.052, −8.255 | `button` 6 × 6 × 5.0 | Same as B1. **Height estimate** | Position exact |
| `ld2` | LD2 | 1.918, −9.525 | `led` 1.6 × 0.8 × 0.6 | 0603 from the BOM; long side along x (pads 0.7 mm apart in x). **Height 0.6 mm is an estimate** | Position exact |
| `ld3` | LD3 | 3.188, 12.256 | `led` 1.6 × 0.8 × 0.6 | As LD2. **Height estimate** | Position exact |
| `ld1` | LD1 | −34.912, −25.400 | `led` 3.2 × 2.8 × 1.1 | 3.2 × 2.8 mm from the BOM. **Which way the 3.2 mm side runs and the 1.1 mm height are estimates** | Position exact |
| `lse-crystal` | X2 | 32.398, 14.605 | `crystal-smd` 3.8 × 8.0 × 2.5 | **Size estimated** from the footprint name XTAL_4SM_8X3R8 (8 × 3.8); long side along z because its pads are 2.75 mm either side of centre in z. **Height 2.5 mm is an estimate** | Position exact |
| `st-link-crystal` | X1 | −24.743, 9.520 | `crystal` 10.0 × 4.65 × 3.5 | Through-hole, pads 2.54 mm either side of centre in x. **Size and height are estimates** (the BOM gives the part number only); 10.0 mm long, not the usual 11.0, so it stays clear of the second CN2 jumper (fix round 1) | Position exact |
| `reg-5v` | U3 LD1117S50TR | −4.432, 5.715 | `regulator` 7.0 × 6.2 × 1.8, rot 90 | SOT-223 (BOM). Pad 1 at (−2.36, +3.18): the three leads are on the +z side and the tab on −z; `regulator` draws its legs at its front (+x at rot 0), so rot 90 turns them to +z, with `w` 7.0 front to back and `d` 6.2 across (fix round 2); Figure 5 agrees. **Size and height are estimates** (usual SOT-223, narrowed from 6.5 to 6.2 mm so it stays clear of JP6; fix round 1) | Position exact |
| `reg-3v3` | U4 LD39050PU33R | −1.892, −10.795 | `chip` 3 × 3 × 0.9, rot 180 | DFN6 3 × 3 from the BOM; `chip` per ruling 7. Pad 1 at (+0.95, −1.30): pin-1 corner +x, −z. **Height 0.9 mm is an estimate** | Position exact |
| `reg-st-link` | U1 LD3985M33R | −24.752, −16.510 | `regulator` 2.8 × 2.9 × 1.1, rot 180 | SOT-23-5 (BOM), drawn as `regulator` per ruling 7. Pad 1 at (−1.35, −0.95): the three-lead side faces −x; `regulator` draws its legs at its front (+x at rot 0), so rot 180 turns them to −x (fix round 2). `w` 2.8 runs across the leads, `d` 2.9 along them. **Size and height are estimates** | Position exact |
| `cn2` | CN2 | −34.912, 12.700 | two `jumper` 5.08 × 2.54 × 11.6, at x −37.452 and −32.372 | Pins along x from pad 1 at −38.722 (ref point). UM1724 says "Both CN2 jumpers ON"; **pairing the caps on pins 1-2 and 3-4 is an assumption**. **h 11.6 mm is the BOM's total pin length (ruling 7); part of each pin is below the board, so the drawn height is an overstatement, an estimate** (the BOM gives no split) | Position exact |
| `jp5` | JP5 | −6.337, −10.795 | `box` 2.54 × 7.62 × 11.6 | Three pins along z from pad 1 at z −13.335. **h 11.6 mm is the BOM's total pin length (ruling 7), part of it below the board: an overstatement, an estimate** | Position exact |
| `jp6` | JP6 | 0.013, 0.635 | `jumper` 2.54 × 5.08 × 11.6 | Two pins along z, cap on (UM1724, default). **h 11.6 mm is the BOM's total pin length (ruling 7), part of it below the board: an overstatement, an estimate** | Position exact |
| `jp1` | JP1 | −38.722, 0.635 | `box` 2.54 × 5.08 × 11.6 | Two pins along z, no cap as shipped. **h 11.6 mm is the BOM's total pin length (ruling 7), part of it below the board: an overstatement, an estimate** | Position exact |
| `cn3` | CN3 | −20.307, 22.860 | `box` 5.08 × 2.54 × 11.6 | Two pins along x. **h 11.6 mm is the BOM's total pin length (ruling 7), part of it below the board: an overstatement, an estimate** | Position exact |
| `spare-jumpers` | CN11, CN12 | −36.182, ∓31.750 | two `jumper` 5.08 × 2.54 × 12.5 | Two pins along x each, each holding a spare jumper (UM1724). The BOM gives 18.5 mm pins split 6 + 2.5 + 10 mm with no direction; **h 12.5 mm assumes the 10 mm end and the 2.5 mm body are above the board, an estimate** | Position exact |

Why `box` was used:

- `jp5`: a box because JP5 is a three-pin header with one cap, and the shape library's `jumper` is two pins with a cap (recipe Shapes table: "`box`: a three-pin header with a jumper cap").
- `jp1`: a box because JP1 is two bare pins with no cap as shipped, and `jumper` would draw a cap that is not there; the library has no bare pin-header shape.
- `cn3`: a box for the same reason as `jp1`: CN3 is two bare pins for flying wires, with no cap.

Not modelled: T2 (USB power switch), D4 (Schottky diode), T1, the resistors, capacitors and the
64 solder bridges on the bottom side. No watch-out mentions them (README section 4, Parts).

Rotations: the tool prints none, so `rot` was set from the pad-1 points above and the shape
conventions (README section 4). No part is fitted at an angle other than a right angle.

## Choices made here

- **CN10 pin 18** (ruling 3): name `VCAP1`, category `control`, `do-not-use`. The note is ruling
  3's text exactly, and the VCAP1 watch-out uses the same words, so the page says one thing about
  this pin (fix round 2). C26, the only capacitor drawn on that net, is listed as not fitted on the
  C-04 BOM (see the C26 conflict below). UM1724's table prints "-" there; the name is the chip's pin
  name (MCU XML, F66). The schema has no category for a regulator-capacitor pin: `nc` would draw
  "Not connected", which is false, and `power` (used until fix round 2) would colour it like a
  supply pin, which nothing on it is. `control` (reset, boot, reference pins) is the nearest fit
  for a pin that belongs to the chip's own internals, and the do-not-use warning says to leave it
  alone.
- **BOOT0** (fix round 2): no research fact says what BOOT0 high does, so BOOT0 has no Careful
  warning; "held low, a jumper on CN7 5-7 sets it high" (F59) is its note.
- **Aliases** (fix round 2): `MB1136` and `Nucleo-64` are left out, because they name the PCB and
  the family that other boards (NUCLEO-F446RE) share.
- **5 V tolerant row in Recommended** (ruling 8, fix round 1): max 3.3 V from UM1724; the datasheet's
  5.5 V is in the row's note, the 3.3 V watch-out and the "5 V tolerance" conflict.
- **CN4** (fix round 1): every CN4 pin except GND carries a Careful warning that CN4 must stay unused
  while both CN2 jumpers are on (UM1724 7.4.4, research F40).
- **X1** lights no pin: the 8 MHz on PH0 is the ST-LINK chip's MCO output, not X1 (F19), and CN7 29
  is not connected as shipped (F52).
- **Citations of sources without facts**: `open-pin-data-board` is no longer cited or listed (fix
  round 2): its quotes sit only in the notes of F55, F60 and F61, and `um1724` with `bom` already
  back the SWD, SWO and LD2 wiring. `product-page`, `st-opla` and `st-epla` are cited in the
  model note, from their `covers` and `linkNote` entries (ruling 9).
- **Unconnected positions** (answer 1): D0, D1 (CN9), CN10 35 and 37, CN7 25, 27 and 29 are `nc`
  with the port as `name` and the bridge that connects them in the note. D0 and D1 keep `printed`
  (RX/D0, TX/D1) and `code` (D0, D1), as do CN10 35 and 37 (`code` only). CN7 31 (PH1) is
  connected (ruling 5).
- **Positions with no signal** (CN6 1; CN7 9, 10, 11, 26; CN10 10, 36, 38) are `nc`, named `NC`.
- **5 V tolerant** (ruling 8): every connected GPIO position, from datasheet Table 8 (FT on PA0 to
  PA15, PB0 to PB10, PB12 to PB15, PC0 to PC15, PD2, PH0, PH1). Pins with an ADC input, and PH1,
  carry `limited: true`, explained in `tagFootnote`, because FT does not hold in analog or
  oscillator mode (Table 8 note 4). BOOT0 (type B) and NRST positions are not tagged.
- **Buses**: defaults from `pins_arduino.h` (D10 to D15, and the CN10 positions that are the same
  pins). Other I2C, SPI and USART roles from `PeripheralPins.c` go in without `default` (recipe
  step 12), named by instance (`SPI2 SCK`); USART CTS/RTS, USB and SDIO functions stay in
  `functions` only. PA13 and PA14 carry the `debug` bus as default (wired to the ST-LINK); CN4 too.
- **No default serial role** on any header position: `Serial` reaches the computer only (D0 and D1
  are not connected as shipped).
- **`code`**: Arduino names on the ARDUINO rows and on morpho positions that repeat them (answer 3);
  port names elsewhere; never stm32duino's D16 to D51 numbers or its A6 to A15 aliases (Pitfall 4).
- **Wireless filter** is an empty list because the schema needs one; the page states nothing about
  wireless in its text (research leftOut).
- **Facts row "Two 38-pin ST morpho headers"** (F30, F31, UM1724 Table 29) replaces "114 pins"
  (fix round 2): no source states a total, and the count of drawn positions repeats chip pins.

## Estimates, all in one place

Board thickness 1.6 mm; heights of U2 (1.6), CN1 (4.0), B1 and B2 (5.0), LD1 (1.1), LD2 and LD3
(0.6), X1 (3.5), X2 (2.5), U1 (1.1), U3 (1.8), U4 (0.9), CN11/CN12 (12.5), CN2, JP5, JP6, JP1 and CN3 (11.6, the BOM's total pin length, drawn all above the board, so overstated); sizes of CN1 (9.0 ×
7.7), X1 (10.0 × 4.65), X2 (3.8 × 8.0, from the footprint name), U1 (2.8 × 2.9), U3 (7.0 × 6.2);
the orientation of LD1's long side; the CN2 cap pairing. No pin position is estimated.

## Left out

- Board thickness from ST: no ST document read states it (1.6 mm used, estimate).
- Heights of B1, B2, LD1 to LD3, CN1, U1 to U4, X1, X2, jumpers and caps: the BOM gives part
  numbers only; the part makers' datasheets were not opened.
- Current a single 5 V or 3.3 V header pin can carry: ST gives source limits but no connector
  rating. The drive table has the row with "Not specified by ST".
- Whether PH1 (CN7 31) is free as a GPIO while PH0 takes the ST-LINK's clock: no allowed source
  says so. The pin is drawn as connected with no warning.
- Any statement that the board has no radio (no sentence says so).
- LED and button pin-1 orientation; which way up the morpho and CN11/CN12 pins sit.
- Hole diameter and corner radius in UM1724 (Figure 5 prints neither; 3.2 mm from the drill file).
- JP4 and X3: empty footprints (ruling 6).
- The 2 mm rounding of the four board corners and the snap-off slots: the polygon has sharp
  corners (ruling 11) and the format cannot draw slots.
- The pins that start as JTAG pins after reset (PA15, PB3, PB4; datasheet Table 8) get no warning:
  the board's documents do not make it matter (README settled rule on pins read at reset). PB3's
  warning is for its SWO wiring, and D3 / CN10 31 carry a default debug SWO bus entry like PA13
  and PA14 (fix round 3).

- The factory demonstration program (blinks LD2, changes rate when B1 is pressed) and that the
  B1 and B2 caps pull off so a shield does not press them: only unquoted alsoWorthKnowing lines,
  no quoted fact (fix round 2).
- JP1 (fix round 3): the page says, after the research's second reader, that JP1 does not limit
  current; fitted, the board asks the computer for only 100 mA and the user keeps the draw at or
  under it. How the board makes that request is not sourced, so it is not described.
- What BOOT0 high does on this chip (no research fact), so BOOT0 carries no Careful warning.

## Conflicts not shown on the page

The page shows eleven. These from `research.json` are not shown:

- C26 (VCAP1 capacitor): UM1724 Table 35 says C-03 changed it to 4.7 µF, while the C-04 BOMs list it
  as not fitted. Not drawn (a passive).
- Manufacturing files dated 2013 with C-01 era part comments against the C-04 variant: both BOMs say
  PCB revision C, so positions carry over and part numbers come from the C-04 BOM.
- UM1724 revision: Rev 17 is the newest; Rev 23 is the data brief's own revision.
- Mounting holes: Figure 5 dimensions them only from header pins; the drill file fills the two
  undimensioned x positions and agrees with every dimension.
- Solder bridges with no bold default in UM1724 Table 10 take their state from the C-04 BOM.
- PH0 and PH1: the recipe expected both cut off; ST's documents show only PH0 cut off. This is a
  recipe note, not a disagreement between ST sources, so it is not on the page.
- Pick-and-place comments (X2 "N/A", T2, CN1, LD1 footprint) against the C-04 BOM: part numbers
  follow the BOM.

## Known but not shown on the page

From `research.json` alsoWorthKnowing: VBAT is tied to VDD by SB45 (the pin note says so); PB2 is
also BOOT1 (in its functions); PA0 is also WKUP; NRST has an internal pull-up and reaches CN4 pin 5
through SB12 (CN4 pin 5's note); A4 and A5 can carry I2C1 for Uno V1 shields by moving SB46, SB52,
SB51 and SB56; SB12 must be off if CN4 pin 5 is used by another board; ST's Altium project names
parts differently and was not used for positions.

## Coordinator fixes (2026-11-25)

- LD2 and LD3 turned to lie along z, as the pick-and-place pad-1 point gives.
- JP1 summary now says only what UM1724 Table 6 says (300 mA off, 100 mA on, fit it for a USB charger).
