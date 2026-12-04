# Heltec WiFi LoRa 32 (V4): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, the licence of every maker file read, what is an
estimate, and what was left out. Every fact on the page comes from `research.json` in this
folder (checked 2026-12-04). The page models revision V4.3, R2 version (schematic
HTIT-WB32LAF_V4.3, ESP32-S3R2), the 863 to 928 MHz build at 28 dBm.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the header rows (antenna end negative, USB end positive), `z` across them (header
J3 side positive, J2 side negative). Shapes stand on the top face unless they say
`face: bottom`; `h` is the height away from the face they sit on.

## Which revision, and which product page

Heltec sells the V4.3 in two versions: R2 (ESP32-S3R2, 2 MB PSRAM) and R8 (ESP32-S3R8,
8 MB PSRAM, several pins moved). This page is the R2. The address
`https://heltec.org/project/wifi-lora-32-v4/` now serves the R8 product page, so the page
cites the R2's own product page, `https://heltec.org/project/wifi-lora-32-v4-r2/`. The R8
appears only in one sentence of `modelNote`, as the recipe does for a different board under
a similar name; it gets no alias.

V4.2 and V4.3 differ in the LoRa front end. V4.2 fits a GC1109 controlled from GPIO46 and the
radio's DIO2; V4.3 fits a KCT8103L controlled from GPIO5 and DIO2, and frees GPIO46. The page
models V4.3 and names the V4.2 difference in `modelNote`, in the GPIO5 and GPIO46 notes, in
the amplifier part and under "Where sources disagree", as the V3 page did for V3.1. The
schematic file is named V4.3; the update log, datasheet and 3D model call the same revision
V4.3.1.

## Which end is the top: `--top right`

Heltec's pin pictures (datasheet p. 8 and `V4_pinmap.png`) are top views with the antenna
end at the top, the USB-C socket at the bottom, J3 on the left and J2 on the right. README
section 2 puts the end at the top of that picture at `-x`. In the 3D model the USB end is at
the file's `-x` (u = −1.27) and J3 (schematic JP5) at `+y`, so the model was run with
`--top right`, as the V3 was.

Mirror check, from the tool output: J3 pin 1 at (22.416, +11.43), J2 pin 1 at
(22.416, −11.43), the PRG button S2 at z +7.906 (J3 side), the RST button S1 at z −7.906,
USB-C at +x, LoRa IPEX at −x. That matches the pin pictures: J3 and PRG on the left of the
flat drawing, J2 and RST on the right, USB at the bottom. Pin 1 of both rows is GND at the
USB end. The underside photo in the datasheet's pin figure shows the silkscreen 18 17 at the
J2-side pair of the four antenna-end holes and 16 15 at the J3-side pair, with 15 and 18 the
outer holes; seen from below, J2 is on the left, so this agrees with the top view.

## Maker files read for the model

None of these files is copied into the repository. Each was downloaded into its own empty
folder under `~/.cache/board-explorer-scratch/build/heltec-wifi-lora-32-v4/downloads/`, and
only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| 3D model `HTIT-WB32LAF_V4.3.1(1).step` (AP214 from Open CASCADE, 887 solids, designators) | https://resource.heltec.cn/download/WiFi_LoRa_32_V4/3D/HTIT-WB32LAF_V4.3.1(1).step | The board solid's outline, thickness and every hole; every part's box, height and face | No licence text in the file: treated as all rights reserved. |
| Datasheet `WiFi_LoRa_32_V4.3.1_Datasheet.pdf`, page 15 (a raster image, 1001 × 715 px) | https://resource.heltec.cn/download/WiFi_LoRa_32_V4/datasheet/WiFi_LoRa_32_V4.3.1_Datasheet.pdf | The screen bracket's outline (33.00 × 18.60) and height (5.50 above the board); as checks, the board size, row spacing, pin span, chamfers and button spacing | Page 3: all copyrights reserved by Chengdu Heltec Automation Technology Co., Ltd.; commercial copying forbidden, personal download or print allowed. Numbers only were read. |
| Datasheet page 8, pin figure (image 1720 × 1228) | same PDF | Which end is the top; the underside photo's silkscreen at the antenna-end holes; the GNSS socket's opening | As above. |

Schematics (V4.3 and V4.2), the V4.2.0 datasheet, the pin map, the power spreadsheet, wiki
pages and code were read for facts during research (see `research.json`). Their licences:
Heltec schematics, pin map, spreadsheet and 3D model carry no licence text (all rights
reserved); Heltec wiki "Copyright © 2026 Heltec Automation, Inc."; the arduino-esp32 core is
LGPL-2.1; Heltec's ESP32 library (the factory test sketch) is MIT; Espressif's datasheet is
"All rights reserved". Nothing from any of them is copied.

The folder also holds a 104 MB `Lora32_V4.x_t` (a Parasolid file by its name), which was not
read: no position tool reads Parasolid.

## How the geometry was obtained

**Tools run** (from the repository root):

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py 'HTIT-WB32LAF_V4.3.1(1).step' --top right
python3 -I tools/positions/table.py stepframe.csv --board 51.689 25.4 --top right --y up
```

`step.py` printed one warning, naming the board solid (`'Board'`, 1.559 mm thick). `table.py`
printed none.

**3D model.** `step.py` gives one box per solid with the designator as its name. A small
script in the scratch folder joined the boxes of each designator (U8 is 18 solids, U9 63,
LED2 and LED3 20 each); single solids are taken as printed. The board solid's top face and
holes were read with a second small OCP script: a 14-corner outline and 47 cylindrical
faces (research F151, F152). The board box is centred at u = 24.5745, the same frame as the
V3's 3D model.

**Outline, pins and bracket through `table.py`.** The outline corners, the header holes and
the bracket were typed into `stepframe.csv` in the model's own frame, counted from the board
box's lower-left corner (u + 1.27, v + 12.7), and converted with `table.py`. Nothing was
converted by hand.

**Screen bracket.** The 3D model has no screen, bracket or screen connector. The drawing's top
view prints 33.00 × 18.60 for the bracket. Reading the drawing's pixels (about 6.26 px per mm
across, 6.3 along), the bracket's far edge lies on the shoulder line where the board narrows
to the antenna tab, and it is centred across the board; that also puts its centre on the
centre of the four screw holes in the 3D model (u = 30.109). The side view gives 5.50 mm from
the board's top face to the top of the bracket.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 51.69 × 25.40 mm | 3D model board solid (51.689 × 25.400); the drawing prints 51.69 and 25.40 and the datasheet table 51.7 × 25.4 | Exact |
| Thickness | 1.56 mm | 3D model board solid, 1.559 mm. The drawing's side view gives 7.10 − 5.50 = 1.60 | Model value; no Heltec text states it |
| Outline | 14-corner polygon: a USB-C notch 1.27 mm deep with 45° sides (8.0 mm wide at its floor, 10.54 at the edge), 2.159 mm chamfers at the USB-end corners, shoulders 3.81 mm from the far end, and a 10.16 mm wide tab with 3.81 mm chamfers | 3D model top face, through `table.py` | Exact; the drawing's 47.88, 3.81 × 45° and 2.16 × 45° agree |
| J3 pin 1 | x 22.416, z +11.43, pins step toward −x at 2.54 mm | 3D model holes (0.90 mm, u = 2.159 + 2.54 k), through `table.py` | Exact |
| J2 pin 1 | x 22.416, z −11.43 | Same | Exact |
| Row spacing | 22.86 mm | 3D model holes; the drawing prints 22.86 | Exact |
| P4 (GPIO15, GPIO16) | origin x −23.305, z 5.842, step toward −z at 2.54 mm | 3D model holes at u 47.879, v 5.842 and 3.302 | Positions exact; which hole is which GPIO from the pin figure's labels and underside silkscreen |
| P5 (GPIO17, GPIO18) | origin x −23.305, z −3.346, step toward −z | 3D model holes at v −3.346 and −5.886 | As P4 |
| Holes | None drawn | See "Left out" | |

Header style is `holes` for all four headers: the two 18-pin strips ship loose (packing list),
and no strip ships for the four antenna-end holes. Pin names follow the datasheet's Name
column (Tables 2.2.1 to 2.2.3), which gives GPIO pins as bare numbers ("36"); the underside
prints the same numbers, so no pin has `printed`. Header names follow the datasheet (J2, J3);
the schematic calls them JP4 and JP5. The antenna-end holes are numbered as the schematic
numbers them, P4 pin 1 = GPIO15 and P5 pin 1 = GPIO17, not as the datasheet's Table 2.2.3
(1 to 4 = GPIO18 to GPIO15); that is under "Where sources disagree".

## Parts

Centres are (x, z) in site coordinates, straight from `step.py` (research F153, F154). Sizes
are w along x, d along z, h away from the face the part sits on.

| Part | Designator | Face | Centre | Size w × d × h | Shape | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| ESP32-S3R2 | U7 | bottom | −0.685, −5.031 | 7.00 × 7.00 × 0.80 | `chip` | Model | ±0.05 mm |
| W25Q128 flash | U6 | top | −12.764, −6.223 | 5.38 × 8.39 × 2.28, rot 90 | `chip-soic` | Model box (8.39 along x with the legs, 5.38 along z), so the legs run along ±x and the shape is turned 90. **Estimate:** which end holds pin 1 (rot 90 rather than 270); the model is one plain block | Position ±0.05 mm; pin 1 end estimated |
| SX1262 | U9 | top | 1.112, 4.388 | 4.02 × 4.02 × 0.95 | `chip` | Model (63 solids joined); under the screen | ±0.05 mm |
| KCT8103L amplifier | U8 | top | −14.614, 1.127 | 3.12 × 3.12 × 0.60 | `chip` | Model (18 solids joined); under the screen | ±0.05 mm |
| LoRa IPEX socket | E3 | top | −24.435, 0 | 3.10 × 3.00 × 1.26 | `ufl`, `overhang` | Model; its box reaches x −25.985, 0.14 mm past the tab tip | ±0.05 mm |
| 2.4 GHz IPEX socket | E2 | bottom | 8.965, 3.099 | 3.00 × 3.10 × 1.26 | `ufl` | Model | ±0.05 mm |
| OLED and bracket | not in the model | top | −5.53, 0 | 33.00 × 18.60 × 5.50 | `display` | Drawing (see above). Centre moved 0.005 mm toward +x from −5.535 so the bracket's edge, which lies on the shoulder line, stays inside the outline | ±0.2 mm |
| USB-C socket | P1 | top | 23.017, 0 | 7.598 × 8.94 × 3.185 | `usb-c`, rot 0, `overhang` | Model for its length, centre and height (base 0.70 mm below the top face, in the notch; h is the 3.185 mm above the top face). Width 8.94 from the drawing: the model's single solid is 11.34 mm wide, more than a USB-C socket, so it holds more than the body. Front reaches x 26.816, 0.97 mm past the board edge | Position ±0.05 mm; width from a printed dimension |
| PRG button | S2 | top | 22.415, 7.906 | 4.65 × 3.30 × 2.52 | `button` | Model; PRG on the J3 side (pin figure) | ±0.05 mm |
| RST button | S1 | top | 22.415, −7.906 | 4.65 × 3.30 × 2.52 | `button` | Model | ±0.05 mm |
| White user LED | LED3 | top | 17.223, −8.600 | 1.60 × 0.80 × 0.61 | `led` | Model | ±0.05 mm |
| Red charge LED | LED2 | top | 17.224, −7.212 | 1.60 × 0.80 × 0.61 | `led` | Model | ±0.05 mm |
| Battery socket | JP2 | bottom | 22.686, 4.576 | 4.20 × 4.25 × 3.40 | `jst`, rot 0, `overhang` | Model body solid JP2#19. Opening toward +x (the USB end): the contact strips stick out past the body's −x side, where their solder tails are, and the fixing tabs sit toward +x. The body reaches x 24.786, 0.21 mm past the floor of the USB notch, hence `overhang` | Position ±0.05 mm; opening read from the model's contacts |
| Solar socket | JP3 | bottom | 22.686, −4.576 | 4.20 × 4.25 × 3.40 | `jst`, rot 0, `overhang` | As JP2 | As JP2 |
| GNSS socket | P3 | bottom | −14.694, 0 | 5.30 × 15.00 × 3.60 | `jst`, rot 180 | Model body P3#1. **Estimate:** the opening toward −x (the antenna end). The model has no contacts; its fixing tabs sit 0.5 mm toward −x, as JP2's sit toward its opening, and the underside photo in the pin figure shows the opening toward the antenna end | Position ±0.05 mm; opening estimated from two agreeing hints |
| CN3165 charger | U4 | bottom | 18.098, 0 | 3.00 × 3.02 × 1.01 | `chip` | Model | ±0.05 mm |
| CE6232B33M 3.3 V regulator | U1 | top | 16.497, 7.319 | 2.90 × 2.80 × 1.20 | `chip-soic` | Model (SOT-23-5 box, length along x). **Estimate:** which end holds pin 1 (rot 0); the model is one plain block | Position ±0.05 mm; pin 1 end estimated |
| CE6232B33M Vext regulator | U2 | top | 13.460, −5.898 | 2.90 × 2.80 × 1.20 | `chip-soic` | As U1 | As U1 |
| TLV75733PDBVR amplifier regulator | U3 | top | 12.543, 6.109 | 2.90 × 2.80 × 1.20 | `chip-soic` | As U1 | As U1 |
| 40 MHz crystal | U5 | bottom | 5.969, −4.444 | 2.00 × 2.50 × 0.57 | `crystal-smd` | Model | ±0.05 mm |
| 32 MHz oscillator | X1 | top | 4.422, 7.889 | 2.05 × 1.65 × 0.45 | `crystal-smd` | Model; under the screen | ±0.05 mm |

The flat drawing shows the flash, the SX1262, the amplifier and the 32 MHz oscillator under
the screen; on the board they are under the OLED's bracket.

## Estimates

1. Flash U6 and regulators U1, U2, U3: which end of the body holds pin 1. No source shows it.
2. GNSS socket: the direction it opens (rot 180, toward the antenna end), from the fixing tabs
   and the underside photo; the model has no contacts.
3. Screen bracket: its position along the board, from the drawing (its edge on the shoulder
   line), within about 0.2 mm, and its centre moved 0.005 mm to stay inside the outline.
4. USB-C socket width: 8.94 mm from the drawing instead of the model's 11.34 mm solid.

No pin position is estimated. Every other position, size and height comes from Heltec's 3D
model or a dimension printed on Heltec's drawing.

## Left out

- **Holes.** The board solid has four 2.80 mm holes at x 8.965 and −20.034, z ±7.00 (the
  screen bracket's screws, which Heltec says are plastic near the 2.4 GHz antenna), two 0.65 mm holes
  at x 20.42, z ±2.89 (the USB-C socket's pegs, by their place) and one 0.70 mm hole at
  x 8.965, z −1.27. None is a mounting hole for the board, and the large ones lie under the
  bracket. The drawing prints Ø1.90 for the bracket holes; the model's are 2.80 mm. Not drawn.
- **The battery, solar and GNSS sockets as headers.** The schematic numbers their contacts,
  but no source marks pin 1 on the board: the model's contacts are plain strips, and Heltec's
  two pictures of the GNSS socket disagree with the schematic on contacts 6 and 7. They are
  `jst` parts with no pins, their text names the signals and says to check with a meter.
- **The 2.4 GHz spring contact E1 and the flexible antenna in the bracket**: not in the model;
  named in text only.
- **The screen connector P2**: not in the model; under the bracket; named in the screen's text.
- **The empty SAW filter footprints U10 and U11** (Heltec: not populated by default).
- **Small parts no watch-out names:** Q1 to Q7, D1 to D3, fuse F1, resistors, capacitors,
  inductors.
- From the research file's own list: maximum current per pin (row says "Not specified by
  Espressif"), legal transmit power limits, what transmitting without an antenna does, the
  CN3165 with no battery fitted, the touch and expansion-board schematics.
- True and sourced, not shown (see `alsoWorthKnowing`): current draw per mode, sensitivity
  per spreading factor, the ESP32-S3R2's end-of-life note, the USB IDs, the R8's pin table,
  the LNA menu, firmware versions for hardware 4.3, and that GPIO3 is a strapping pin only
  after an eFuse change (no Heltec V4 document says it matters on this board, so the core's
  default SDA pin carries no warning).
- That any GPIO can raise an interrupt: as on the V3, no fact quotes it, so `pinIntro` names
  PWM alone and no pin is tagged `interrupt`.
- Which port `Serial` uses is stated only as far as the sources go: the core starts this
  board with USB CDC On Boot disabled, and Espressif's guide says enabling it moves the
  Serial Monitor from UART0 to USB.

## Conflicts between sources not shown on the page

The page shows fifteen. Also in `research.json`, not shown:

- Frequency of the high-power build: the datasheet's Table 1.5 says 868 to 928 MHz; its
  Table 3.5.1 and the product page say 863 to 928 MHz. The page says 863 to 928 MHz.
- USB-C socket width: drawing 8.94 mm, model solid 11.34 mm (see Parts).
- Screen bracket holes: drawing Ø1.90, model 2.80 mm.
- Product page address: the address in the brief now serves the R8 page; the comparison link
  `https://heltec.org/?p=99805` now opens Heltec's home page and was not used.
- The battery formula as printed in the datasheet is upside down; the page states only the
  schematic's 390 kΩ and 100 kΩ.

A third-party page reports that the Vext control level differs from Heltec's datasheet. It
was read only as a lead. Heltec's own documents settle it: the V4.3 schematic (a P-channel
switch with a pull-up on GPIO36), the V4.2.0 datasheet and Heltec's V4 test sketch all say
low turns Vext on; only the V4.3.1 datasheet says high. The page follows the schematic and
the code, and shows the conflict.

## Notes for the reviewer

- `name` for GPIO pins is the datasheet's bare number ("36"), as on the V3. Prose names GPIO
  pins `GPIOn`, so "pin 1" never stands for a GPIO next to header position 1.
- `type` for GND is "G" on J2 and "P" on J3, as the datasheet's two tables give it.
- GPIO26 is `do-not-use` (the ESP32-S3R2's in-package PSRAM select, Espressif's notice), as
  the ESP32-S3-DevKitC-1 page treats its module's PSRAM pins. Heltec's table lists it as a
  header pin; that is a conflict on the page.
- GPIO38 to GPIO42 and GPIO34 are Careful because they are wired to the GNSS socket (and its
  power switch), as the recipe treats pins wired to a socket on the board.
- GPIO2, GPIO5 and GPIO7 are Careful because they control the LoRa amplifier. GPIO5's
  amplifier role comes from the schematic and the update log; the datasheet's table does not
  name it.
- GPIO15 to GPIO20 are tagged Analog in with `limited` (ADC2, shared with Wi-Fi).
- `secondPass` in `research.json` is the builder's own scripted recheck, not the independent
  second reader of recipe section 7. The independent reading is recorded below.

## Second reading (recipe section 7)

Done on 2026-12-04 by a reader who had not seen the build, from fresh downloads of every
source in `sources` (the 3D model's download matched the builder's copy byte for byte). Every
header pin was checked against the V4.3 schematic's JP4, JP5, P4 and P5 symbols, the V4.3.1
datasheet's Tables 2.2.1 to 2.2.3, both pin pictures and the core's `pins_arduino.h`; the
mirror check and the header holes were rerun on the 3D model. What changed:

- **GPIO42.** Its warning said it reaches the GNSS reset contact through 499 Ω. The schematic's
  vector lines run chip pin 48 (MTMS, GPIO42) straight to RST_GPS; R45 499R sits on chip pin 49
  (U0TXD, GPIO43), between the chip and the TX pin. Warning corrected, the TX pin's note now
  names the resistor; research F112 corrected and F161 added.
- **GPIO1.** Its function was `VBAT_Read1`; the 1 is the datasheet table's superscript
  footnote mark. Now `VBAT_Read`.
- **Watch-out title.** "Three pins are read at reset" was not true of the ESP32-S3, which also
  latches GPIO3 at reset. Now "Three pins set how it starts"; the text was already right.
- **GNSS contacts.** The conflict named the pictures' labels for contacts 6 and 7 in reverse
  order. Counting from the reset contact, the pin map gives 3V3 and GPIO34, the datasheet's
  figure 5V and GPIO37. The socket's text no longer says both pictures disagree on both
  contacts.
- **Low-power build.** The datasheet's HTIT-WB32LAF-N row lists 433, 470 to 510 and 863 to
  928 MHz, so the conflict and `modelNote` no longer call it a build for 433 and 470 to 510 MHz
  only.
- **2.4 GHz socket.** "Not connected as sold" is true of the screen version only; Heltec's FAQ
  says the screenless version uses the socket by default (F163).
- **Smaller wording:** the drawing conflict now says what the drawing shows rather than naming
  its revision; the GPIO19 conflict names the datasheet's pin figure beside the pin map; the
  USB part says `Serial` uses USB once USB CDC On Boot is enabled, matching the watch-out; the
  features line on buttons and LEDs also cites the datasheet, where the names PRG and RST come
  from.
- **Added:** a "Charge LED colour" conflict (schematic red, datasheet picture orange, F162).

Confirmed as written, among the points flagged for a hard look: Vext polarity (P-channel Q2,
R8 100 kΩ pull-up, sketch drives `Vext` low); GPIO2, GPIO5, GPIO7 and DIO2 on V4.3 against
GPIO2, GPIO46, GPIO7 and DIO2 on V4.2; GPIO26 as the in-package PSRAM select; the battery,
solar and GNSS socket contacts; every supply range and the 540 mA charge current; the LED on
GPIO35; the R8's moved pins.
