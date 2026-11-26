# Heltec WiFi LoRa 32 (V3): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, the licence of every maker file read, what is an
estimate, and what was left out. Every fact on the page comes from `research.json` in this
folder (checked 2026-11-24). The page models revision V3.2 (schematic HTIT-WB32LAF_V3.2).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the header rows (antenna-socket end negative, USB end positive), `z` across them
(header J3 side positive, J2 side negative). Shapes stand on the top face unless they say
`face: bottom`; `h` is the height away from the face they sit on.

## Which end is the top: `--top right`

Heltec's pin map (`Wi-Fi_LoRa32_V3.2_Pinmap.png`) is a top view with the IPEX antenna socket
at the top, the USB-C socket at the bottom, J3 on the left and J2 on the right. README
section 2 puts the end at the top of that picture at `-x`. In both the 3D model and the
datasheet drawing (page 13) the USB end is on the left of the view, the antenna tab on the
right and the J3 row along the top edge, so both were run with `--top right`.

Mirror check, from the tool output: J3 pin 1 at (22.399, +11.515), J2 pin 1 at
(22.399, −11.515), PRG button at z +7.91 (J3 side), RST button, user LED and charge LED at
negative z (J2 side), USB-C at +x. That matches the pin map: J3 and PRG on the left of the
flat drawing, J2 and RST on the right, USB at the bottom. Pin 1 of both rows is at the USB
end (square pads on the drawing, GND printed at the USB end of both rows).

## Maker files read for the model

None of these files is copied into the repository. Each was downloaded into its own empty
folder under `~/.cache/board-explorer-scratch/build/heltec-wifi-lora-32-v3/downloads/`, and
only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Datasheet `HTIT-WB32LA_V3.2.pdf` (datasheet folder, 14 pages), page 13 | https://resource.heltec.cn/download/WiFi_LoRa_32_V3/datasheet/HTIT-WB32LA_V3.2.pdf | Outline, header pads, OLED outline, and as checks the USB-C socket, the buttons and the IPEX socket | Page 3: all copyrights reserved by Chengdu Heltec Automation Technology Co., Ltd.; commercial copying forbidden, personal download or print allowed. Numbers only were read. |
| 3D model `HTIT-WB32LAF_V3.7(3).step` (AP214, designators) | https://resource.heltec.cn/download/WiFi_LoRa_32_V3/3D/HTIT-WB32LAF_V3.7(3).step | Every part centre, footprint size, height and face; the board solid's holes (to line it up with the drawing) | No licence text in the file: treated as all rights reserved. |
| 3D model `WiFi LoRa 32 V3(1).STEP` (linked from datasheet section 5.2) | https://resource.heltec.cn/download/3D/WiFi%20LoRa%2032%20V3(1).STEP | The 2.4 GHz spring antenna (`天线弹簧`), which the other model lacks; the bodies over the OLED as a check | No licence text in the file: treated as all rights reserved. |

Schematics, pin map, photos, wiki pages and code were read for facts during research (see
`research.json`); their licences: Heltec schematics, pin map and photos carry no licence
text (all rights reserved); Heltec wiki "Copyright © 2026 Heltec Automation, Inc."; the
arduino-esp32 core is LGPL-2.1; Heltec's ESP32 library (the factory test sketch) is MIT;
Espressif's datasheet is "All rights reserved". Nothing from any of them is copied.

## How the geometry was obtained

**Tools run** (from the repository root):

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py 'HTIT-WB32LAF_V3.7(3).step' --top right
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py 'WiFi LoRa 32 V3(1).STEP' --top right
python3 -I tools/positions/table.py drawing.csv --board 50.2 25.5 --top right --y down
python3 -I tools/positions/table.py outline.csv --board 50.2 25.5 --top right --y down
```

No tool printed a warning beyond naming the board solid (`'1'`, 1.123 mm thick, in the exact
model; `'b-pk-v3'` in the assembly model, see below).

**Datasheet drawing, page 13.** The page is vector art with a text layer. I read the path
coordinates with pymupdf `get_drawings()`. The drawing is to scale: the `2.54*17` dimension
spans pad 1 to pad 18 (62.81 to 355.36 pt), which gives 6.7751 pt per mm; at that scale the
labelled 50.2 (44.51 to 384.61 pt) reads 50.198, 33.28 reads 33.276, 27.28 reads 27.278 and
18.56 reads 18.575. Across the board the `25.5` dimension spans 172.88 pt (6.7796 pt per mm,
0.07 % different), and that scale was used for readings across the board. Lines are drawn
0.4 mm thick; every reading is the centre of the line. Readings were typed into CSV files in
the drawing's own frame (mm from the top-left corner, counting down) and converted with
`table.py`: the 36 pad centres, the 14 outline corners, the OLED frame and glass, and, as
checks, the drawn USB-C socket, the two buttons and the IPEX circle.

**Exact 3D model.** `step.py` names the solids by their instance numbers, not by designator
(the file keeps designators one level up, on the referred products). I listed both names for
every solid with a small OCP script in the scratch folder, and matched each designator to the
`step.py` entry with the identical box. Two numbers occur twice in the `step.py` output: `87`
is both C29 (a capacitor) and JP1 (the battery socket), and `15` is both G1 and a part of U8.
I took JP1 as the 4.06 × 4.57 mm body and U8 as solid `14`. The board solid's holes, read
with OCP from the same file: 36 header holes of 0.90 mm at u = 2.159 + 2.54 k, rows at
v = ±11.430 (22.86 mm apart).

**Lining up the two files.** Recipe answer 5 asks for the 3D model's parts to be placed in the
drawing's frame by matching the USB socket and the mounting holes. The drawing shows no holes.
Both files show the 36 header pads, so the parts were lined up on header pin 1: the drawing
puts pin 1 at x = 22.399, the 3D model at x = 22.4155 (u = 2.159, from a board-box centre at
u = 24.5745). Every 3D-model part was therefore moved by −0.0165 mm in x and not at all in z.
The USB-C socket is the check: the drawing's socket centre is at x 22.104, the moved 3D-model
socket at 22.24 (0.14 mm apart). The two files describe different board ends: relative to the
pins, the drawing's board ends about 0.75 mm sooner at each end than the 3D model's (drawing
50.2 mm long, model 51.69 mm), and the drawing draws the buttons 1.9 mm nearer the middle than
the model. The drawing shows a board printed "V3"; the model's designators match the V3.2
schematic, so the parts follow the model.

**Spring antenna.** `step.py` takes the assembly model's OLED body `b-pk-v3` as its board
(the board in that file is shells only), so its output is centred on that body. My OCP listing
puts `b-pk-v3` at u = 30.109 in the file's frame, and the assembly's board shares the exact
model's frame (research F176: the same 0.70 mm hole at the same place). The antenna's tool
position, x 18.313 in the `b-pk-v3` frame, is therefore u = 11.796 in the exact model, which
is site x 12.78, then 12.76 after the −0.0165 mm shift; z 7.05.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 50.2 × 25.5 mm | Datasheet drawing dimensions | Printed dimension |
| Thickness | 1.12 mm | Exact 3D model board solid, 1.123 mm | Model value; no Heltec text states it |
| Outline | 14-corner polygon: chamfered corners and a 1.31 mm-deep, 8.0 mm-wide notch for the USB-C socket at the USB end (x 23.79 to 25.10, z ±4.0; the 3D model's notch is 1.27 mm deep); shoulders 2.3 mm from the far end and a 10.0 mm-wide tab with chamfers | Drawing, through `table.py` | ±0.1 mm |
| J3 pin 1 | x 22.399, z +11.515, pins step toward −x at 2.54 mm | Drawing pads, through `table.py` | ±0.05 mm along x; across, see below |
| J2 pin 1 | x 22.399, z −11.515 | Same | Same |
| Row spacing | 23.03 mm | Measured on the drawing (not dimensioned there) | The 3D model's holes give 22.86 mm; the page follows the drawing (recipe answer 5) and lists the model's value under "Where sources disagree" |
| Holes | None drawn | See "Left out" | |

Header style is `holes` for both rows: the strips ship loose (packing list, packing photo).
Pin names follow the datasheet's Name column (Tables 2.2-1 and 2.2-2), which gives GPIO pins as
bare numbers ("36"); the board prints the same text, so no pin has `printed`.

## Parts

Centres are (x, z) after the −0.0165 mm shift. Sizes are w along x, d along z, h away from the
face the part sits on. "Model" means the exact 3D model's per-designator box as recorded in
`research.json` (F151 for the underside, F152 for the top), which agrees with the `step.py`
centre. Since fix round 2 every size is that recorded box, not the box of a single solid
inside the part, so each number on the page can be traced to F151 or F152.

| Part | Designator (`step.py` name) | Face | Centre | Size w × d × h | Shape | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| ESP32-S3FN8 | U4 (`274`) | bottom | 1.91, 0.01 | 7.00 × 7.00 × 0.80 | `chip` | Model | ±0.05 mm |
| SX1262 | U9 (`283`, the 4 × 4 body of 49 solids) | top | −4.65, 3.27 | 4.02 × 4.02 × 1.00 | `chip` | Model (F152); it sits under the OLED | ±0.05 mm |
| UPG2179 antenna switch | U8 (`14`) | top | −15.27, 1.36 | 1.35 × 2.20 × 1.01 | `chip` | Model (F152); under the OLED | ±0.05 mm |
| IPEX socket | E2 (`276`) | top | −23.80, 0 | 3.10 × 3.00 × 1.26 | `ufl`, `overhang` | Size from the model. **Estimate (position):** lined up on the pins, the model puts it at x −24.55, where its box would reach x −26.10, 1.0 mm past the drawing's tab tip (−25.10), because the drawing's board ends 0.75 mm sooner at that end than the model's. It was moved 0.75 mm toward +x so it keeps the model's relation to its own tab edge (0.24 mm past it); the box now reaches x −25.35. The drawing draws the socket at x −23.95, 0.15 mm away | ±0.2 mm |
| 2.4 GHz spring antenna | E1 (`天线弹簧`, assembly model) | top | 12.76, 7.05 | 3.60 × 3.30 × 6.61 | `box` | Assembly model; it starts 0.36 mm below the top face (its leg in a 0.70 mm hole), so h is the 6.61 mm above it | ±0.05 mm |
| OLED | U6 (not in the exact model) | top | −6.15, 0.53 | 33.28 × 18.56 × 5.0 | `display` | Drawing frame outline (33.28 and 18.56 printed), height 5 printed on the drawing's side view; the assembly model's body over the screen area is also 5.00 mm tall. Centre moved 0.008 mm toward +x so the frame's edge, which lies on the drawing's shoulder line, does not pass it by rounding | ±0.1 mm. The assembly model's body is 33.0 × 18.6 mm centred at x −5.55, z 0 |
| USB-C socket | P1 | top | 22.24, 0 | 8.30 × 9.50 × 3.53 | `usb-c`, rot 0, `overhang` | Model (F152: 8.30 × 9.50 × 4.62, from 1.09 mm below the top face, through the notch, to 3.53 mm above); h is the 3.53 mm above the top face (research notesForBuilder). Front reaches x 26.39, past the drawing's board edge at 25.10. Check: the drawing's 8.2 mm side dimension less 3.40 (battery socket) and 1.12 (board) leaves about 3.7 mm | ±0.05 mm |
| CP2102 | U1 (`269`) | bottom | 14.14, 0 | 5.02 × 5.02 × 0.93 | `chip` | Model | ±0.05 mm |
| PRG button | S2 (`337`) | top | 22.40, 7.91 | 5.00 × 2.95 × 2.00 | `button` | Model; PRG print on the J3 side (pin map) | ±0.05 mm |
| RST button | S1 (`335`) | top | 22.40, −7.91 | 5.00 × 2.95 × 2.00 | `button` | Model | ±0.05 mm |
| User LED | LED2 (`232`) | top | 17.70, −8.64 | 1.60 × 0.82 × 0.82 | `led` | Model (F152) | ±0.05 mm |
| Charge LED | LED1 (`230`) | top | 17.70, −7.24 | 1.60 × 0.82 × 0.82 | `led` | Model (F152) | ±0.05 mm |
| Battery socket | JP1 (`87`, the large one) | bottom | 20.95, 0 | 4.06 × 4.57 × 3.40 | `jst`, rot 0 | Model box. **Estimate:** the direction it opens (rot 0, toward the USB end, the nearest edge). No source shows it: the drawing's side views show the body but not its opening, and the model is one plain block | Position ±0.05 mm; opening direction estimated |
| LGS4056HDA charger | U3 (`278`) | top | 13.13, −7.72 | 2.00 × 2.02 × 0.90 | `chip` | Model (`DFN-8_L2.0-W2.0`) | ±0.05 mm |
| CE6260B33M 3.3 V regulator | U2 (`267`) | bottom | 21.81, 7.37 | 2.90 × 2.80 × 1.20 | `chip-soic`, rot 90 | Model (`SOT-23-5-Heltec`, box 2.80 along x, 2.90 along z, so the body's length runs along z). **Estimate:** which end holds pin 1 (rot 90 rather than 270); the model is one plain block | Position ±0.05 mm; pin 1 end estimated |
| CE6260B33M Vext regulator | U5 (`265`) | bottom | 21.81, −7.37 | 2.90 × 2.80 × 1.20 | `chip-soic`, rot 90 | As U2 | As U2 |
| 32 MHz oscillator | X2 (`131`) | top | −4.65, 7.71 | 2.05 × 1.65 × 0.45 | `crystal-smd` | Model; under the OLED | ±0.05 mm |
| 40 MHz crystal | U7 (`21`) | bottom | 9.18, 0 | 2.07 × 2.57 × 0.59 | `crystal-smd` | Model (F151) | ±0.05 mm |
| 32.768 kHz crystal | X1 (`17`) | bottom | −6.56, −2.91 | 1.51 × 3.21 × 0.62 | `crystal-smd` | Model (F151) | ±0.05 mm |

**Why `box` for the spring antenna (part `wifi-antenna`).** The recipe's shape table names
`box` for it: a coil spring standing on the board, which no shape in the library describes
(`antenna` is a flat printed antenna area and ignores `h`).

**Why `chip` for the charger.** The recipe's shape table puts the LGS4056HDA under `chip-soic`
(a SOT-23 charger). The 3D model of this revision places a DFN-8, 2.0 × 2.0 mm with no legs,
and the settled rule is that the package drawn is the footprint the board file places. A
`chip-soic` under 4 mm long is drawn as a SOT-23 with legs, so `chip` was used.

## Estimates

1. Battery socket opening direction: rot 0, toward the USB end. No source shows it.
2. Regulators U2 and U5: which end of the body holds pin 1 (rot 90). No source shows it.
3. OLED centre moved 0.008 mm toward +x from its measured position, to keep it inside the
   drawn outline.
4. IPEX socket centre at x −23.80: the model's position moved 0.75 mm toward +x, so it sits
   on the drawing's shorter tab the way it sits on the model's (see the parts table).

**Stack height.** The page states Heltec's 10.2 mm from the battery socket to the top of the
screen (datasheet). The modelled stack adds up to 9.52 mm: battery socket 3.40 mm below
(3D model), board 1.12 mm (3D model), OLED 5.0 mm above (drawing side view, read by eye).
The 0.68 mm left over is not explained by any source read; the shapes keep the measured
heights and the page keeps Heltec's printed 10.2 mm.

No pin position is estimated. Every height, size and thickness comes from one of the two
Heltec 3D models or the drawing.

## Left out

- **Holes.** The exact 3D model's board has three 1.83 mm holes, at x 9.05, z −7.00 and at
  x −20.15, z ±7.00 (site frame, 24.558 − u, the same conversion as the parts table). The drawing shows none, no source calls them mounting
  holes, and all three lie under the OLED, whose frame they hold according to the underside
  photo's screw heads. Not drawn.
- **The battery socket as a header.** The settled rule for a connector whose pin 1 no source
  places: it is a `jst` part with no pins, and its text names the signals (VBAT, and ground
  through Q4) and says to check with a meter.
- **Small parts no watch-out names:** the auto-reset transistor pair G1 (2N7002BKS), the
  battery-reading switch Q1 and Q3 with its divider R13 and R14, the battery switch Q2, Q4,
  Q5 and Q6, fuse F1, diodes D1 and D2, the test pads printed 17 and 18 on the underside,
  resistors, capacitors and inductors.
- From the research file's own list: the maximum current per pin (the limits row says "Not
  specified by Espressif"), the battery charging current (row says "Not specified by
  Heltec"), battery protection thresholds, the user LED's colour, the OLED controller's part
  number, "fit the LoRa antenna before transmitting" (no source opened says it), the header
  row spacing as a printed number, a Heltec text giving the board thickness, anything about
  V3.4 beyond its two log lines, whether the Ve pins may be fed, the combined USB current
  budget, and what G1 is for.
- The receive sensitivity at SF10 and SF7, the LoRaWAN region table, current draw per mode,
  the USB VID and PID in the variant file, and the V4 differences: true and sourced, not
  shown (see `alsoWorthKnowing`).
- `printed` on GPIO pins: the board prints the same text as the datasheet's Name column.
- That the 470 to 510 MHz and 863 to 928 MHz builds share one pin layout: no fact in
  `research.json` says so (the 2024 datasheet only lists the two builds). Removed from
  `modelNote` in fix round 1.
- How the original V3 wires Ve and GPIO37: research checked the V3 schematic only for the 5V
  pin. `modelNote` says only that V3.1 differs on 5V, Ve and GPIO37, and that V3 shares the
  V3.1 5V wiring.
- That any GPIO can raise an interrupt: the ESP-IDF quote (F123) covers peripheral signals
  (so PWM) only, although F123's claim line says "PWM and interrupts included". No fact quotes
  interrupts on any GPIO, so `pinIntro` names PWM alone and no pin is tagged `interrupt`. The
  research file's facts were not changed; F123's claim should be narrowed in research.
- That the touch pins sense a finger: the touch facts give only the channel names TOUCH1 to
  TOUCH7. Removed from `pinIntro` in fix round 2; GPIO1 to GPIO7 keep their `touch` tag.
- Which port `Serial` uses: that depends on the core's USB CDC On Boot setting, and no
  boards.txt fact records it. The RX and TX notes say only that the core names them `RX` and
  `TX`, and since fix round 2 the CP2102's summary says only that it links USB to TX and RX,
  which Heltec's GPIO guide calls the USB serial download pins (F115).
- A separate limits row for the chip's 3.0 to 3.6 V on the 3V3 line: the "Supply into the 3V3
  pins" row (3.0 to 3.5 V) and its note already cover it, and two rows with different maxima
  confused the reading. Removed in fix round 1.
- How the OLED is attached to the board: no fact says it is soldered. Removed from its
  summary in fix round 3.
- That the 2.4 GHz spring antenna "cannot be replaced": Heltec says only that the board has
  no other 2.4 GHz connector (F107). Since fix round 3 the summary says that.

## Conflicts between sources not shown on the page

The page shows nineteen (fix round 1 added GPIO20's duplicated `CLK_OUT2` label in the GPIO
guide, and the drawing showing a board printed V3; fix round 3 added the supply current,
500 mA in the datasheet against 600 mA in the FAQ, with the limits rows taking 600 mA). Also in `research.json`, not shown:

- Two different PDFs share the name `HTIT-WB32LA_V3.2.pdf` (datasheet folder, 2026; folder
  root, 2024, the one the wiki links). Pin and power tables match; the page cites the newer.
- The datasheet's battery formula prints `VBAT = 100 / (100+390) * VADC_IN1`; with the
  schematic's 390 kΩ over 100 kΩ the battery is the pin voltage × 490 / 100. The page states
  only the resistor values.
- Model numbers: the first V3 datasheet calls the LF build HTIT-WB32LAF and the HF build
  HTIT-WB32LA; the current datasheet maps every region to HTIT-WB32LAF, and the V3.2 schematic
  is titled HTIT-WB32LAF with the HF option fitted. Both names are aliases; the page ties no
  model number to a build.
- The wiki's parameter table is headed "WiFi LoRa 32 (V2)" with V3 values (a typo).
- The FAQ's orange LED section names chargers (MCP73831, TP4054) that are not on V3.2.
- Product renders show the headers fitted; the packing list and packing photo show them loose.
- The wiki's GPIO guide and update log link the V3.1 schematic as the board's schematic.
- Sleep current: datasheet feature list "less than 20 µA", version table "<10 µA", current
  table 15 µA on battery and 10 µA from the 3V3 pin.
- Revision differences with no pin: charger TP4054 (V3.1) and LGS4056HDA (V3.2), diode 1N5819
  and 1N5817WS, and the battery socket's ground through Q4 on V3.2.
- The Ve current: the FAQ's 250 mA sits in a paragraph about the V2's GPIO21 control. README
  rule 3 picks the lower current when two sources disagree about the same board; this one
  describes an older board, so the limits row keeps the datasheet's 350 mA and the conflict
  is shown on the page.

## Notes for the reviewer

- `name` for GPIO pins is the datasheet's bare number ("36"), per README section 4 ("the name
  in the maker's pin table"). The Espressif recipe would write `GPIO36` with `printed: "36"`;
  this recipe says nothing. Since fix round 1 every piece of prose names GPIO pins as
  `GPIOn` ("GPIO1", "GPIO21"), so "pin 1" never stands for a GPIO next to header position 1.
- GPIO26 has no Careful warning since fix round 1: Heltec's reason (a SubSPI chip-select) and
  Espressif's (in-package PSRAM) do not apply on this board, where it reaches only the header.
  Heltec's advice is in its note and in the "Pins Heltec's guide reserves" conflict.
- `type` for GND is "P", as the datasheet's table gives it.
- Pin 1 is tagged Analog in: it is an ADC1 pin wired to the battery divider, which does not
  stop it reading; it carries a Careful warning instead.
- Fix round 3: the USB-C and 5V-pin rows ask for 600 mA (FAQ, safer) instead of the
  datasheet's 500 mA, with a "Supply current" conflict; the V3.4 claim now cites the download
  folder (`heltec-resource-folder`, F174) for the missing files; the charging-current row
  cites the datasheet, which lists no current; GPIO2 to GPIO7, GPIO19 and GPIO20 notes give
  their analog names `A1` to `A6`, `A18`, `A19` (F76).

## Coordinator fix round (2026-11-25)

- LoRa radio summary: 'It sits under the OLED screen' now cites heltec-step-assembly (F177) instead of heltec-step, which has no OLED.
