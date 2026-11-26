# WeAct STM32F4x1 MiniF4 V3.1 (Black Pill, STM32F411CEU6): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, every estimate, the licence of every file read, and what
was left out. Pin facts, limits and conflicts come from `research.json` in this folder
(checked on 2026-11-24, every fact confirmed by a second pass); nothing on the page comes from
memory.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the header rows (USB-C end negative, SWD end positive), `z` across them (header P2,
the B12 row, positive; header P1, the 5V row, negative). Shapes stand on the top face; `h` is
height above it.

## Maker files used for the model

None of these files is copied into this repository. Each was downloaded with a generic client
into its own empty folder in the scratch directory, read there, and only numbers were written
down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Hardware/MiniF4x1Cx_V31 Board Shape 外形.pdf`, 3 pages (page 1 vector, pages 2 and 3 renders) | https://github.com/WeActStudio/WeActStudio.MiniSTM32F4x1/blob/master/Hardware/MiniF4x1Cx_V31%20Board%20Shape%20%E5%A4%96%E5%BD%A2.pdf | Outline, the 40 long-row pads, the 4 SWD pads (vector paths and Altium's hidden pad words), silkscreen, pad numbers of U1, U2 and the buttons, D4's band and the mirror check (renders) | No licence on the file; the repository has no LICENSE (F173). All rights reserved. Numbers only. |
| `Hardware/MiniF4x1Cx_V31_3D.step` (AP214 from Altium, written 2022-09-25) | https://github.com/WeActStudio/WeActStudio.MiniSTM32F4x1/blob/master/Hardware/MiniF4x1Cx_V31_3D.step | Board thickness, centre, size and height of every drawn part | No licence (F173). All rights reserved. |
| `Hardware/MiniF4x1Cx_V31 SchDoc.pdf` | https://github.com/WeActStudio/WeActStudio.MiniSTM32F4x1/blob/master/Hardware/MiniF4x1Cx_V31%20SchDoc.pdf | Downloaded for reference; every schematic fact on the page is a quoted fact in `research.json` | No licence in the title block (F173). All rights reserved. |

## Licence of every source the page cites

| Source key | Licence as the file states it |
|---|---|
| `weact-readme`, `weact-hardware-notes`, `weact-v31-schematic`, `weact-v31-board-shape`, `weact-v31-step`, `weact-v30-board-shape`, `weact-packing-photo` | WeAct's repository has no LICENSE file and the files carry no licence text (F173). All rights reserved. |
| `st-stm32f411-datasheet` | "© 2017 STMicroelectronics – All rights reserved" (F174). |
| `st-rm0383` | "© 2018 STMicroelectronics – All rights reserved" (F175). |
| `st-an2606` | "© 2019 STMicroelectronics – All rights reserved" (F176). |
| `microne-me6231` | Copying prohibited without permission (F177). |
| `stm32duino-variant-h`, `stm32duino-variant-cpp`, `stm32duino-peripheral-pins`, `stm32duino-boards-txt` | BSD 3-Clause, © STMicroelectronics, in each file's header (F178, F179). |

ST's datasheet is cited as Rev 7 (2017), the copy WeAct keeps in its repository. ST's own site
timed out for the researcher, so a newer revision may exist; the page says so under "Where
sources disagree".

## Which edge is the top (`--top left`)

WeAct publishes no pin picture of its own (the pin diagram in its README is contributed by
another person and is not a source, recipe Pitfall 5). Recipe answer 1 then puts the USB end at
the top. In both WeAct files the USB-C socket is at the left edge, so `--top left` for both
tools. With that, P2 (B12 ... 3V3) lands on the +z side, P1 (5V ... VB) on the -z side, both
counting from the USB-C end, and the SWD header is at the +x end with pin 1 (3V3) toward +z.

## How the drawing was read

Page 1 is a vector drawing with Altium's hidden pad names on every pad (`PAP101` ... `PAP304`).
Pad centres were read from the drill circles (filled in RGB 0.12, 0.28, 0.41) with pymupdf
`get_drawings()`, and matched to pad names by position.

- The long rows' pads step 34.749 pt (pad 1 at x 71.582 pt, pad 20 at 731.820 pt, 19 steps).
- The SWD pads step 34.712 pt (y 321.762, 287.050, 252.337, 217.625 pt).

The page is scaled slightly differently along its two axes, so each axis is scaled by its own
2.54 mm pitch: 13.6809 pt per mm along x, 13.6663 pt per mm along y. The outline (purple
strokes, x 52.472 to 774.911 pt, y 128.393 to 412.358 pt) then measures 52.807 × 20.779 mm,
the 3D model's board to the micrometre (printed labels 52.81 and 20.78). One uniform scale
would give 52.81 × 20.76 mm.

Readings, in millimetres from the outline's upper-left corner (x right, y down), went into one
CSV (`ref,x,y,w,h,layer`): pad 1 and pad 20 of P1 and P2, pads 1 and 4 of P3, and the eight
outline vertices as zero-size rows. Then:

```
python3 -I tools/positions/table.py <readings.csv> --board 52.807 20.779 --top left --y down
```

It printed `"warnings": []`. No axis was converted by hand.

The rows are 207.926 pt apart, 15.214 mm at the y-axis scale; that is what the pin positions
in the data give. The research file's 15.20 mm (F162) is the same distance at one scale of
13.68 pt/mm. The drawing prints 15.22 mm. The page's row-spacing conflict gives the printed
15.22 mm (V3.1) and 15.21 mm (V3.0), and says the pins are placed from the drawing's pad
positions, which put the rows 15.21 mm apart: that is the data's own 15.214 mm (header origins
z 7.595 and −7.619) rounded, so the page agrees with its geometry. Research's 15.20 mm is no
longer on the page (review round 3, finding 4).

## How the 3D model was read

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py MiniF4x1Cx_V31_3D.step --top left
```

Its one warning: `board: solid '1', 1.491 thick; its box is taken as the outline's box`. Size
52.807 × 20.779 mm, no holes (the tool does not look for them; F163 says there are none).

The tool names parts by the file's numeric labels. Each was matched to a designator by its
centre against the research file's component rows (F165) and the pad words on the drawing.

**Do the two frames agree?** Both tools centre on the board's bounding box, and the drawing's
outline equals the model's board. Check: the NRST button's four pads on the drawing (`PASW3`)
centre at x −11.29, z −2.46; the model's button body is at −11.24, −2.39. U1's pad words centre
within 0.1 mm of the model's U1.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 52.807 × 20.779 mm | 3D model board solid; drawing outline at its pad-pitch scale agrees | ±0.01 mm |
| Thickness | 1.49 mm | 3D model board solid (1.491) | From the maker's model; WeAct's V2.0 note says 1.6 mm (conflict) |
| Outline | Polygon, 8 points, a 0.43 mm 45 degree chamfer at all four corners | Drawing strokes, through `table.py` | ±0.01 mm |
| P1 pin 1 (5V) | x −25.007, z −7.619; pitch 2.54, step +1 | Drawing drill circles, through `table.py` | ±0.01 mm |
| P2 pin 1 (B12) | x −25.007, z 7.595; pitch 2.54, step +1 | Same | ±0.01 mm |
| P3 pin 1 (3V3) | x 19.469, z 3.760; pitch 2.54, step −1 along z | Same | ±0.01 mm |
| Holes | None | F163 | |

Pad 20 of each long row lands at x 23.253, 19 × 2.540 mm from pad 1; P3 pad 4 at z −3.860,
3 × 2.540 mm from pad 1. The two long rows sit 0.012 mm off the centre line (z −7.619 and
7.595); the data keeps the measured values.

## Parts

Centres (x, z) are the tool's. Sizes are `w` along x and `d` along z before turning, from the
model's boxes; `h` is the top of the solid above the board's top face as `step.py` prints it.

| Part id | Designator | Shape | Centre | w × d × h | Tool label and how it was matched | How sure |
|---|---|---|---|---|---|---|
| `mcu` | U1 STM32F411CEU6 | `chip`, rot 180 | −0.089, −0.075 | 7.0 × 7.0 × 0.78 | Labels 42, 43, 44 (one 9.899 mm box, the 7 × 7 mm body turned 45 degrees, F153). Drawn square at ST's 7 × 7 mm. | Centre ±0.05; size from ST; height from the model |
| `usb` | J1 USB-C | `usb-c`, rot 180 | −22.302, −0.025 | 7.9 × 8.94 × 3.25 | Label 107. Its front is 0.15 mm inside the board edge, so no overhang. Opening toward −x. | From the model |
| `diode` | D4 B5819WS | `diode`, rot 0 | −16.526, −4.361 | 2.7 × 1.25 × 1.1 | Label 19 (SOD-323 model). Band toward +x: the drawing's silk bar and the top render both put it on the side away from the USB-C socket. | From the model; band read by eye |
| `regulator` | U2 ME6231A33M3G | `chip-soic`, rot 0 | −15.829, −0.915 | 2.9 × 2.5 × 1.35 | Label 31 (box 2.9 × 2.8 × 1.35). Pad words: pins 1 and 2 on the +z side, pin 3 (VIN) alone on the −z side, which is how rot 0 draws three legs. `d` see Estimates. | Centre and height from the model; **`d` estimate** |
| `nrst-button` | SW3 | `button` | −11.24, −2.387 | 4.9 × 3.2 × 2.51 | Labels 81 to 101 (body, cap, legs); NRST by the silk and pad words `PASW3`. Legs at ±x as in the model. | From the model |
| `boot0-button` | SW2 | `button` | −11.24, 2.313 | 4.9 × 3.2 × 2.51 | Same; BOOT0 by silk and `PASW2`. | From the model |
| `key` | SW1 | `button` | 14.567, 1.881 | 4.9 × 3.2 × 2.51 | Same; KEY by silk and `PASW1`. | From the model |
| `led-c13` | D2, blue | `led` | 15.354, −4.952 | 1.62 × 0.8 × 0.6 | Label 56; "C13" silk beside it, P1 side. | From the model |
| `power-led` | D3, red | `led` | 15.354, 4.929 | 1.62 × 0.8 × 0.6 | Label 58; "PWR" silk beside it, P2 side. | From the model |
| `crystal-25m` | Y2 25 MHz | `crystal-smd` | 9.085, −2.582 | 2.5 × 3.2 × 0.6 | Label 40#1 (the can; 40#2 to 40#5 are its pads). | From the model |
| `crystal-32k` | Y1 32.768 kHz | `crystal-smd` | 8.953, 1.708 | 1.61 × 3.31 × 0.9 | Label 4 (label 27 is its inner body). | From the model |

**U1's turn.** The chip sits at 45 degrees (recipe step 18: draw it square at its body size).
Its pin 1 (`PAS01`) is at the +x corner of the diamond, slightly toward −z. Squared, that
corner becomes either (+x, −z) or (+x, +z); the page uses (+x, −z), the nearer one, which is
`rot` 180 for the `chip` shape (pin-1 mark at −x, +z when unturned). The drawn text then runs
along −x.

Not modelled: D1 (BAT54C, label 2; the recipe draws it only if a watch-out names it), SB1 and
C17 on the underside (labels 3, 7, 35), the empty U3 flash footprint, and the resistors and
capacitors.

## Estimates, all in one place

1. **U2's width across the legs, `d` 2.5 mm.** The model's box is 2.8 mm across. The
   `chip-soic` builder draws a part under 4 mm long with five legs when `d` is at least
   0.9 × `w` (2.61 mm here), and the ME6231A33M3G is a three-leg SOT-23-3 (F152, F154). 2.5 mm
   draws it with its real three legs.

Everything else is from a maker file: positions from WeAct's drawing and model, sizes and
heights from the model's boxes, U1's body size from ST. Nothing is measured from a picture
except D4's band direction (read by eye on the drawing and render). No pin position is
estimated.

## Box shapes

None. Every part uses a named shape from the library.

## Pin decisions

- **`Serial` and USB.** PA9/PA10's notes, the USB watch-out and the USB feature say that Serial
  over USB needs STM32duino's USB menu set to CDC (default None), and that with CDC chosen
  `Serial` is the USB port rather than PA9/PA10 (research alsoWorthKnowing, boards.txt lines
  17734-17735). PA9 and PA10 now also cite `stm32duino-boards-txt`.
- **One name for the 3.3 V supply pins.** Watch-outs, limits and the regulator part say
  "3.3V pins", matching the pins' `name` (printed 3V3).

- **Order and numbering.** P1, P2 and P3 follow the V3.1 schematic and the board file's pad
  names, pad 1 is pin 1 (F23 to F26). P1 and P2 count from the USB-C end; P3 pin 1 is the
  square 3V3 pad nearest P2 (F27, F30).
- **`name`, `printed`, `code`.** WeAct has no pin table, so `name` is the schematic's net
  (`PB10`, `3.3V`, `NRST`, `SWDIO`). `printed` is the V3.1 silk (F28 to F30): `B10`, `G`,
  `3V3`, `R`, and on the SWD header `DIO` and `SCK` (top silk). `code` is what a sketch types in
  STM32duino (F31 to F64): the port name, `PA13` and `PA14` for the SWD pins. Power, ground,
  NRST and VB have no code.
- **Header label `SWD`.** The schematic calls it P3; the board prints "SW" over it and
  "SWDIO"/"SWSCK" under it. Its label is `SWD` and its title "SWD header P3".
- **Categories.** As the research notes: 5V, 3.3V and VB power; GND ground; NRST control;
  SWDIO and SWCLK bus (bus kind `debug`); every PAx, PBx and PCx digital.
- **Tags.** `analog-in` on PA0 to PA7, PB0, PB1 (F111). `pwm` on the 25 pins STM32duino's
  timer map lists (F113). `5v-tolerant` on every FT header pin, not on PA0 and PB5 (TC, F65,
  F86; conflict entry). It is `limited` on the nine analog pins that have it, PA1 to PA7, PB0 and PB1 (not in analog mode), and on PC14
  and PC15 (not while the crystal runs), explained once in `tagFootnote` (F101). The SWD pins
  are FT and carry the tag. No `interrupt` tags: every GPIO can (F138), and `pinIntro` says so
  with the one-line-per-number catch.
- **Bus defaults.** STM32duino: SPI SS PA4, SCK PA5, MISO PA6, MOSI PA7; I2C SDA PB7, SCL PB6;
  Serial TX PA9, RX PA10 (F103, F105, F106). USB D− PA11 and D+ PA12 (F109, F124) and SWD on
  PA13 and PA14 (F25) are marked default too, since they are the only pins for those roles.
- **`functions`.** ST's Table 8 names for each pin (F65 to F98), alternate and additional
  functions together. EVENTOUT, which ST lists on every GPIO, is left out of every pin.
- **Careful pins.** PA0 (KEY through 330 Ω; not 5 V tolerant), PB5 (not 5 V tolerant), PB2
  (BOOT1, 10 kΩ pull-down on this board's schematic, so it matters here: F120, F121, F131,
  F133), PC13 (blue LED) and PC14 and PC15 (crystal), which share one 3 mA sink limit through
  the power switch that feeds all three (F102; the limits row and the watch-out give it for
  the group, not per pin), PA11 and PA12 (USB-C data lines), and PA13 and PA14 (SWD, as the
  recipe's per-board notes list them: Careful, with ST's text that software can use them as
  ordinary pins only by turning that part of the debug port off, F187). No Do not use pins.
- **NRST** has no warning and a note that it resets the chip, as the worked example's EN pin
  and the pilot's RST pin do.
- **Duplicated pins.** 5V, GND and 3.3V appear on two or three headers; each position is a pin
  with the note "Same pin as ..." and no warning for that reason.
- **Debug pins after reset.** PA15, PB3 and PB4 carry a note that they start as debug pins
  until software releases them (F187). PA13 and PA14 carry the Careful warning above; the
  earlier claim that a sketch turns SWD off until the next reset is dropped (inference, not in
  F187's quote).
- **A8 and A9.** PA8, PA9, PB0 and PB1 carry notes, and a watch-out names PA8, PB0 and PB1
  (F110).

## Left out

- **The page's title.** WeAct never says "Black Pill" (F1). `name` is WeAct's product name,
  "STM32F4x1 MiniF4"; "Black Pill", "WeAct Black Pill" and "BlackPill F411CE" are aliases and the
  summary says only that STM32duino lists it as BlackPill F411CE (see "Open for the coordinator").
- **Breadboard filter.** No WeAct source says the board fits a breadboard, so `filters.shape`
  is empty.
- **Header pitch in words.** No WeAct document states it; it measures 2.540 mm on the drawing
  and the header data carries it.
- **5V pin input range, current from the 3.3V pins and from the 5V pins, VB pin range.** Not
  specified by WeAct; rows say so. The regulator's own ratings (3 to 18 V in, 20 V absolute,
  500 mA out) are given as the regulator's, per the recipe's table. D4's and D1's ratings: no
  datasheet opened.
- **A recommended current per pin.** ST gives none (row says so).
- **Part numbers** of the USB-C socket, the buttons, the LEDs and the crystals: not given by
  WeAct (the model names are not part numbers).
- **Whether SB1 ships open**, **whether V3.1 ships with WeAct's HID bootloader**, **whether the
  5V pins may be fed while USB is plugged in**, **whether the SWD header is ever fitted**: no
  WeAct text says. The page says SB1 is open "as drawn" and the KEY text says "if that is on the
  board".
- **D1 (BAT54C)** as a drawn part: no watch-out names it. VB's note names it.
- **Board weight and board operating temperature**: not stated by WeAct. The limits give the
  chip's −40 to 85 °C, named as the chip's.
- **STM32duino's extra chip selects** SS1 PA4, SS2 PB12, SS3 PA15, SS5 PB1 (F104): not bus
  roles on the page.
- **A 4.0 V absolute maximum for PA0, PB5 or analog inputs.** ST's 4.0 V is for pins that are
  neither FT nor TC; PA0 and PB5 are TC, which Table 11 groups with FT at VDD + 4.0 V (F140),
  and no fact gives a separate limit in analog mode (F101). The page gives VDD + 4.0 V for all
  signal pins and, as its own advice, says to keep PA0, PB5 and analog inputs at 3.3 V.
- **What D4 does beyond surge protection.** The schematic shows it between VBUS and 5V, but no
  WeAct text says it blocks current back into the USB-C socket, so the page does not say so.
- **STM32duino's clock speed.** 96 MHz and the 48 MHz USB clock are arithmetic on STM32duino's
  PLL values (F114), not stated values, so the page gives neither.
- **Whether a sketch that uses PA13 or PA14 as an ordinary pin turns SWD off, and whether
  reset restores it.** F187 says only that software can disable the debug port to release the
  pins; the page says that and no more.
- **Where the name "Black Pill" comes from.** No quoted fact says; the summary says only that
  STM32duino lists the board as BlackPill F411CE (F10).
- **How much heat the regulator makes at a given input.** F151 gives its 0.54 W rating at 25 °C, an absolute maximum, which
  the regulator part shows (not in the recommended table); the page does not work out currents at a given input voltage.
- **Moving I2C, SPI or Serial to other pins.** No fact covers remapping; the page gives only
  STM32duino's defaults.
- **What happens if 3.3 V is fed into a 3.3V pin with nothing on the 5V side.** Research F185
  gives Microne's "VOUT at most VIN + 0.3 V" rating and its own inference that this is outside
  it; no WeAct text covers powering through a 3.3V pin. The power watch-out now says only that
  WeAct gives no rule for it and to power the board through USB-C or a 5V pin (review round 3,
  finding 1).
- **The pull-down resistor's value.** F147 quotes only ST's RPU (pull-up) row, 30/40/50 kΩ and
  7/10/14 kΩ on PA10. The drive rows and PA10's note now name the pull-up only; no RPD figure is
  on the page.
- **What happens if PA11 or PA12 carry another circuit.** No fact covers it; the page says
  what the pins carry and advises leaving them free while USB is used.
- **Absolute maximum rows** for injected current (−5/+0 mA, F142) and BOOT0 (9.0 V; not on a
  header), and the 160 mA into all VDD pins (F141).
- **Known but not shown** (sourced in `research.json`): ST's advice to hold PA10, PA7 and PB15
  at a known level while its bootloader starts (F183); the reset pulls on the debug pins (F137);
  PC13 and PC14 keeping their function in the backup domain through a reset (F186); WKUP1 on
  PA0 beyond its `functions`; the bootloader's I2C and SPI interfaces; STM32duino's upload
  methods and its HSE 8 MHz entry; MicroPython firmware; WeAct's "warm the chip" tip for DFU;
  WeAct's notes on how to tell a genuine board (logo and version on the underside, F6, F181);
  the revision history V1.1 to V3.0 (F167 to F172).
- **The contributed KiCad README** numbers the headers as one DIP-40 plus SWD 41 to 44 and puts
  the flash on PB12 to PB15. It is not a source (recipe), so the page does not cite it; its
  numbering conflict stays in `research.json`.

## Conflicts

The page shows eight: board name, 5 V on PA0 and PB5, board thickness, board length, row
spacing, flash footprint wiring, LED colours, ST datasheet revision. Also in `research.json`
and not shown: the NRST row of ST's Table 8 printing FT and EVENTOUT; the D4 change claimed by
both V2.2 and V3.0; the DIP-40 numbering and VBAT name of the contributed KiCad README; the
older V2.0 board picture printing "3.3" where V3.1 prints "3V3".

## Open for the coordinator

1. **Page title.** The task and the recipe's Boards table call the page "WeAct Black Pill";
   README section 4 says `name` is the maker's product name, and WeAct's is "STM32F4x1 MiniF4"
   (research recommendation). The data follows the README. WeAct's name also covers the two
   STM32F401 versions, which are discontinued (F2); `variant` says STM32F411CEU6. If the title
   must be "WeAct Black Pill", change `name` and keep "STM32F4x1 MiniF4" as an alias. Decide
   before publishing (review round 2, finding 11; raised again in round 3, finding 9). The
   builder keeps WeAct's name because README section 4's rule is explicit; "WeAct Black Pill"
   is already in `aliases`.
2. **U2 leg count.** The `chip-soic` builder picks three or five legs from the width, so the
   model's true 2.8 mm width would draw a five-leg part. The data uses 2.5 mm (estimate). A
   cleaner fix would be in the shape library, outside this folder.
3. **USB and SWD as default buses.** Marked `default: true` because the core and schematic have
   no other pins for them; drop the flag if "default" is meant for the Arduino bus objects only.

## Mirror check

Checked from the data against WeAct's drawing turned a quarter turn clockwise (USB-C at the
top): USB-C at the top centre opening upward; P2 (B12 first) down the left side, P1 (5V first)
down the right side; the NRST and BOOT0 buttons side by side near the USB-C end, NRST on the P1 (right) side; the
chip in the middle; the C13 LED on the P1 side and the PWR LED on the P2 side near the SWD end,
the KEY button between them toward P2; the SWD header at the bottom with 3V3 (pin 1) on the left
and GND on the right. All match. The site's own render has not been run here (`board:check`
builds the site, which this task does not run).

## Coordinator fix round (2026-11-25)

- Removed `default: true` from the PA11 (D-) and PA12 (D+) USB roles: STM32duino's USB menu defaults to None.
- Added {weact-readme} to the MCU Memory fact (128 KB RAM comes from WeAct's README).
