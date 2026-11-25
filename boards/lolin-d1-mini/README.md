# LOLIN D1 mini V4.0.0: research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, every estimate, the licence status of every maker file
used, and what was left out. Pin facts, limits and conflicts come from `research.json` in this
folder (checked on 2026-11-24); nothing on the page comes from memory.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the header rows (antenna end negative, USB end positive), `z` across them (header J2,
the RST row, positive; header J3, the TX row, negative). Shapes stand on the top face unless
they say `face: "bottom"`; `h` is height above that face.

## Maker files used for the model

None of these files is copied into this repository. Each was downloaded with a generic client
into its own empty folder in the scratch directory, read there, and only numbers were written
down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimension drawing V4.0.0, 1 page, vector, no text layer (8,828 bytes) | https://www.wemos.cc/en/latest/_static/files/dim_d1_mini_v4.0.0.pdf | Outline, mounting holes, all 16 header pads, the I2C socket pads, and the top copper of every part, read as vector paths with pymupdf `get_drawings()` | No licence on the file. The site footer reads "© Copyright 2021-2024, wemos.cc." and the `wemos/docs` repository has no LICENSE (HTTP 404). Treated as all rights reserved. Numbers only, linked, not copied. |
| Top photo `d1_mini_v4.0.0_1_16x16.png` (1600 × 1600 px) | https://www.wemos.cc/en/latest/_static/boards/d1_mini_v4.0.0_1_16x16.png | Antenna extent, body outlines of the USB-C socket, reset button and I2C socket, chip markings (pin-1 dots, text direction), part identities | Same as above: all rights reserved. Not copied. |
| Bottom photo `d1_mini_v4.0.0_2_16x16.png` (1600 × 1600 px) | https://www.wemos.cc/en/latest/_static/boards/d1_mini_v4.0.0_2_16x16.png | The SLEEP jumper JP1 pads; how far the USB-C shell shows past the board edge | Same as above. |
| Pin picture `d1_mini_v4.0.0_5_16x9.png` | https://www.wemos.cc/en/latest/_static/boards/d1_mini_v4.0.0_5_16x9.png | Which end is at the top (antenna), which row is on the left (RST row), I2C socket order, mirror check | Same as above. |
| Schematic V4.0.0 | https://www.wemos.cc/en/latest/_static/files/sch_d1_mini_v4.0.0.pdf | Downloaded for reference only; every schematic fact on the page is a quoted fact in `research.json` | No licence in the title block (Title, Date and Rev fields empty). All rights reserved. |

## Licence of every source the page cites

Recipe step 12 and README section 6.4 ask for the licence of each file read. Nothing below is
copied into the repository; every source is linked. Lines marked "read again" were checked in
fix round 1 by downloading the file into a new empty scratch folder and reading its footer or
title block.

| Source key | File or page | Licence as the file states it |
|---|---|---|
| `lolin-d1-mini-page` | wemos.cc board page | Footer "© Copyright 2021-2024, wemos.cc." and no licence (F110). All rights reserved. |
| `lolin-d1-mini-v3-page` | wemos.cc V3.1.0 page | Same footer, "© Copyright 2021-2024, wemos.cc." (read again). No licence. All rights reserved. |
| `lolin-d1-mini-v4-schematic` | `sch_d1_mini_v4.0.0.pdf` | Title block empty, no licence (F110). All rights reserved. |
| `lolin-d1-mini-v3-schematic` | `sch_d1_mini_v3.0.0.pdf` (older board) | Title block reads "WEMOS D1 mini", "TITLE: D1_mini", "REV: V3.0.0", "Date: 2018-01-23 14:05", with an empty "Document Number" and no licence anywhere on the sheet (read again, rendered). The PDF's metadata line "EAGLE Version 7.5.0 Copyright (c) 1988-2015 CadSoft" is the drawing program's, not a licence for the drawing. All rights reserved. |
| `lolin-d1-mini-v4-dimensions`, `lolin-d1-mini-v4-pinout`, `lolin-d1-mini-v4-photo-top`, `lolin-d1-mini-v4-photo-bottom` | Drawing and images | No licence (F110); see the table above. All rights reserved. |
| `esp8266ex-datasheet` | Espressif ESP8266EX datasheet v7.1 | "Copyright © 2025 Espressif Systems (Shanghai) Co., Ltd. All rights reserved." (F112). |
| `esptool-boot-mode-esp8266` | esptool documentation page | Footer "© Copyright 2016 - 2026, Espressif Systems (Shanghai) Co., Ltd." (F112 note; read again). No licence on the page. Treated as all rights reserved. |
| `arduino-esp8266-pins`, `arduino-esp8266-common`, `arduino-esp8266-pwm-code`, `arduino-esp8266-boards-txt` | Code files in `esp8266/Arduino` | Repository LICENSE "GNU LESSER GENERAL PUBLIC LICENSE Version 2.1"; `pins_arduino.h` header says LGPL 2.1 or later (F111). |
| `arduino-esp8266-reference`, `arduino-esp8266-libraries`, `arduino-esp8266-boards-doc` | readthedocs pages of the core | Each page's footer reads "© Copyright Ivan Grokhotkov." and states no licence (all three read again). The pages are built from `doc/*.rst` in the same repository, whose LICENSE is LGPL 2.1 (F111). |

## Which edge is the top (`--top up`)

LOLIN's pin picture puts the antenna end at the top, the RST row (J2) on the left and the TX row
(J3) on the right. The dimension drawing shows the board the same way up (research fact F106),
so its top edge becomes the top of the flat drawing: `--top up` (recipe answer 1, README
section 2). With that, J2 lands on the +z side and pin 1 of both headers at the -x end.

`--board` is given as `25.4 34.3`: README section 6 asks for the drawing's own width and height
as it appears on screen, and the drawing is 25.4 mm wide and 34.3 mm tall. The recipe's Geometry
line writes `--board 34.3 25.4`, which is the same board turned; with the readings typed in the
drawing's own frame, that order would put the centre in the wrong place.

## How the drawing was read

The drawing has no text layer; its labels are stroked vectors. Scale: the 22.8600 mm dimension
line runs from 126.72 to 457.68 pt, so 14.4777 pt per mm. The outline's left edge is at
x 108.36 pt and its top edge at y 163.68 pt; every reading below is in millimetres from that
top-left corner, x right, y down. Checks against the printed labels:

- outline 25.396 to 25.405 mm wide and 34.298 to 34.307 mm tall (labels 25.4000 and 34.3000);
- header rows at x 1.264 and 24.124, 22.860 apart (label 22.8600);
- hole circles 2.014 mm across at (2.499, 3.295) and (22.897, 3.295), 20.398 apart and 2.499 from
  the left edge (labels 2.0000, 20.4000, 2.5000);
- the 17.7000 mm dimension ends midway between pads 4 and 5 (16.598 mm from the top edge,
  34.298 − 16.598 = 17.70), not on a pad (recorded as a conflict in `research.json`).

Header pads: 16 filled circles 1.716 mm across, centres at y 7.704, 10.249, 12.785, 15.330,
17.866, 20.411, 22.947, 25.483 in both rows (mean step 2.540 mm). The pitch is measured, not
printed on the drawing.

Outline: top corners are 4.0 mm arcs, bottom corners 1.0 mm arcs. At the USB end the left edge
steps in: x = 0 down to y 26.598, a straight diagonal to (1.898, 27.502), then x = 1.898 down to
the bottom corner. Arcs were typed as 15 degree chords (7 points per corner).

Two filled 2.014 mm circles at (24.298, 5.698) and (6.295, 33.200) are pads with no hole and no
label (the "9th pad" of the recipe, and a second one). No source says what they are, so they are
not drawn (see "Left out").

## How the photos were calibrated

Both photos are close to straight on. For each, the 16 see-through header holes and the 2
mounting holes were found as white blobs, and a plane homography (8 parameters, least squares)
was fitted from photo pixels to the drawing's millimetre frame above. The bottom photo is a
mirror view, so its left column was matched to J3 and its left hole to the right-hand hole.
Residuals at the 18 holes: top photo at most 0.017 mm (rms 0.008), bottom photo at most
0.029 mm (rms 0.010). Body edges were then read by sampling pixel brightness along lines given in
millimetres. Features that stand above the board (a socket's top face) are shifted outward a
little by perspective, so photo readings are good to about ±0.2 mm.

## The position tool

Every reading was typed into one CSV in the drawing's own frame (`ref,x,y,w,h,layer,value`;
`w` and `h` along the drawing's x and y) and converted with:

```
python3 -I tools/positions/table.py <readings.csv> --board 25.4 34.3 --top up --y down
```

It printed `"warnings": []` and size 34.3 × 25.4. The outline vertices and the two holes went
through the same CSV as zero-size rows, so no axis was converted by hand.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 34.3 × 25.4 mm | Drawing labels | Printed dimension |
| Thickness | 1.6 mm | No source. Settled rule for unstated thickness | **Estimate** |
| Outline | Polygon, 30 points | Drawing vector path, through `table.py` | ±0.01 mm |
| J2 pin 1 (RST) | x −9.446, z 11.436; pitch 2.54, step +1 | Drawing pads, through `table.py` | ±0.01 mm |
| J3 pin 1 (TX) | x −9.446, z −11.424; pitch 2.54, step +1 | Same | ±0.01 mm |
| P1 pin 1 (GND) | x 11.951, z −7.599; pitch 1.0, step +1, along x | Drawing: four 1.608 × 0.6 mm pads at drawing x 20.299, y 29.101, 30.100, 31.099, 32.102 | ±0.01 mm |
| Holes | (−13.855, 10.201) and (−13.855, −10.197), 2.0 mm | Drawing circles; diameter from the 2.0000 label | ±0.01 mm |

The two header rows sit 0.006 mm off the board's centre line (z 11.436 and −11.424); the data
keeps the measured values.

## Parts

Centres are (x, z) in site coordinates from the tool. Sizes are `w` along x and `d` along z
before turning, as in `board.json`. For `chip-soic`, `d` is the width across the legs, not the
body: the shape builder takes about 1 mm of leg off each side (with `d` 6.0 it draws a 3.9 mm
body), and under 4 mm long it draws five SOT-23-5 legs only when `d` is at least 0.9 × `w`
(`.worktrees/viewer/src/viewer/shapes/chips.ts`, `chipSoic`).

| Part id | Designator | Shape | Centre | w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| `esp8266` | U1 ESP8266EX | `chip`, rot 90 | −3.648, −2.700 | 5.0 × 5.0 × 0.85 | Centre of the 3.15 mm exposed pad and the 32 QFN pads on the drawing. 5 × 5 mm from the datasheet (F98). | Position ±0.02; size from datasheet; **height estimate** |
| `flash` | U3 25Q-150MIL | `chip-soic`, rot 90 | −3.946, 6.375 | 4.9 × 6.0 × 1.5 | Centre of the eight 0.6 × 1.6 mm pads (drawing x 4.418 to 8.231 at y 10.506 and 15.902, rows 5.40 mm apart). `d` 6.0 is the lead span, which draws a 3.9 mm body with legs ending on the pads. | Position ±0.02; **body 4.9 × 3.9 mm, lead span 6.0 mm and height estimate** (usual 150 mil SOIC-8) |
| `usb-serial` | U4 CH340C | `chip-soic`, rot 270 | 4.550, −4.499 | 9.9 × 6.0 × 1.5 | Centre of the sixteen 0.6 × 1.55 mm pads (drawing x 12.756 to 21.642 at y 19.002 and 24.398, rows 5.40 mm apart). `d` 6.0 is the lead span, as for the flash. | Position ±0.02; **body 9.9 × 3.9 mm, lead span 6.0 mm and height estimate** (usual SOP-16) |
| `regulator` | U2 ME6211C33 | `chip-soic`, rot 270 | 6.353, 8.201 | 2.9 × 2.8 × 1.1 | Centre of the five SOT-23-5 pads (two at drawing y 22.201, three at 24.804). `d` 2.8 is the width across the legs (body about 1.6 mm), so the shape draws five legs, three toward the USB end. | Position ±0.02; **body size, lead span and height estimate** |
| `crystal` | Y1 26 MHz | `crystal-smd` | −3.847, −8.001 | 3.2 × 2.5 × 0.8 | Centre of the four 1.0 × 1.1 mm pads. The top photo shows the can about 3.1 mm along the rows and 2.5 mm across. | Position ±0.02; **size and height estimate** |
| `led` | LED1 (LED_0603_B) | `led` | 15.503, −5.800 | 1.6 × 0.8 × 0.6 | Centre of the 0.8 mm pad pair at drawing (18.500, 31.903) and (18.500, 33.403), matched to the LED on the top photo and the pin picture. | Position ±0.02; **size and height estimate** (0603 from the schematic value) |
| `usb` | J1 USB_C_16P | `usb-c`, rot 0, overhang | 13.700, 0.002 | 7.7 × 8.7 × 3.2 | Across: centred on the footprint (shell slots at drawing x 8.371 and 17.025); shell width 8.7 and rear edge at drawing y 27.0 measured from the top photo. Front edge put 0.4 mm past the board edge (see below). | Centre across ±0.02; rear edge ±0.2; **front edge and height estimate** |
| `i2c-socket` | P1 SH1.0_4P(I2C) | `jst`, rot 270 | 13.450, −10.250 | 4.4 × 6.45 × 2.9 | Body measured from the top photo: drawing x 20.75 to 25.15, y 27.35 to 33.8; opening toward the J3 edge. Centred on the pads along x. | ±0.2; **height estimate** |
| `reset-button` | SW1 SW_2x4x3.5 | `button-side`, rot 90, overhang | 13.501, 10.325 | 3.55 × 4.55 × 2.0 | Body and actuator measured from the top photo: actuator tip at drawing x 0.6, body back at 4.15, body y 28.4 to 33.0. Centre along the rows from the four pads (drawing y 30.651). The actuator sticks out past the stepped edge, hence overhang. | ±0.2; **height estimate** |
| `antenna` | ANT1 ANT_PCB_2.4G_15.2MM_F | `antenna` | −14.650, 0.725 | 4.4 × 14.35 × 0 | Measured from the top photo: the meander's copper runs from drawing x 4.8 to 19.15 and y 0.3 to 4.7. The drawing shows no antenna. | ±0.2 |
| `sleep-jumper` | JP1 (printed SLEEP) | two `pad`, `face: "bottom"` | −8.464, 6.795 and −8.478, 5.897 | 1.12 × 0.5 each | Measured from the bottom photo: two gold pads centred at drawing (5.905, 8.686) and (6.803, 8.672), each about 0.5 × 1.1 mm. The drawing shows top copper only. | ±0.15 |

`pad` and `antenna` ignore `h`, so it is 0.

**USB-C front edge.** No source dimensions the socket body (research `leftOut`). The photos
disagree slightly: the top photo shows the shell front level with the board edge, the bottom
photo shows about 0.5 mm of shell past the edge, and LOLIN's rendered pin picture shows more.
The data puts the front 0.4 mm past the edge and marks the shape `overhang: true`. This is an
estimate.

**Turns and markings.** Chip markings were read on the top photo:

- CH340C: text upright along the drawing's +x (site −z), pin-1 dot at the lower left (site +x,
  +z). `rot` 270 meets both shape conventions.
- Flash: text upside down, pin-1 dot at the upper right (site −x, −z). `rot` 90 meets both
  conventions.
- ESP8266EX: text runs down the drawing (site +x) and the pin-1 dot is at the upper right (site
  −x, −z). No turn gives both, because Espressif's marking puts the dot on the other side of the
  text from the shape convention. `rot` 90 puts the pin-1 mark where the photo and the pin
  picture show it; the drawn text then runs across the board instead of along it.
- ME6211C33: no marking legible. Its three-pad row is at the USB end (site +x), where SOT-23-5
  pins 1 to 3 are, so `rot` 270 puts the pin-1 corner on that row. Which end of the row pin 1 is
  at is not known from any source.
- Crystal, LED: no direction modelled.

All parts sit square to the board; none is turned at another angle.

## Estimates, all in one place

1. Board thickness 1.6 mm.
2. ESP8266EX height 0.85 mm.
3. Flash body 4.9 × 3.9 mm, lead span 6.0 mm (the shape's `d`), height 1.5 mm.
4. CH340C body 9.9 × 3.9 mm, lead span 6.0 mm (the shape's `d`), height 1.5 mm.
5. ME6211C33 body 2.9 × 1.6 mm, width across the legs 2.8 mm (the shape's `d`), height 1.1 mm.
6. Crystal 3.2 × 2.5 mm, height 0.8 mm.
7. LED 1.6 × 0.8 mm, height 0.6 mm.
8. USB-C front edge (0.4 mm past the board edge) and height 3.2 mm.
9. I2C socket height 2.9 mm.
10. Reset button height 2.0 mm.

Measured from a picture (not estimates, but less exact than the drawing): the antenna area, the
USB-C width and rear edge, the I2C socket body, the reset button body, and the SLEEP jumper pads.
No pin position is estimated or measured from a picture: every header and socket pin comes from
the drawing's copper.

## Box shapes

None. Every part uses a named shape from the library.

## Pin decisions

- **Order.** J2 and J3 follow the schematic header symbols, pin 1 at the antenna end (F20, F21),
  checked against the pin picture (F26) and the underside print (F23, F24).
- **`name`, `printed`, `code`** (recipe answer 2). `name` is LOLIN's pin-table name (D0 to D8,
  TX, RX, A0, RST, 3V3; F28 to F43). `printed` is what V4.0.0 prints on the underside: the GPIO
  number. `code` is the GPIO number (F44, F45); A0 is typed `A0` (F50). The SCK, MISO, MOSI, SS,
  SCL and SDA boxes printed beside some numbers are bus labels and are shown as buses, not in
  `printed`.
- **G and 5V (J3 pins 7 and 8).** LOLIN's only pin table is on the V3.1.0 page and calls these
  positions G and 5V (F40, F41). Fix round 1 applies README section 4 ("`name`: the name in the
  maker's pin table") and recipe answer 2 the same way as for the D pins: `name` is `G` and `5V`,
  `printed` is what V4.0.0 prints, `GND` and `VBUS` (F21, F23). The page's text calls the pin
  "the 5V pin" and says once that the board prints VBUS. "Where sources disagree" shows both
  names and the V3.0.0 fuse and diode (F69, F107). No coordinator ruling covers it (see "Open for
  the coordinator").
- **LOLIN I2C port pins.** P1 has no row in LOLIN's pin table, so its pins take the schematic's
  names (GND, SDA, SCL, 3V3; F67).
- **I2C socket P1.** Numbered as the schematic numbers it (1 GND, 2 SDA, 3 SCL, 4 3V3; F67), pin 1
  nearest the antenna as in the pin picture (F27). SDA and SCL carry the same `code` as D2 and D1
  with "Same pin as" notes (settled rule).
- **Interrupt tags.** The core takes an interrupt on every GPIO except GPIO16, and its code
  singles out the pins below 16 (F72: `digitalPinToInterrupt(p)` gives `p` only when `p < 16`).
  Not every header pin can, so the settled rule applies as written: the `interrupt` tag is on the
  ten pins that can (D1 to D8, TX, RX) and on SDA and SCL of the LOLIN I2C port, which are the same
  chip pins as D2 and D1. D0 has no tag; `pinIntro`, D0's note and a watch-out say why.
- **PWM tags.** None. The core lets every GPIO from 0 to 16 do PWM (F73 to F75), which is every
  digital header pin, so by the same rule no pin is singled out and `pinIntro` says so once.
  LOLIN's "except D0" is a conflict entry (README rule 3: the core decides PWM pins). This
  disagrees with the recipe's per-board note and is open for the coordinator.
- **Careful pins.** D3, D4, D8 (read at start-up, 12 kΩ on the board, F56, F59), TX and RX (wired
  to the CH340C, F62; TX not low at power-up, F55), D1 and D2 (also on the I2C socket, recipe
  decision on core defaults that land on board parts), A0 (takes 3.2 V, less than the board's
  3.3 V, F14), 5V (printed VBUS; straight to USB, F69). Each warning is one sentence; the 12 kΩ
  pulls on D3, D4 and D8 and the TX line's Serial role are in the pins' notes.
- **RST has no warning.** It is wired to the reset button, a 12 kΩ pull-up, a 100 nF capacitor
  and the USB-to-serial chip's auto-reset (F60, F63), which README section 4 would make Careful.
  The worked example's EN pin, wired the same way to a button and auto-reset, has no warning, so
  this page does the same and its note says what pulls it low. Open for the coordinator (item 5).
- **TX and the 470 Ω resistor.** The TX header pin is on the same net as the CH340C's RXD input,
  with no resistor between them; R8 470 Ω sits between that net and the ESP8266EX's U0TXD (GPIO1)
  (F21, F22, F62 value). The TX warning and the USB-to-serial chip's text say it that way (fix
  round 3). F62's claim sentence reads as if the pin were on the chip side; see "Open for the
  coordinator" item 6.
- **A0 functions.** `functions` is LOLIN's own function text for A0, "Analog input" (F30, without
  the "max 3.2V", which is the pin's warning). The chip's TOUT pin sits behind the divider and is
  named only in the note (F66).
- **Temperature row.** Espressif's Table 5-1 gives a bare "Operating Temperature Range" with no
  mention of ambient air (F81), so the limits row is named "Operating temperature of the
  ESP8266EX", not an air temperature.
- **A0 note.** It also says that `ESP.getVcc()` cannot measure the supply on this board, because
  the divider keeps the chip's ADC pin connected (F66, F113, F114).
- **Flash pins.** GPIO6 to GPIO11 reach only the flash chip (F68), so they are named in the flash
  part's text and are not pins.
- **D4's Serial1 role.** The core sends Serial1 on GPIO2 (F51), so D4 carries a default serial
  transmit role besides its LED and start-up notes.

## Left out

- **Breadboard filter.** No LOLIN source says the board fits a breadboard, so `filters.shape` is
  empty and no card fact claims it.
- **Auto-reset transistors U5 (UMH3N).** The recipe draws it only if a watch-out names it. It is
  mentioned in the D3 note and the USB-to-serial chip's text, not modelled as a part; D3 and RST therefore
  have no `sharedWith` for it.
- **The two round 2 mm pads** (drawing (24.30, 5.70) and (6.30, 33.20) mm). No source says what
  they are. Not drawn.
- **LED colour.** The schematic value `LED_0603_B` does not spell out a colour, and no text names
  one. The page says "on-board LED".
- **Flash part number.** The schematic gives only `25Q-150MIL`; the photo's PUYA logo has an
  illegible part number. No part number on the page.
- **Regulator current, 5V pin input range, total IO current.** Not published by LOLIN or
  Espressif, and the ME6211 maker's site did not answer the researcher. Shown as rows with no
  number and "Not specified by ...". The two regulator rows are open for the coordinator (see
  below): the recipe takes a regulator limit no maker states from the regulator's datasheet, and
  that datasheet could not be opened.
- **Level shifter advice.** No research fact says what a 5 V signal needs before it reaches a pin,
  so the 3.3 V watch-out says only that 5 V is above Espressif's 3.6 V input limit (F13, F78).
- **Supply ranges of the flash chip and the CH340C.** Not in the research file. The 3V3 limits
  row is the ESP8266EX's range only and is named for the 3V3 line, not for feeding the 3V3 pin.
- **Boards older than V3.0.0.** The page names the fuse and diode on the 5V pin only for V3.0.0,
  the one older schematic LOLIN publishes (F107). V3.1.0 has no schematic of its own (its page
  links the V3.0.0 file) and V2.x is not covered.
- **Powering through the 3V3 pin.** No source says the 3V3 pin may be used as an input, so its
  note says only that it is the regulator's output.
- **Absolute maximum ratings.** The ESP8266EX datasheet has none; the absolute-maximum table has
  two rows that say so, and the 3.6 V input limit sits in the recommended table as Table 5-1 gives
  it.
- **CH340 driver page.** In `alsoWorthKnowing`, but not a source in the research file.
- **USB-C CC resistors.** Present on the schematic, but no LOLIN text says what they mean for
  USB-C to USB-C cables (research `alsoWorthKnowing`), so the page does not mention them.
- **`Serial.swap()` pins as bus roles.** The swap moves Serial to GPIO15 and GPIO13; it is a
  watch-out sentence, not a default bus role on D7 and D8.
- **Header packing.** No LOLIN text says whether header strips come in the bag. The recipe
  decision draws the holes bare (`holes`), as the maker's photos show; `modelNote` says only that
  the photos show bare holes.
- **What VIO is.** Espressif's Table 5-1 gives the input and output levels as fractions of VIO
  (F78, F79) and the datasheet does not define VIO. That VIO is the 3.3 V line on this board is an
  inference no fact supports, so the limits note says only that the datasheet does not define it.
- **The core's menu name as an alias.** `LOLIN(WEMOS) D1 R2 & mini` (F18) also names the D1 R2,
  a different board, and the site's search matches any part of the joined aliases, so a search
  for "D1 R2" would land here. It is not an alias; the ESP8266EX part's text gives it as the name
  the Arduino board menu shows.
- **ESD rating, storage of the board, Wire speed, OTA flash layouts.** True and sourced
  (`research.json`), not on the page.

## Open for the coordinator

These are on the page as the README's rules decide them, but no coordinator ruling covers them.

1. **PWM on D0.** The page says D0 (GPIO16) can do PWM, following README rule 3 (the maker's
   code decides PWM pins): the core's reference, `digitalPinHasPWM()` and the PWM code all
   accept pin 16 (F73 to F75). The recipe's per-board note repeats LOLIN's board page, "D0/GPIO16
   has no PWM" (F71). The research file asks the coordinator to confirm. If the coordinator rules for LOLIN, change `pinIntro` to "every pin except D0"
   and reword the conflict entry.
2. **Regulator limits.** The 3V3 output current and the 5V pin's input range are "Not specified
   by LOLIN". The recipe says a regulator limit no maker states comes from the regulator's
   datasheet, but microne.com.cn did not answer the researcher (two tries) and did not answer in
   fix round 1 either (two tries, "Network is unreachable"). README section 8 makes a document
   that cannot be opened a stop-and-report item; the rows stay as they are until the coordinator
   decides.
3. **G and 5V names.** Applied as the pin rule reads (above). The coordinator may prefer the V4.0.0
   print as `name` for these two, since LOLIN's table was published with V3.1.0.
4. **Research file.** Its conflicts and notes for the builder pointed four times to "recipeGaps",
   a key the file does not have. Fix round 2 reworded those four entries
   (`conflictsBetweenSources` 4 and 8, `notesForBuilder` 1 and 6) to say what the page does and to
   point here instead; conflict 4 no longer says to tag D0 `pwm`. In fix round 1 the "ninth pad"
   conflict entry was reworded to agree with fact F105. No fact was changed in either round.
5. **RST warning.** The fix round 3 review noted that research `notesForBuilder` 4 lists RST
   among the Careful pins (button, pull-up, capacitor, auto-reset; F63) and README section 4 makes
   a pin wired to a button Careful, while the worked example's EN pin has no warning. The page
   follows the worked example. If the coordinator rules for a warning, a sourced sentence is
   "Wired to the reset button and the USB-to-serial chip's auto-reset, which pull it low."
   {lolin-d1-mini-v4-schematic} (F60, F63); the same ruling should then reach the worked example.
6. **F62's claim sentence.** It says "TX (GPIO1) goes through R8 470 ohm to the CH340C's RXD
   input", which reads as if the TX header pin were on the chip side of R8. Its value and quote
   ("U0TXD - R8 470 - TX; TX net = U4 pin 3 RXD") and F21, F22 are right, and the page follows
   them. The builder may not change research facts, so the sentence is left for the coordinator
   or the researcher to reword ("GPIO1 reaches the TX net, the CH340C's RXD input, through R8
   470 ohm").

Items 1 and 3 were raised again in the fix round 3 review as polish needing a ruling; the data
is unchanged until the coordinator rules.

## Conflicts

The page shows eight: board size, pull resistor values, PWM on D0, the 5V and G names, supply
range, pin picture against board print, the V3.1.0 page's "Schematic V3.1.0" link that opens the
V3.0.0 file (added in fix round 2: the page relies on both that page and that file, so a reader
following LOLIN's link meets it), and the two round pads. Also in `research.json` and not shown:
the V3.1.0 page still says "V3.1.0(current)"; V3 micro-USB against a mini-B symbol on the V3.0.0 schematic; the recipe's
17.7 mm anchor (to the header's centre line, not to a pad); the recipe's datasheet page numbers
(PDF pages, not printed pages).

## Mirror check

Rendered from `board.json` in the flat drawing's orientation (−x at the top, +z on the left) and
compared with LOLIN's pin picture: antenna and holes at the top; RST, A0, 16 ... 3V3 down the
left with RST first; TX, RX, 5 ... VBUS down the right with TX first; reset button in the notch
at the lower left with its actuator toward the left edge; USB-C at the bottom centre opening
downward; I2C socket at the lower right opening toward the right edge with GND nearest the
antenna; LED between the USB-C socket and the I2C socket. All match. The site's own render has
not been run here (`board:check` builds the site, which this task does not run).
