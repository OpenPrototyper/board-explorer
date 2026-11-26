# ESP32-CAM (AI-Thinker): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, every estimate, the licence of every maker file used, and
what was left out. Pin facts, limits and conflicts come from `research.json` in this folder
(checked on 2026-11-24); nothing on the page comes from memory.

The page is a community board (`provenance: "community"`, maker `community`), as the
partial-makers recipe's answer 6 decides. It models AI-Thinker's design as drawn in schematic
ESP32_CAM revision 1.6 (2018-01-30).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the header rows (antenna end negative), `z` across them (header P2, the 5V row,
positive; header P1, the 3V3 row, negative). The top face is the module face (the face the
pin picture and the dimension drawing show). Shapes stand on that face; `h` is height above it.

## Maker files used for the model

None of these files is copied into this repository. Each was downloaded with a generic client
into its own empty folder under the scratch directory, read there, and only numbers were
written down.

| File | Link (original URL beside it) | What was read | Licence |
|---|---|---|---|
| ESP32-CAM specification V1.0, page 1 drawing (embedded image, 665 × 797 px) | https://web.archive.org/web/20220701131728id_/https://docs.ai-thinker.com/_media/esp32/docs/esp32-cam_product_specification_zh.pdf (original `https://docs.ai-thinker.com/_media/esp32/docs/esp32-cam_product_specification_zh.pdf`) | Outline 27 × 40 mm, header rows 22.86 mm apart, 2.54 mm pitch, 4.58 mm from the last pins to the far edge, antenna area 6.218 mm, corner radius (measured) | Footer "Copyright © 2017 Shenzhen Ai-Thinker Technology Co., Ltd All Rights Reserved". Numbers only, linked, not copied. |
| Pin definition picture (PNG 1701 × 843 px) | https://web.archive.org/web/20241121111126im_/https://docs.ai-thinker.com/_media/esp32/boards/269b17ad-f1e6-4295-a407-45300983906e.png (original `https://docs.ai-thinker.com/_media/esp32/boards/269b17ad-f1e6-4295-a407-45300983906e.png`) | Which end is at the top (antenna), which row is on which side, and the centre and size of every part on the module face | Part of the wiki, whose footer says "CC Attribution 4.0 International" except where noted. Not copied either way. |
| Pictures of both faces `cam.65规格书.jpg` (1267 × 877 px) | https://web.archive.org/web/20220701131737im_/https://docs.ai-thinker.com/_media/esp32/boards/cam.65%E8%A7%84%E6%A0%BC%E4%B9%A6.jpg | Which parts are on which face; printed labels (`printed`); the square pads at 5V and 3V3 | Wiki picture, CC BY 4.0 by the wiki footer; the same render is on the specification's page 1, which says All Rights Reserved. Not copied. |
| ESP32_CAM schematic revision 1.6 | https://web.archive.org/web/20250130103004id_/https://docs.ai-thinker.com/_media/esp32/docs/esp32_cam_sch.pdf | Not opened again by the builder; every schematic fact on the page is a quoted fact in `research.json` | No licence text in the title block. Treated as all rights reserved. |
| ESP32-S module specification | https://web.archive.org/web/20201023001717id_/https://docs.ai-thinker.com/_media/esp32/docs/esp32-s_product_specification_zh.pdf | Module size 18.0 × 25.5 × 3.0 mm (via `research.json` F105) | "All Rights Reserved"; grants no licence. |

Other cited sources and their licences: Espressif's ESP32 datasheet ("All rights reserved",
grants no licence); ESP-IDF, esptool and ESP-FAQ pages (Espressif); arduino-esp32 files cited at
commit 58531a1 (LGPL-2.1). The wiki, specification and schematic state three different things
(CC BY 4.0, All Rights Reserved, nothing); AI-Thinker's new site says MIT. The page links them and
copies nothing.

## Which edge is the top (`--top up`)

AI-Thinker's pin picture and the specification's drawing both put the antenna at the top, the
5V row (schematic P2, GPIO4 to 5V) on the left and the 3V3 row (P1, GND to 3V3) on the right.
So the drawing's top edge becomes the top of the flat drawing (`--top up`, README section 2,
recipe answer 1). With that, P2 lands on +z, P1 on -z, and pin 1 of both rows at the -x
(antenna) end. Mirror check for the coordinator: P2's 5V and P1's 3V3, the square pads on the
drawing, must sit at the +x end, with P2 on the left of the flat drawing.

## How positions were measured

Command, from the repository root:

```
python3 -I tools/positions/table.py <scratch>/work/readings.csv --board 27 40 --top up --y down
```

The CSV holds readings in the drawing's own frame: millimetres from the outline's top-left
corner, x right, y down. The tool printed no warnings.

**Drawing (specification page 1).** The outline lines sit at pixel columns 92 and 559 and rows
54 and 746 (467 × 692 px). Header pad centres are at columns 127.97 and 523.55 (395.6 px for
22.86 mm) and rows 358.85 to 666.48 (7 pitches of 43.95 px for 2.54 mm). Both give 17.30 px per
mm, and the outline measures 27.0 × 40.0 mm. The rows are centred across the width to 0.01 mm
((127.97 + 523.55) / 2 = 325.8 px, outline centre 325.5 px). Header readings typed into the CSV
are the printed dimensions: rows at 2.07 and 24.93 mm from the left edge ((27 − 22.86) / 2), pin
8 at 40 − 4.58 = 35.42 mm and pin 1 at 35.42 − 7 × 2.54 = 17.64 mm from the top edge. The pixel
check gives 17.62 and 35.40 mm.

**Pin picture.** The render is near orthographic. Header pad centres: left column x 659.6 px,
right column 998.8 px (339.2 px for 22.86 mm), pin 1 at y 408.35 and 408.6 px, pin 8 at 672.18
and 672.3 px (37.68 px pitch). Scale 14.836 px per mm, the same both ways to 0.03 %. Picture
pixels were turned into drawing millimetres by that scale, anchored on the pad columns' midpoint
(829.2 px = 13.5 mm) and the pin-1 row (408.48 px = 17.64 mm). Check: the board's edges in the
picture land at x 0.07 and 27.10 mm and y −0.05 and 39.99 mm, within 0.1 mm of the drawing's
outline. Part edges were read on 2× and 3× zooms with a 10 px grid, about ±3 px, so about
±0.3 mm.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 40 × 27 mm | Specification drawing (the table says 40.5 mm: conflict on the page) | Printed dimension |
| Thickness | 1.6 mm | No source states it (README settled rule) | **Estimate** |
| Corner radius | 2.9 mm | Measured on the drawing: arc fits a 50 px radius (points at 8 and 20 px from the top edge) | Measured, ±0.2 mm |
| P1 pin 1 (GND) | x −2.36, z −11.43 | Drawing dimensions, via `table.py` | ±0.05 mm |
| P2 pin 1 (GPIO4) | x −2.36, z +11.43 | Same | ±0.05 mm |
| Holes | none | The drawing shows none and no document mentions any | |

Overall height: the specification gives 4.5 mm (±0.2) for the whole board (F14). This does not
check the 1.6 mm estimate: the microSD slot and camera connector on the other face (F109) add
height too, and no source gives their heights, so the 4.5 mm cannot be split between the board,
the module and those parts. The 1.6 mm stays an estimate.

Colours (`appearance`): black mask `#1B2333` and gold pads `#D4AF37`, read from both AI-Thinker
renders (the pin picture and `cam.65规格书.jpg`), which show a black board with gold header pads
and gold module pads. No AI-Thinker text states the colour or the pad finish, and copies sold by
other makers may differ. **This is a reading of renders, not a stated fact.**

## Parts

Centres are (x, z) from `table.py`. Sizes are w along x, d along z, h up, before `rot`.

| Part (shape) | Designator | Centre | w × d × h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| ESP-32S module (`module`) | M1 | −7.043, −0.054 | 25.5 × 18.0 × 0.8, rot 180 | Centre measured from the pin picture (module outline lines at px 696, 964, 149, 529; 18.07 × 25.6 mm measured). Size 18.0 × 25.5 from the ESP-32S specification. rot 180 puts its printed antenna at −x. Module board thickness 0.8 mm. | Position measured ±0.3 mm; **0.8 mm is an estimate** |
| Module can (`can`) | on M1 | −4.01, −0.003 | 17.53 × 16.41 × 3.0 | Can edges measured from the pin picture (px 707.5 to 951, 254 to 514). Height 3.0 mm is the whole module's thickness from the ESP-32S specification. | Measured ±0.3 mm |
| 3.3 V regulator (`regulator`) | U2, AMS1117, SOT-223 (pin picture) | 15.604, 1.24 | 6.97 × 6.86 × 1.8, rot 180 | Outline over legs and tab measured from the pin picture (px 760 to 861.7, 623.3 to 726.7). Its three legs face the antenna (−x) and its tab +x, so rot 180 (the builder puts the legs at +x). | Measured ±0.3 mm; **height 1.8 mm is an estimate** |
| PSRAM (`chip-soic`) | U5, printed SO8W | 14.647, −6.909 | 5.39 × 8.2 × 2.0, rot 90 | Body 5.39 mm square, legs out to 8.2 mm along x, measured from the pin picture (px 891.7 to 971.7, 600 to 721.7). Legs are on the ±x sides and the pin-1 dot is at the −x, −z corner, which rot 90 gives. | Measured ±0.3 mm; **height 2.0 mm is an estimate** |
| Reset button (`button`) | K1, printed RST | 16.865, 7.954 | 4.0 × 3.2 × 2.0 | Body measured from the pin picture (px 687.3 to 735, 664 to 723.3); its metal ends are at ±x. | Measured ±0.3 mm; **height 2.0 mm is an estimate** |
| LED1 (`led`) | LED1 | 9.019, 3.404 | 1.06 × 1.53 × 0.6 | Body measured from the pin picture (px 767.3 to 790, 569.3 to 585), lying across the board. | Measured ±0.3 mm; **height 0.6 mm is an estimate** |
| Camera connector | Cam1 | not drawn | | On the other face (see below) | |
| microSD slot | SD1 | not drawn | | On the other face | |
| Flash LED | LED_FLASH1 | not drawn | | On the other face | |

### Box shapes

None. No part uses `box`.

### Why three parts have no shape

The microSD slot, the camera connector and the flash LED are on the memory card face. The only
maker picture of that face (`esp32cam-photo`, right half) shows it from below, flipped top to
bottom against the drawing (5V and 3V3 at its top, the antenna end at its bottom, the 5V row
still on the left). `table.py` turns a view by quarter turns and never mirrors it, so these
readings cannot go through it as they stand, and the research file asks for this to go to the
coordinator rather than be converted by hand (README rule 6). The three parts are on the page
with their text, facts and pins, and no shape, so the 3D view shows a bare underside. This is
still open after fix round 3 (the reviewer marks it as needing a decision before publication) and must not be lost when the board is published. See the notes for
the coordinator in the build report.

### Shapes the recipe lists that the page does not use

- `antenna`: the `module` builder already draws the module's printed antenna on its antenna
  end, which is where the drawing's 6.218 mm antenna area is. A separate flat `antenna` shape
  would sit under the module's own board, out of sight.
- `camera`: no source says a camera ships with the board or where it sits when fitted
  (research `leftOut`). Only the connector is described.
- `capacitor` for C4: no watch-out names it.

## Pin choices

- `name` is the label in the GPIO column of AI-Thinker's pin picture (GPIO1, GPIO3, GPIO4, 3.3V,
  3.3V/5V), `printed` the silkscreen from the picture of the memory card face (U0T, IO4, 3V3,
  VCC), `code` the GPIO number. Fix round 1: the serial pins were renamed from U0TXD/U0RXD
  (the picture's function column) to GPIO1/GPIO3 (ids `io1`, `io3`), category `digital`, so every
  GPIO follows the same column (README settled rule for community boards). U0TXD and U0RXD stay
  in their functions, notes and bus roles.
- Numbering follows the schematic: each header from 1 at the antenna end. The specification
  numbers all 16 pins round the board; that is a conflict on the page.
- GPIO0 carries neither the `analog-in` nor the `touch` tag. It is the camera's clock (schematic)
  and AI-Thinker says to leave it unconnected in use (wiki note 3), so the board itself blocks
  both uses (espressif recipe decision on analog inputs the board blocks). No document says in so many words that
  the camera blocks the ADC or touch; this is the builder's call, flagged for the second reader.
  Fix round 2 removed GPIO0's note: it repeated the warning, and its reason for the missing tags
  rested on no source. The warning now carries the upload instruction (F81, F83) and AI-Thinker's
  advice to leave the pin unconnected otherwise (F76).
- `functions` hold the pin picture's names (F28, F29: GPIO name and one function) plus the ADC2
  and touch channels behind the tags (F38, Espressif Table 2-1). GPIO0 has neither tag, so fix
  round 3 took ADC2_CH1 and TOUCH1 out of its functions too: it keeps only GPIO0 and CSI_MCLK
  (F29). Fix round 2 removed the JTAG names
  (MTMS, MTDO, MTCK, MTDI) from GPIO14, 15, 13 and 12: they came from Espressif's table, not the
  maker's picture.
- GPIO15's warning says what its reset level does: low at reset silences the boot messages (F82).
  The board's 47 kΩ pull-up keeps it high, the same as the chip's default.
- GPIO16 is Do not use (PSRAM chip select), following espressif recipe step 11. Fix round 3: the
  warning and the watch-out now cite ESP-FAQ ("GPIO16 and GPIO17 are saved for PSRAM if there is
  any", F92) instead of the ESP-IDF note about memory inside the module (F87), because this
  board's PSRAM is a separate chip, U5.
- GPIO4 carries the core's Serial2 receive default (`HardwareSerial.h`) as a default bus role.
- The core's I2C (21, 22), SPI (5, 18, 19, 23), Serial1 (26, 27) and Serial2 transmit (25)
  defaults reach no header pin; they are named in the camera connector's text (F39, F43), and
  GPIO4's note says Serial2's transmit pin is the camera's VSYNC line.
- No pin is tagged `interrupt` or `pwm`. The pin intro says PWM can go to any pin (ESP-IDF GPIO
  page, F90). It does not say every pin can interrupt: the research file has no quote for that.
- Fix round 3 removed "Touch pins can sense a finger" from the pin intro (no research fact says
  what touch sensing does; F38 only names T0 to T6) and now cites the schematic (F25, F26) for
  the numbering from the antenna end, the pin picture only for the names.

## Limits added in fix round 2

- Supply of the ESP-32S module, 3.0 / 3.3 / 3.6 V, with the note that it asks for more than
  500 mA (F18, F102).
- Input read as high, 2.48 to 3.6 V, and read as low, −0.3 to 0.82 V (F18, F101). Both sources
  give the thresholds as 0.75 × VDD and 0.25 × VDD; the volts are that arithmetic at the 3.3 V
  supply, rounded to 0.01 V toward the safe side (2.475 up to 2.48, 0.825 down to 0.82; fix
  round 3), and the row notes say so.

## Changes in fix round 3

- The operating temperature row is named "Operating temperature" (F21 says 工作温度, not air
  temperature).
- The limits note now says which rows are whose: pin rows and the chip's supply limit are
  Espressif's, the 3.3 V rail row is the ESP-32S module's, the rest are AI-Thinker's board figures.
- The PSRAM conflict no longer says code reaches 4 MB "at a time" (F94 says only that up to 4 MB
  of addresses can be used); the page gives the 8 MB fitted and nothing more.
- Reset button: body and facts from F67 (K1 joins CHP_PU to GND, R6 10 kΩ pull-up) and F107
  (printed RST). LED1: facts from F68 (GPIO33, R4 1 kΩ from 3V3, lit when low) and F107. Flash
  LED: body from F57 (GPIO4 is also SD DATA1). Regulator: body from F66 and F125.
- `modelNote` no longer states the pin direction as a fact: it says the 3D view draws the pins
  out of the memory card face, that no source says so, and that the reader should check the
  board. The style stays `male-down` because the recipe's answer 3 names it; which face that
  answer meant is a question for the coordinator (see below).

## Left out

- What touch sensing does ("can sense a finger"): no research fact. Removed from the pin intro in
  fix round 3.
- That a camera "uses 15 pins" at the connector (F41 counts GPIO32): 14 chip pins reach Cam1;
  GPIO32 drives Q2 (F69) and the connector's PWDN goes to GND through R3 (F70).
- A level shifter as the 5 V remedy: ESP-FAQ names a voltage divider (F98), so the page does.
- Whether every GPIO can raise an interrupt: no quote in the research file (F90 covers output
  routing only), so the pin intro does not say it. The README's settled rule wants that sentence
  in `pinIntro`; it needs a quoted Espressif fact first. Sent back to research.
- The wiki's "UART/SPI/I2C/PWM/ADC/DAC" interface list: no quoted fact in the research file (only
  the specification table's UART, SPI, I2C, PWM, F23). Fix round 2 removed the "DAC output"
  conflict; the camera connector's text says the DAC pins (GPIO25, GPIO26, F38, F43) are camera
  lines with no header pin.
- The ESP-32S module's operating temperature (−20 to 85 °C and −40 to 85 °C): no quoted fact
  (F102 quotes only the supply). Fix round 2 removed the "Operating temperature" conflict; the
  board's own −20 to 70 °C (F21) stays in the limits.
- The board's mask colour and pad finish as text: read from renders only (see Board).
- The AMS1117's own 1 A output and 15 V input ratings (F103, F104): the source's only link is
  plain `http://`, which the schema refuses, so the source and the facts are off the page.
- Exact ESP32 chip in the ESP-32S, the PSRAM part number, the flash LED's part, colour and
  current, LED1's colour, part numbers of the camera connector, microSD socket, key and Q2.
- Which 0 Ω link (R1 or R2) is fitted, so the VCC pin's voltage.
- Current available from the 3V3 and VCC pins, and an absolute maximum for the 5V pin: rows
  say "Not specified by AI-Thinker".
- Whether the 3V3 pin may be used to power the board.
- How to upload a sketch from an AI-Thinker document: the page uses Espressif's generic
  boot-mode documents only.
- Whether a camera ships with the board, and where it sits when fitted.
- Which face the header pins leave from: no picture or text shows it (research leftOut). The
  page draws `male-down` from the module face (so the pins leave the memory card face) as the
  recipe's answer 3 decides, and `modelNote` says no source supports the direction. Still open
  for the coordinator: if answer 3 meant down from the camera side, the style becomes `male-up`.
- The ESP32-CAM-MB USB base board, the board's revision history, labels on the module-face pads.
- Board thickness and every part height except the module's (estimates, above).
- Header direction (male-down from the module face, pins out of the memory-card side): an estimate taken from photos of the board as sold, not from an AI-Thinker document.
- Positions of the microSD slot, camera connector and flash LED (above).

## Conflicts not shown on the page

The page shows six. The research file's others:

- C4: the schematic says 100 µF, the pin picture prints "106 10V" (10 µF). C4 is not on the page.
- Licence: CC BY 4.0 (wiki), All Rights Reserved (specifications), none (schematic), MIT (new site).
- Core defaults against the board: covered by the camera connector's text and GPIO4's note.
- 5V maximum: 4.75 to 5.25 V (specification) against the regulator's 15 V absolute maximum. The
  page gives the board's range and no absolute maximum.
- Interfaces (DAC) and operating temperature: on the page in round 1, removed in fix round 2
  because neither side's figure for the wiki or the module has a quoted fact (see Left out).
- Camera core supply: 1.2 V regulator (schematic) against 1.3 V ±5 % (OV2640 datasheet). Not on
  the page.

## Coordinator fix round (2026-11-25)

- modelNote now says the header direction is taken from photos of the board as sold; listed under estimates in this README.
- Added a 'Supply voltage' conflict giving both AI-Thinker figures (spec 4.75 to 5.25 V, wiki at least 5 V and 2 A); the 4.75 V row stays.
- Reset button summary now says only what F67 says: K1 joins the reset line (CHP_PU) to GND.
