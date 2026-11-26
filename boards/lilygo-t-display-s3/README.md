# LILYGO T-Display-S3 (without touch): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, every estimate, the licence of every maker file used, and
what was left out. Pin facts, limits and conflicts come from `research.json` in this folder
(checked on 2026-11-24); nothing on the page comes from memory.

Coordinates are millimetres from the centre of the outline's bounding box, seen from the chip
side: `x` along the header rows (antenna end negative, USB-C end positive), `z` across them
(header P2 positive, header P1 negative). The chip side is the top face; the display, the USB-C
socket, the BOOT and IO14 buttons and the display connector are `face: "bottom"`. `h` is height
above the top face, or depth below the bottom face for bottom parts.

## Maker files used for the model

None of these files is copied into this repository. Each was downloaded with a generic client
into its own empty folder in the scratch directory, read there, and only numbers were written
down.

| File | Link | What was read | Licence |
|---|---|---|---|
| PCB 3D model `t-display-s3-pcb.stp` (STEP AP214, Creo, dated 2022-09-07, 1,108,575 bytes) | https://github.com/Xinyuan-LilyGO/T-Display-S3/blob/main/dimensions/t-display-s3-pcb.stp | Outline, thickness, both mounting holes, all 24 header holes, the 4-pin connector's contacts, and the body of every part drawn, from the model's horizontal faces and circles | The file states no licence. It sits in a repository whose LICENSE is MIT ("Copyright (c) 2022 Xinyuan-LilyGO"). Numbers only; linked, not copied. |
| Full 3D model `t-display-s3-full.stp` (STEP AP214, Creo, dated 2023-11-23, 1,226,917 bytes) | https://github.com/Xinyuan-LilyGO/T-Display-S3/blob/main/dimensions/t-display-s3-full.stp | The display module LCD-NFP190B and the screen bracket, as separate solids | Same as above: no licence in the file, MIT repository. |
| Pin picture `image/T-DISPLAY-S3.jpg` (1500 × 1500 px, board V1.0) | https://github.com/Xinyuan-LilyGO/T-Display-S3/blob/main/image/T-DISPLAY-S3.jpg | Which end is the top, which row is on the left, the antenna area, chip markings, which bottom button is BOOT, the 4-pin connector's print | No licence in the image; MIT repository. |
| Schematic `T_Display_S3.pdf` (dated 2024-04-29) | https://github.com/Xinyuan-LilyGO/T-Display-S3/blob/main/schematic/T_Display_S3.pdf | Downloaded for reference only; every schematic fact on the page is a quoted fact in `research.json` | Title block has no licence; MIT repository. |
| Dimension drawing `dimensions/PCB.dwg` (AutoCAD 2013) | https://github.com/Xinyuan-LilyGO/T-Display-S3/blob/main/dimensions/PCB.dwg | Downloaded, not read (see below) | No licence; MIT repository. |

Licences of the other sources the page cites, as `research.json` records them: the LILYGO wiki
and its source repository `Xinyuan-LilyGO/documentation` have no LICENSE file (treated as all
rights reserved); the ESP32-S3 datasheet says "All rights reserved"; the ESP-IDF pages are
Espressif's; the Arduino core for ESP32 (`pins_arduino.h`, `boards.txt`) is LGPL-2.1; LILYGO's
README, pictures and `pin_config.h` are in the MIT repository. Nothing is copied; every source is
linked.

## Why the 3D file and not the DWG

The recipe names `dimensions/PCB.dwg` for the outline and holes, converted to DXF with a
converter installed through `npm` for this run. Installing `@mlightcad/libredwg-web` in the
scratch folder was refused by this session's permission system (the researcher hit the same
refusal). The page therefore takes the outline, holes and header holes from LILYGO's PCB 3D
file, which `research.json` records as a geometry source (F79 to F83). Whether the DWG agrees
with the 3D file is unknown. This departs from recipe step 17, whose fallback is to measure the
pin picture through `table.py`; the coordinator must approve it before publishing (Open for the
coordinator, item 7).

`tools/positions/step.py` cannot give these numbers: both 3D files hold the board and all its
parts as one merged solid, so the tool reports only the envelope, 61.982 × 26.09 mm and 7.86 mm
thick, and takes that as the outline box. Its output was used only for the display and bracket
solids of the full file. Everything else was read from the PCB file's faces and circles with
OCP (the library `step.py` uses), in the file's own frame, and typed into one CSV for
`table.py` (README section 6.2).

## Which edge is the top (`--top up`)

LILYGO's pin picture shows the chip side with the antenna end at the top, P2 on the left and P1
on the right (research F21, F22). Seen from +z, the 3D file shows the same: the mounting holes at
high y, P2 at x 81.29 and P1 at x 104.15 (F83). So the file's top edge becomes the top of the
flat drawing: `--top up` (recipe answer 1, README section 2). With that, P2 lands at +z, pin 1 of
both rows at the USB-C end (+x), and the USB-C socket at +x.

## The position tool

Readings in the PCB 3D file's frame, counted from the outline's lower-left corner (x 79.9827,
y 48.768) with y up, `w` and `h` along the file's x and y:

```
python3 -I tools/positions/table.py <readings.csv> --board 25.505 60.782 --top up
```

It printed `"warnings": []` and size 60.782 × 25.505. Header holes, connector contacts and
mounting holes went through the CSV as point rows; parts as boxes.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 60.782 × 25.505 mm | PCB 3D file: the board's two large faces, 25.505 × 60.782 | ±0.01 mm |
| Thickness | 1.2 mm | PCB 3D file: faces at z 4.312 and 3.112 | ±0.01 mm |
| Outline | Rounded rectangle, radius 1 mm | Four corner circles of radius 1.0 | ±0.02 mm (two corner centres sit 0.01 to 0.02 mm off square) |
| P2 pin 1 (5V) | x 6.388, z 11.44; pitch 2.54, step −1 | 12 hole circles at file x 81.295, y 72.771 to 100.711 | ±0.01 mm |
| P1 pin 1 (3V) | x 6.388, z −11.42; pitch 2.54, step −1 | 12 hole circles at file x 104.155, same y | ±0.01 mm |
| CNC pin 1 (GND) | x 24.991, z −7.049; pitch 1.0, step −1, along z | The four contact tails (0.7 × 0.96 mm faces) at file y 54.168, x 99.784 to 102.784 | ±0.02 mm |
| Holes | (−27.271, 10.091) d 1.95; (−27.267, −9.921) d 1.882 | Hole circles of radius 0.975 and 0.941 | ±0.01 mm |

The rows sit at z 11.44 and −11.42, 22.86 mm apart and 0.01 mm off the centre line; the data
keeps the measured values. Each row runs 27.94 mm from pin 1 to pin 12 (the recipe's anchor).
The recipe's 26.10 × 61.99 mm anchor is the envelope with parts, not the circuit board
(research conflict 13).

**Pin 1 is at the USB-C end**, as the schematic numbers both rows (F16, F17) and the pin
picture's labels confirm (F21, F22); recipe step 5 says "LILYGO at the antenna end". The page
follows README section 4 "Numbering" (the board maker's own numbering).

**4-pin connector order.** The schematic numbers it 1 GND, 2 VDD3V3, 3 U0TXD, 4 U0RXD (F30),
but no board file shows pad numbers, so which physical end is pin 1 is not documented (research
`leftOut`). What places the signals is the pin picture: its caption under the connector reads
"G 3V 43 44" left to right in the parts-side view, which is from the P2 side toward the P1 edge
(F30 note, F31). The silk beside the connector reads G, 3, 43, 44 in the same order; the V of 3V
is not legible there (F31), so the 3V contact rests on the caption and on the schematic's order.
The contacts are placed in that order, GND nearest the board's centre line (the recipe's
decision for small sockets). The positions come from the 3D file; which signal is on which
contact comes from the picture's print and caption, not from a pad number.

## Parts

Centres are (x, z) in site coordinates from the tool. Sizes are `w` along x and `d` along z
before turning. "3D" means the PCB 3D file's faces unless it says the full file.

| Part id | Designator | Shape | Centre | w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| `esp32-s3` | U2 ESP32-S3R8 | `chip`, rot 90 | −11.570, −0.635 | 7.152 × 7.153 × 0.8 | 3D: the 7.15 mm square top face 0.80 mm above the board, under the ESP32-S3 in the picture | ±0.02 |
| `flash` | U3 W25Q128JV | `chip-soic`, rot 0 | 4.635, 0.050 | 4.826 × 7.18 × 2.0 | 3D: body top face 5.08 × 4.83 mm, 2.0 mm up; legs on the P1 and P2 sides. `d` 7.18 is chosen so the shape draws the 3D file's 5.08 mm body (the builder takes 1.05 mm of leg off each side); the 3D file's legs and pads reach 9.4 mm across | Position and body ±0.02; **`d` is a drawing choice (estimate)** |
| `crystal` | U1 40 MHz | `crystal-smd` | −14.084, −8.266 | 3.82 × 3.27 × 0.5 | 3D: the 3.27 × 3.82 mm face 0.5 mm up, right of the ESP32-S3 where the picture shows the silver crystal can | Position ±0.02; **height 0.5 is the 3D file's, which may model only the base; real height not sourced** |
| `usb-c` | U5 | `usb-c`, bottom, rot 0, overhang | 27.841, 0.138 | 7.5 × 8.95 × 3.16 | 3D: the shell's side faces at file x 88.122 and 97.072 (points #3328, #9007, #3286, #9019, z 1.25 to 1.81), 8.95 mm apart; y 47.57 to 55.07, 1.2 mm past the board end; down to 3.16 mm below the bottom face. Opening toward the USB-C end. (Fix round 2: `d` was 6.35, the span x 89.42 to 95.77, which is only the shell's flat bottom between its rounded ends.) | ±0.02 |
| `battery-socket` | P3 | `jst`, rot 180 | 27.099, 0.102 | 4.35 × 7.0 × 3.5 | 3D: body 7.0 × 4.35 mm, 3.5 mm tall, above the USB-C socket; its two 1.27 mm-spaced contact tails at the board-edge side and an open floor at the inner side. Picture: the plug slot faces into the board | Position ±0.02; **opening direction read from the 3D file and the picture** |
| `uart-connector` | CNC WAFER-100W-4A | `jst`, rot 0 | 27.819, −8.487 | 4.699 × 6.322 × 2.8 | 3D: body 6.32 × 4.70 mm, 2.8 mm tall; contact tails on the inner side, so the opening faces the board end. Picture agrees | ±0.02 |
| `ufl` | XX1 | `ufl` | −21.259, −8.460 | 3.523 × 2.568 × 1.2 | 3D: base 2.57 × 3.52 mm with a round post 1.2 mm tall (post centre 0.28 mm from the base centre; the base box is used) | ±0.05 |
| `antenna` | XX2 | `antenna` | −26.845, 0 | 6.093 × 17.36 × 0 | Measured from the pin picture: a silk line crosses the board 2.25 mm beyond P2 pin 12 (file y 102.96), with "XX2" printed beyond it; the area runs from that line to the board end. Scale: P2 pin 12 to pin 1 is 386.87 px for 27.94 mm (13.85 px per mm); the board's top edge lands within 0.05 mm of the 3D file's. The copper pattern itself is under the solder mask and not visible. **Inset 0.5 mm from the end edge; across the board it is narrowed to z ±8.68, which leaves 0.3 mm to each mounting hole's edge** (upper hole edge z 9.116, lower hole edge z −8.980), so the drawn area does not cover the holes | Line ±0.1; **inset and width are drawing choices (estimate)** |
| `boot-button` | S2 | `button`, bottom | 28.189, −8.810 | 3.35 × 4.2 × 2.5 | 3D: body 4.2 × 3.35 mm 1.5 mm deep, cap to 2.5 mm, on the P1 side of the USB-C socket. Which button is BOOT: the picture's display-side view shows Boot on the left, which is the P1 side once the board is turned over (the side button RST, on the P1 edge, shows on that same side) | Position ±0.02; **identity read from the picture** |
| `io14-button` | S3 | `button`, bottom | 28.072, 9.288 | 3.35 × 4.2 × 2.5 | As BOOT, on the P2 side | Same |
| `reset-button` | SW | `button-side`, rot 270, overhang | 20.079, −11.628 | 3.42 × 4.6 × 1.8 | 3D: body 2.3 × 4.6 mm 1.8 mm tall plus actuator 1.12 mm past it, 0.59 mm past the P1 edge; actuator toward −z | ±0.02 |
| `display` | LCD-NFP190B | `display`, bottom, overhang | −1.206, 0 | 49.87 × 25.95 × 5.18 | Full 3D: display solid 25.95 × 49.87 × 1.53 mm, its glass 5.18 mm below the board's bottom face; centred across the board, 1.206 mm toward the antenna end. It is 0.22 mm wider than the board on each side | ±0.02; see the note below on `h` |
| `display-connector` | CN1 KH-FG0.5-H2.0-30PIN | `fpc`, bottom, rot 0 | −5.618, −0.040 | 6.346 × 19.4 × 2.0 | 3D: body 18.5 × 5.8 mm 2.0 mm deep with a 19.4 × 2.17 mm lever on its USB-C side. The `fpc` builder puts the lever at the front, so rot 0 points the front toward the USB-C end | Position ±0.02; **which side the cable enters is not sourced (estimate)** |

Parts with text and no shape (not drawn; reasons under Left out): `regulator` (U7),
`charger` (U6), `red-led` (LED1), `green-led` (LED8).

**Display height.** The schema has no gap under a part, and the display does not touch the
board: a bracket (K20430001, 56.2 × 25.5 mm) holds it so its glass is 5.18 mm below the board.
The `display` shape is drawn 5.18 mm deep from the board's bottom face, standing for the display
and its bracket together; the display alone is 1.53 mm thick (F69, F70). The display connector
(2.0 mm deep, wholly inside the display's footprint) sits inside that depth, so the two shapes
overlap and the connector is hidden in the drawing. On the real board the connector is also out of
sight, in the space the bracket leaves between board and display. The display part's text now says
the display is 1.53 mm thick and that the drawing fills the gap as one block. The bracket is not
drawn as its own part. Drawing the display 1.53 mm deep against the board instead would put the
glass 3.65 mm too close and leave the 2.0 mm connector poking through it, so it was not done.

**Frames.** The full 3D file uses its own origin, but its board faces and holes match the PCB
file's exactly once shifted (holes at (2.662, 57.662) from the lower-left corner in both), so the
display solid was moved into the PCB file's frame by that shift before it went into the CSV.

**Turns and markings** (read on the pin picture):

- ESP32-S3R8: the text reads downward on the picture (site +x) and the pin-1 dot is at the
  top right (site −x, −z). No turn gives both, because Espressif's marking puts the dot on the
  other side of the text from the shape convention (the pilot met the same). `rot` 90 puts the
  pin-1 mark where the picture shows it; the drawn text then runs across the board.
- Flash: text reads downward (site +x) and the pin-1 dot is at the top left (site −x, +z), legs
  toward P1 and P2. `rot` 0 meets every convention.
- Crystal, u.FL, antenna: no direction modelled.

All parts sit square to the board.

## Estimates, all in one place

1. Flash `d` 7.18 mm, a drawing choice so the body matches the 3D file (the legs are drawn
   shorter than the 3D file's).
2. Crystal height 0.5 mm (estimate): the 3D file's only face there, which may model only the
   base; the real can height is not sourced. `modelNote` calls it an estimate.
3. Antenna area inset 0.5 mm from the board's end, and drawn 17.36 mm wide (z ±8.68) so it stops
   0.3 mm short of both mounting holes. Where the copper runs inside the area is not visible.
4. Display connector's front (which side the flat cable enters).
5. Battery socket opening direction (read from the 3D file's tails and floor, and the picture).
6. BOOT and IO14 identity of the two bottom buttons (read from the picture's display-side view).

Every other position, size and height is read from LILYGO's 3D files. `modelNote` on the page
names these estimates (fix round 2) instead of saying everything comes from the 3D files. The board thickness is the
3D file's 1.2 mm, not the 1.6 mm default. No pin position is estimated or read from a picture:
every header hole and connector contact comes from the 3D file.

## Box shapes

None. Every part uses a named shape from the library. The screen bracket, which would need a
`box`, is folded into the display's depth instead.

## Pin decisions

- **`name`, `printed`, `code`.** The recipe has no rule for a maker whose only pin table is a
  picture. The picture prints a number box ("1") and a GPIO box with a leading zero ("GPIO01");
  the schematic's net is `GPIO1`. `name` uses the schematic's `GPIOn` (the Espressif boards'
  convention), `printed` is the board's silk number, `code` is the GPIO number. Power and ground
  use the picture's 5V, 3V, GND, NC, with the silk `+5V` and `G` in `printed`. GPIO43 and GPIO44
  on P1 have no `printed`: their silk is hidden by parts in every LILYGO photo (research
  `leftOut`).
- **Names.** `name` is the GPIO name on LILYGO's pin picture without its leading zero
  (`GPIO01` → `GPIO1`); `pinIntro` says so (fix round 1: it used to call them the schematic's
  names, but the P1 nets are ESP_TP_INT, II2C_SCL, U0TXD and so on).
- **`functions`** are LILYGO's labels from the pin picture (TOUCH01, SPI_Q, U1 TXD, CLK_OUT1).
  GPIO43 and GPIO44 also carry the schematic's U0TXD and U0RXD.
- **Careful pins.** GPIO16, 21, 17 and 18 are wired to the display connector's touch lines
  with pull-ups on the schematic (F27), and 17 and 18 are the default I2C pins (recipe decision on
  core defaults). The 5V pin is joined to the battery through Q4 with no charger in between
  (F102). That last one is the researcher's reading of the schematic, not a LILYGO sentence.
- **No Careful for GPIO3**, a strapping pin that the chip ignores with default eFuses (F43): no
  LILYGO document says it matters on this board (settled rule).
- **GPIO43 and GPIO44** on P1 and on the 4-pin connector are the same chip pins: one entry per
  position, same `code`, a "Same pin as" note, no warning for the duplicate.
- **Analog in.** GPIO1, 2, 3, 10 are ADC1 (`analog-in`); GPIO11, 12, 13, 16, 17, 18 are ADC2,
  tagged `limited` with one footnote (F40). Touch on GPIO1 to 3 and 10 to 13, the pins the
  picture labels TOUCH01 to TOUCH13 (F21); `pinIntro` says only that, because no research fact
  explains what touch sensing does. No PWM or interrupt tags. `pinIntro` cites the ESP-IDF GPIO
  page only for PWM (F39: signals routable to any GPIO; espressif.md says PWM rests on that
  sentence). The interrupt sentence was removed in fix round 2: no research quote says every
  ESP32-S3 GPIO can raise an interrupt (see Left out).
- **Battery socket** is a part, not a header: no document ties pin 1 (VBAT) to a contact
  (settled rule; the "+ −" print in F103 is not explained by LILYGO).

## Left out

- **Shapes for the red charge LED (LED1) and the green 3.3 V LED (LED8).** Both are now parts
  (`red-led`, `green-led`) with text and no shape, as `esp32-devkit-v1` does for its LEDs. No
  board file places them (the 3D file's small bodies carry no names), and the pin picture, cropped
  at 4x over the whole chip side, shows no part that can be told apart as an LED or by colour.
- **Shapes for regulator U7 (AP2112K-3.3) and charger U6 (TP4065).** Both are now parts
  (`regulator`, `charger`) with text and no shape. The recipe's Shapes table does list them as
  plain `chip-soic`, so they would be drawn if they could be placed. They cannot: the PCB 3D file
  has two unnamed five-legged bodies, about 1.8 × 3.1 mm each, at file (97.50, 63.37), 1.5 mm
  tall, legs 3 toward P2 and 2 toward P1, and at file (84.09, 63.32), 0.8 mm tall, legs 3 toward
  the USB-C end and 2 toward the antenna end. The pin picture shows both (crop x 560-960,
  y 780-1000 px at 4x) with no designator printed beside either and no legible marking; the only
  nearby silk is "D3". The V1.2 touch picture (934 px) and the wiki back photo (493 px) are too
  small to read. No file says which body is U6 and which is U7, so neither is drawn rather than
  risk swapping them. (Previous rounds gave the wrong reason here, that the recipe draws them only
  if a watch-out names them; that condition is only for UMH3N and AW9364DNR.)
- **Backlight driver U4 (AW9364DNR).** The recipe draws it only if a watch-out names it; none
  does. It is named in the display's text. Its position is known (3D face 2.15 mm square at file
  (95.91, 81.00), silk "U4" in the picture) but not drawn.
- **The chip's package (QFN56, 7 × 7 mm).** Removed in fix round 3 from the chip's facts: it
  appears only inside a research `alsoWorthKnowing` sentence, not as a fact entry.
- **LILYGO's README note that the core's LilyGo T-Display-S3 entry "fixes" the partition table
  (3 MB app, 9.9 MB FATFS)** (F91). Removed in fix round 3 from the Arduino watch-out and the
  Arduino-entry conflict: the reviewer reports that today's `boards.txt` offers that entry several
  partition schemes, so the README claim may be out of date. No research fact records the menu, so
  the page states neither.
- **"A single cell" for the battery.** No quote says single; the page now gives LILYGO's
  3.7V~4.2V and JST 1.25 mm (F49) and its "3.7V Li-Po battery" recommendation (F95, source
  `t-display-s3-dimensions-readme`, added to `sources`).
- **What a Qwiic device does when plugged into the 4-pin connector.** Removed from the watch-out
  in fix round 2: no research fact gives the Qwiic or STEMMA QT pin order, or says a Qwiic plug
  fits the WAFER-100W-4A. The watch-out now says only what the schematic wires and points I2C
  users to GPIO17 and GPIO18.
- **Which physical end of the 4-pin connector is pin 1** by pad number: not shown on any board
  file (research `leftOut`); the signals are placed from the picture's print and caption (see
  Board).
- **What touch sensing does.** No research fact describes it; `pinIntro` says only which pins the
  picture labels TOUCH.
- **The screen bracket** as a part (see "Display height").
- **Input voltage range of the 5V pin, current per GPIO pin.** Not specified by LILYGO; rows with
  no number say so.
- **Board operating temperature.** LILYGO gives none; the page gives the chip's ambient range.
- **Regulator and charger datasheet ratings.** Not fetched by the researcher; LILYGO's own 100 mA
  for the 3V pin is the board limit.
- **The DWG's outline and holes**, and whether they agree with the 3D file (not read).
- **What changed between V1.0, V1.2 and V1.3.** No change log exists.
- **Whether header strips come in the box.** No LILYGO text says; the holes are drawn bare.
- **Whether the touch-line pull-ups and CN1's touch pins are fitted or used on the board without
  touch.** The only schematic is shared with the touch version; the page says so.
- **Battery recommendation size** from `dimensions/README.MD` ("7mm wide 18mm long 50mm"): the
  wording is unclear, so it is not on the page.
- **USB-C CC and VCONN pins** with no net on the schematic (F101): no LILYGO text says what that
  means for USB-C to USB-C cables.
- **GPIO45 and GPIO46 strapping, GPIO19 and GPIO20 USB-JTAG, the core's USB IDs** (research
  `alsoWorthKnowing`): not header pins.
- **"Unplug the battery before you power the board from the 5V pin."** Removed from the
  watch-out in fix round 1: it is the page's own advice, not a LILYGO sentence. The watch-out now
  ends with what LILYGO does say: its README names the 5V pin as a power option but gives no rule
  for using it with a battery plugged in (F46, F102 note). Restore it only if the coordinator
  approves page advice here.

## Open for the coordinator

1. **Geometry source.** The DWG could not be converted (permission refusal), so the outline,
   holes and header holes come from the PCB 3D file's faces rather than the drawing the recipe
   names. If a converter is allowed later, compare the DWG with the numbers above.
2. **Display depth.** The display is drawn 5.18 mm deep to put its glass where the 3D file has
   it. If the coordinator prefers the display's own 1.53 mm on the board face, change `h` and
   note that the glass then sits 3.65 mm too close.
3. **Pin 1 at the USB-C end** contradicts recipe step 5 ("LILYGO at the antenna end"); the page
   follows the schematic and README section 4.
4. **5V pin and battery.** The Careful warning and watch-out rest on F102, a circuit reading
   the second pass confirmed but no LILYGO sentence states; both now cite the schematic for every
   sentence. The "unplug the battery" advice was removed (see Left out). Approve restoring it, or
   leave it out.
5. **Interrupt sentence in `pinIntro`** is back (fix round 3), following the settled rule
   (README section 4: when every pin can interrupt, tag none and say so once in pinIntro) and the
   wording of `esp32-s3-devkitc-1`. Its citation, F39, quotes signal routing and general-purpose
   I/O on every pin, not interrupts by name (research second pass says the same). Approve, or ask
   the researcher for a quote that names interrupts.
7. **Needs approval before publishing: the geometry source departs from the recipe.** Recipe
   step 17's fallback when the DWG cannot be converted is to measure the pin picture through
   `table.py`, labelled measured. This page instead takes the outline, holes, header holes and
   part bodies from the PCB 3D file's faces (also through `table.py`), which is LILYGO's own
   dimensioned model and more precise than a picture. Approve the departure, or ask for the
   picture measurement.
6. **U6 and U7 positions.** If a coordinator-approved source says which five-legged body is the
   regulator, both can be drawn as `chip-soic` from the 3D faces listed under Left out.

## Conflicts

The page shows nine: the 4-pin connector, the touch I2C labels, the supply pin names, when GPIO15
must be high, the Arduino board entry, the battery connector name, charge current, the flash
chip, and board revisions. Also in `research.json` and not shown: pin numbering against recipe
step 5 (see above), the GPIO43 and GPIO44 function names (not a contradiction), the 3D files'
dates, and the research map's board size and "envelope only" note (both explained under Board).

## Mirror check

Checked from the data in the flat drawing's orientation (−x at the top, +z on the left) against
the pin picture: antenna area and both holes at the top; u.FL at the top right beside P1's
two GND holes; P2 down the left reading 3V, 1, 2, 3, 10, 11, 12, 13, NC, NC, GND, 5V from the top,
so pin 1 (5V) at the bottom; P1 down the right reading GND, GND, 43, 44, 18, 17, 21, 16, NC, GND,
GND, 3V; the ESP32-S3 in the upper middle with the crystal to its right; the flash below it; RST
on the right edge near the bottom; the battery socket at the bottom centre over the USB-C socket,
which opens downward; the 4-pin connector at the bottom right with GND on its left. All match.
The site's own render has not been run here (`board:check` builds the site, which this task does
not run).

## Fix round 1

What changed for each reviewer finding:

1. U6, U7: added as parts without shapes; the Left out reason now says why (two unnamed
   five-legged bodies in the 3D file, no file says which is which), not the recipe.
2. Battery socket: says LILYGO does not document the contacts and that a + − print near the
   socket is unexplained (F103), citing the pin picture.
3. Load on the 5V pin: the note now says USB-C when plugged in (LILYGO's words) and the battery
   otherwise (schematic); the 5V pin note says the adapter limit applies with USB-C plugged in.
4. `pinIntro`: the ESP-IDF citation now sits on the PWM sentence only; the interrupt sentence
   rests on the settled rule (open item 5).
5. `pinIntro`: touch now says only that the tagged pins are the ones labelled TOUCH.
6. 5V watch-out: the circuit sentence cites the schematic; the unplug advice is removed and
   replaced by LILYGO's own position (no rule given).
7. Display depth: not changed; reasons under "Display height". The display part's text now gives
   the real 1.53 mm thickness and says the drawing fills the gap.
8. Antenna: narrowed to stop 0.3 mm short of both mounting holes, and given a `body` sentence.
9. LEDs: added as parts without shapes; not drawn (no position source).
10. `limits.note`: lists every LILYGO value and says only the datasheet-cited rows are the chip's.
11. Supply at the 5V pin: says the README's "VBUS (pin header)" names no header pin.
12. Battery voltage: the note says 3.7 V is LILYGO's figure, not a tested cut-off. The word
    "nominal" is not used because no research fact says it.
13. 3.3 V watch-out: lists all 15 GPIO entries and says 5 V is outside what the datasheet allows.
    No source states what damage follows, so none is claimed.
14. Arduino conflict: display lines cited to the wiki's display pin list (WR 8, RD 9); the README
    citation moved to its own sentence; the partition-table caveat (F91) added here and in the
    Arduino watch-out.
15. SD Shield note now on GPIO11, GPIO12 and GPIO13 (F37), with the README's "no card slot".
16. `pinIntro`: names are the pin picture's GPIO names without the leading zero.

## Fix round 2

1. USB-C `d` is now 8.95 mm, the shell's full width between its side faces in the PCB 3D file
   (checked: points #3328 and #3286 at file x 88.122 and 97.072). Centre and height unchanged.
2. `pinIntro`: the uncited interrupt sentence is removed; the closing sentence now says no pin is
   marked for PWM.
3. Battery: "single" and "lithium" removed from the socket summary and the limits note; both now
   give LILYGO's 3.7 V to 4.2 V (README) and its "3.7V Li-Po battery" recommendation, citing the
   newly listed `t-display-s3-dimensions-readme`.
4. 4-pin watch-out: the Qwiic sentence is removed (no sourced Qwiic pin order); listed under Left
   out.
5. Same watch-out: "the schematic wires it to ... and the board's print agrees", each with its own
   citation.
6. GPIO15 watch-out: the first sentence now cites the schematic (F99).
7. Features: the u.FL socket cites the antenna picture (F78) for being fitted; the 4-pin connector
   keeps the schematic.
8. `modelNote` names the estimates (flash legs, crystal height, display cable side, battery socket
   opening, antenna edges) and that BOOT and IO14 are read from the pin picture.
9. 5V pin Careful text now says why it matters: a supply on this pin also reaches a plugged-in
   battery without the charger.
10. 4-pin connector order: the Board section now says what places it (the picture's caption and
    print, read from the P2 side), matching research `leftOut` (no pad numbers on any board
    file); the illegible V of the silk 3V is noted. Listed under Left out.

## Fix round 3

1. `pinIntro`: the interrupt sentence is back, per the settled rule (see Open for the
   coordinator, item 5). PWM and interrupts share one closing sentence, as on `esp32-s3-devkitc-1`.
2. `pinIntro`: touch pins now named as GPIO1, GPIO2, GPIO3 and GPIO10 to GPIO13, the seven the
   pin picture labels TOUCH, instead of the range "TOUCH01 to TOUCH13".
3. 4-pin connector GPIO43 and GPIO44 now list `U0TXD, CLK_OUT1` and `U0RXD, CLK_OUT2`, the same as
   on P1 (F22, F26).
4. Battery charge current row now cites the schematic too, for the 580 mA in its note (F64).
5. Battery voltage row: the min cell (3.7 V) is gone; max stays 4.2 V and the note gives LILYGO's
   3.7V~4.2V and says 3.7 V is the battery's nominal voltage.
6. Chip facts: the package row is removed (no fact entry); listed under Left out.
7. `modelNote`: every citation now sits inside the sentence it supports, before the full stop; the
   crystal's height is called an estimate, separately from the drawing choices.
8. Maker name: LILYGO everywhere in page prose and in this README, matching `src/data/makers.json`
   and the board name. "LilyGo T-Display-S3" stays where it names the Arduino core's board entry,
   and in the aliases; "Xinyuan-LilyGO" stays in URLs.
9. Arduino watch-out and conflict: the README's partition-table claim is removed (listed under
   Left out).
10. Geometry source: the departure from recipe step 17 is now flagged for approval (Open for the
    coordinator, item 7, and "Why the 3D file and not the DWG").

## Coordinator fix round (2026-11-25)

- pinIntro: dropped the interrupt half of the last sentence; F39 covers only I/O and signal routing (PWM). No pin is tagged interrupt.
- Battery voltage row: restored min 3.7 V (F49 gives 3.7V~4.2V) and removed the word nominal, which no fact uses.
- Air temperature row: removed the PSRAM ECC / 85 C sentence, which rested only on an alsoWorthKnowing line.
