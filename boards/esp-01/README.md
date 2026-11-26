# ESP-01 and ESP-01S (modelled as Ai-Thinker's ESP-01S): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry came
from, how sure each number is, every estimate, the licence of every file used, and what was left
out. Pin facts, limits and conflicts come from `research.json` in this folder (checked on
2026-11-24); nothing on the page comes from memory. Fact numbers (F1 to F110) refer to that file.

This is a community board (`provenance: "community"`). As the recipe decides, the ESP-01 and the
ESP-01S share one page, modelled as Ai-Thinker's ESP-01S from its specification V1.1 of
2025-08-02 (F1, F2). The original ESP-01 appears only in a watch-out and under "Where sources
disagree", and only with what Ai-Thinker's ESP-01 sheet documents (recipe answer 4).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the two header rows (pin 1's column negative), `z` across them (the header end of the
board positive, the antenna end negative). Shapes stand on the top face; `h` is height above it.

## Maker files used for the model

Downloaded with a generic client into a new, empty folder in the scratch directory and read
there. Nothing is copied into this repository.

| File | Link | What was read | Licence |
|---|---|---|---|
| ESP-01S specification V1.1 (Chinese, 16 pages, 1,717,964 bytes, `%PDF-1.7`), archived copy, downloaded again on 2026-11-25 | https://web.archive.org/web/20251231113237id_/https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/Specification/ESP-01S_specification.pdf | Page 10: the dimension drawing (embedded image, 743 × 942 px) and the top-view render (image, 1152 × 1045 px, left half). Page 11: pin table, pin picture, boot table. Page 12: schematic | "Copyright © 2019 Shenzhen Ai-Thinker Technology Co., Ltd All Rights Reserved"; page 2 grants no licence (F103). Numbers read only. |

The ESP-01 sheet, the ESP8266EX datasheet and the Arduino core files were not needed for
geometry; their facts come from `research.json`.

## Licence of every source the page cites

| Source key | Licence as recorded |
|---|---|
| `esp-01s-spec` | All rights reserved, no licence granted (F103). |
| `esp-01-spec` | All rights reserved (F104). |
| `aithinker-esp8266-index` | The site footer says "Released under the MIT License" (F105), but the PDFs it links say all rights reserved. Treated as all rights reserved, as the recipe decides: linked, nothing copied. |
| `esp8266ex-datasheet` | All rights reserved, no licence granted (F106). |
| `arduino-generic-pins`, `arduino-generic-common`, `arduino-boards-txt`, `arduino-boards-generator`, `arduino-uart` | LGPL 2.1 or later (F107). Linked at commit 7d5a4ce. |
| `arduino-boards-doc`, `arduino-reference`, `arduino-libraries-doc` | The core's documentation pages; same repository (LGPL 2.1, F107). Linked only. |

## Which edge is the top (`--top left`)

The recipe's Geometry line says `--top up` (the antenna end of the page 10 drawing at the top).
Recipe answer 5, which overrides it, says "x runs along the main pin rows" wins when it and the
top of the maker's picture cannot both hold. Here they cannot: the two header rows run across the
14.4 mm width of the drawing, so `--top up` would put them along `z`. With `x` along the rows,
answer 5 puts at the top "the end of that axis nearer pin 1 where the plug is on a side"; there
is no plug, and pin 1 is in the drawing's left column (3.5 mm from the left edge), so the left
edge is the top: `--top left`. The research file's notes for the builder recommend the same.
The flat drawing comes out wider than tall, which answer 5 allows. The fix-round reviewer
checked this and found it consistent and not a mirror (finding 8), but **the coordinator still
has to confirm it**, and the recipe's Geometry line (`--top up`) should be corrected to
`--top left` so a later builder does not follow it. Fix round 2's reviewer again found the data
right and asked only that the recipe text be corrected (finding 11); this folder cannot change
the recipe, so it stays with the coordinator. It is a turn of the whole board, so pin
positions relative to each other do not depend on it.

## Header numbering (the recipe text differs from the drawing)

The recipe's decision says the header is "numbered round the U ... pins listed 1 to 4 then 8, 7,
6, 5 ... pin 8 across from pin 1". Ai-Thinker's drawing (page 10, read again today) does not
number it that way: pins 1 to 4 (GND, IO2, IO0, RXD) run left to right in the row farther from
the board's edge and pins 5 to 8 (TXD, EN, RST, VCC) run left to right in the row at the edge, so
pin 5 is directly under pin 1 and pin 8 under pin 4 (F36; the ESP-01 sheet's drawing is the same,
F37). The same decision says "write each pin's position so that `pinPosition` puts it where
AI-Thinker's drawing does", so the header is `rows: 2`, `order: "by-row"`, pins listed 1 to 8
with no reversal, `rowStep: 1`. `pinPosition` then gives exactly the `table.py` positions below.

The fix-round reviewer checked page 10 independently and confirmed this numbering (finding 7:
"● 1 2 3 4 / GND IO2 IO0 RXD / TXD EN RST VCC / 5 6 7 8", TXD directly under GND; page 11's
pin-side picture agrees, GND paired with TX). **The data is right and the recipe text is wrong**:
the community-clones recipe's decision and its Geometry "Trips" line for the ESP-01 ("1 to 4
then 8, 7, 6, 5 ... pin 8 across from pin 1") should be corrected to "pins 1 to 4 in the inner
row and 5 to 8 in the edge row, both left to right; pin 5 across from pin 1". Do not "fix" this
page back to the round-the-U order. Fix round 2's reviewer confirmed the data again (finding 11);
the recipe correction is the coordinator's. Fix round 3's reviewer (finding 6) again found the
geometry right and asked for the coordinator's sign-off and the recipe correction before the
board leaves `wip` (see "Coordinator sign-off" below).

## Coordinator sign-off needed before this board leaves `wip`

Two departures from the community-clones recipe text, both argued above from F36, F37 and recipe
answer 5, and confirmed by three review rounds:

1. Header numbering: pins 1 to 4 and then 5 to 8 run the same direction (pin 5 across from pin
   1), not round the U as the recipe's decision and Geometry "Trips" line say.
2. Which edge is the top: `--top left`, not the recipe's `--top up`.

The coordinator signs both off and corrects the recipe text; this folder cannot.

## The position tool

No board file exists (the "PCB Footprint" zip on Ai-Thinker's index was never archived, F5 and
leftOut). The only geometry source is the page 10 dimension drawing, plus the page 10 top-view
render for the parts. Readings were typed into a CSV in the drawing's own frame: millimetres from
the drawing's lower-left corner (the header-end edge, left side), `x` right, `y` up, `w` and `h`
along those axes. Then, from the repository root:

```
python3 -I tools/positions/table.py esp01s.csv --board 14.4 24.6 --top left --y up
```

```
ref,x,y,w,h,layer
P1,3.50,4.04,1.5,1.5,top
P2,6.04,4.04,1.5,1.5,top
P3,8.58,4.04,1.5,1.5,top
P4,11.12,4.04,1.5,1.5,top
P5,3.50,1.50,1.5,1.5,top
P6,6.04,1.50,1.5,1.5,top
P7,8.58,1.50,1.5,1.5,top
P8,11.12,1.50,1.5,1.5,top
AN1,5.44,20.86,7.71,6.70,top
U1,5.10,10.74,5.00,5.00,top
FLASH,11.54,10.87,5.30,8.00,top
Y1,7.10,15.67,2.56,2.07,top
LED1,12.56,18.48,2.07,1.21,top
```

`table.py` printed `"warnings": []`, size x 14.4, z 24.6, and:

| Row | x | z | w | d |
|---|---|---|---|---|
| P1 (pin 1, GND) | −3.70 | 8.26 | | |
| P4 (pin 4, RXD) | 3.92 | 8.26 | | |
| P5 (pin 5, TXD) | −3.70 | 10.80 | | |
| P8 (pin 8, VCC) | 3.92 | 10.80 | | |
| AN1 | −1.76 | −8.56 | 7.71 | 6.7 |
| U1 | −2.10 | 1.56 | 5.0 | 5.0 |
| FLASH | 4.34 | 1.43 | 5.3 | 8.0 |
| Y1 | −0.10 | −3.37 | 2.56 | 2.07 |
| LED1 | 5.36 | −6.18 | 2.07 | 1.21 |

The header is `origin` (−3.70, 8.26), `pitch` 2.54, `step` +1, `rowPitch` 2.54, `rowStep` +1.

### Header pins: from the drawing's dimensions (exact)

Every pin position comes from labelled dimensions on the page 10 drawing (F96): columns 3.5 mm
from the left edge, then 2.54 mm apart, the last column 3.28 mm from the right edge
(3.5 + 3 × 2.54 + 3.28 = 14.4); the edge row 1.5 mm from the header-end edge, the other row
2.54 mm further in. No pin position is measured from a picture or estimated.

### Outline length: 24.6 mm

The drawing labels 24.7 mm (18 mm + 6.7 mm); the main table of version 1.1 gives 24.6 mm, the
recipe's anchor (F21, F95, conflicts). Version 1.1's revision note says only that it corrected
the size description (F2); it does not say which figure, so the page does not claim 24.6 is the
corrected one. The header is measured from
the header-end edge and the antenna area from the antenna-end edge, as the research notes say,
so the 0.1 mm falls in the middle of the board where nothing is dimensioned.

### Parts: measured from Ai-Thinker's top-view render

The drawing dimensions only the outline, the antenna area and the header. The chip, flash,
crystal and LED were measured on the page 10 top-view render (left half of the 1152 × 1045 px
image), with the header pads as the ruler (recipe 6.2), and are labelled **measured**:

- Scale: the four pad-ring columns sit at about x 140, 245, 341 and 450 px and the two rows at
  y 832 and 935 px, so 2.54 mm is about 103 px: **40.6 px per mm**. The render is a perspective
  view, so the pins lean; the rings, on the board face, were used, not the pins.
- Frame: pin 5's ring (140, 935 px) is the drawing's (3.5, 1.5) mm. With that, the render's left
  edge (x 0) comes to 0.05 mm, its header-end edge (y about 997) to −0.03 mm and its top (y 0)
  to 24.5 mm: the render agrees with the drawing to about 0.1 mm.
- Conversion used: drawing x = 3.5 + (px − 140) / 40.6, y = 1.5 + (935 − py) / 40.6.

| Part | Read on the render (px) | Drawing frame (mm) | Notes |
|---|---|---|---|
| U1 ESP8266EX | grey body 102 to 308 × 457 to 663, centre (205, 560) | 5.10, 10.74 | Body 206 px = 5.07 mm, agreeing with the datasheet's 5 × 5 mm (F24), which is the size used. A small dot in the body's corner toward the antenna end and the left edge is taken as pin 1. |
| Flash (SO8W) | leg columns at about 390, 441, 491 and 543 px (1.27 mm apart, the SOIC pitch); leg tips 395 to 720 px; centre (466.5, 555) | 11.54, 10.87 | The body's top (360 to 588 px) looks larger and shifted right, as the perspective lifts it; the legs on the board face were used for the centre. Pin-1 dot at the body's corner toward the header end and the left. |
| Y1 crystal | body (the dark ceramic rim round the grey lid, pads excluded) 234 to 338 × 318 to 402, centre (286, 359.6) | 7.10, 15.67 | 2.56 × 2.07 mm as measured. Fix round 3: earlier rounds used the outer edges with the corner pads (228 to 345 × 313 to 405, 2.88 × 2.27 mm), which is the pad area, not the body (recipe 6.3). |
| LED1 | package body (the grey frame between the end pads' outer edges, pads excluded) 466 to 550 × 221 to 270, centre (508, 245.5) | 12.56, 18.48 | 2.07 × 1.21 mm as measured; long side across the board. Fix round 3: earlier rounds used the body with its end pads (450 to 566, 2.86 × 1.23 mm), the pad area, not the body (recipe 6.3). The frame's right side is faint in the render, so the width is the least sure number here (±0.3 mm). |
| AN1 antenna track | meander from x 62 to 375 px and y 13 to 285 px (the left run and the feed line included) | 5.44, 20.86 (7.71 × 6.70) | Measured in fix round 1. The track's extent, not the dimensioned 14.4 × 6.7 mm antenna area (F95), so the LED does not stand on drawn copper. Left out of the box: the single top arm that runs on right to about x 528 px (13.1 mm) along the far edge, 0.7 mm wide. The track's depth comes out at 6.7 mm, the same as the dimensioned area. |

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 14.4 × 24.6 mm | Table 1 (F21); drawing width 14.4 (F95) | Printed; length disagrees with the drawing's 24.7 (conflicts) |
| Thickness | 1.6 mm | No source states it (leftOut). Settled rule | **Estimate** |
| Outline | Rectangle, square corners (`radius` 0) | Page 10 drawing shows square corners | From the drawing |
| Header pin 1 (GND) | x −3.70, z 8.26 | Drawing dimensions through `table.py` | Exact |
| Header pin 5 (TXD) | x −3.70, z 10.80 | Same | Exact |
| Holes | None | The drawing has no mounting holes (F97) | Exact |
| Mask, silk, pads | black `#1B2333`, silk `#E9EDF5`, gold `#D4AF37` | Ai-Thinker's render (F25); no text states the colours | From a picture |

Header style `male-down`, as the recipe decides. Ai-Thinker gives 11.2 mm as the height with
the header (F21); the data format has no field for a header's length, so that number appears
only in the features list.

## Parts

Centres are (x, z) from `table.py`. Sizes are `w` along x and `d` along z before turning.

| Part id | Designator | Shape | Centre | w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| `chip` | U1 ESP8266EX (F6) | `chip`, rot 90 | −2.10, 1.56 | 5.0 × 5.0 × 0.9 | Centre **measured** from the render; size from the datasheet (F24). `rot` 90 puts the shape's pin-1 corner at −x, −z, where the render shows the dot (toward the antenna end, on the pin-1 column side). | Position ±0.3 mm; **height 0.9 estimate**; pin-1 corner from the render's dot |
| `flash` | no designator (the schematic draws no flash part) | `chip-soic`, rot 0 | 4.34, 1.43 | 5.3 × 8.0 × 1.8 | Centre and size **measured** from the render: `w` 5.3 along the leg row (four legs at 1.27 mm), `d` 8.0 across the legs, tip to tip. Legs face ±z as the shape draws them; the render's pin-1 dot is at −x, +z, the shape's own pin-1 corner, so `rot` 0. | Position ±0.3 mm; size measured ±0.3 mm; **height 1.8 estimate** |
| `crystal` | Y1, 26 MHz (F10) | `crystal-smd` | −0.10, −3.37 | 2.56 × 2.07 × 0.8 | Centre and body size **measured** from the render, pads excluded. | ±0.3 mm; **height 0.8 estimate** |
| `led` | LED1, blue (F46) | `led` | 5.36, −6.18 | 2.07 × 1.21 × 0.6 | Centre and body size **measured** from the render, pads excluded. | ±0.3 mm; **height 0.6 estimate** |
| `antenna` | AN1 (F91) | `antenna` | −1.76, −8.56 | 7.71 × 6.7 × 0 | **Measured** from the render: the extent of the copper meander, not the full dimensioned antenna area (F95). Moved in fix round 1 because the full-width shape put the LED on drawn copper; the LED (x 3.93 to 6.79) now sits to the right of the track (x −5.62 to 2.09), as on Ai-Thinker's render. The shape's own meander only suggests the track; the real one's long top arm is not drawn. | ±0.3 mm |

All parts sit square to the board. Resistors R1 to R5, capacitors C1 to C6 and inductor L1 are
not drawn (passives; recipe). R1, R2, R3 and R4 are named in pin notes and part text.

## Estimates, all in one place

1. Board thickness 1.6 mm.
2. ESP8266EX height 0.9 mm (the datasheet gives 5 × 5 mm only).
3. Flash height 1.8 mm.
4. Crystal height 0.8 mm.
5. LED height 0.6 mm.

Measured from a picture (Ai-Thinker's page 10 top-view render, header pitch as the ruler), to
about 0.3 mm: the centres of the chip, flash, crystal, LED and antenna track, and the sizes of
the flash, crystal, LED and antenna track. The pin-1 corners of the chip and the flash are read from dots on the same
render. No pin position is measured or estimated: every header pin is from the drawing's
dimensions.

## Box shapes

None. Every part uses a named shape from the library.

## Pin decisions

- `name` from Ai-Thinker's pin table (page 11): GND, IO2, IO0, RXD, TXD, EN, RST, VCC. `printed`
  from the pin picture (page 11) only where it differs: RXD `RX`, TXD `TX`, VCC `3V3` (F35).
- `code` is the GPIO number (recipe decision, F38): IO2 2, IO0 0, RXD 3, TXD 1.
- Category: RXD and TXD are `bus` (their names are a bus role); IO0 and IO2 `digital`; EN and
  RST `control`; VCC `power`; GND `ground`.
- Buses: TXD and RXD are `Serial`'s default pins (F61, F62). IO2 is `Serial1`'s transmit pin by
  default (F63, F64), marked `default` as in the pilot. I2C on IO0 (SDA) and IO2 (SCL) through
  `Wire.begin(0, 2)` is shown without `default` (F65, F66).
- Tags: `pwm` on all four signal pins (F72, F73). No `interrupt` tag: every header GPIO can
  interrupt (F71), so the pin introduction says so once (settled rule).
- Careful: IO0 (read at start-up, R3 pull-up; F29, F47, F55), IO2 (must be high at start-up,
  blue LED; F46, F55, F56), TXD (not low at power-up, boot messages at 74880 baud; F55, F56,
  F59), RXD (upload line; F41, F110), VCC (3.0 to 3.6 V, no regulator; F19, F52). EN and RST
  carry notes on their pull-ups, not warnings (F48, F49). No pin is Do not use: the flash pins
  are not on the header (F54).
- The square pad is pin 4 (RXD), not pin 1 (F94); the pin introduction and a conflict say so.
- Watch-out pins (fix round 3): "How the pins must sit at start-up" lights IO0, IO2, TXD, EN and
  RST, every pin its text names; "An ESP-01 is not quite an ESP-01S" lights VCC, the pin its
  300 mA supply difference is about.

## Left out

- Fix round 1 removed or narrowed: "the older ESP-01" (no source dates the two modules; the
  ESP-01S spec starts at V0.9 of 2015, F2, the ESP-01 sheet is V1.2 of 2017, F98); "such as a
  5 V Uno" (F20 names no board); and the claim that IO2 or TXD pulled the wrong way "stops your
  code starting" (the sources say only that they must be high, F55, F56, and that the pulls
  affect how the module starts, F108; the page now says "can change how the module starts").
- The antenna track's long top arm (see Parts): the library's meander cannot draw it.
- Fix round 3: the antenna text no longer says "most of the track sits nearer the pin 1 side".
  That came from this builder's measurement of the render (Parts table), not from a fact: F95
  gives only the 6.7 mm antenna area and F92 only that the antenna is there. The shape still
  sits where the render shows the track; the text states only the dimensioned area.
- Fix round 2: the length conflict no longer says 24.6 mm is the figure version 1.1 corrected
  (F2 names no figure). The VIO notes on the level rows say VIO is the VCC voltage on this
  module because the schematic joins every chip supply pin to VCC (F52); the volt figures beside
  them (about 2.5, 0.8, 2.6 and 0.3 V at 3.3 V) are this builder's arithmetic, rounded, not a
  printed value. VCC's `sharedWith` is now the LED (through R4, F46), not the chip: as on the
  other boards, the main chip is not listed, since every pin runs to it.

- Absolute maximum ratings: neither Ai-Thinker nor Espressif publishes them; rows say "Not
  specified" (research leftOut).
- Total current of all IO pins together: not specified.
- Flash chip part number and maker: not stated.
- Resistor, capacitor, LED and crystal values, packages and part numbers: not stated (the
  crystal's and LED's sizes on the page are measured from the render).
- Board thickness and part heights: not stated; estimates above.
- The original ESP-01's LED pin and pull-up resistors: its sheet does not document them
  (recipe answer 4). The page says so and states nothing about them.
- "Not a breadboard board": no primary source states it. `filters.shape` is left empty.
- Whether the ESP-01S ships with AT firmware: not stated.
- Ai-Thinker's PCB footprint zip for the ESP-01/ESP-01S: never archived, not read.
- Also left off the page though sourced (research `alsoWorthKnowing`): default UART speed
  115200, the ADC not on the header (said in the chip's text), deep-sleep wake needing GPIO16 to
  reset, the 10 to 100 Ω series resistor advice, deep-sleep current, `Serial.swap()`, other
  ESP-01 variants (ESP-01D, E, F, M).

## Conflicts

All research conflicts are on the page except the licence one (the index footer says MIT, the
PDFs say all rights reserved), which is recorded in the licence table above.

## Mirror check

The page 10 drawing is a top view: it matches the top-view render (antenna at the top, square
pad at the header's top right). In it pin 1 (GND) is at the left of the row farther from the
header-end edge, with pin 5 (TXD) directly below it at the edge. With `--top left` the drawing
turns a quarter turn clockwise, so on the flat drawing pin 1 should be at the top, the header at
the left side (+z), the pin 5 to 8 row nearer the left edge than the pin 1 to 4 row, and the
antenna at the right. The data gives exactly that (pins 1 to 4 at z 8.26, pins 5 to 8 at z 10.80,
antenna at z −8.56). The page 11 label picture shows GND on the right because it is seen from
the pin side: do not mirror the page to match it. Still to do on the first render
(coordinator).

## Check

`npm run board:validate -- esp-01 --dir wip/boards/esp-01`:
`esp-01: OK. pins 8, headers 1, parts 5, shapes 5, sources 12, watch-outs 6, limit rows 12`.

## Coordinator fix round (2026-11-25)

- Removed 'A module you buy may carry a newer chip than the one shown here' from the ESP8266EX part; no fact supports it.
