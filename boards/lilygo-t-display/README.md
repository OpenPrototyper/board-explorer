# LILYGO T-Display (ESP32, V1.1): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, every estimate, the licence of every maker file used, the
rulings made while writing the page, and what was left out. Pin facts, limits and conflicts come
from `research.json` in this folder (checked on 2026-11-24); nothing on the page comes from
memory.

Coordinates are millimetres from the centre of the outline's bounding box, seen from the
display side: `x` along the header rows (TTGO end negative, USB-C end positive), `z` across them
(header P5 positive, header P4 negative). The display side is the top face, as in LILYGO's pin
picture; the ESP32, flash, USB-to-serial chip, regulator, charger, battery socket, crystal and
red LED are `face: "bottom"`. `h` is height above the top face, or depth below the bottom face
for bottom parts.

## Maker files used for the model

None of these files is copied into this repository. Each was downloaded with a generic client
into its own empty folder under `~/.cache/board-explorer-scratch/build/lilygo-t-display/downloads/`,
read there with `python3 -I`, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| 3D model `T-Display.step` (STEP AP214, Open CASCADE 6.8, 2021-07-30, 13,287,160 bytes) | https://github.com/Xinyuan-LilyGO/TTGO-T-Display/blob/master/3d_file/T-Display.step | Outline box, thickness, header pin positions, and the body of every part drawn except USB-C | No licence in the file; the repository's LICENSE is MIT ("Copyright (c) 2020 Xinyuan-LilyGO"). Numbers only; linked, not copied. |
| Pin picture `image/pinmap.jpg` (3508 × 2480 px, titled "ESP32 TTGO T-Display V1.1") | https://github.com/Xinyuan-LilyGO/TTGO-T-Display/blob/master/image/pinmap.jpg | Which end is the top, which row is on the left, the USB-C socket's place and size, the mirror check | No licence in the image; MIT repository. |

Every other source the page cites (schematic, README, wiki, specification picture, photos, the
factory test sketch, the Arduino core, Espressif's documents, the AP2112 and RT9013 documents)
was read by the researcher and is quoted in `research.json`. Their licences, as `research.json`
records them: the LILYGO repository files are MIT; the factory test sketch prints no licence and
sits in that MIT repository inside its bundled TFT_eSPI folder (Bodmer's FreeBSD licence); the
wiki and its source repository `Xinyuan-LilyGO/documentation` have no licence file (treated as
all rights reserved); the Arduino core for ESP32 is LGPL-2.1; Espressif's datasheet is all rights
reserved; the AP2112 datasheet is © Diodes Incorporated; the RT9013 page is © Richtek. Nothing is
copied; every source is linked.

## The position tool

The research stopped at geometry because `tools/positions/step.py` could not read this file
correctly: the PCB is three solids, the display is on the model's -z face, and the parts came
out with the exporter's running numbers instead of designators. The tool was fixed first, test
first, in its own commit (`feat(step.py): a board in several solids, a view from below, the
file's own names`): `--board-solids` merges named solids into the board, `--flip` views the -z
face as the top, mirrored as a person turning the board over sees it, and running numbers are no
longer taken as names.

**Names.** The file does hold names: each top-level product is a designator (`Board`, `P1`,
`U3`, `S1` ...), and each occurrence carries only the exporter's running number (`1`, `2`, ...).
With the fix, every part comes out under its designator. One top-level product is itself named
`1`; the tool skips that number and names its solids after the resistor model inside it
(`User_Library-RES_1005-0402`). It is a passive part and is not on the page.

Command, from the repository root:

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py \
  ~/.cache/board-explorer-scratch/build/lilygo-t-display/downloads/1/T-Display.step \
  --top up --board-solids Board --flip
```

Warning printed: `board: solids 'Board#1', 'Board#2', 'Board#3', 1.010 thick, seen from the
other side (--flip); the box around them is taken as the outline's box`. No part or pad was
reported outside the board.

## Which edge is the top (`--top up`, `--flip`)

LILYGO's pin picture shows the display side, with the TTGO end at the top and USB-C at the
bottom, the GPIO0 button at the lower left, the GPIO35 button at the lower right and RST on the
right edge (research F34). README section 2 puts the end at the top of the maker's picture at
`-x`, so the TTGO end is `-x`.

In the 3D model the display and the three buttons are on the -z face (F120), so `--flip` makes
that face the top. Seen from that side with the model's y up, the TTGO end (the model's largest
y) is the top edge of the view, so `--top up`.

## Board

| Item | Value | How obtained | Sureness |
|---|---|---|---|
| Size | 51.485 × 25.192 mm | `step.py`, box around the three board solids | High; matches the research anchor 51.485 × 25.19 (F27) |
| Thickness | 1.01 mm | `step.py` warning | High (3D model) |
| Outline | Rectangle, radius 0 | Drawing choice | The board's two corners at the USB-C end are cut (pin picture); `step.py` gives only the box, so the cuts are not drawn |
| Mounting holes | None | F118 | High |
| Header P5 (left) | pin 1 at x 9.639, z 11.575; pins to x -18.301 | `step.py`, centres of the 12 pin solids of P5 | High: 1.021 mm in from the +z edge, 16.10 mm from the USB-C edge to pin 1, as the anchors (F117) |
| Header P4 (right) | pin 1 at x 9.639, z -11.335 | Same, P4 | High: rows 22.910 mm apart (F117), 1.261 mm in from the -z edge |

Pin 1 of each header is at the USB-C end: the schematic numbers P4 pin 1 = +5V and P5 pin 1 =
VDD3V3, and the pin picture puts 5V and that 3V3 at the bottom of their columns (F32, F33, F35,
F36). The recipe's "LilyGO at the antenna end" does not hold for this board.

## Parts

| Part | Designator | Centre (x, z) | Size w × d × h | Face | How obtained | Sureness |
|---|---|---|---|---|---|---|
| Display | P1 | -0.903, -0.074 | 32.00 × 17.60 × 1.57 | top | `step.py` box | High |
| GPIO0 button | S1 | 22.453, 8.388 | 3.988 × 2.769 × 2.04 | top | `step.py` box | High |
| GPIO35 button | S2 | 22.301, -8.097 | 3.988 × 2.769 × 2.04 | top | `step.py` box | High |
| RST button | S3 | 13.868, -10.954 | 2.337 × 4.597 × 2.04, rot 270 | top | `step.py` box; rot 270 points its push side at the -z edge, as in the pin picture | High |
| USB-C | U5 | 23.803, -0.317 | 7.26 × 8.78 × 3.2 (h estimate), rot 0, overhang | top | Measured from the pin picture through `table.py` (below) | Medium for place and size; height is an estimate |
| ESP32 | U3 | -10.148, 0.399 | 6.02 × 6.02 × 0.82 | bottom | `step.py` box | High |
| Flash | U2 | 1.943, 7.791 | 5.38 × 8.393 × 2.30, rot 90 | bottom | `step.py` box of the one-solid model | Position high; legs are a drawing choice (below) |
| USB-to-serial chip | U4 | 21.075, 8.426 | 4.0 × 4.0 × 0.8 (estimates) | bottom | Centre from `step.py` (U4 body); size and height estimated | Position high; size low |
| Battery socket | P2 | 17.788, -0.773 | 5.19 × 7.65 × 3.40, rot 180 | bottom | `step.py` box around its 19 solids | Position high; opening direction is a drawing choice (below) |
| Charger | U6 | 21.434, -9.107 | 2.899 × 2.801 × 1.09, rot 90 | bottom | `step.py` box; legs on the ±x sides in the model, hence rot 90 | High |
| Regulator | U7 | 11.105, 0.974 | 2.899 × 2.800 × 1.09 | bottom | `step.py` box; legs on the ±z sides | High |
| Red charge LED | LED1 | 23.863, -11.412 | 1.178 × 1.223 × 0.41 | bottom | `step.py` box | High |
| 40 MHz crystal | U1 | -9.640, 7.892 | 3.20 × 2.50 × 0.70 | bottom | `step.py` box of its body solids | High |

Heights of bottom parts are the depth below the bottom face (the tool's `base` plus the 1.01 mm
board). Where a part is several solids (legs, body), the size is the box around all of them.
`research.json` F121 gives the crystal as 2.60 × 3.30; the tool's body solids read 3.20 × 2.50
(3.08 × 2.38 for the lid), and the page uses the tool's reading.

**Parts are matched to the schematic by designator.** The 3D model is a later layout than the
2019 schematic (F123), but U2, U3, U4, U6, U7, U1, P1, P2, S1 to S3 and LED1 appear in both, and
their places agree with the pin picture (buttons, USB end, chips on the back).

**USB-C, measured.** The 3D model has no geometry for U5 (F122). As the recipe says, it was
measured on `pinmap.jpg`. Readings in pixels: P5 pin 1 hole centre (1411.8, 1364.5), P4 pin 1
(2162.2, 1359.2), P5 pin 12 (1410.6, 441.5); socket shell left 1657.5, right 1945, top 1712.5,
bottom 1952.5; board's bottom edge 1887.5. Scale from the header holes: 750.4 px across the
22.91 mm between the rows gives 32.75 px/mm across, and 923.1 px over the 27.94 mm from pin 1
to pin 12 gives 33.04 px/mm along. The picture was registered on P5 pin 1, which the 3D model
puts 1.021 mm from the left edge and 35.382 mm from the TTGO edge. The reading, typed into
`usb-readings.csv` in the scratch folder in the picture's own frame (mm from the upper-left
corner, y down) and run through
`python3 -I tools/positions/table.py usb-readings.csv --board 25.192 51.485 --top up --y down`,
gave the centre and size in the table. Cross-check: the socket's leg slots in the 3D model's
board (F118) put its centre 0.055 mm to the right of the board's centre line; the picture puts it
0.317 mm to the right. The 0.26 mm difference is within what a photo allows. The socket sticks
out about 2 mm past the board's end in the picture, so it has `overhang`. Its height above the
display side is an estimate.

## Estimates, all in one place

- USB-C height, 3.2 mm: no source.
- USB-to-serial chip U4 size 4.0 × 4.0 mm and height 0.8 mm: no source. The 3D model's 4.90 ×
  3.90 × 1.50 mm SOP10 body disagrees with the square chip in the pin picture (F121, F124), so
  the page draws a square `chip` at the model's centre.

## Drawing choices

- **Flash legs.** The flash is one solid in the model, 8.39 × 5.38 mm. An SOIC's legs run along
  the longer side of its box, so the `chip-soic` is turned 90 degrees to put them along x. No
  source shows the legs.
- **Battery socket opening.** The model's two contacts stick out about 1 mm past the body toward
  the USB-C end, which is where a side-entry socket's solder tails are, so the opening faces the
  TTGO end (`rot 180`). No source states it.
- **Outline corners** are not drawn (see Board).

## Pin decisions

- `name` is the grey Name box on LILYGO's pin picture, the board's only pin listing (F39): bare
  numbers (`12`, `21`), `SVP`, `SVN`, `GND`, `3V3`, `5V`. `printed` is given only where the print
  differs (SVP prints 36, SVN prints 39, GND prints G, 3V3 prints 3V; F37, F38). `code` is the
  GPIO number. `functions` are the picture's other boxes for that row.
- SVP and SVN are `analog` (their names are analog names); GPIO37 and GPIO38 are `digital` with
  `input-only` and `analog-in` (see the conflict on GPIO37 and GPIO38).
- ADC2 pins (2, 12, 13, 15, 25, 26, 27) are `analog-in` with `limited: true`, explained in
  `tagFootnote`.
- **No `pwm` tags.** The research recommended tagging every output pin `pwm` (F109). The
  finished sibling `boards/lilygo-t-display-s3` tags none and says once in `pinIntro` that any
  pin can output PWM, as the settled rule does for interrupts. This page does the same.
- **Careful pins:** GPIO12 (read at reset, and the flash runs from the supply it sets: F90,
  F105, F106); GPIO36/37 and GPIO38/39 (joined in pairs by 270 pF capacitors C49 and C32: F89;
  the warning says only that, since no source states the effect); the 5V pin (a supply there
  reaches a plugged-in battery without the charger: F142, as on the sibling page).
- **Not Careful:** GPIO2 and GPIO15 (strapping pins, but the schematic wires nothing else to
  them, so under the settled rule they stay in `alsoWorthKnowing`); GPIO17 (its 20 mA figure is
  a typical value at maximum drive strength, not a lower limit, so it is a note); GPIO21 and
  GPIO22 (their 10 kΩ pull-ups are a note).
- The battery socket P2 is a part with the `jst` shape and no pin entries, because no source
  places its pin 1 (coordinator rule "A connector whose pin 1 no source places").

## Rulings: sentences dropped or reworded because a source did not support them

- USB-C part: dropped "Its data lines go to the USB-to-serial chip, not to the ESP32". The
  research quotes the socket's VBUS and D+/D- (F94) but no fact says where D+/D- go.
- Display part: removed `partNumber: "ST7789V"`. ST7789V is the driver chip (F22), not the
  display module's part number, which no source gives; the driver stays in the part's facts.
- Display part: "LILYGO says its copy of the TFT_eSPI library ..." became "LILYGO says the
  TFT_eSPI library ...". The README quote speaks of TFT_eSPI, not of its bundled copy.
- Feature line: "for power, uploads and serial messages" became "for power and programming",
  the wiki's words (F28).
- Limits note: "LILYGO publishes only the battery type and voltage" became "The only power
  values LILYGO publishes ... are the battery's type and voltage and the wiki's working
  voltage", since the wiki also gives 2.7 V to 4.2 V (F31).
- Antenna: not a part on the page. The schematic shows the radio pin reaching an antenna XX1
  (F95), but the 3D model has no XX1, and nothing says that the model's XX2 block is the antenna
  or what kind it is (conflict "Antenna designator", `leftOut`).
- Flash mode (QIO on the wiki, DIO in the core's board entry): the page gives no Arduino
  settings, so the conflict is not shown.
- USB-C height and U4's size are stated nowhere; they are estimates (above), not facts.
- Wiki facts are cited as `lilygo-wiki` (the page a person reads), not `lilygo-wiki-source`,
  as `research.json` asks; `lilygo-shop` is not cited (it answered HTTP 429).

## Left out

As in `research.json` `leftOut`: current per pin and total current for the board, the 5V pin's
input range, the current available from the 3V3 pins, the USB input range, the charge current,
battery socket polarity (the page tells the reader to check with a meter), the antenna's type,
which regulator is fitted, the flash chip's voltage, the USB chip's package, how the board ships.
Also not drawn: the backlight transistor Q0 and the other small transistors, diodes and passives
(no watch-out names them), and the cut corners of the outline.

## Conflicts

All of `research.json` `conflictsBetweenSources` is on the page except flash mode (see
Rulings) and the antenna designator (the antenna is not on the page).

## Mirror check

Read from the tool's output, not a render (`board:check` was not run: another job holds its
lock). With the display side up and the TTGO end at the top of the flat drawing: header P5 (G,
G, 21, 22, 17 ... from the top) is on the left (+z), header P4 (3V3, SVP, 37 ... from the top) on
the right (-z), the GPIO0 button at the lower left, the GPIO35 button at the lower right, RST on
the right edge, and USB-C at the bottom. This matches the pin picture. The coordinator should
confirm it on the `board:check` screenshots.
