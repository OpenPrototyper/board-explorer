# Arduino UNO R4 WiFi: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass, not changed here). These notes record how the
geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: SKU ABX00087 as sold, with its four female shield strips, the 2 × 3 ICSP header J3, the
2 × 3 ESP32-S3 header J6, the 1 × 3 OFF/VRTC header JOFF and the 4-pin Qwiic socket J2 fitted (all
in the BOM; the 3D model has all of them). Board files and schematic V1.1 (30/08/2023), datasheet
change-log revision 10 (06/11/2026), full pinout "Last update: 23 Apr, 2025".

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB and barrel-jack end negative), `z` across it (power and analog header
side positive, digital header side negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 to a scratch
folder outside it, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00087-cad-files.zip` (6565834 bytes, md5 41d76ccb600d3cb1ec1e98a28d24f111, the same file the research pass read) | https://docs.arduino.cc/static/41d76ccb600d3cb1ec1e98a28d24f111/ABX00087-cad-files.zip (changes when Arduino re-uploads; stable parents: https://docs.arduino.cc/hardware/uno-r4-wifi/ and https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/uno/boards/uno-r4-wifi/downloads/ABX00087-cad-files.zip) | `Manufacturing files/Gerber/PCB.GM4` (outline), `Manufacturing files/NC Drill/PCB-RoundHoles.TXT` (holes), `Additional files/PCB(ABX00087).step` (bodies, heights, board thickness), `Altium files/PCB.PcbDoc` (pad numbers, part designators, pin-1 and cathode pads) | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. Positions are facts read from these files. |
| `ABX00087-full-pinout.pdf` (2490523 bytes, md5 8f0a43af5e36590b4db1fd129e02d031) | https://docs.arduino.cc/resources/pinouts/ABX00087-full-pinout.pdf | Page 1 rendered at 60 dpi (whole page) and 220 dpi (Qwiic socket, ESP header, ICSP header): mirror check, Qwiic opening, pin 1 of J3 and J6 | Footer: CC BY-SA 4.0 (research F168). Credit: Arduino. |
| `en-datasheet.md` (27649 bytes, md5 afff8c1afda3976a299d7af037eb8bd8) | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/uno/boards/uno-r4-wifi/datasheet/en-datasheet.md | Headings only: the "Power Tree" section (line 275) embeds `assets/UNO_R4_WiFi_Power_Tree.png` and "Mounting Holes And Board Outline" (line 362) embeds `assets/mechanicalDrawingWiFi.png`, the two image files the research read, so the page links the datasheet PDF for both | docs-content, CC BY-SA 4.0 (F170). Credit: Arduino. |

Every other source cited in `board.json` (datasheet, schematic, core code, language reference,
user manual and VRTC tutorial, Renesas, Espressif and SGMICRO documents) was read by the research
pass; quotes and licences are in `research.json` (facts F167 to F174 and the source notes). Core
code is MIT, the language reference CC BY-SA 3.0, the docs-content files CC BY-SA 4.0, and the
Altium-only download carries no licence file. Renesas, Espressif and SGMICRO documents carry no
open licence: facts and links only.

## How positions were read

All commands run from the repository root, on the files above:

```
python3 -I tools/positions/gerber.py --outline PCB.GM4 --drill PCB-RoundHoles.TXT --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "PCB(ABX00087).step" --top left
uv run --with olefile python3 -I tools/positions/altium.py PCB.PcbDoc --top left
```

`--top left` puts the CAD left edge, where the USB-C socket and barrel jack sit, at the top of the
flat drawing (recipe Geometry).

Warnings, each read:

- `gerber.py`: "outline: 2 pieces do not join into a closed shape; size uses them, outline is the
  largest closed shape". `PCB.GM4` draws the whole outline twice (lines 44 to 60 repeat the strokes
  of lines 18 to 43), so the left-over pieces are duplicates. The printed outline is complete: the
  three 1 mm corners, the 1.524 mm chamfer and the shield-style step at the far end, as research
  F19 describes.
- `step.py`: "board: solid '1671', 1.606 thick; its box is taken as the outline's box". Expected.
- `altium.py`: none.

`altium.py` prints pads only for through-hole and edge pads, so the pads of the surface parts (the
Qwiic socket J2, U1, U3, U4, U5, D1, D2, the LEDs and SJ1) are not in its output. They were printed
with a scratch script that imports the repository's own `altium.py` reader and `frame.py`
conversion and lists every pad of the named parts. No axis was converted by hand.

A second scratch script placed every one of the 51 pins from its header's `origin`, `pitch`,
`step`, `rows` and `rowStep` with the formula in design 18.4 and compared it with the board file's
pad of the same number (`altium.py`; for J2 the scratch pad list) and the nearest `gerber.py`
drill hole: all 51 land on both to within 0.001 mm, in pad-number order.

Pitfall 8 (STEP placements at the file origin) did not happen: `step.py` boxes each solid where the
model places it, and the boxes match the Altium positions.

### Check values against tool output

| Check value | Tool output | Agrees |
|---|---|---|
| Recipe: outline 68.58 × 53.34 mm | `gerber.py`, `altium.py` and `step.py` all 68.58 × 53.34 | yes |
| Recipe: D8 hole (7.37, −24.13) and D7 hole (11.43, −24.13) | `gerber.py` (7.366, −24.13) and (11.43, −24.13); `altium.py` JDIGITAL pads 9 and 8 at the same places | yes |
| Recipe: USB-C J1 at (−30.40, −11.20) | `step.py` body CX90B-16P_3D at (−31.752, −11.196); `altium.py` component origin (−30.752, −11.196) | The recipe's value is the STEP file's placement point (CAD x 3.89, research F166), not a centre. The page uses the body centre. |
| Research: SCL (−15.49, −24.13), D0 (29.21, −24.13) | `gerber.py` and `altium.py` JDIGITAL pads 18 and 1 | yes |
| Research: BOOT (−6.35, 24.13), VIN (11.43, 24.13), A0 (16.51, 24.13), A5 (29.21, 24.13) | JANALOG pads 1, 8, 9 and 14 | yes |
| Research: JOFF OFF (−16.51, 24.13), VRTC (−11.43, 24.13) | JOFF pads 1 and 3 | yes |
| Research: ICSP pad 1 (29.34, −3.81), pad 6 (31.88, 1.27) | J3 pads 1 and 6 (29.337, −3.81), (31.877, 1.27) | yes |
| Research: J6 pad 1 (−12.95, −16.56), pad 6 (−18.03, −14.02) | J6 pads 1 and 6 (−12.954, −16.564), (−18.034, −14.024) | yes |
| Research: Qwiic pads at x 29.19, pad 1 GND z 13.82 to pad 4 SCL z 10.82 | scratch pad list: J2 pads 1 to 4 at x 29.192, z 13.824, 12.824, 11.824, 10.824 | yes |
| Research: holes (−19.05, −24.13), (31.75, −8.89), (31.75, 19.05), (−20.32, 24.13) | `gerber.py` tool T08 and `altium.py`, all 3.2 mm | yes |
| Header holes 2.54 mm apart (drill file in inches) | `gerber.py` rows, pitch 2.54 | yes |

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 68.58 × 53.34 mm | `gerber.py` on PCB.GM4 | Exact |
| Thickness | 1.61 mm | `step.py`: board solid 1.606 mm thick (research F22, 1.61). Arduino states no thickness in words; the Altium layer stack adds to about 1.586 mm (F20). Read from the maker's 3D file, not an estimate. | ±0.03 mm |
| Outline | 27-point polygon | `gerber.py` (1 mm arcs as chords at the three round corners; 1.524 mm chamfer at (31.75, −26.67); the step at the far end) | Exact |
| Holes (`holes`) | (−20.32, 24.13), (31.75, 19.05), (31.75, −8.89), (−19.05, −24.13), all 3.2 mm | `gerber.py` tool T08; `altium.py` agrees; the drawing gives "4x R1.6 mm" | Exact |

## Headers

Header pins are placed from the drill holes (`gerber.py`) and numbered from the Altium pads
(`altium.py`, pad names); for the surface-mount Qwiic socket from the scratch pad list. Both agree
to 0.001 mm.

| Header | Label | Pin 1 | `firstNumber` | Origin (x, z) | Axis, step | Pitch | Style |
|---|---|---|---|---|---|---|---|
| `power` | JANALOG pads 1 to 8 | BOOT (pad 1), USB end | 1 (default) | (−6.35, 24.13) | x, +1 | 2.54 | `female-up` |
| `analog` | JANALOG pads 9 to 14 | A0 (pad 9) | 9 | (16.51, 24.13) | x, +1 | 2.54 | `female-up` |
| `digital-low` | JDIGITAL pads 1 to 8 | D0 (pad 1), far end | 1 (default) | (29.21, −24.13) | x, −1 | 2.54 | `female-up` |
| `digital-high` | JDIGITAL pads 9 to 18 | D8 (pad 9) | 9 | (7.366, −24.13) | x, −1 | 2.54 | `female-up` |
| `icsp` | J3 | CIPO (pad 1) | 1 (default) | (29.337, −3.81) | z, +1; second row x +2.54, zigzag | 2.54 | `male-up`, 2 rows |
| `esp` | J6 | GPIO42 (pad 1) | 1 (default) | (−12.954, −16.564) | x, −1; second row z +2.54, zigzag | 2.54 | `male-up`, 2 rows |
| `joff` | JOFF | OFF (pad 1) | 1 (default) | (−16.51, 24.13) | x, +1 | 2.54 | `male-up` |
| `qwiic` | J2 | GND (pad 1) | 1 (default) | (29.192, 13.824) | z, −1 | 1.0 | `socket` |

**Numbering.** The pins follow the board file's pad numbers (README settled rule), not the
datasheet's tables: the datasheet numbers JDIGITAL from SCL (pin 1) to D0 (pin 18) and the OFF
header 1, 2, 1; the schematic and the board file number JDIGITAL from D0 (pad 1) and JOFF 1, 2, 3.
Both disagreements are on the page. The BOM lists JANALOG as one 14-way and JDIGITAL as one 18-way
part; each is split into its two physical strips (Pitfall 9), so the second strip of each starts at
`firstNumber: 9`.

**Gap filler in the header bodies.** As on the Minima, the 3D model draws each of JANALOG and
JDIGITAL as one continuous body: `step.py` solids "2" (2.04 mm wide at x 13.96 on the analog side)
and "3" (0.99 mm wide at x 9.38 on the digital side), both 8.5 mm tall, fill the gaps between the
strips. The page draws four separate strips, as the recipe's shape table says.

**Heights** (no field in the format; for the 3D builders): shield strips 8.5 mm (STEP bodies 2209,
2210, 2214, 2215, base −3.2, top 8.5; the drawing also says 8.5 mm); ICSP J3 and ESP header J6 8.5
mm (STEP 2200 and 1987, base −3.0); JOFF plastic 2.8 mm with pin tops at 9.5 mm (STEP 1977 to 1979,
"#1" plastic and "#2" pins, pins 9.496); the Qwiic socket's body is the `qwiic` part (2.98 mm).

**Mirror check**, done on the data against page 1 of the full pinout (the coordinator's rendered
check is still to do). In the flat-drawing frame (USB end at the top, +z on the left): barrel
jack top left (z +18.5) and USB-C top right of centre (z −11.2), as in the picture; reset button
top right; ESP32-S3 module upper left of centre with the LED matrix below it and the RA4M1 lower
right, as in the picture. Power header on the left with BOOT (JANALOG pin 1) at the top and A5
(pin 14) at the bottom; digital header on the right with D19/SCL (JDIGITAL pin 18) at the top and
D0/RX (pin 1) at the bottom. JOFF (OFF, GND, VRTC from the top) on the left above BOOT. J6 at the
upper right, drawn "6 5 / 4 3 / 2 1" with pin 1 at the lower right: pad 1 is at its largest x and
smallest z, which is exactly that corner. ICSP drawn "5 3 1" over "6 4 2" with pin 1 at the upper
right: pad 1 at the smaller x and smallest z. Qwiic socket at the bottom left of centre, its four
thin leads toward the board's middle and its body reaching the far edge. All match.

### Pin names and printed labels

`name` is the datasheet pin-table name, with the bus role dropped where the datasheet appends one
(`D13/SCK/CANRX0` is `D13`; the roles are in `buses`). RESET is named RESET at both positions (the
datasheet's power table writes "Reset", its ICSP table and the pinout RESET).

The Gerber set has no silkscreen layer (F62) and the PcbDoc holds no pin-label text, so `printed`
comes from page 1 of the full pinout (coordinator Answer 9). It is set only where that label differs
from `name`: SCL "D19/SCL", SDA "D18/SDA", D1 "D1/TX", D0 "D0/RX", and on the Qwiic socket (below).
The `~` marks are in no field (classic Answer 3). The pinout's "OUT" and "IN" tags beside +3V3, +5V,
VIN and VRTC are its power-direction legend, not labels. The A0 to A5 boxes sit beside separate "D14"
to "D19" boxes, so no `printed` there; each analog pin's note gives its digital number. The ICSP
callout shows chip functions (CIPO, RSPCKA, COPI) beside the pin numbers, not labels, so the ICSP
pins have no `printed`; RSPCKA is in the SCK pin's `functions`.

**ESP header J6.** The datasheet lists the pins as ESP_IO42, ESP_IO41, ESP_TXD0, ESP_DOWNLOAD,
ESP_RXD0 and GND (F50). "ESP_DOWNLOAD" has 12 characters, over the 9 a pin name may have. So the
header uses the pinout's names for all five signal pins, GPIO42, GPIO41, GPIO43, GPIO0 and GPIO44
(F51), which are the module's own GPIO names and read the same way across the header, and each
pin's `functions` starts with its datasheet name. The pinout's role boxes (TXD0, DOWNLOAD, RXD0) and
the schematic's module pin names (U0TXD, U0RXD) are in `functions` too, and MTMS and MTDI from the
datasheet's descriptions.

**Qwiic socket J2.** The datasheet has no pin table for it. `name` is the schematic connector
symbol's pin name (GND 1, VCC 2, SDA 3, SCL 4, F59) and `printed` the pinout's label where it
differs (+3.3V, IIC0_SDA, IIC0_SCL, F60).

**Twin positions.** SDA and SCL are the same chip pins as A4 and A5, and the ICSP's CIPO, SCK and
COPI the same as D12, D13 and D11 (settled rule). Each twin carries the same `code` (A4, A5, 12, 13,
11), the note "Same pin as <other name>.", the same `tags` and the same `functions`. For
`functions` the page takes the union of the pinout's two rows for the chip pin: the pinout's A4 row
lists CMPREF0 but not GTIOC5A, its D18/SDA row both (F34, F38). The research notes suggested `SDA`
and `SCL` as the code for the twins at the AREF end; the settled rule (one code per chip pin) gives
A4 and A5.

**Careful warnings.** As decided, every ESP32-S3 pin on J6 and the Qwiic socket's VCC, SDA and SCL
are Careful for 3.3 V. Also Careful: BOOT (read at reset, no pull-up, driven by the ESP32-S3), RESET
at both positions (also driven by the ESP32-S3), D13 and the ICSP's SCK (LED transistor and 100 kΩ
pull-down; driven low by the core), AREF (5.1 kΩ to 5 V), A4, A5, SDA, SCL (Arduino says not to use
A4 and A5 as analog inputs while the I2C bus is in use), OFF (works on VIN power only) and VRTC
(1.6 to 3.3 V). D11, D12 and the ICSP's CIPO and COPI carry only the "Same pin as" note. No pin is
Do not use.

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning, `h` up from the top face.
Every body is the box `step.py` prints for that solid (the centre of the body, not a placement
origin); designators come from matching each box to the `altium.py` component at the same place.

| Part id | Designator | Shape | Centre | w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `mcu` | U1 | `chip-leaded` | 18.46, −9.183 | 12.2 × 12.2 × 1.65 | 90 | STEP body (solid "Open CASCADE STEP translator 6.8") 10.0 × 10.0, top 1.65; its 64 leads ("Leader:1" to ":64") reach x 12.36 to 24.56 and z −15.28 to −3.08, so `w` and `d` are 12.2: the `chip-leaded` builder draws its legs inside `w` and `d` and leaves a 10.2 mm body. Altium pad 1 at (12.635, −12.933), the −x, −z corner (the STEP pin-1 dimple at (14.66, −12.98) agrees); `rot` 90 puts the shape's pin-1 mark there. | ±0.05 mm |
| `esp32` | M1 | `module` | −23.715, 5.17 | 20.65 × 15.55 × 0.85 | 180 | STEP solid "7", the module's own board (base 0.05, top 0.85). Its bare antenna end, x −34.04 to −27.44, faces the USB edge (−x); a `module` has its antenna at +x, so `rot` 180. 0.25 mm inside the outline, no overhang. | ±0.05 mm |
| `esp32` | M1 | `can` | −20.665, 5.17 | 13.55 × 14.15 × 2.5 | 0 | STEP solid "6", the metal can (base 0.05, top 2.50). | ±0.05 mm |
| `led-matrix` | 1 to 96 | 96 × `led` | x 0.122 to 23.222, z 0.14 to 14.84, 2.1 mm grid | 1.6 × 0.8 × 0.8 each | 0 | Centres: `altium.py` parts "1" to "96" (LED 1 at (0.122, 0.14), LED 12 at (23.222, 0.14), LED 13 at (0.122, 2.24), LED 96 at (23.222, 14.84)), listed in designator order, which is the pinout's LED numbering (F139). `step.py` has a 1.697 × 1.697 box, top 0.795, at each place: a 1.6 × 0.8 body turned 45 degrees (BOM: 1.6 × 0.8 × 0.6). LED 82 is at (19.01, 12.752), 0.012 mm off the grid, in both files. | ±0.02 mm |
| `usb-c` | J1 | `usb-c` | −31.752, −11.196 | 6.8 × 9.54 × 3.17 | 180 | STEP body CX90B-16P_3D, x −35.15 to −28.35, 0.86 mm past the −x edge: `overhang`. Opening toward −x. | ±0.05 mm |
| `barrel-jack` | J5 | `barrel-jack` | −29.05, 18.514 | 14.4 × 9.4 × 9.89 | 180 | STEP solid 2194, x −36.25 to −21.85, 1.96 mm past the −x edge: `overhang`. Base −4.61 (its pins), top 9.89. `altium.py`'s `asSocket` points the pad box at +z, which is wrong, as its README warns; the pinout picture shows the opening at the USB end. | ±0.1 mm |
| `qwiic` | J2 | `jst` | 31.45, 12.324 | 4.95 × 6.0 × 2.98 | 0 | STEP solid 1824 (base 0.015, top 2.975). Signal pads at x 29.19, toward the board's middle, fixing pads at x 33.07, toward the far edge; the pinout picture shows the four leads on the inner side and the body reaching the edge, so the opening faces +x (`altium.py` `asSocket` rot 0 agrees). | ±0.05 mm |
| `reset-button` | PB1 | `button` | −27.94, −22.733 | 8.2 × 6.5 × 2.6 | 0 | STEP solid 2202#1, 8.2 × 6.5 with its legs, top 2.0; the actuator (2202#2, 3 × 3) reaches 2.6, used as `h`. Altium pads at x −23.74 and −32.14 (±x), where the builder puts its legs. | ±0.05 mm |
| `led-power` | DL3 | `led` | 30.607, −12.883 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2178 (1.697 square, top 0.795): fitted at 315 degrees, drawn square. | ±0.05 mm |
| `led-tx` | DL1 | `led` | −7.874, −9.906 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2186 (top 0.795); Altium pads along x. | ±0.05 mm |
| `led-rx` | DL2 | `led` | −7.874, −7.62 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2184. | ±0.05 mm |
| `led-builtin` | DL4 | `led` | −7.874, −15.494 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2188. | ±0.05 mm |
| `buck-converter` | U3 | `chip` | −7.465, 4.57 | 4.0 × 3.0 × 1.0 | 0 | STEP solid 617. Altium pad 1 at (−8.715, 5.970), the −x, +z corner, which is the shape's own pin-1 corner at `rot` 0. | ±0.05 mm |
| `buck-converter` | L3 | `inductor` | −4.782, 9.422 | 4.8 × 4.8 × 2.05 | 0 | STEP solid "4" (base 0.05, top 2.05). The BOM says 4.5 × 4.5 × 1.8 mm; the recipe ranks the maker's 3D file first. | ±0.05 mm |
| `regulator` | U5 | `regulator` | −7.965, 16.464 | 7.0 × 6.7 × 1.8 | 270 | STEP body 162 (6.7 × 3.7, top 1.8), tab 167 (z 18.31 to 19.96) and legs 164 to 166 (z 12.96 to 14.61): 6.7 along x and 7.0 along z overall. Altium pads 1 to 3 at z 13.464, the tab pad 4 at z 19.464. The `regulator` builder puts its three legs at its front (+x) and the tab at the back, so `rot` 270 turns the front to −z, where the legs are, and `w` 7.0 is the leg-to-tab length before turning. | ±0.05 mm |
| `level-translator` | U4 | `chip` | −15.594, −6.628 | 4.0 × 2.0 × 0.55 | 0 | STEP body Part15:1. The Altium pad area is centred at z −6.606 because pad 1 is 0.1 mm longer than the rest; the body centre is used. Pad 1 at (−17.394, −5.756), the −x, +z corner: `rot` 0. | ±0.05 mm |
| `diode-vin` | D1 | `diode` | −18.895, 18.364 | 3.75 × 2.0 × 1.21 | 270 | STEP body 2.0 × 3.0 (top 1.205) with leads to z 16.49 and 20.24, 3.75 long. Altium cathode pad C at z 16.729 (−z); `rot` 270 puts the shape's band there. | ±0.05 mm |
| `diode-usb` | D2 | `diode` | −7.894, −3.806 | 3.75 × 2.0 × 1.21 | 90 | As D1; cathode pad C at z −2.171 (+z), so `rot` 90. | ±0.05 mm |
| `usb-jumper` | SJ1 | 2 × `pad`, `face: "bottom"` | (−24.27, −7.396) and (−22.66, −7.396) | 1.25 × 1.47 each, `h` 0 | – | Altium pads 1 and 2 of SJ1, layer 32 (bottom). No 3D body. | ±0.02 mm |

**Shapes.** Every kind comes from the shape library and the recipe's shape table: `chip-leaded` for
the LQFP64, `module` with a `can` for the radio module, 96 `led` for the matrix (decided), `usb-c`,
`barrel-jack`, `jst` for the Qwiic socket (Answer 6), `button`, `led`, `chip` for the leadless DFN
U3 and SON U4, `inductor` for L3, `diode` for the two SOD123FL Schottky diodes, `pad` for the
solder-jumper pads, and `regulator` for U5. No `box` shape is used.

- **U5 is a `regulator`, not `chip-soic`.** The recipe's shape table groups the SGM2205 with the
  five-lead regulators as `chip-soic` but says to check its datasheet. SGMICRO lists
  SGM2205-3.3XKC3G/TR as SOT-223-3 (F151), the board file's footprint is SOT223-3 (F160) and the 3D
  model shows three legs and a tab, so it takes the classic recipe's shape for SOT-223 regulators.
- **No `antenna` shape on the module.** The recipe's table says "`antenna` for the printed antenna
  end", but the viewer's builders say a radio module's own antenna is part of `module` (it draws a
  meander on its +x quarter) and `antenna` is for an antenna printed on the main board. This board
  has none, so the module is `module` plus `can`, as in the worked example.

**Turns.** The board file fits the 96 matrix LEDs at 225 degrees and the power LED DL3 at 315
degrees (F140, F160). `rot` takes right angles only, so they are drawn square to the board at
`rot` 0 (README "Turns"); the model note says so.

**Why D1, D2, U4 and SJ1 are drawn.** README "Parts" leaves small parts out unless a watch-out
mentions them. The power watch-out names both diodes (the reverse-polarity block at the jack and
VIN, and the drop to about 4.7 V on USB) and the 3.3 V watch-out names the level translator U4. SJ1
is the "RA4M1 USB" pad pair the user manual tells readers to look for on the back (F78); it is drawn
on the underside.

**Not drawn:** the Qwiic level shifters Q1 and Q2, the LED transistor Q3, the fuse F1 and the USB
switches U2 and U6 (each named in a part's text, none in a watch-out), the ESD array D3, the
passives, the fiducials, the top test pads and the bottom test pads (LOVE, ESP_DOWNLOAD_BOTTOM1,
ESP_EN_BOTTOM, GND, GND2, VBUS_CONN, D+, D−), and the unfitted R4, R5, R8, R21, R37, R41, R53 to
R56, C1, C22 and C23 (not in the BOM or in the CAD-zip 3D model).

## Estimates

| Value | Data | Why it is an estimate |
|---|---|---|
| Mask colour | `#0E7C86` (teal) | Nearest colour on the recipe's list to the board in Arduino's own pinout artwork; no document names the colour. |
| Pad colour | `#C3CBD8` (tinned) | No source states the pad finish. |

Every size, height and position above is read from Arduino's board file and 3D model; none is
estimated. The board thickness, 1.61 mm, is the 3D model's.

## Choices made where the research left a question open

The research file's conflict entries for the digital-header numbering, current per pin and the
interrupt pins point to "(recipeGaps)", but `research.json` has no `recipeGaps` list, as on the
Minima: these notes and the notes for the coordinator carry the open questions instead.

1. **PWM and interrupt tags, one rule for both, as on the Minima.** README rule 3 (for PWM and
   interrupt pins the maker's code beats any PDF) and the settled `interrupt` rule. `pinmux.inc`
   gives a PWM timer to 16 chip pins (D0 to D13, A4, A5) and an IRQ channel to 13 (D0, D1, D2, D3,
   D6, D8, D11, D12, A1 to A5); `analogWrite()` and `attachInterrupt()` use those tables (F83 to
   F86, F92, F93). Every header position of those chip pins is tagged, twins included. Positions
   outside Arduino's own lists (analogWrite(): 3, 5, 6, 9, 10, 11; attachInterrupt(): 2, 3) are
   `limited`, explained once in `tagFootnote`. If classic Answer 7 (the attachInterrupt() reference
   is the source for `interrupt`) carries over to this recipe, the tag stays on D2 and D3 only and
   comes off D0, D1, D6, D8, D11, D12, A1 to A5, SDA, SCL and the ICSP's CIPO and COPI; the conflict
   entry would stay. That is for the coordinator to rule, as on the Minima.
2. **Current per pin.** README rule 3 (limits: the safer value wins): the drive row and the
   watch-out give Renesas's 4 mA (Table 2.6: 4 mA each way at low drive on every header pin; at
   middle drive D0 to D10, D13, A4 and A5 still source only 4 mA). Arduino's 8 mA is in the row's
   note, the drive note and the conflicts. The recipe's per-board note says "8 mA per pin"; it was
   written before the Renesas table was read. This board's pinout states no current at all.
3. **Total current.** Arduino gives none for this board; the 60 mA row is Renesas's figure for the
   chip, and its note says so (research `leftOut`).
4. **A0 to A3 group limit.** Renesas limits ports P000 to P008 and P010 to P015 to 30 mA together
   (F121). A0 to A3 are P014, P000, P001 and P002 (F39), and six of the LED matrix lines, P003,
   P004, P011, P012, P013 and P015 (F138), are in the same group, so the drive table has a row for
   it and its note names the matrix.
5. **USB and VRTC ranges.** The safer value wins: USB 4.8 to 5 V (the datasheet's USB note) and VRTC
   1.6 to 3.3 V (the VRTC tutorial), with the 5.5 V and 3.6 V figures in the conflicts.
6. **ESP header pins** get no `code`: they are the ESP32-S3's pins, and the core's pin table lists
   only RA4M1 ports (F39, F43, F76). The serial pins' buses (TXD0, RXD0) and the debug pins' (MTMS,
   MTDI) have no `default`, since no default of the main chip's core uses them.
7. **Qwiic SDA and SCL** get no `code` and the note "Use `Wire1` in code" (research notes): pins 26
   and 27 in the core are the chip side of the level shifters (F69), not these contacts. Their I2C
   role is `default: true`, since `Wire1` is the core's predefined object for them (F61, F69).
8. **ESP32-S3 module limits.** The absolute-maximum row is Espressif's supply rating, −0.3 to 3.6 V
   (Table 6-1). Espressif's "VDD + 0.3 V" for a high input level is from its DC characteristics
   (Table 6-3), not the absolute-maximum table, so it is in the recommended table with a note saying
   where it comes from.
9. **`checkedOn`** is 2026-11-24, the day the research pass opened every source. The geometry files
   were downloaded again on 2026-11-25 and are byte-identical to the research pass's copies.

## Left out

From the research file's `leftOut`, each kept out of the page:

- Absolute maximum at VIN or the barrel jack: Arduino publishes none. The limits row says "Not
  specified by Arduino"; the buck chip's 40 V and the power tree's "MAX 24V" are not board limits.
- Current available from the +3V3 pin: no Arduino figure. The row says "Not specified by Arduino"
  and its note gives the regulator's 800 mA rating as the regulator's, not the pin's.
- Current available from the Qwiic socket's 3.3 V pin: the row says "Not specified by Arduino" and
  names the 500 mA fuse.
- Current per ESP header pin: the row says "Not specified by Arduino". Espressif's typical 40 mA
  source and 28 mA sink (`alsoWorthKnowing`) are typical values, not limits, and are not shown.
- The voltage allowed on the OFF pin, and whether a logic output may drive it: no document says.
  The page says only what the tutorial says (connect it to GND).
- Whether the +5V or +3V3 pins may take power in: no Arduino document says.
- Barrel jack polarity: no document read states it. The barrel-jack part says so.
- A fuse or current limit on USB: no document says.
- Board weight.
- Board thickness in words (the page uses the 3D model's 1.61 mm).
- Any claim that the WiFi had only one hardware revision.
- An absolute-maximum current per pin (Renesas gives permissible output current only).

Also left out while building the page:

- What pulling RESET low does: the research has only the pinout's overline (active low) in
  `alsoWorthKnowing`, with no sentence from Arduino, so the RESET pins say what the line is wired
  to and that the ESP32-S3 drives it.
- That BOOT is not connected on the UNO R3 (the recipe's per-board note): no source for the R3's
  pin is in `research.json`.
- How to light the LED matrix in code (Arduino's matrix library): not in the research.
- Which header pins the chip's capacitive touch unit can use: not in the research, so no `touch`
  tags.
- The ESP32-S3's data lines on test pads on the underside (user manual, F107): test pads, not header
  pins.
- `alsoWorthKnowing` items with no place on the page: `analogRead(6)` to `analogRead(13)` reading
  internal pins rather than D6 to D13; the internal 5 V measuring pin 20; the pull-down on the USB
  switch pin 21; USB VID and PID; `INPUT_PULLDOWN` behaving as `INPUT`; the HID library moving
  `Serial` to the main chip's own USB port; the module's other strapping pins; the shields
  compatibility sentence; and shared timer and IRQ channels beyond the tag footnote.
- The ESP32-S3 chip datasheet (`esp32-s3-datasheet`, 1500 mA cumulative IO current): a chip figure
  with no pin of this board to attach to, so the page cites only the module datasheet.

## Conflicts

Shown on the page (18): board length; numbering of the digital header; pin 1 of the power header;
numbering of the OFF header; the name of D0; CAN pins (the datasheet's feature list copies the
Minima's D4 and D5); the USB switch pin (D40 against pin 21); number of I2C buses; PWM pins;
interrupt pins; current per pin; highest USB voltage; VRTC voltage; USB power path; designators on
the power tree (including its SWD header, which this board does not have); power LED designator;
flash size; the built-in analog reference (1.5 V against about 1.43 V).

Kept in the research file only, with nothing on the page for them to contradict: board thickness
(STEP 1.61, layer stack 1.586, unlabelled "1 mm" on the drawing; the site prints no thickness); the
SKU list (ABX00087_IN is in the Tech Specs but not the page data; all three are aliases); the
schematic version (the resources PDF has an empty version field, the CAD-zip copy V1.1, same nets);
the two STEP files (the separate 3D download is an older export with 13 unfitted parts; the page
uses the CAD-zip model); the research map's STEP placement points; the mechanical drawing's coverage
(it shows no barrel jack, matrix, J6, JOFF or Qwiic socket, so it is used only to check the outline
and holes); the pinout's "SSLA0" (page 1) against "CSLA0" (page 4) for D10, where the page lists
CSLA0 in `functions` and calls the role CS.

## Sources

Ordered as README section 4 asks: the maker's pages (hardware page, its Tech Specs tab, the user
manual and the VRTC tutorial), datasheets (Arduino's datasheet and its Power Tree section, Renesas's
datasheet and hardware manual, Espressif's module datasheet, SGMICRO's product page, Arduino's full
pinout), the schematic, drawings and board files (the datasheet's drawing section, Gerber and drill,
Altium board file, 3D model, BOM), code, then the language reference pages.

Links are the pages a person can read:

- `tech-specs` links the hardware page, whose Tech Specs tab shows the same text as `tech-specs.yml`
  (the research compared the page data's Tech Specs with the YAML: identical).
- `power-tree` and `mechanical-drawing` link the datasheet PDF, whose "Power Tree" and "Mounting
  Holes And Board Outline" sections embed the two image files the research read (checked in the
  Markdown). Their labels name the section.
- `user-manual` and `vrtc-off-tutorial` link the docs.arduino.cc tutorial pages; the research quotes
  them by the line numbers of their Markdown sources.
- `ref-analogwrite` and `ref-attachinterrupt` link the docs.arduino.cc language reference pages,
  not the `.adoc` source files.
- The CAD-zip sources (`gerber-drill`, `pcb-layout`, `step-model`, `bom`) link the hardware page,
  whose Downloads list holds the zip; the `/static/<hash>/` URL changes on re-upload.
- The schematic links the `/resources/` PDF. The CAD zip holds the V1.1 copy that matches the board
  files; the two carry the same nets and words apart from the title block (F26).

## Wording choices worth a second look

- The `led-matrix` body explains charlieplexing as "a way of lighting many LEDs from a few pins".
  The datasheet names the technique (F138); the short explanation is the README voice rule's
  "explain a term a beginner may not know", not a board fact.
- The TX and RX LEDs are described by what the schematic shows: each is wired to one of the two
  serial lines between the chips and lights when that line is low (F109). The page does not say
  they blink during traffic.
- The USB-C part says "Setting pin 21 high does this" (the core's own routine, F77, and the user
  manual, F78); the datasheet's "D40" is in the conflicts.
- The reset button is described as wired to the RESET line (F104 quotes the RESET net, which holds
  PB1 pins 3 and 4), with the double-tap recovery from the datasheet; it does not say what a single
  press does beyond Arduino's name for it.
