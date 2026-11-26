# SparkFun Pro Micro (DEV-12640, board v13): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, every estimate, the licence of every maker file read, and
what was left out. Pin facts, limits and conflicts come from `research.json` in this folder
(checked on 2026-11-24); nothing on the page comes from memory.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the header rows (USB end negative, crystal end positive), `z` across them (header
JP7, the TXO row, positive; header JP6, the RAW row, negative). Shapes stand on the top face;
`h` is height above it.

## Maker files used for the model

None of these files is copied into the repository. Each was downloaded with a generic client
into its own new, empty folder in the scratch directory, read there, and only numbers were
written down.

| File | Link | What was read | Licence as the file states it |
|---|---|---|---|
| `Hardware/v13/SparkFun_Pro_Micro.brd` (Eagle 7.3 XML, 232,520 bytes) | https://github.com/sparkfun/Pro_Micro/blob/main/Hardware/v13/SparkFun_Pro_Micro.brd (raw: `https://raw.githubusercontent.com/sparkfun/Pro_Micro/main/Hardware/v13/SparkFun_Pro_Micro.brd`) | Outline, holes (none), header pads, every part's placement and footprint, the package outlines of X1, U2, Y1, F1, D2 and the LEDs | Frame and libraries: "Released under the Creative Commons Attribution Share-Alike 3.0 License" (research F124). Repository `LICENSE.md`: hardware CC BY-SA 4.0 (F122). Both named, as the recipe asks. Numbers only, linked, not copied. |
| Board dimensions PNG | https://cdn.sparkfun.com/assets/learn_tutorials/1/2/1/SparkFun_Pro_Micro_Board_Dimensions.png | Not downloaded again: its three figures (0.70, 1.30 and 1.37 in) are quoted in `research.json` (F116) | CC BY-SA 3.0 (F125). |

The other sources the page cites, and their licences (from `research.json`, not re-read):
repository `LICENSE.md` CC BY-SA 4.0 (F122, cited on the page as `repo-licence` for the licence conflict); schematic `Pro_Micro_v13b.pdf` CC BY-SA 4.0 (F123); hookup guide CC BY-SA 4.0 (F127); graphical
datasheet a CC BY-SA badge with no version (F128); Eagle zip v13a CC BY-SA 3.0, the same files
as GitHub (F121, F124); `pins_arduino.h` GNU LGPL 2.1 or later (F126); Microchip's ATmega32U4
and MIC5219 datasheets copyright, no open licence (F129). The page copies none of them.

## Which edge is the top (`--top up`)

SparkFun's graphical datasheet draws the board with the micro-B socket at the top, the TXO to 9
row on the left and the RAW to 10 row on the right (F57). In the board file's own top view the
socket (X1, Eagle y 31.75) is at the top edge and JP7 (Eagle x 1.27) on the left, so the file's
top edge becomes the top of the flat drawing: `--top up` (recipe answer 1, README section 2).

Command, from the repository root:

```
python3 -I tools/positions/eagle.py <scratch>/downloads/1/SparkFun_Pro_Micro.brd --top up
```

Output: size x 33.02, z 17.78; outline the four corners (±16.51, ±8.89); `holes` empty;
`warnings` empty. Anchors from the recipe all hold: 17.78 × 33.02 mm, JP7 at Eagle x 1.27 and
JP6 at x 16.51 (z +7.62 and −7.62 here, 15.24 mm apart), U3 at Eagle (8.89, 13.97), which is
(2.54, 0) here.

**Mirror check, from the tool's numbers** (the coordinator still checks the render): USB socket
at −x, the top; JP7 on +z, the left of the flat drawing, with TXO (pin 12) at the USB end and 9
(pin 1) at the far end; JP6 on −z, the right, with RAW (pin 1) at the USB end. This matches
the graphical datasheet. The red power LED is at the USB end on the JP7 side, the yellow RX LED
at the crystal end on the JP7 side, the green TX LED at the crystal end on the JP6 side, as
`research.json` predicts from the same file.

## Headers

| Header | Origin (pin 1) | Step | Pads from the tool |
|---|---|---|---|
| JP7 | x 15.24, z 7.62 | −1 | pad 1 at x 15.24 to pad 12 at x −12.70, all at z 7.62 |
| JP6 | x −12.70, z −7.62 | +1 | pad 1 at x −12.70 to pad 12 at x 15.24, all at z −7.62 |

Pitch 2.54 mm, read from the pad list. Both rows end 3.81 mm from the USB edge and 1.27 mm
from the crystal edge.

The tool reports both headers with `face: "bottom"`, because Eagle places the two footprints
mirrored (MR90 and MR270, F117). They are through-hole rows of bare plated holes (F31), so the
data draws them as `holes` on the top face; the pad positions are the tool's.

**Pin 1 of JP7 is at the end away from USB.** Recipe Step 5 says SparkFun's pin 1 is at the
USB end. That holds for JP6 only: the schematic's JP7 symbol numbers 9 as pin 1 and TXO as pin
12, and the board file puts JP7 pad 1 at the crystal end (F25, F28). The page follows the board
file (README "Settled": pad 1 is pin 1). Schematic and board file agree, so no source
disagrees and there is no page conflict for it; the recipe line is what differs.

`printed` is left out on every pin: the top silk prints exactly the names in SparkFun's pin
table (F29, F30, notes for builder).

## Parts

Centres are (x, z), from the tool unless a row says otherwise. Sizes are w along x, d along z
and h up, before turning.

| Part | Designator | Centre | Size w × d × h | `rot` | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| `mcu` (`chip`) | U3, ATMEGA32U4, `QFN-44-NOPAD_1:1-OUTFAKES` | 2.54, 0 | 7.0 × 7.0 × 0.9 | 0 | Element origin, which is the package centre (pads symmetric about it). The element is at R315, so the tool's 8.98 mm box is the 7 mm body turned 45 degrees; drawn square at the 7 × 7 mm body from Microchip and the package's silk corners (±3.5 mm). Pin 1 works out on the −x side (toward USB) of the turned chip, halfway between the −x,+z and −x,−z corners of the square; `rot` 0 puts the mark on the −x,+z corner. | Position ±0.05 mm; height **estimate** |
| `usb` (`usb-micro`) | X1, `USB-AB-MICRO-SMD-V03-IN&OUT` | −15.788, 0 | 5.0 × 7.8 × 2.6 | 180 | Placed with `table.py` (below). Depth 5.0 and width 7.8 from the package's reference outline (layer 49, x −2.15 to 2.85, y ±3.9). Front lip 1.78 mm past the USB edge from the dimension drawing (1.37 − 1.30 in, F116). Opening toward −x, matching the tool's `asSocket.rot` 180. | Centre across the board (z) ±0.05 mm; width, depth, overhang and height **estimates** (so the centre along x is too) |
| `regulator` (`chip-soic`) | U2, MIC5219, SOT23-5 | −5.344, −0.246 | 2.8 × 2.8 × 1.1 | 180 | Centre from the tool. Body length 2.8 from the package's docu outline (±1.4 × ±0.8 mm). The 2.8 across the legs is an **estimate** (the pads span 3.8). Pins 1 to 3 face −z (toward JP6) and pin 1 is the +x leg of that row, worked from the package's pad table and R90; `rot` 180 puts the builder's three-leg row and pin 1 there. | Position ±0.05 mm; leg span and height **estimates** |
| `crystal` (`crystal-smd`) | Y1, 16MHz, `CRYSTAL-SMD-5X3` | 14.351, 0 | 3.2 × 5.0 × 1.0 | 0 | Centre from the tool; size the package's 5.0 × 3.2 mm silk outline (F113), long side across the board. | Position ±0.05 mm; height **estimate** |
| `fuse` (`fuse`) | F1, 500mA, PTC-1206 | −8.255, 0 | 1.5 × 3.0 × 0.8 | none | Centre from the tool (pads along z); body from the package's docu outline, 3.0 × 1.5 mm. | Position ±0.05 mm; height **estimate** |
| `diode` (`diode`) | D2, SOD-323 | −10.058, 0 | 1.8 × 1.3 × 0.9 | 270 | Centre from the tool (pads along z); body from the package's silk outline (±0.9 × ±0.65 mm). The silk bar marks the cathode at package −x; with R180 that is the −z side, toward RAW, which the schematic puts on the cathode (F92, F108). `rot` 270 puts the band at −z. | Position ±0.05 mm; height **estimate** |
| `power-led` (`led`) | LED1, Red, LED-0603 | −8.595, 3.823 | 0.8 × 1.6 × 0.6 | none | Centre from the tool; 0603 body 1.6 × 0.8 mm from the footprint name, long side along z (pads along z). | Position ±0.05 mm; size and height **estimates** |
| `rx-led` (`led`) | D1, Yellow, LED-0603 | 11.684, 4.318 | 1.6 × 0.8 × 0.6 | none | Same, long side along x. | Same |
| `tx-led` (`led`) | D3, Green, LED-0603 | 11.684, −4.318 | 1.6 × 0.8 × 0.6 | none | Same, long side along x. | Same |

USB socket body, typed into a CSV in the board file's own frame (mm from Eagle's lower-left
corner, y up) and placed with the table tool:

```
ref,x,y,w,h,layer
X1-body,8.89,32.298,7.8,5.0,top
python3 -I tools/positions/table.py <scratch>/readings/x1-body.csv --board 17.78 33.02 --top up
```

y 32.298 is the board's top edge (33.02) plus the 1.778 mm overhang minus half the 5.0 mm
depth. Output: x −15.788, z 0.0, w 5.0, d 7.8, `asSocket.rot` 180, no warnings.

The board file's own reference outline for X1 reaches only 0.88 mm past the edge (Eagle y 33.90),
0.9 mm short of the dimension drawing's figure. The recipe and the research notes say to take the
overhang from the drawing, so the data does; the reference outline is a footprint aid, not a
measured body.

Not modelled: resistors, capacitors, the fiducials, the logos and solder jumper SJ1 (no
watch-out names it; the regulator part's text mentions the jumper).

No part uses the `box` shape.

## Estimates

Every value below has no source and is an estimate:

- Board thickness 1.6 mm (README "Settled"; no v13 source gives one, and v20's 0.8 mm is another board).
- Heights: ATmega32U4 0.9 mm, USB socket 2.6 mm, regulator 1.1 mm, crystal 1.0 mm, fuse 0.8 mm, diode 0.9 mm, the three LEDs 0.6 mm.
- USB socket depth 5.0 mm and width 7.8 mm (the footprint's reference outline, not a body drawing), and its 1.78 mm overhang (worked from the inch figures 1.30 and 1.37, which the guide calls "about").
- Regulator leg span 2.8 mm.
- LED body sizes 1.6 × 0.8 mm (from the 0603 footprint name).
- The worked regulator currents on the page (about 200 mA at RAW 7 V, 107 mA at 9 V, 60 mA at 12 V) are arithmetic from Microchip's Equation 4-2 with 455 mW and 3 mA ground current, as `research.json` F139 records; the page labels them "worked from Microchip's equation". At 7 V the formula gives about 217 mA and 200 mA is reached near 7.2 V; the page says "about 200 mA with RAW up to about 7 V", capped at Microchip's 200 mA design figure.
- "Input read as LOW" 0.9 V and "HIGH" 1.9 V are Microchip's formulas worked out for VCC = 5 V.

## Left out

- Board thickness and part heights from any source (none exists for v13).
- Manufacturer part numbers of D2, F1, X1, Y1 and the LEDs: the schematic and board file give none.
- The voltage variant of U2 on v13 (only "MIC5219"; "MIC5219-5.0V" is on the v11 schematic). The page says it makes 5 V, from the hookup guide.
- Current available from VCC on USB power: no SparkFun figure. The drive row says "Not specified by SparkFun".
- What happens with USB and RAW both connected, or VCC fed while USB is in: no source.
- Pins sampled at reset: none on a header, so no Careful warning for it.
- JTAG on A0 to A3: the functions list TCK, TMS, TDO and TDI, but the page makes no claim about whether JTAG is on, since no SparkFun text says how boards ship fused.
- Breadboard fit: the rows are 15.24 mm apart, but no source says the board fits a breadboard, so `filters.shape` is empty.
- That SparkFun's bootloader fills the rest of the flash: `boards.txt` gives only the 28,672-byte sketch limit (F17), and no fact in `research.json` quotes the boot-size fuse table, so the page says only how much a sketch may use.
- Whether the I2C and SPI buses can be moved to other pins: no fact in `research.json` says either way, so the pin intro names only the chip's own bus pins (F39, F59, F66, F68).
- That going past the ATmega32U4's absolute maximum ratings can damage the chip: F96 quotes only the rating values, not Microchip's stress sentence, so the page gives the ratings without saying what happens past them.
- From `alsoWorthKnowing`, not on the page: HWB tied to ground, the Caterina bootloader details, the 3.3 V DEV-12587 built from the same files, AREF going only to a capacitor. The USB 3.0 note is in the USB part's text.

## Where sources disagree

The page shows twelve entries, the last being the licence (CC BY-SA 4.0 against 3.0, the recipe's per-board note). Not shown, kept in `research.json`:

- The v11 schematic's CC BY-SA 3.0 notice (the licence entry covers the v13 files only).
- The draft CSV's swapped LED colours and LED rows; the page follows the published PDF and the schematic.
- D12's analog name in the schematic comments (A10) against the board package (A11). D12 is on no header.
- The Microchip datasheet's header revision (7766J, 04/2016) against its back page (7766I, 07/2015); the page cites 7766J.
- The recipe's per-board note writes the v1.3 changelog line the other way round; the page's conflict entry quotes the schematic's own words.

## Fix round 1

Changed after review: the regulator text no longer says 500 mA is "only" a peak (F133, F103); the chip-total drive row notes SparkFun's matching 200 mA (F95); VCC text calls 6.0 V the absolute maximum and 5.5 V the working maximum (F96, F20); the flash sentence no longer says the bootloader fills the rest (F17); the USB IDs cite the graphical datasheet and `boards.txt` (F84); the summary cites the hookup guide for USB power (F89); the fuse and USB text say the fuse is on the VCC/RAW path, with the chip's USB supply pins before it (F92, F107); "on Windows" added (F141); the 20 mA test row moved to `max`; the RAW-power current row and watch-out say the board's chip (27 mA, Table 29-1, now used from `alsoWorthKnowing`) and LEDs share the regulator's output (F92); the temperature row is named for the air around the chip (F96); RXI and TXO notes give interrupts 2 and 3 (F71, F72); a licence conflict entry was added; sources follow the README order; the model note lists the LED sizes as estimates.

## Fix round 2

Changed after review: the pin intro no longer says the I2C and SPI pins can be moved in code, and names the chip's own bus pins instead; the four "can be damaged" phrases are gone (F96 has only the values); the TX LED half of the LED watch-out cites only the board package; the RXI and TXO notes drop the `Serial` sentence, which is in the pin intro; RAW text says more than 6 V (F86), and the Supply at RAW row's note says so.

## Naming

`name` is "SparkFun Pro Micro", the name SparkFun's board package gives this board (F24). The
product page's title, "Pro Micro - 5V/16MHz" (F1), is an alias, along with "Pro Micro",
"DEV-12640" and "Pro Micro 5V 16MHz". The Qwiic Pro Micro USB-C (DEV-15795) has no alias, as
the recipe decides.
