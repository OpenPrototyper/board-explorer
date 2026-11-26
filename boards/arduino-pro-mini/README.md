# Arduino Pro Mini: build notes

`board.json` in this folder is the page for SparkFun's Arduino Pro Mini 328, 5 V / 16 MHz
(DEV-11113), board version 14. `research.json` holds every source and fact with its quote; every
fact on the page comes from it. The 3.3 V / 8 MHz board (DEV-11114) is an alias, as the recipe
decides, and the first watch-out says how to tell the two apart.

Coordinates are millimetres from the centre of the outline, seen from above: `x` along the long
rows (programming row at -x, the top of the flat drawing), `z` across them (+z is the left of the
drawing, where row JP7 with TXO is). Shapes stand on the top face; `h` is the height above it.

## Maker files used for the model

Nothing from these files is copied into the repository. Each was downloaded to
`~/.cache/board-explorer-scratch/build/arduino-pro-mini/downloads/`, read there, and only numbers
were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Arduino-Pro-Mini-v14.zip` (101870 bytes, md5 8f298e7a..., downloaded 2026-11-25), member `Arduino-Pro-Mini.brd`, Eagle 6.5.0 XML | https://cdn.sparkfun.com/datasheets/Dev/Arduino/Boards/Arduino-Pro-Mini-v14.zip (the page's source links the same file in https://github.com/sparkfun/Arduino_Pro_Mini_328/tree/master/Hardware) | Outline, header pads, part centres, pad positions of the chips, turns and sides | CC BY-SA 3.0, by SparkFun Electronics (the Eagle frame and the schematic PDF; SparkFun's repository README says "Creative Commons Share-alike 3.0"). Original Arduino Mini design by Team Arduino, Pro Mini design by Nathan Seidle, revisions by Pete Lewis (repository README). The zip has no licence file. Arduino's `arduino-pro-mini-reference-design.zip` is the same file byte for byte (research F148). |
| ATmega328P datasheet DS40002061B, 32A package drawing, page 636 | https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf | Chip body size and height, through research F128 | (c) Microchip, no open licence: numbers only |
| MIC5205 datasheet DS20005785B, SOT-23-5 drawing | https://ww1.microchip.com/downloads/en/DeviceDoc/MIC5205-150mA-Low-Noise-LDO-Regulator-DS20005785B.pdf | Regulator body size and height, through research F133 | (c) Microchip, no open licence: numbers only |

SparkFun publishes no STEP or 3D file and no mechanical drawing for this board (research leftOut).
SparkFun's hookup guide is CC BY-SA 4.0 and Arduino's documentation is CC BY-SA 4.0 (the legacy
getting-started guide CC BY-SA 3.0); the core's pin files are LGPL 2.1 or later and the old
bootloader GPL 2 or later. The page links them and quotes no code.

## How positions were read

```
python3 -I tools/positions/eagle.py <scratch>/Arduino-Pro-Mini.brd --top up
```

`--top up` follows the recipe's Geometry entry and coordinator answer 1: the six-hole programming
row, where the USB-serial adapter plugs in, counts as the USB end and sits on the CAD top edge.
The tool printed no warnings and no holes. Its output matches the recipe's check values: 33.02 x
17.78 mm (17.78 x 33.02 in the recipe's CAD order), long rows at z +7.62 and -7.62, U1 at
(2.54, 0).

The tool prints pads only for through-hole parts. For the pin-1 corner of U1 and U2 and the pad
positions of SJ1, a scratch script (`scripts/smdpads.py` in the scratch folder) imported the
repository's own `eagle.py` and `frame.py` and printed every pad through the same `placer` and
`Frame.point` the tool uses, with `--top up`. No axis was converted by hand. Every centre below is
the tool's footprint centre unless the row says otherwise.

**Mirror check (on the data, before any render).** SparkFun's graphical datasheet shows the
programming row at the top, the TX0 / RXI row on the left and the RAW row on the right, with the
programming row reading GND, GND, VCC, RXI, TXO, DTR from left to right (research F36, F37, F39).
In the data the programming row JP1 is at x -15.24 (top); JP7 is at z +7.62 (left) with TXO at
x -12.70, the top end; JP6 is at z -7.62 (right) with RAW at x -12.70, the top end; JP1 pin 1 DTR
is at z -6.35 (right end) and the GRN silk at z -7.98, BLK at z +8.03. So the data is not
mirrored. The render-based mirror check is still to be done by the coordinator (this build ran no
site build).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 33.02 x 17.78 mm | Tool: four lines on the Dimension layer (F140) | Exact |
| Outline | Rectangle, no corner radius | Tool (four straight lines) | Exact |
| Thickness | 0.8 mm | SparkFun product page "0.8mm Thin PCB" (F19) | Stated, not an estimate |
| Mounting holes | None | Tool `holes: []`; F142 | Exact |
| Mask colour | Blue `#1B4F8F` | SparkFun "It's blue!" (notesForBuilder) | From SparkFun's words |
| Pad colour | Tinned `#C3CBD8` | No source states the finish (research leftOut) | **Estimate** |

## Headers

All five are style `holes` (recipe decision) and `face: "top"` (coordinator answer 3), although the
tool reports every one with `face: "bottom"` because SparkFun places the footprints mirrored (F146).
Pin order is the board file's pad order (README "Numbering"). Pad positions are the tool's `pads`.

| Header | Pads | Origin (pad 1) | Axis, step | Pad 1 |
|---|---|---|---|---|
| JP7, left row | 12 | (15.24, 7.62) | x, -1 | 9, at the end away from the programming row |
| JP6, right row | 12 | (-12.70, -7.62) | x, +1 | RAW, at the programming end |
| JP1, programming row | 6 | (-15.24, -6.35) | z, +1 | DTR, at the GRN end |
| JP2, inner pair | 2 | (-1.397, -4.699) | x, -1 | A4; A5 is nearer the programming row |
| JP3, inner pair | 2 | (9.017, -4.699) | x, -1 | A6; A7 is nearer the programming row |

The inner pairs are off the 2.54 mm grid of the edge rows (F145); their positions come from the
tool's pads, not from snapping. Every pad is 2.54 mm from the next along its row (checked on the
tool output). 34 positions in all.

`printed` is set only where the v14 top silk differs from `name`: JP1 pin 1 (DTR) is printed GRN
and JP1 pin 6 (GND) is printed BLK (F42). The top silk prints the bare numbers 9 to 2 and 13 to 10,
the same as the names in SparkFun's pin picture, so those pins carry no `printed`. A4 to A7 are
labelled only on the bottom silk (F43); their notes say so. The product photos were not used for
`printed`: they show a newer silk (conflict "Boards on sale today").

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning.

| Part | Designator | Centre | w x d x h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` ATmega328P (`chip-leaded`) | U1, ATMEGA328, `TQFP32-08`, R315 | 2.54, 0 | 7.0 x 7.0 x 1.2, rot 0 | Centre: tool (also the element origin). Fitted at 45 degrees and drawn square to the board (README "Turns"). Pad 1 is at (-2.475, 1.055), just +z of the diamond's -x corner; of the drawn square's corners it is nearest (-x, +z), the builder's pin-1 corner, so `rot` 0. Size: Microchip 32A, 9.00 mm across the leads, 7.00 mm body, 1.20 mm at most (F128). Drawn at 7.00 mm overall (the builder's `w` and `d` include the legs), so the square drawing clears the holes and resonator the turned chip clears (fix round 1) | Position exact; **drawn size deliberately smaller than the real 9 mm** |
| `regulator` MIC5205 (`chip-soic`) | U2, MIC5205, `SOT23-5`, R90 | -7.671, 0 | 2.9 x 2.8 x 1.45, rot 180 | Centre: tool. Pads 1, 2, 3 are at z -1.3 (pad 1 at x -6.721, the +x end) and pads 4, 5 at z +1.3. The builder draws a SOT-23-5 with its three-leg row at +z and pin 1 at its -x end; `rot` 180 puts the three legs at -z with pin 1 at +x, as on the board. Size: Microchip SOT-23-5, 2.90 x 1.60 mm body, 2.80 mm across the leads, 1.45 mm at most (F133) | Position exact; size from the datasheet |
| `resonator` (`crystal-smd`) | Q1, 8/16/20MHz, `RESONATOR-SMD-1:1`, R90 | -2.515, 4.648 | 3.2 x 1.3 x 1.0, rot 0 | Centre: tool (also pad 2). Pads run along x. Size from the footprint's layer-51 outline (x -4.115 to -0.915, z 3.998 to 5.298). No part number is published (leftOut) | Position exact. **Size and height are estimates** |
| `reset-button` (`button`) | S1, Reset, `TACTILE-SWITCH-SMD-ALT01`, R180 | 13.843, -0.127 | 5.08 x 5.08 x 1.5, rot 90 | Centre: tool (also the element origin and the centre of the outline). Its four pads sit at z -2.921 and +2.667, so the legs point along z; the builder puts legs at its ±x ends, so `rot` 90. Size from the footprint's outline (layers 21 and 51, x 11.303 to 16.383, z -2.667 to 2.413) | Position exact. **Size and height are estimates** |
| `led-power` red LED (`led`) | LED1, Red, `0603-LED-ALT1`, R270 | -5.359, -0.025 | 0.8 x 1.6 x 0.6 | Centre: tool. Pads along z (C at z -0.902, A at +0.852), so the long side is along z. Size from the 0603 package name (1.6 x 0.8 mm) | Position exact. **Size from the package name; height an estimate** |
| `led-user` green LED (`led`) | D3, Green, `0603-LED-ALT1`, R180 | 14.783, -4.826 | 1.6 x 0.8 x 0.6 | Centre: tool. Pads along x | Position exact. **Size from the package name; height an estimate** |
| `power-jumper` (`pad` x 2) | SJ1, `SJ_2S`, R270 | (-6.127, 4.191), (-5.303, 4.191) | 0.635 x 1.27 each | Pad centres and sizes from the package (`smd` dx 0.635, dy 1.27), placed through the tool's frame | Exact |

### Every estimate, in one list

1. Pad colour: tinned (no source states the finish).
2. Resonator Q1: 3.2 x 1.3 mm (the footprint's drawn outline) and 1.0 mm high.
3. Reset button S1: 5.08 x 5.08 mm (the footprint's drawn outline) and 1.5 mm high.
4. Both LEDs: 1.6 x 0.8 mm from the 0603 package name, 0.6 mm high.
5. ATmega328P drawn at 7.00 x 7.00 mm overall instead of its real 9.00 mm across the legs (see
   "Turned parts"): a deliberate drawing choice, not a measurement.

No pin position is estimated. The 0.8 mm board thickness is SparkFun's figure. The `modelNote`
names items 1 to 4 in words.

### Turned parts and what drawing them square does

U1 is fitted at 315 degrees (F127). `rot` takes right angles only, so it is drawn square to the
board (README "Turns"), and the `modelNote` says so. At its real 9 x 9 mm across the legs it would
cover JP2 pad 1 (A4, x -1.397, z -4.699, pad 1.88 mm across, F143), JP3 pad 2 (A7, x 6.477,
z -4.699) and a corner of the resonator (x to -0.915, z from 3.998), all clear of the real chip.
Fix round 1 draws it at 7.00 x 7.00 mm, the datasheet body size (F128), legs included: x -0.96 to
6.04 and z -3.5 to 3.5, clear of the pad edges at z -3.76 and of the resonator. The `modelNote`
and the part body say it is drawn smaller than it is.

### Shapes

No part uses `box`. Shapes follow the recipe's tables: `chip-leaded` for the TQFP ATmega328P,
`chip-soic` for the five-lead MIC5205 (drawn as a SOT-23-5 because it is under 4 mm long),
`crystal-smd` for the resonator (the recipe's "Pro Mini resonator Q1" row), `button` for S1, `led`
for the two LEDs, and `pad` for the two pads of the solder jumper SJ1 (`pad` ignores `h`).

Not modelled (passives, left out under README "Parts"): the 10 uF capacitors C13 and C19 (the
yellow parts in SparkFun's photos, alsoWorthKnowing), the 0.1 uF capacitors C1, C2, C3, C10 and the
resistors R2, R6, R11. Left out as empty footprints: R1 and R3 (the I2C pull-up places, no value,
on the bottom, F94 to F96). Not parts: the fiducials JP5 and JP8, the logos U$1, U$3, U$11 and
FRAME1.

## Pins: choices made

- `name` follows the Name box of SparkFun's pin picture ("9", "RST", "RXI"), except `TXO` for the
  picture's "TX0" (conflict "TXO or TX0"). `code` is what a sketch types.
- TXO and RXI are category `bus` (their names are serial roles). They appear twice, on JP7 and JP1,
  each with the same `code` and the note "Same pin as ..." (README "Settled"). All four positions
  are Careful because they are wired to the USB-serial adapter whenever one is plugged in, and the
  bootloader takes them over at reset (F175); that is the reason each warning gives, not the shared
  line.
- RST (both positions) is Careful: wired to the button, the 10 kΩ pull-up and, through C2, to DTR
  (F72, F70). DTR is `control` with a note, no `functions` (no maker pin table names one) and no
  `sharedWith`: its net is JP1 pad 1 and C2 only, and C2 is not a modelled part (F32, F70). The
  reset button lists only the two RST positions.
- `functions` use the maker's pin-table names: both TXO and RXI positions carry PCINT17 and
  PCINT16 (F56, F57); 13 carries "LED" as in SparkFun's pin picture (F62).
- The power LED is described as lit whenever VCC has power while SJ1 is closed (F99, F101, F126),
  not as a sign that RAW or the regulator works.
- Both VCC positions are Careful: regulated 5 V only, 6 V absolute maximum (F107, F110, F111).
- 13 is Careful: the green LED and 330 Ω resistor on it make `INPUT_PULLUP` read LOW (F172, F89).
  The bootloader flash at reset is its note (alsoWorthKnowing, README "Settled").
- A6 and A7 carry the `input-only` tag and a note, and a watch-out, but no Careful warning: the
  tag says the catch.
- Tags: `pwm` on 3, 5, 6, 9, 10, 11 (F80); `interrupt` on 2 and 3 (F85, F86).
- `filters.shape` is empty: no source in the research says the board fits a breadboard.

## Left out

From `research.json` (no source states them; see its `leftOut`):

- Board operating temperature: SparkFun and Arduino state none. The limits row says "Not specified
  by SparkFun" and gives the chip's own range.
- Current available from VCC for other circuits: no budget is published. The limits row says "Not
  specified by SparkFun".
- Input current on RAW and the board's own idle current.
- The resonator's part number, body size and height (estimated above).
- The reset button's part number, body size and height (estimated above).
- The two LEDs' part numbers; their heights (estimated above).
- The MIC5205's orderable part number (voltage suffix).
- The voltage rating of C13 and C19 (not modelled anyway).
- Revision, hole and part positions of the newer board in SparkFun's photos.
- The pad finish (estimated above).
- Part heights from a 3D model: none is published.

Also left out by this build:

- That the board fits a breadboard (`filters.shape`, see above).
- The ATmega168 boards of earlier years (alsoWorthKnowing and a conflict in research): not this
  variant.
- Windows "Set RTS on Close", the half-second bootloader wait on Mac OS X and Linux, other USB-serial
  chips, the share of each sale that goes to Arduino, the retired starter kits, the MIC5205 marking
  table, tri-stated pins during reset, the regulator's reverse-battery protection, and Arduino's
  "compatible with the Arduino Mini" line: all true and sourced in `alsoWorthKnowing`, with no place
  on the page.
- That clones copy the Pro Mini name with other layouts (the recipe's notes for this board ask
  for it): no fact in `research.json` covers clones, so the page says nothing about them. The page
  is sourced for SparkFun's v14 board only, which `variant` and the `modelNote` name.
- The regulator's worked heat figure (about 0.45 W at 25 °C, so the full 150 mA only up to about
  8 V on RAW): arithmetic from F171 and F122, not a quote, so fix round 2 removed it.
- That the regulator turns the voltage it drops into heat, so less current is available as RAW
  rises (fix round 3). No fact in `research.json` quotes PD = (VIN - VOUT) x IOUT; F171 quotes only
  PD(max) and thermal shutdown. The page now says only that the regulator gives 150 mA at most and
  switches itself off when it gets too hot. The research's second-pass recheck of F171 says the
  MIC5205 datasheet's section 4.6 (pages 10 and 11) works this sum; a research round can add it as a
  fact, and the sentence can then come back.
- A drive-table row for "all signal pins together": Microchip's 200 mA is the absolute maximum
  through the chip's VCC and GND pins (F112, F114), already in the absolute-maximum table, not a
  working sum for the signal pins. The group rows (100 mA sink, 150 mA source) are the working sums.
- The 13 V RST figure in the "signals-5v" watch-out: RST is tied to VCC through R2 on this board
  (F72), so the number stays only in the limits table.
- Arduino's Serial reference warning about pins 0 and 1 on "older boards": it names the Uno, Nano,
  Mini and Mega, not the Pro Mini, so it is not used for a Careful text here.

## Conflicts between sources not shown on the page

The research file lists 17. The page shows ten (RAW range, current per pin, analog inputs,
bootloader size, left-row order, TXO or TX0, programming-row names, serial pin names, chip name,
boards on sale today). Not shown:

- D7's comparator input: "IN1" in the pin picture, `PD7(AIN1)` in the schematic. The data uses AIN1.
- IDE selection: Arduino's legacy guide says to pick Duemilanove or Nano; `boards.txt` and SparkFun
  say Arduino Pro or Pro Mini. The data follows `boards.txt` (watch-out "two-versions").
- Adapter voltage: Arduino's guide says a mismatched adapter "probably" works but is not
  recommended; SparkFun says to match. The data says use a 5 V adapter.
- LEDs that blink during upload: Arduino's guide mentions RX and TX LEDs on the board; the board has
  only the power LED and the pin 13 LED.
- SPI support: Arduino's page says SPI "is not currently included in the Arduino language"; the core
  defines the SPI pins. The data follows the code.
- Earlier boards (ATmega168, reversed programming row): the reversed row is in the "no-usb"
  watch-out; the ATmega168 is left out.
- The 3.3 V version's supply range: not a limits row on this page.

## Notes for the coordinator

0. **Fix round 3.** RAW maximum note now cites each figure and says 12 V and 16 V are SparkFun's
   input limits, not damage ratings, with the MIC5205's own 20 V absolute maximum (F119); the RAW
   pin note and recommended row cite the graphical datasheet for "6 to 12 V recommended" and the
   product page for its 5 to 12 V; the heat-to-current link is removed (see "Left out"); "may
   damage" is now "can damage"; the Eagle files source links SparkFun's GitHub `Hardware` folder
   (checked HTTP 200 on 2026-11-25), which holds the same .brd (research linkNote, md5 302e35ad).
   **Research disagrees with the page:** `conflictsBetweenSources[0]` still says the page shows
   16 V as the RAW maximum. The page shows 12 V (note 5). This build does not edit the research
   file; a research round should update that entry and can add the section 4.6 heat fact.

1. **Square-drawn chip.** Per the round-1 review, the 45-degree ATmega328P is now drawn at
   7.00 x 7.00 mm overall (its body size, F128) so it no longer covers A4, A7 or the resonator.
   The `modelNote` says it is drawn smaller than it is. The README "Turns" rule might want a line
   for this case (a turned chip whose square drawing would cover holes).
2. **Mirror check** needs the first render (`board:check`), which this build did not run. The data
   check above agrees with SparkFun's picture.
3. **Watch-out "two-versions"** answers the recipe's open point ("find how to tell them apart"):
   SparkFun's schematic says each board is marked with its frequency and voltage, the v14 bottom
   silk prints the options to be marked, and SparkFun's current back photo shows a filled box
   beside "5V 16MHz".
4. **Chip name.** The page says ATmega328P (the recipe's chip lists and SparkFun's pin sheet), while
   SparkFun's board file and schematic say ATMEGA328; this is recorded as a conflict, as the
   research recommends.
5. **RAW maximum (fix round 2).** SparkFun gives 16 V on its pin sheet and schematic (F103, F104)
   and 12 V on its product page (F105, F106). Under README rule 3 the safer value wins, so the
   absolute-maximum row, the "power-in" watch-out and the regulator's Input fact say 12 V. The
   conflict entry also notes that 16 V is the MIC5205's operating limit and 20 V its absolute
   maximum (F119). The dropout in that row's note is now the over-temperature maximum, 0.35 V
   (F121).
6. **Worked figures.** The regulator heat arithmetic was removed rather than kept as a labelled
   worked figure (see "Left out"). If the coordinator makes labelled worked figures policy, it
   can go back in the drive row's note.
7. `checkedOn` is 2026-11-25, the day the board file was downloaded and read again for this build;
   the research was checked on 2026-11-24.

## Coordinator fix round (2026-11-25)

- Power-in watch-out and the regulator current row now say the higher RAW is, the less current the MIC5205 can give before it gets too hot (cites mic5205-datasheet only; no new fact).
