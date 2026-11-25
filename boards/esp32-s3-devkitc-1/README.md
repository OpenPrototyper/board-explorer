# ESP32-S3-DevKitC-1: research notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
every estimate, the licence of every vendor file used, and what was left out.

The page models the **ESP32-S3-DevKitC-1-N16R8, board v1.1** (ESP32-S3-WROOM-1-N16R8 module:
16 MB quad SPI flash, 8 MB octal SPI PSRAM, printed antenna). Checked on 2026-11-24.

Coordinates are millimetres from the centre of the 62.74 × 25.40 mm outline, seen from above:
`x` along the long side (antenna end negative, USB end positive), `z` across it (header J1 side
positive, J3 side negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used for the model

None of these files is in this repository. Each was downloaded to a scratch folder outside it,
read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Placement_ESP32-S3-DevKitC-1_V1.1_20220429.html` (member `06_Placement/` of the Reference Design ZIP; 48 parts, created 2022-04-29) | The page links the v1.1 user guide's Related Documents, https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#related-documents, which lists "ESP32-S3-DevKitC-1 Reference Design (ZIP)" (recipe decision; checked 2026-11-24). The ZIP link itself, https://documentation.espressif.com/ESP32-S3-DevKitC-1_Reference_Design.zip, is a JavaScript page. File fetched from https://documentation.espressif.com/api/resource/doc/file/0wyBg1eV/FILE/ESP32-S3-DevKitC-1_Reference_Design.zip (HTTP 200, 3,368,834 bytes) | Placement origin, layer and turn of every part; header pin 1 | No licence file in the archive. Espressif's disclaimer grants no licence ("No licenses express or implied ... are granted herein"). Numbers only. |
| `BOM(V0.3)_ESP32-S3-DevKitC-1_XX_TTNNVV.xlsx` (same ZIP, `05_BOM/`) | as above | Part numbers, makers, body heights (H values), button size, PCB line (size, 1.6 mm, black mask, white silk, ENIG) | As above |
| `PCB_ESP32-S3-DevKitC-1_V1.1_20220429.asc` (same ZIP, `02_PCB/`, PADS ASCII, metric, 1 mm = 1,500,000 units) | as above | Which pad is pin 1 on J1 and J3 (decal `CON22X1_2P54_OBLATE`, terminal 1 at the decal origin); pin 1 of U3 (decal `QFN28_0P5_5`); the SOT-223 land pattern of U2 | As above |
| `DXF_ESP32-S3-DevKitC-1_V1.1_20220429.dxf` (AC1027, mm, `$INSUNITS` 0) | https://dl.espressif.com/dl/schematics/esp_idf/DXF_ESP32-S3-DevKitC-1_V1.1_20220429.dxf | Outline (`BOARD_OUTLINE` vertices), part body outlines (`2DLINES_1`), courtyards (`PLACEMENT_OUTLINE_TOP`/`_BOTTOM`), pads (`PADLAYER_TOP`), antenna area (`TOP`) | Title block on `LAYER_125`: "Proprietary". Numbers only. |
| Dimensions drawing PDF, Rev 1.1, 2022.04.29 | https://dl.espressif.com/dl/schematics/esp_idf/DXF_ESP32-S3-DevKitC-1_V1.1_20220429.pdf | Visual check of the DXF readings and labels (62.74, 25.40, 1.27, 2.54, 8.00 mm) | Title block: "Proprietary". |
| ESP32-S3-WROOM-1 datasheet v1.8, Figure 10-1, p.42 | https://documentation.espressif.com/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf | Module 18 × 25.5 × 3.1 mm (research F138), module board 0.8 mm thick, can 15.8 × 17.6 mm whose edge is 1.05 mm from the module's pin end (F183) | Last page: "Copyright © 2026 Espressif Systems (Shanghai) Co., Ltd. All rights reserved." and "No licenses express or implied ... are granted herein." Numbers only. |
| Pin layout figure, v1.1 (`ESP32-S3_DevKitC-1_pinlayout_v1.1.jpg`) | https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#pin-layout | Mirror check only | User guide content is CC BY-SA 4.0 (esp-dev-kits README). Not copied. |

The user guides are CC BY-SA 4.0; arduino-esp32 (`pins_arduino.h`, `boards.txt`) is LGPL-2.1;
the schematics carry no licence text; the ESP32-S3 datasheet v2.2 and Technical Reference Manual
v1.8 (opened for the pin facts F177 to F181) fall under Espressif's disclaimer, which grants no
licence. Nothing from any of them is copied here.

## How positions were obtained

No axis was converted by hand. Every site coordinate came out of a position tool with `--top up`
(the antenna end, at the top of Espressif's own pin picture, becomes the `-x` end; the files put
the USB end at y = 0).

1. **Placement table.** `python3 -I tools/positions/table.py Placement_ESP32-S3-DevKitC-1_V1.1_20220429.html --board 25.4 62.74 --top up`.
   No warnings. `--board 25.4 62.74` puts the origin at the centre of the 62.74 mm outline drawn
   from the USB edge (coordinator answer 1). Its points are footprint origins: correct centres for
   U3, D5, D6, SW1 and SW2 (each matches the middle of its DXF body outline to 0.001 mm), but J1
   and J3 are at pin 1, U4 is at a corner pad, U2 at its lead row and J2/J4 at their pad area.
2. **DXF.** `uv run --with ezdxf python3 -I tools/positions/dxf.py DXF_ESP32-S3-DevKitC-1_V1.1_20220429.dxf --outline-layer BOARD_OUTLINE --layers PLACEMENT_OUTLINE_TOP,PLACEMENT_OUTLINE_BOTTOM,PADLAYER_TOP,TOP,DRILLHOLE --top up`.
   Size 62.865 × 25.4 from the outline's vertices (not its 0.127 mm wide strokes), no holes.
   Warnings, all expected: no `$INSUNITS` (read as mm, which it is); 33 inner closed shapes on
   `BOARD_OUTLINE` left out (the outline is drawn twice, with dots at the line ends); strokes
   joined into closed shapes and dots under 0.3 mm left out on the courtyard and drill layers.
   This tool centres its frame on the 62.865 mm outline, 0.0625 mm from the page's centre, so
   all its `x` values are 0.0625 mm larger than the page's. It was used as a check only: every
   centre below agrees with it once that offset is allowed for.
3. **Body outlines.** The module, USB sockets and other bodies are open strokes on `2DLINES_1`,
   which `dxf.py` does not join, and the can comes from the module datasheet. Their extents were
   read in the DXF's own frame (mm from the bottom-left corner, USB end at y = 0) with a small
   ezdxf script, typed into a CSV (`ref,x,y,w,h,layer`) and converted with
   `python3 -I tools/positions/table.py readings.csv --board 25.4 62.74 --top up`. One warning:
   the antenna area's centre lies outside the board box, which is correct (it overhangs).

Pad 1 is pin 1 on both headers: in the PADS file terminal 1 of `CON22X1_2P54_OBLATE` sits at
the decal origin, and J1 and J3 are placed with that origin at (1.270, 61.300) and
(24.130, 61.300), the antenna end. That agrees with the guide's tables and the schematic, so
there is no numbering conflict.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 62.74 × 25.40 mm | Dimensions drawing labels and BOM PCB line (recipe decision; the DXF and PADS outline is 62.865 mm, see conflicts) | Printed dimension |
| Thickness | 1.6 mm | BOM PCB line `62.74*25.4*1.6mm` | Stated, not an estimate |
| Corner radius | 0.5 mm | `BOARD_OUTLINE` corner arcs; PADS outline corners 750,000 units | Exact |
| J1 pin 1 | x −29.93, z +11.43 | Placement (1.270, 61.300), DXF pad centre the same | ±0.01 mm |
| J3 pin 1 | x −29.93, z −11.43 | Placement (24.130, 61.300), DXF pad centre the same | ±0.01 mm |
| Last pins (22) | x +23.41 | 21 × 2.54 mm after pin 1; DXF pad centres at y 7.96, so 7.96 mm from the USB edge | ±0.01 mm |
| Mounting holes | none | `DRILLHOLE` holds only the USB socket legs (x 2.10 to 23.30, y 1.23 to 6.10) | Exact |

Because the outline is drawn 62.74 mm long from the USB edge, the antenna end of the board sits
at file y 62.74, not 62.865. Pin 1 is then 1.44 mm from that edge. The header courtyards on the
bottom (to y 62.887) pass the drawn edge slightly; the headers are drawn by the header builder,
not as shapes, so nothing reports outside the outline.

The top silkscreen (`LAYNR3`), from the antenna end, reads
J1: 3V3, 3V3, RST, 4, 5, 6, 7, 15, 16, 17, 18, 8, 3, 46, 9, 10, 11, 12, 13, 14, 5V, G;
J3: G, TX, RX, 1, 2, 42, 41, 40, 39, 38, 37, 36, 35, 0, 45, 48, 47, 21, 20, 19, G, G.
So `printed` is set only on the GPIO pins, to the bare number (recipe pin-name decision).

## Parts

Centres are (x, z) in site coordinates; sizes are `w` along x, `d` along z, `h` up. File
coordinates are (u, v) in the DXF's frame.

| Part | Designator | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|
| Module board (`module`, shape `module`) | U4, footprint `ESP32-S3-WROOM_NEW` | −25.02, −0.05 | 25.5 × 18.0 × 0.8 | Module outline on `2DLINES_1`: u 3.75 to 21.75, v 43.64 to 69.14, exactly the datasheet's 18 × 25.5 mm. Board thickness 0.8 mm from the datasheet side view. Antenna end at x −37.77, 6.40 mm past the drawn board end. | ±0.05 mm |
| Metal can (`module`, shape `can`) | (on U4) | −22.12, −0.05 | 17.6 × 15.8 × 3.1 | Datasheet Figure 10-1 (research F183): can 15.8 × 17.6 mm, its edge 1.05 mm from the module's pin end (v 44.69 to 62.29). Centred across the module: the figure gives no side offset. Height: **estimate**, the whole module's 3.1 mm (F138) used for the top of the can. | Size from datasheet; side position ±0.2 mm and height are estimates |
| USB-to-UART bridge (`usb-bridge`) | U3, CP2102N-A02-GQFN28, `QFN28_0P5_5` | 11.228, −0.889 | 5.0 × 5.0 × 0.8 | Silk body outline u 11.089 to 16.089, v 17.642 to 22.642; the placement origin is the same centre. 5 mm also from the footprint name. Height from the BOM (H0.8). | ±0.01 mm |
| 3.3 V regulator (`regulator`) | U2, SGM2212-3.3XKC3G/TR, `SOT223` | −5.003, −0.813 | `w` 7.0 × `d` 6.5 × 1.8, `rot` 90 (so 6.5 along x and 7.0 along z on the board) | Centre of the courtyard (u 9.138 to 17.888, v 33.023 to 39.723); midway between the lead pads (u 10.338, z +2.36) and the tab pad (u 16.638, z −3.94) is 0.025 mm away. Leads face +z (J1 side), the tab faces −z, as on Espressif's v1.1 pin layout picture. Size: **estimate**, the usual SOT-223 package, 6.5 mm along the lead row and 7.0 mm from the lead tips to the tab; no opened source states it. Height from the BOM (H1.8). | Position ±0.05 mm; size estimate |
| USB-to-UART port (`usb-uart-port`) | J2, `USB_5P_MICRO_F_ML` | 28.908, +6.70 | 6.67 × 7.4 × 3.0 | Body outline on `2DLINES_1`: u 2.3 to 9.7, v −0.873 (front lip) to 5.797; the lip passes the USB edge by 0.87 mm, so `overhang`. Opening toward +x, `rot` 0 (the tool's `asSocket` agrees). Width and depth: **estimate**, read from the body outline in the DXF footprint drawing, which is not on the README section 6.3 list of body-size sources (research `leftOut`). Height from the BOM main part 1110-205001 (H3.0; coordinator answer 3). | Position ±0.05 mm; width and depth estimate |
| ESP32-S3 USB port (`usb-port`) | J4, `USB_5P_MICRO_F_ML` | 28.908, −6.70 | 6.67 × 7.4 × 3.0 | Same, outline u 15.7 to 23.1. Width and depth: **estimate**, as for J2. | Position ±0.05 mm; width and depth estimate |
| Boot button (`boot`) | SW1, NTC013-AT1J-A160T | 17.411, +5.175 | `w` 4.2 × `d` 3.2 × 2.5, `rot` 90 (so 3.2 along x and 4.2 along z on the board) | Body outline on `2DLINES_1` u 5.425 to 9.625, v 12.334 to 15.584 (4.2 across the board × 3.25 along it); placement origin the same centre. Size 4.2 × 3.2 × 2.5 from the BOM. The four pads on `PADLAYER_TOP` (u 4.925 to 5.975 and 9.075 to 10.125, v 12.559 to 13.209 and 14.709 to 15.359) sit at the ends of the 4.2 mm side, so the legs come out at ±z. "BOOT" silkscreen; schematic SW1 on GPIO0. | ±0.05 mm |
| Reset button (`reset`) | SW2, NTC013-AT1J-A160T | 17.411, −5.205 | `w` 4.2 × `d` 3.2 × 2.5, `rot` 90, as SW1 | Outline u 15.805 to 20.005, same v; pads at u 15.305 to 16.355 and 19.455 to 20.505, the ends of the 4.2 mm side. "RESET" silkscreen; schematic SW2 on CHIP_PU. | ±0.05 mm |
| RGB LED (`rgb-led`) | D6, WS2812B-Mini-V3 (value SK68XXMINI-HS), `LED3535B` | 2.287, +5.207 | 3.5 × 3.5 × 1.9 | Body outline on `2DLINES_1` u 5.743 to 9.243, v 27.333 to 30.833, with a chamfer at its (+x, +z) corner; "3535" in the BOM. Height from the BOM (H1.9). | ±0.05 mm |
| Power LED (`power-led`) | D5, FC-DA1608HRK-620D, `LED0603` | −3.605, −6.401 | 1.6 × 0.8 × 0.6 | Centre of the silk box u 18.39 to 19.812, v 33.553 to 36.398; placement origin the same. Body size: **estimate** from the package name 0603 (1.6 × 0.8 mm), long side along x. Height from the BOM (H0.6). | Position ±0.05 mm; size estimate |

The DXF's `TOP` layer also draws the antenna area, u 3.75 to 21.75, v 62.84 to 69.15
(`MINI-ANT-TYPEB`). It is the bare end of the module shape, so it has no shape of its own.

### Shapes and turns

No `box` shape is used. Every kind comes from the shape library and the recipe's table:

- `module` plus `can` for the WROOM-1, as in the worked example. `rot` 180, because the shape
  conventions put a module's printed antenna at its +x end and here the antenna is at −x.
  The worked example's module shape has no `rot`; see Notes for the coordinator.
- `usb-micro` for J2 and J4, `rot` 0 (opening toward the USB end, +x), `overhang: true`.
- `chip` for U3, `rot` 90. The conventions put a chip's pin-1 mark at its (−x, +z) corner at
  `rot` 0. U3's pin 1 is at file (u 15.09, v 22.54) by the PADS decal (terminal 1 at decal
  (−2.4, +1.5) mm, part turned 270), and the silk chamfer and dash mark the same corner, which is
  the (−x, −z) corner in site coordinates. `rot` 90 moves (−x, +z) to (−x, −z).
- `regulator` for U2, `rot` 90, `w` 7.0 (lead tips to tab), `d` 6.5 (along the lead row). The
  recipe's shape conventions say nothing about regulators, but the viewer's builder
  (`regulator` in `src/viewer/shapes/chips.ts` of the viewer worktree, `.worktrees/viewer/`) puts the three legs on the shape's +x face and the
  tab on −x. `rot` 90 turns the legs toward +z, the J1 side, where the placement file puts U2's
  lead pads and Espressif's pin picture shows them. The worked example's regulator has no `rot`;
  see Notes for the coordinator.
- `button` for SW1 and SW2, `w` 4.2, `d` 3.2, `rot` 90. The builder (`button` in
  `.worktrees/viewer/src/viewer/shapes/ui.ts`) puts the tinned legs on the shape's ±x faces; on
  the board the legs come out of the ends of the 4.2 mm side, which runs across the board (±z),
  as the DXF pads and Espressif's pin picture show. `rot` 90 turns the legs to ±z.
- `led-rgb` for D6, `led` for D5; neither has a front.

## Estimates

Every value on the page that no source gives:

1. Regulator U2 body, 6.5 mm along the lead row by 7.0 mm from lead tips to tab (the usual
   SOT-223 size). Its height, 1.8 mm, is from the BOM.
2. Power LED D5 body, 1.6 × 0.8 mm (from the package name 0603). Its height, 0.6 mm, is from the BOM.
3. The can's position across the module: centred, because Figure 10-1 gives its size and its
   distance from the pin end but no side offset.
4. The can's height: 3.1 mm, the whole module's height, used for the top of the can.
5. Micro-USB sockets J2 and J4, 6.67 mm along x and 7.4 mm across: read from their body outline
   in the DXF footprint drawing (`2DLINES_1`). No 3D file of the board, no other board's file
   with part 1110-205001 and no datasheet for that part was opened, so by README section 6.3
   these are estimates. Their height, 3.0 mm, is from the BOM.

`modelNote` on the page names all five. Not estimates: board thickness 1.6 mm (BOM), module
18 × 25.5 × 3.1 mm (F138), its 0.8 mm board and the can's 15.8 × 17.6 mm size and 1.05 mm offset
(F183), all other heights (BOM). No pin position is estimated.

## Pin decisions

- **Names, printed, code.** The guide's J1 and J3 tables, row by row. A bare number "4" becomes
  `name` GPIO4, `printed` 4, `code` 4 (recipe). TX and RX keep their names, code 43 and 44.
  3V3, RST, 5V and G have no code. The guide's type I/O/T is written `I/O`, the nearest the
  schema allows (T means high impedance).
- **Buses.** Arduino core defaults from `pins_arduino.h`: SDA 8, SCL 9, SS 10, MOSI 11, SCK 12,
  MISO 13, TX 43, RX 44, all `default: true`. GPIO19 and GPIO20 have `usb` D− and D+ as
  default (datasheet 2.3.4: connected to the USB Serial/JTAG controller by default).
  GPIO39 to GPIO42 have `debug` JTAG roles without `default`, because the default JTAG source is
  the USB Serial/JTAG controller (datasheet Table 3-5).
- **Tags.** `analog-in` on GPIO1 to GPIO10 (ADC1) and `analog-in` with `limited` on GPIO11 to
  GPIO20 (ADC2, shared with Wi-Fi). `tagFootnote` says what `limited` means: while Wi-Fi or
  another driver holds ADC2, a reading can fail and its value is not valid (ESP-IDF ADC oneshot
  page, F86 and F180). The ESP-IDF ADC page names no pin this board blocks, so GPIO19 and GPIO20
  keep their tag and their warnings say they are the ESP32-S3 USB port's data lines. `touch` on
  GPIO1 to GPIO14. No pin is input only. `pwm` and `interrupt` are on no pin: every GPIO can take
  PWM ("routed to any GPIO pin", F84) and every GPIO from 0 to 48 has its own interrupt type and
  enable bits (Technical Reference Manual Register 6.18 `GPIO_PINn_REG (n: 0-48)`, F181), so
  `pinIntro` says it once, as the settled rule asks.
- **Careful:** the strapping pins GPIO0 (Boot button and auto-program transistor on the
  schematic; held low at reset it stops the program) and GPIO46 (must be low or unconnected for
  the chip to wait for new code, F95); RST (Reset button and auto-reset transistor); TX and RX
  (CP2102N); GPIO19 and GPIO20 (ESP32-S3 USB port); GPIO38 (RGB LED); GPIO39 to GPIO42 (JTAG,
  recipe step 11).
- **GPIO46 and the start-up messages.** GPIO46 also has a say in ROM message printing (F92), but
  only through two eFuse parameters whose default is 0; with default eFuses the datasheet gives
  the ROM's output as UART0 and the USB Serial/JTAG controller with no GPIO46 condition (F177).
  The same eFuse-default reasoning gives GPIO3 no warning, so the GPIO46 warning speaks only of
  waiting for new code.
- **TX and RX wording.** "A part driving this pin can get in the way of uploads and serial
  messages" rests on the datasheet's caution list, whose lead-in says these pins "may conflict
  with" the UART0 interface (F97, F178), together with the guide's statement that this link
  uploads code and carries messages (F115). The schematic (F110) gives only the wiring.
- **JTAG wording (GPIO39 to GPIO42).** The recipe makes them Careful. The catch named on the page:
  a hardware debugger works on these pins only after a one-time chip setting (eFuse) is burnt,
  and then a part on the pin conflicts with it (datasheet Table 3-5 and p.32, F179; caution list,
  F178). Out of the box JTAG goes through the ESP32-S3 USB port (F94, F116). This catch is narrow
  for a beginner; see Notes for the coordinator. Since fix round 3 each warning is five short
  sentences: Espressif's caution list and the JTAG name, what JTAG is (a link that lets a hardware
  debugger pause your program and check what it is doing; a plain explanation of the term, not
  a sourced claim), where JTAG goes out of the box, the eFuse condition, and the conflict.
- **Strapping pins that are not Careful here:** GPIO3 and GPIO45. Espressif's pin picture marks
  them STRAP (F77), but that says what they are, not that they matter on this board, and the
  settled rule asks for that. With the chip's eFuses at their defaults GPIO3 is ignored (datasheet
  Table 3-5, F94, F179), and on modules with PSRAM such as the N16R8 the GPIO45 level does not
  change the memory supply (WROOM-1 datasheet section 8, F172). No source says this board changes
  the eFuses. The read-at-reset watch-out says this in one sentence, so a reader comparing the
  page with Espressif's picture sees why only GPIO0 and GPIO46 are lit; research
  `alsoWorthKnowing` holds both facts.
- **Do not use:** GPIO35, GPIO36 and GPIO37 (octal PSRAM inside the module). Each also has a note
  that they are free on the discontinued N8 and N8R2 boards, whose modules have only quad SPI
  memory (WROOM-1 Table 1-1, F182; guide Note, F100; F6).
- **Notes and warnings:** a pin's note does not repeat its warning, so GPIO19 and GPIO20 carry a
  warning and no note, and the notes on GPIO35 to GPIO37 speak only of the other versions.
- **Arduino LED names.** `PIN_RGB_LED` is 48 and `RGB_BUILTIN` is `LED_BUILTIN`, which is
  `SOC_GPIO_PIN_COUNT + PIN_RGB_LED`, a number built on 48 but not 48 itself (`pins_arduino.h`
  lines 13, 15 and 19, F83). F83 does not quote the lines that tie `RGB_BUILTIN` to the LED, so
  the page says only "Arduino's `PIN_RGB_LED` is 48, and its `RGB_BUILTIN` is built on that pin
  number" (fix round 3), then that the LED is on GPIO38 on v1.1. It no longer says `RGB_BUILTIN`
  drives GPIO48 (see Left out).
- **GPIO19 and GPIO20 wording.** These are the only data lines of the "USB" socket J4 (schematic,
  F113), and by default they are connected to the USB Serial/JTAG controller (datasheet 2.3.4,
  F98), which the guide says handles flashing, communication and JTAG debugging on that port
  (F116). ESP-IDF's note (F99) speaks only of "USB-JTAG functionality", so the wording rests on
  F98, F113 and F116, with F99 cited beside them. So the page says reusing them stops uploads, serial messages and debugging through that port,
  and points to the USB-to-UART port (F115). No new research fact was needed.
- **No 1.8 V warning on GPIO47 and GPIO48.** That applies only to modules with the
  ESP32-S3R16V (the N32R16V board); `modelNote` says so in one sentence.
- **Same chip pin on two headers:** none. The two 3V3 pins and the four G pins are separate
  positions on the same supply, not repeats of a signal pin.

## Page text decisions

- **One name per thing.** "USB-to-UART port" (J2, printed UART), "ESP32-S3 USB port" (J4,
  printed USB) and "USB-to-UART bridge" (U3) are used everywhere, as in the guide's Power Supply
  Options. Where the guide says "download mode" the page says the chip "waits for new code". The
  Arduino menu entries are given as `boards.txt` labels them: `16MB (128Mb)` and `OPI PSRAM` (F24).
- **Watch-out order** (README section 4): signal voltage, how the board may be powered, then the
  pins that stop it working (the memory pins, then the pins read at reset, as the worked example
  orders its flash pins before its pins read at reset), then what is particular to this board
  (USB pins, RGB LED version).
- **Drive note.** It says most pins start at 20 mA, a lower setting than the one the 40 mA and
  28 mA figures assume (datasheet Table 2-1 note 5, F173), and no longer cites ESP-IDF's
  "medium" enum (F132), which says nothing about how pins start.
- **Parts.** Every part has a one-sentence `summary` and a short `body`.
- **Terms explained where they first appear** (fix round 3). `pinIntro` explains PWM (a fast
  on-off signal, often used to dim an LED) and an interrupt (runs a piece of your code the moment
  a pin changes) before saying every GPIO can do both (F84, F181). These two explanations are
  plain definitions, not sourced claims. Its second sentence, "Pins are counted from the antenna
  end", cites the pin picture and the placement file (F77, F152), since the guide's tables give
  rows only (F26).
- **5V pin note.** "Fed from either USB port through a diode, so it sits a little under the USB
  voltage" (F117 schematic, F148 BOM diode), then "You can also feed a 5 V supply in here" (guide,
  F48 and F123). No voltage is given for the pin on USB power.

## Mirror check

Checked against Espressif's v1.1 pin layout figure (antenna up): J1 with 3V3 at the top on the
left, the "UART" socket and BOOT on the left; J3 with G at the top on the right, the "USB"
socket and RESET on the right; RGB LED left of centre; power LED right of the regulator. In the
data: both pin 1s at x −29.93 (the antenna end); J1 z +11.43, UART socket z +6.70, Boot z
+5.175, RGB LED z +5.207; J3 z −11.43, USB socket z −6.70, Reset z −5.205, power LED z −6.401.
The left side of the flat drawing is +z, so it matches. No render was made here (the task
forbids building the site), so the check must be repeated on the first render.

## Left out

- **5V pin input range:** no Espressif document gives one (Power Supply Options names the pins
  only). The BOM's "Input.max=20V" is the regulator's part rating. Shown as "Not specified by
  Espressif".
- **Maximum current per GPIO:** Espressif gives typical values and default drive settings only.
  Shown as "Not specified by Espressif".
- **Current the 3V3 pin can give:** not stated; U2's 800 mA is the part's rating and the module
  shares it. Shown as "Not specified by Espressif".
- **Current the 5V pin can give when USB-powered, and any USB overcurrent protection:** no
  source. The current is shown as a "Not specified by Espressif" row under what a pin can
  drive; the diodes' own 1 A rating (BOM, F148) is a part rating and is not used for it.
- **Regulator input limit:** the BOM's "Input.max=20V" for U2 is a part rating. It is not shown
  on the regulator card, so it cannot be read as a rating for the 5V pin.
- **Board operating temperature:** none for the board; only the module's −40 to 65 °C is shown.
- **Header height and plastic body size:** the BOM gives no maker, part number or height for
  J1 and J3. The headers are drawn by the header builder, so no number was needed.
- **Antenna keep-out and RF figures for the board:** not stated.
- **Parts not drawn:** auto-program transistors Q1 and Q2 (SOT-23, H1.11), Schottky diodes D1 and
  D7 (SOD-123, H1.35), ESD diodes D2 to D4 and D8 to D10, and all resistors and capacitors. No
  watch-out names them (README section 4, Parts). C13, C14, C15 and R14 are not fitted ((NC) on
  the schematic, absent from the BOM) although the placement file lists them.
- **That Arduino's `RGB_BUILTIN` drives GPIO48** (for example through `rgbLedWrite()`): the
  lines of `pins_arduino.h` that tie `RGB_BUILTIN` to the LED (lines 14 and 18 by the fix round 3
  review) are not quoted in `research.json` (F83 stops at lines 10 to 13, 15 and 19). The page
  says only that `RGB_BUILTIN` is built on pin number 48.
- **Other versions:** the 1U-N16R8 is an alias and one sentence in `modelNote`; the N8R8,
  N32R16V and the discontinued N8, N8R2, 1U-N8 and 1U-N8R2 get no page. Board v1.0 is covered
  by the RGB LED watch-out only.

## Known but not shown on the page

In `research.json` with sources, but with no place in the page:

- At power-up GPIO1 to GPIO20 each show a short glitch of about 60 µs; GPIO19 and GPIO20 also
  give two high pulses (ESP32-S3 datasheet Table 2-2).
- Strapping pins must hold their level for at least 3 ms after RST goes high (Table 3-2).
- At reset GPIO0, TX and RX have weak pull-ups on, GPIO45 and GPIO46 weak pull-downs, and
  GPIO20 the USB pull-up (Table 2-1).
- At the highest attenuation the ADC reads 0 to 2900 mV, within ±50 mV after calibration
  (Table 5-6).
- Inputs read high above 0.75 × VDD and low below 0.25 × VDD (WROOM-1 Table 6-3).
- Peak currents: Wi-Fi transmit 340 mA, Bluetooth LE transmit 335 mA (datasheet Tables 5-7, 5-8).
- The 5V pin sits after the Schottky diodes (Vf 0.45 V in the BOM); no Espressif text states its
  voltage on USB power. The pin's note says only that it sits a little under the USB voltage
  (F117, F148), with no number.
- The EN line has a 10 kΩ pull-up R5 and a 1 µF capacitor C6; the CP2102N runs from 3.3 V and
  senses VBUS through R19 / R18.
- 90 Ω USB traces, ENIG finish, 2 layers (BOM PCB line).
- The chip has 45 GPIOs; the module brings out 36, and all 36 reach the headers.
- GPIO45 is a strapping pin: if it is high at reset, modules without PSRAM switch their memory
  supply to 1.8 V (datasheet Table 3-4, F91). The page gives only the short form: on this module
  the memory voltage is fixed, whatever GPIO45 reads (WROOM-1 datasheet section 8, F172).
- GPIO3 picks the JTAG signal source (F92). The page gives only the short form: the chip ignores
  it unless an eFuse is changed (Table 3-5, F94, F179). Its lack of internal pull resistors
  (section 3.4, F93) is not repeated.
- GPIO46 also has a say in where the ROM prints its start-up messages, through two eFuses that are
  0 by default; by default the messages go to UART0 and the USB Serial/JTAG controller (F92,
  F177). Not on the page (see Pin decisions).
- Espressif's pin picture marks GPIO0, GPIO3, GPIO45 and GPIO46 STRAP (F77). The page lights only
  GPIO0 and GPIO46 in its "Two pins choose how the chip starts" watch-out, and says in one
  sentence why GPIO3 and GPIO45 do not matter on this board.

## Conflicts not shown on the page

The page shows eight of the eleven in `research.json`. The other three:

- The v1.0 guide says connecting through the ESP32-S3 USB port "is not fully implemented in
  software"; the v1.1 guide drops this. The page follows v1.1.
- esptool's documentation names the datasheet section "Strapping Pins"; datasheet v2.2 calls it
  "3 Boot Configurations". Citations use the datasheet's name.
- GPIO47 and GPIO48 function names: the guide lists `SPICLK_P` / `SPICLK_N`, the module
  datasheet `SPICLK_P_DIFF` / `SPICLK_N_DIFF`. The page uses the guide's table.

## Research added in fix round 2

Seven facts were added to `research.json` from documents opened on 2026-11-24, each quoted
from the file: F177 (datasheet p.32 and 3.3, ROM messages and eFuse defaults), F178 (datasheet
2.3.5, "may conflict with"), F179 (datasheet Table 3-5, JTAG source), F180 (ESP-IDF ADC oneshot,
`ESP_ERR_TIMEOUT`), F181 (Technical Reference Manual Register 6.18, interrupts on GPIO0 to
GPIO48; new source `esp32s3-trm`), F182 (WROOM-1 Table 1-1, N8 and N8R2 memory) and F183
(WROOM-1 Figure 10-1, can and module board). Two `alsoWorthKnowing` items cover GPIO3 and the
GPIO46 start-up messages. No existing fact was changed. Their `secondPass` entries were added
in fix round 3 from the fix round 3 review, which checked each quote against the downloaded
texts (datasheet text lines 2347, 3286 to 3293, 3419 and 3440; ADC oneshot lines 121 and 133;
Technical Reference Manual line 34315; WROOM-1 lines 115 to 134; the p.42 render). Every fact
in `research.json` now has a `secondPass` entry.

## Fix round 3

Changes after the third review, nothing else rewritten:

- The three places that said `RGB_BUILTIN` "drives" GPIO48 now say it is built on that pin
  number (GPIO48 note, RGB LED part text, RGB LED watch-out); see Left out.
- Boot and Reset buttons: `w` 4.2, `d` 3.2, `rot` 90, so the legs come out at ±z as on the board
  (see Parts and Shapes and turns). Centres and body sizes are unchanged.
- `pinIntro` cites the pin picture and the placement file for "counted from the antenna end",
  and explains PWM and interrupts.
- Conflict "GPIO35 to GPIO37" ends "All say the three header pins should not be used on this
  board", since ESP-IDF says "not recommended for other uses" (F102).
- Watch-out title "Four pins serve the two USB ports" (TX and RX go to the bridge, not to a port).
- 5V pin note no longer suggests a full 5 V on USB power.
- Shorter sentences in the read-at-reset watch-out and the four JTAG warnings, and JTAG is
  explained in each JTAG warning.
- `secondPass` entries for F177 to F183 (see Research added in fix round 2).

## Notes for the coordinator

1. **Module turn.** This page draws the WROOM-1 `module` shape with `rot` 180, because the
   shape conventions and the builder (`chips.ts`, module builder) put the printed antenna at +x
   and here it is at −x. The worked example `boards/esp32-devkitc-v4` has no `rot` on its module
   shape, so by the same builder its antenna would be drawn at the USB end. Worth checking on its
   render.
2. **Regulator turn.** This page turns the `regulator` shape `rot` 90 so the builder's legs (+x)
   face the J1 side, where the placement file puts U2's lead pads. The worked example's regulator
   has no `rot`. Same check.
3. **JTAG pins as Careful.** Recipe step 11 makes GPIO39 to GPIO42 Careful, but README section 4
   defines Careful as "a catch a beginner will hit", and this catch needs an eFuse burnt first
   (F179), which a beginner will not do by accident. The page follows the recipe. If the
   coordinator prefers, the four warnings could become notes with the same text.
