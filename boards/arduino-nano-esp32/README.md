# Arduino Nano ESP32: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass, not changed here). These notes record how the
geometry was read, which values are estimates, the choices made where the research or the recipe
left a question open, what was left out, and the licence of every file used.

Model: the board without header pins (recipe Boards table and Decisions; F4 says Arduino sells it
with and without headers), with its two 1 × 15 castellated edge rows JP1 and JP2. `variant` names
the schematic's two part numbers, ABX00083 / ABX00092 (F5), and not which one is the version without
pins: no researched fact maps them (fix round 2, see "Left out"). Schematic V0.3 (7/11/2023), board file PCB.PcbDoc of
2023-05-31, 3D model NANO_ESP32.step of 2024-02-01, datasheet Change Log revision 12 (20/10/2026),
full pinout "Last update: 5 Dec, 2023" (pages 1 and 3; page 4 says "14 Jul, 2023", shown on the page
under "Where sources disagree").

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB-C end negative, the module's antenna end positive), `z` across it (JP1,
the analog side, positive; JP2, the digital side, negative). Shapes stand on the top face; `h` is
height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded with Python `urllib` into its
own new folder under `~/.cache/board-explorer-scratch/build/arduino-nano-esp32/downloads/`,
read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00083-cad-files.zip` (3596831 bytes, md5 7ad906834db029723652f0e885968d73, the same file as the research pass) | https://docs.arduino.cc/static/7ad906834db029723652f0e885968d73/ABX00083-cad-files.zip (changes when Arduino re-uploads; stable parents https://docs.arduino.cc/hardware/nano-esp32/ and https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-esp32/downloads/ABX00083-cad-files.zip) | `PCB.PcbDoc` (7310848 bytes): outline, mounting holes, edge pads and pad numbers, part centres and footprints, SJ1's pads, pin-1 pads of U2 and U3. `License.txt`. No Gerber and no BOM in the zip. | `License.txt`: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. |
| `ABX00083-step.zip` (1231998 bytes, md5 8faa0166a45c4e7beaf93bec9e63e6f0) | https://docs.arduino.cc/static/8faa0166a45c4e7beaf93bec9e63e6f0/ABX00083-step.zip (stable copy https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-esp32/downloads/ABX00083-step.zip) | `NANO_ESP32.step` (6791224 bytes): part bodies, heights, board thickness, USB-C overhang | The zip holds no licence file (research F169). The same board's CAD zip and schematic are CC BY-SA 4.0. Numbers only were read. |
| `ABX00083-full-pinout.pdf` (1946902 bytes, md5 947b8b4ec974a2ac6bf0674ad3184293) | https://docs.arduino.cc/resources/pinouts/ABX00083-full-pinout.pdf | Pages 1, 3 and 4 rendered at 70 dpi: mirror check, printed labels, SJ1's place on the bottom view, board colour | Footer of pages 1, 3 and 4: CC BY-SA 4.0. Credit: Arduino. |
| `top-measurements.svg` (26220 bytes, md5 8a4e3fd3465456a2c2e44378f3f92c38) | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-esp32/datasheet/assets/top-measurements.svg (the drawing in datasheet section 13) | Rendered at 60 and 150 dpi: 43.18 × 17.78 mm, square corners, holes R0.83 mm, 40.64 mm apart along the board and 15.24 mm across | docs-content, CC BY-SA 4.0 (research F167). Credit: Arduino. |
| `cheat-sheet.md` (29752 bytes, md5 bd6f86d3119cb9803bdc92fdaacf2293; fix round 1) | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-esp32/tutorials/cheat-sheet/cheat-sheet.md (the text of the cheat sheet page) | Lines 190 and 195, to confirm the "VIN range" conflict: "use voltages within the range of 5-18 V" and "The recommended input voltage on the VIN pin is 6-21 V." Lines 95 to 97, for the bootloader-mode LED. | docs-content, CC BY-SA 4.0 (research F167). Credit: Arduino. |

The other sources cited in `board.json` (datasheet, schematic, Tech Specs, cheat sheet, pin setup
tutorial, core code, u-blox and Espressif datasheets, ESP-IDF page) were read by the research pass;
their quotes are in `research.json`. Licences: Arduino's schematic, pinout and CAD files are CC BY-SA
4.0 (F164 to F166); the Arduino core for ESP32 is LGPL 2.1 (F168); the u-blox data sheet may not be
copied without u-blox's written permission (F171) and the Espressif datasheet is all rights reserved
(F172), so from those two only facts and links are used.

## How positions were read

All commands run from the repository root, on the files above:

```
uv run --with olefile python3 -I tools/positions/altium.py PCB.PcbDoc --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py NANO_ESP32.step --top left
```

`--top left` puts the CAD left edge, where the USB-C socket sits, at the top of the flat drawing
(recipe Geometry). Warnings: `altium.py` none; `step.py` one, "board: solid '1', 1.606 thick; its
box is taken as the outline's box", which is expected.

**Holes.** `altium.py` printed `"holes": []` with no warning. It keeps a free pad as a hole only
when the hole is 2 mm or more (`frame.MOUNTING_HOLE_MIN`), and this board's four mounting holes are
free pads named `MH` with a 1.651 mm hole. They were printed with a scratch script
(`~/.cache/board-explorer-scratch/build/arduino-nano-esp32/scripts/altium_extra.py`) that
imports the repository's own `altium.py` reader (`text_records`, `board_outline`, `pads6`) and
`frame.py`'s `Frame`, and passes every free pad with a hole through `Frame.hole()`, as the UNO R4
Minima's builder did for its chip pads. No axis was converted by hand. The same script printed every
pad of J1, M1, U2, U3, DL1 to DL3, PB1, Y1, SJ1, JP1 and JP2 (for pin-1 corners and SJ1's pads).

**Pin check.** A second scratch script (`check_pins.py`, same folder) placed all 30 pins from their
header's `origin`, `pitch` and `step` with the formula in design 18.4 and compared each with the
`altium.py` pad of the same number: every pin falls exactly on its half-hole's x and within 0.015 mm
of its through-hole, in pad-number order.

### Check values against tool output

| Check value | Tool output | Agrees |
|---|---|---|
| Recipe: outline 43.18 × 17.78 mm | `altium.py` size 43.18 × 17.78 (Board6, four vertices); `step.py` the same | yes |
| Recipe: edge pads at z ±7.62 from x −17.78 to 17.78 | `altium.py` JP1 pad 1 (−17.78, 7.62) to pad 15 (17.765, 7.62); JP2 pad 1 (17.765, −7.62) to pad 15 (−17.78, −7.62); half-holes at z ±8.89 | yes |
| Recipe: module M1 at (7.23, −5.19) | Nothing at that point. `altium.py` M1 pad box (14.403, 0.0), origin (13.453, 0); `step.py` module board (14.38, 0.007) | **no**: see the notes for the coordinator |
| Research: holes (±20.32, ±7.62), 1.651 mm | scratch print through `frame.py`: (±20.32, ±7.62), d 1.651; drawing: 40.64 and 15.24 mm apart, R0.83 | yes |
| Research: USB-C body about (−19.30, 0.00), 1.11 mm past the edge | `step.py` CX90B-16P_3D (−19.302, 0.0), x −22.702 to −15.902 | yes |
| Recipe: USB-C J1 at CAD x 3.64 (site x −17.95) | `altium.py` J1 pad box (−18.439, 0), CAD x 3.151; board-file origin CAD x 3.288 (F160); `step.py` body (−19.302, 0), CAD x 2.288 | **no**: none of the three is 3.64; see the notes for the coordinator. The page uses the 3D body centre, and page 1 of the pinout shows the socket in that place. |

The recipe's M1 value is the corner origin of the 3D model's M1 sub-assembly (research
notesForBuilder). `step.py` boxed every solid where the model places it, so Pitfall 8 (parts at the
file origin) did not happen: its module, USB-C, chip, LED and button boxes sit on the `altium.py`
footprints of the same parts.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 43.18 × 17.78 mm | `altium.py` Board6 outline; the drawing's labels agree | Exact |
| Thickness | 1.61 mm | `step.py`: board solid 1.606 mm. No document states a thickness in words; the research reads the Altium layer stack as about 1.59 to 1.61 mm. Read from the maker's 3D file, as on the UNO R4 Minima, so not an estimate. | ±0.05 mm |
| Outline | `rounded-rect`, radius 0 | `altium.py` gives four vertices and no arcs; the drawing shows square corners | Exact |
| Holes | (±20.32, ±7.62), 1.651 mm | Scratch print through the repository's reader and `frame.py` (above) | Exact |

## Headers

| Header | Label | Pin 1 | Origin (x, z) | Axis, step | Pitch | Style |
|---|---|---|---|---|---|---|
| `jp1` | JP1, the datasheet's analog header | D13 (pad 1), USB end | (−17.78, 7.62) | x, +1 | 2.54 | `castellated` |
| `jp2` | JP2, the datasheet's digital header | D1 (pad 1), far end | (17.78, −7.62) | x, −1 | 2.54 | `castellated` |

**Numbering.** Pins follow the board file's pad numbers (README settled rule): JP1 from the USB end,
JP2 from the far end. The schematic agrees (F60, F61); the datasheet numbers JP2 the other way
(F63), which the page shows under "Where sources disagree". The footprint is named
`PINHD-1X14_5VF` but has 15 numbered positions; its description reads "CONN THD SOCKET F/1/D 15V
JANALOG NANO-TYPE CASTELLATED" (JP2: "... JDIGITAL ..."). Pad nets match the research's F58 and F59
pin for pin.

**Castellation.** Each position has two plated pads with the same number (`altium.py`): a through-hole
(1.016 mm drill, 3.048 × 1.524 mm pad) at z ±7.62, and a half-hole (1.016 mm drill, 0.7 mm pad) on the
edge at z ±8.89. The origins sit on the through-hole line, as the recipe's check value and the XIAO
ESP32-C3 page do; the `castellated` builder draws a plated strip from there to the edge with the
half-hole on the edge, and does not draw the inner hole. On JP1 pads 3 to 15 and JP2 pads 1 to 13 the
through-hole is 0.015 mm toward −x of the 2.54 mm grid, while every half-hole is exactly on it; the
origins use the grid.

**Mirror check** against page 1 of the full pinout (top view), with the data drawn in the
flat-drawing frame (−x at the top, +z on the left): USB-C at the top, at (−19.30, 0). Left column,
top to bottom, D13, 3V3, B0, A0 to A7, VUSB, B1, GND, VIN: JP1 at z +7.62 runs D13 at x −17.78 to VIN
at 17.78. Right column, top to bottom, D12, D11, D10, D9 to D2, GND, RESET, D0/RX0, D1/TX0: JP2 at
z −7.62 runs D12 at x −17.78 to D1 at 17.78. LED_BUILTIN top left, DL2 at (−20.19, +5.84); Power LED
top right, DL3 at (−20.19, −5.84); the module at the bottom with its bare antenna end last, M1 at
x +14.38 with the antenna at +x. Underside: page 4's bottom view (seen from below, so mirrored) shows
SJ1 about a third of the way down and right of centre, which is left of centre from the top; the data
puts SJ1 at (−5.27, +2.07), face bottom. All match. The coordinator's rendered check is still to do.

### Pin names, printed labels and code

- **`name`** follows the full pinout where it and the datasheet differ (recipe step 8; research
  conflicts 3 to 5): `B0`, `B1`, `VUSB`, `RESET`. The datasheet writes the 3.3 V pin `+3V3` and the
  pinout `3V3`; the page uses `3V3` (a prefix only, not recorded as a conflict). D-pin names drop the
  bus role the datasheet appends (`D13 / SCK` is `D13`), as on the UNO R4 Minima.
- **`printed`** comes from page 1 of the full pinout (coordinator Answer 9): the PcbDoc has no
  pin-label text on its overlay layers, and the Nano template labels on its mechanical layer 16 are
  not silkscreen (research leftOut). It is set only where the label differs from `name`: D0
  "D0/RX0", D1 "D1/TX0". The `~` marks are dropped (classic Answer 3). The A0 to A7 boxes sit beside
  separate "~D17" to "~D24" boxes, so the A pins get no `printed`; each one's note gives its number
  in code instead, "with the default setting" (fix round 1): under By GPIO number (legacy) `17` is
  GPIO17, which is D8 (F27 against F29), as the B0 and B1 notes already said.
- **`code`** is what a sketch types with the default "By Arduino pin" setting (recipe per-board
  note): `0` to `13`, `A0` to `A7`. The core defines no `B0` or `B1` (F31). With the default setting
  GPIO46 and GPIO0 are reached only as 14 and 15, named `LED_RED` and `LED_GREEN` (F28, F30, F31), so
  `code` is `LED_RED` for B0 and `LED_GREEN` for B1, and each pin's note says so.
- **`functions`**: the pinout's GPIO name first, then its ADC channel (pinout pages 1 and 3, F64 to
  F93), `TX0`/`RX0` on D1/D0, and `TX1`/`RX1` on D8/D9, which the pinout's Advanced page shows
  without the default mark (F89, F90). Default bus roles are in `buses`, not `functions`.

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning, `h` up from the top face.
Every body is the box `step.py` prints for that solid (the centre of the body, not a placement
origin). The 3D model labels its solids by number, so designators come from matching each box to the
`altium.py` footprint at the same place.

| Part id | Designator | Shape | Centre | w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `module` | M1 | `module` | 14.38, 0.007 | 14.3 × 10.4 × 0.5 | 0 | `step.py` solid "1": the module's own board, base 0.018, top 0.5. u-blox gives 10.4 × 14.3 × 1.9 mm (F141). `altium.py` M1 pad box (14.403, 0) 13.5 × 9.4 sits under it. The board ends at x 21.53, inside the 21.59 edge, so no `overhang`. | ±0.05 mm |
| `module` | M1 shield | `can` | 12.755, 0.02 | 10.4 × 9.75 × 1.95 | 0 | `step.py` solid "90" (the shield, base 0.5, top 1.85) with solid "82" on it (an 8 × 8 × 0.1 mm plate, top 1.95); `h` is the top of the plate. The shield leaves x 17.955 to 21.53 of the module board bare, 3.575 mm, which is the quarter of its length where the `module` shape draws its antenna. | ±0.05 mm |
| `usb-c` | J1 | `usb-c` | −19.302, 0 | 6.8 × 9.54 × 3.17 | 180 | `step.py` CX90B-16P_3D, base −0.45, top 3.17; x −22.702 to −15.902, 1.112 mm past the −x edge: `overhang`. Opening toward −x. The `altium.py` box (−18.439, 0) is the pads only. | ±0.05 mm |
| `step-down` | U2 | `chip` | −8.222, 3.397 | 2.1 × 1.6 × 0.9 | 90 | `step.py` solid "295", 1.6 along x and 2.1 along z, so `w` 2.1 and `d` 1.6 before the 90 turn. Altium pad 1 at (−8.922, 2.647), the −x, −z corner, which `rot` 90 gives. Footprint `QFN50P150X200X90-8L`. | ±0.05 mm |
| `flash` | U3 | `chip` | −3.601, −2.42 | 5.1 × 6.1 × 0.6 | 0 | `step.py` solid "163" (base 0.05, top 0.6). Altium pad 1 at (−5.506, 0.25), the −x, +z corner, so `rot` 0. | ±0.05 mm |
| `rgb-led` | DL1 | `led-rgb` | −10.796, −3.55 | 1.0 × 1.0 × 0.2 | 0 | `step.py` solid "276" (top 0.2). The 3D body is the board file's SMLP34RGB, not the schematic's part (conflict "RGB LED part number"). | ±0.05 mm |
| `led-builtin` | DL2 | `led` | −20.19, 5.84 | 1.6 × 0.8 × 0.8 | 0 | `step.py` solid "216" (top 0.795). | ±0.05 mm |
| `led-power` | DL3 | `led` | −20.19, −5.84 | 1.6 × 0.8 × 0.8 | 0 | `step.py` solid "278" (top 0.795). | ±0.05 mm |
| `reset-button` | PB1 | `button` | −10.796, 0 | 2.9 × 4.5 × 2.0 | 0 | `step.py` solid "286" (top 2.005), the box with its legs; its pads sit at z ±2.1. | ±0.05 mm |
| `crystal` | Y1 | `crystal-smd` | 5.465, 1.726 | 1.651 × 3.302 × 0.9 | 0 | `step.py` solid "2" at the `altium.py` Y1 place (pads at z 0.477 and 2.976). | ±0.05 mm |
| `sj1` | SJ1 | two `pad`, bottom | −6.12, 2.07 and −4.42, 2.07 | 1.11 × 1.47 each | 0 | The two pads of SJ1 printed by the scratch script; `altium.py` gives SJ1 on the bottom at (−5.27, 2.07), 2.81 × 1.47, the box of both. The 3D model has no body for it. | ±0.01 mm |

**Shapes.** Every kind comes from the shape library and the recipe's shape table: `module` and `can`
for the NORA-W106-10B, `usb-c`, `chip` for the leadless converter and flash chips, `led-rgb`, `led`,
`button`, `crystal-smd`, and `pad` for SJ1. No `box` shape is used.

- The recipe's shape table also lists `antenna` "for the printed antenna end" of a radio module. It
  is not used: the viewer's `antenna` builder is for an antenna printed on the main board and lies
  flat on it, and the comment in `src/viewer/shapes/chips.ts` says a radio module's own antenna is
  drawn by `module`, at its +x end. README's shape conventions say the same. On this board the
  antenna is on the module's own board, so an `antenna` shape would lie under the module.
- SJ1 is a solder jumper: two bare pads joined by a thin trace that a person cuts (F139). The library
  has no solder-jumper shape; `pad` (bare touch or test pad) is the nearest, and the page draws the
  two pads the board file places. The joining trace is not drawn.

**Not drawn:** D2 (PMEG6020AELRX Schottky diode, named in the step-down converter's text), D1
(PRTR5V0U2X ESD protection), Q1 (2N7002T, named only as "a transistor"), L3 (MAKK2016T3R3M
inductor), the resistors and capacitors, Fiducial_1, the bottom test pads (VUSB, TP_VUSB, NC1, NC2,
GND1, GND2, 3V3, GPIO46, MTMS, MTDO, MTDI, MTCK, D-1, D+1: not header pins, README "What counts as a
header pin"), the parts on the module's own board under the shield, and the 3D model's four female
1 × 8 header bodies (solids 280, 281, 283 and 284, 20.82 × 2.54 × 8.5 mm), which ABX00083 does not
have (research alsoWorthKnowing 19).

## Estimates

| Value | Data | Why it is an estimate |
|---|---|---|
| Pad colour | `#C3CBD8` (tinned) | No source states the pad finish. |
| Mask colour | `#0E7C86` (teal) | Nearest colour on the recipe's list to the board in Arduino's pinout picture (research alsoWorthKnowing 20); no document names the colour. |

Every position, size and height above is read from Arduino's board file or 3D model with the tools;
none is estimated. The board thickness is the 3D model's.

## Choices made where the research or the recipe left a question open

1. **B0 and B1 `code`.** `LED_RED` and `LED_GREEN`, as the research recommends (notesForBuilder): they
   are what a sketch types to reach those header pins with the default setting (F31), and they tell
   the reader the pin is the LED's. Leaving `code` empty would suggest the pins cannot be used.
2. **B0 and B1 `category` is `control`.** README lists boot pins under `control`; the datasheet types
   them "Mode" and calls them BOOT0 and BOOT1 (F62), and the pinout colours them as "Other Pins
   (Reset, System Contrl, Debugging)", like RESET. From fix round 2 they carry a `pwm` tag: README
   rule 3 makes the maker's code beat any PDF or printed mark for PWM pins, the core's start-up code
   runs `analogWrite` on `LED_RED` and `LED_GREEN`, which are GPIO46 and GPIO0 (F173, F31), and the
   Tech Specs say "All pins" (F52). The pinout marks them with no `~` (F94 against F66, F76) and the
   cheat sheet's PWM list names only D0 to D13 and A0 to A7 (F53): shown on the page as the conflict
   "PWM on B0 and B1", and `pinIntro` and the features list say B0 and B1 can send PWM.
3. **Analog tags.** A0 to A3 get `analog-in` and A4 to A7 get `analog-in` with `limited`, explained in
   `tagFootnote` (ADC2 shared with Wi-Fi, F55, F56, F71 to F74), as the research recommends. The
   worked example puts no `analog-in` on its `analog` pins, but none of them had a limited twin; here
   the plain tag on A0 to A3 shows the difference from A4 to A7 on each pin's pop-up. D2 to D9 have
   ADC channels only on the pinout's Advanced page, which "may not be officially supported by Arduino
   software" (F95): their channels are in `functions` and they get no tag.
4. **PWM tags** on D0 to D13 and A0 to A7, the pins the pinout marks with `~` (F94) and the cheat sheet
   lists (F53), and on B0 and B1 (choice 2); "at most 5 at the same time" (F52, F53) is said once in `pinIntro`, not as `limited`,
   since it applies to every pin alike. No `interrupt` tags: every GPIO can (F51; README settled rule).
5. **Careful pins.** B0 and B1 (read at reset, wired to the red and green parts of the RGB LED, driven
   by the core at every start: F97 to F99, F173), D1 (the 499 Ω resistor: F102, F103), RESET (u-blox's
   open-drain advice, F174, and the reset button on the same line, F105) and, from fix round 1, D13.
   The recipe's per-board note lists D13 under Notes only, but README section 4 makes a pin wired to an
   LED Careful, the settled rule names "a part wired to the pin (an LED, a pull-up)", and every
   published Arduino page marks its LED pin Careful. D13 is on the gate of the transistor Q1 that
   switches the built-in LED and has the 976 kΩ pull-down R13 to GND (F104 and its second-pass note).
   Its note now holds only `LED_BUILTIN`. Fix round 2 adds the catch to the warning: the LED turns on
   and off with the pin, SPI clock included (F104, F36). It does not say which level lights the LED
   (see "Left out").
6. **I2S** roles on D7 to D10 carry `default: true` from the core's `PIN_I2S_*` (F38, F39); the
   datasheet's "no specific pins" is a conflict (README rule 3: the code wins for default bus pins).
   `TX1`/`RX1` on D8/D9 are only in `functions`, because `Serial1` has no default pins (F44).
7. **Limits** follow README rule 3, the safer value: VIN 6 to 18 V (F115, F120), USB-C 5 V at most
   (F122 against F116), air temperature −40 to 65 °C (F131, F132), 20 mA per pin (F127 against F125,
   F126, F128), storage −40 to 85 °C (F129). The absolute-maximum signal and supply rows and the 500 mA
   row are u-blox's (F129); no absolute-maximum row comes from an Arduino page.
8. **`filters.shape`** is `nano` and `breadboard`: the modelled board has no pins, but Arduino sells
   it with headers too (F4), as the XIAO ESP32-C3 page treats its castellated board.
9. **The module's height** is the top of the plate on its shield in the 3D model, 1.95 mm; u-blox
   gives 1.9 mm for the module (F141).

## Left out

From the research file's `leftOut`, each kept off the page:

- Which SKU is the board without headers: no opened Arduino document maps ABX00083 and ABX00092 to a
  version. From fix round 2 the page no longer says it either: `variant` reads "Without header pins,
  schematic V0.3 (ABX00083 / ABX00092)", both SKUs are aliases, and `modelNote` says the schematic
  carries both part numbers (F5) and no opened document says which one has headers. The recipe's
  Boards table says "ABX00083, the board without pins"; if the coordinator accepts that as a recipe
  decision, or a source is added to the research, `variant` can go back to "ABX00083, the board
  without header pins (schematic V0.3)". The reviewer found only a certification file name, "with or
  without headers", in today's page data, which maps neither.
- Current from the 3V3 pin, from the VUSB pin, and through all signal pins together: "Not specified by
  Arduino" rows. The 3V3 row's note gives the power tree's 1 A for the whole rail, as a rating for the
  converter, not the pin.
- An absolute-maximum VIN: a "Not specified by Arduino" row, citing only the datasheet that has no
  such table. Fix round 2 dropped the 21 V and 18 V recommendations from its note, since no
  absolute-maximum row comes from an Arduino page (recipe step 11); they stay in the recommended VIN
  row and the "VIN range" conflict.
- Body sizes of the small passives: not drawn.
- Printed silkscreen text from the board file: there is none; `printed` comes from the pinout.
- Board colour in words: none; the mask colour is an estimate.

Also left out while building the page:

- **That the pins of the version with headers point down** (fix round 1). The recipe's decision for
  Nano-shaped boards asks `modelNote` to say so, but no fact in the research gives the direction: F4
  says only that Arduino sells the board "with and without headers", and the research's
  notesForBuilder calls the direction a recipe decision with no opened source. The second reader
  marked the sentence unsupported, so `modelNote` says only that Arduino also sells the board with
  headers, not which way their pins point. The 3D model's four female header strips on top (alsoWorthKnowing 19) are placeholders and
  show nothing about the real part. It can go back if the coordinator accepts it as a recipe decision
  or a fact (Arduino's own drawing or product photo) is added to the research. Fix round 2 kept it
  out; the reviewer marked this a decision for the coordinator.
- **That USB-C is the upload port.** No fact in the research quotes a sentence saying so, so the
  summary and the USB-C part say only that it powers the board and carries `Serial`. The second
  reader found the sentence in the datasheet Markdown, line 265 (section 10, USB Connector): "The
  Nano ESP32 has one USB-C® port, used to power and program your board as well as sending &
  receiving serial communication." It is not in `research.json`, whose facts this pass does not
  change, so it stays off the page until the research adds it. Fix round 2 rewrote the summary so it
  no longer reads as if USB-C were the only way in for power: "Power comes in through USB-C or VIN
  {datasheet}" (F134).
- **What lights the built-in LED DL2** (high or low on D13): the research has only that D13 switches
  it through Q1 (F104), so the part has no `tryIt`.
- **The flash chip's GPIOs.** The pinout and the schematic disagree on them (research conflict 24),
  so the flash part says only that its pins reach no header.
- **Touch** on GPIO1 to GPIO14 (alsoWorthKnowing 7): no Arduino document for this board mentions it,
  so no `touch` tags.
- GPIO3 (A2) and GPIO45 as strapping pins (alsoWorthKnowing 5 and 6): no Arduino document flags them;
  under README's settled rule they are not Careful.
- That the VIN pin carries USB voltage less a diode drop on USB power (alsoWorthKnowing 17): no
  Arduino text states it.
- The research's other `alsoWorthKnowing` items with no place on the page: design version V0.3 as the
  only revision, flow-control aliases (RTS, CTS, DTR, DSR), the ROM's boot messages on UART0, sleep
  currents, radio figures, converter efficiency, CAN without fixed pins, the HSPI defaults, the two
  recovery routes, the module's ESD rating, the 4-layer stack.
- The bottom test pads, including the JTAG pads MTCK, MTDO, MTDI and MTMS (not header pins).

## Conflicts

Shown on the page: numbering of the digital header; pin table errors (datasheet conflict 2 and the
cheat sheet's table, conflict 18, merged); names of B0 and B1; VUSB or VBUS; name of the reset pin;
board size; VIN range (with the cheat sheet's own "recommended ... 6-21 V" two lines after its 5 to
18 V warning, research conflict 7, added in fix round 1); highest USB voltage (F116 against F122,
built from two research facts); air temperature; current per pin; total current and storage
temperature (both worded in fix round 1 as absolute maximum ratings, and the total-current entry says
the 1500 mA and 500 mA are different quantities, as research conflict 11 does); PWM outputs at once;
PWM on B0 and B1 (added in fix round 2, from F52, F53, F66, F76, F94 and F173); I2S pins; ADC channels of A4 to A7; RGB LED pin numbers; RGB LED on the headers; RGB LED part number;
reset button part; power LED designator; USB-C socket designator; step-down converter rating; dates on
the pinout (research conflict 23, added in fix round 1, because the page cites page 4 for SJ1 and its
battery note; the dates were read again from the downloaded PDF: "Last update: 5 Dec, 2023" on pages 1
and 3, "Last update: 14 Jul, 2023" on page 4). The `full-pinout` source label names both dates.

Kept in the research file only, because the page makes no claim they contradict: the ESD part's
designator (D1 or D3; the part is not drawn), the UART count, the board package in Arduino's fork
(the page cites the espressif files the recipe names, and the research shows the pin tables equal),
the flash GPIOs, and the digital pin count.

## Sources

Ordered as README section 4 asks: the maker's pages (the hardware page's Tech Specs tab and the note
above it, the cheat sheet, the pin setup tutorial), datasheets (Arduino's, u-blox's, Espressif's, then
Arduino's full pinout), schematic, drawing and board files, code, then the ESP-IDF page. Links are
the pages a person can read:

- `tech-specs` and `tech-specs-note` link the hardware page, whose Tech Specs tab shows the text of
  `tech-specs.yml` and `tech-specs.md` (research source notes).
- `drawing` links the datasheet PDF, whose section 13 holds the same drawing as `top-measurements.svg`
  (research source note); its label names the section.
- `cad-files` and `step-model` link the hardware page, whose Downloads list holds the zips; the
  `/static/<hash>/` URLs change on re-upload.
- `cheat-sheet` and `pin-setup` link the docs.arduino.cc tutorial pages; the research read their
  Markdown sources for line numbers.
- `hardware-page`, `page-data`, `product-md`, `datasheet-md`, `altium-zip`, `core-ledc`, `core-licence`,
  `arduino-fork`, `arduino-fork-variant`, `docs-licence` and `idf-gpio` are research sources that no
  sentence on the page cites, so they are not in `board.json`. `hardware-page` was listed until fix
  round 1 although nothing cited it; the hardware page is still linked, as the page behind
  `tech-specs`, `tech-specs-note`, `cad-files` and `step-model`.

## Wording for the second reader to check

- The B1 warning reads Table 3-3 (F99) as "it must be high for your sketch to start": SPI boot needs
  GPIO0 = 1, and the only other listed mode, download, needs GPIO0 and GPIO46 both 0.
- The D13 warning's "a 976 kΩ resistor on the board pulls it down" comes from F104 (R13 976k in the
  schematic's SCK LED block) and its second-pass note ("R13 (976k to GND, a pull-down)").
- The reset button's summary says the RGB LED "pulses slowly in green" in bootloader mode. Cheat sheet
  line 97 (F152) says "the green LED pulsing slowly", right after "once you see the RGB LED flashing",
  so the page names the RGB LED, keeping "green LED" from pointing at the green power LED DL3.
- The 500 mA row says "the most current the module may draw on its two supply inputs together", from
  u-blox's "IVCC MAX + IVCC_IO MAX Absolute maximum power consumption 500 mA" (F129).
- The step-down converter's body lists the parts sharing its 1 A from the power tree (F178): the 3V3
  pin, the module, the flash chip, the button and the LEDs.
- Fix round 2: the D13 warning's "the LED turns on and off with this pin, SPI clock included" reads
  F104's "GPIO48 (D13) also switches the yellow SCK LED DL2 through MOSFET Q1" with F36 (SCK = D13).
  It says nothing about which level lights the LED.
- Fix round 2: watch-out 3's "where it waits to be sent new code and does not run your sketch" glosses
  F99's "Joint download boot mode", as the reader suggested.
- Fix round 2: the `pinIntro` sentence "the core's start-up code sends PWM on both" reads F173's
  `analogWrite(LED_RED, ...)` and `analogWrite(LED_GREEN, ...)`, with `LED_RED` = GPIO46 = B0 and
  `LED_GREEN` = GPIO0 = B1 (F31, F66, F76).

## Fix round 1

Changes made for the second reader's findings, nothing else rewritten:

1. Air temperature row note: 105 °C "in its operating table" and 85 °C "in its certification
   section" (F117, F118).
2. `modelNote`: the pin direction of the version with headers removed (see "Left out").
3. One name per LED: B0 and B1 warnings say "the red part" and "the green part of the RGB LED"; the
   reset button summary says "the RGB LED then pulses slowly in green"; the D13 text says "the
   built-in LED". B1's warning is one sentence.
4. D13 is Careful: the built-in LED through a transistor and the 976 kΩ pull-down R13 (F104).
5. "VIN range" conflict adds the cheat sheet's own 6 to 21 V recommendation (line 195, opened again).
6. A0 to A7 notes: "with the default setting".
7. New conflict "Dates on the pinout"; the `full-pinout` label names page 4's date.
8. "Total current" and "Storage temperature" conflicts say these are absolute maximum ratings and
   that 1500 mA and 500 mA measure different things.
9. 3V3 supply current row: "should give", and the note says Espressif recommends 500 mA or more.
10. `hardware-page` dropped from `sources`: nothing cited it.

## Fix round 2

Changes made for the second reader's fourteen findings, nothing else rewritten:

1. `variant` no longer maps a SKU to the version without pins: "Without header pins, schematic V0.3
   (ABX00083 / ABX00092)" (F4, F5). `modelNote` says the schematic carries both part numbers and that
   no opened document says which one has headers ("Left out"; notes for the coordinator 8).
2. The absolute-maximum 3V3 row's note now reads "With SJ1 cut, the board takes its supply on this
   pin {cheat-sheet}" (F139), the reader's wording.
3. The pin direction of the version with headers stays out of `modelNote` (no source); both part
   numbers are aliases, which is the other half of the recipe decision. Left for the coordinator
   (notes 6).
4. `modelNote`'s first sentence no longer says the holes were read "with the site's position tools"
   (they came from a scratch script built on the tool's reader: "Holes" above); it now names only the
   files. The sentence about the 3D model's four female 1 × 8 header strips cites {step-model}
   (alsoWorthKnowing 19).
5. The built-in LED's body states both facts without the "because": the part list's "SCK (serial
   clock)" (F140) and pin 13 as SPI SCK (F36).
6. `led-builtin` and `led-power` each get a "Part number" fact row, KPT-1608YC and HSMG-C190
   {schematic} (F149).
7. Watch-out 1: a logic level translator is "a part that converts signals between 3.3 V and 5 V"
   (F179), not "a small board".
8. Watch-out 3 explains download mode where it appears: "where it waits to be sent new code and does
   not run your sketch" (F99). The sentence is split in two, each with its source.
9. B0 and B1 get `pwm` tags under README rule 3 (choice 2), with a new conflict "PWM on B0 and B1",
   a sentence in `pinIntro` and the features line. Notes for the coordinator 9.
10. The USB-C recommended row gains `typ` 5 (F116).
11. The absolute-maximum VIN row cites only the datasheet and its note is "Not specified by Arduino."
12. The D13 warning names the catch: the built-in LED turns on and off with the pin, SPI clock
    included (F104, F36). Careful against the recipe's per-board note stays a coordinator question
    (notes 7).
13. The recipe's check value "USB-C J1 is at CAD x 3.64" is now in the check table; no tool output
    matches it (notes 10).
14. The summary says power comes in through USB-C or VIN (F134) and `Serial` uses the USB-C socket
    (cheat sheet). "USB-C is the upload port" stays in "Left out": the datasheet says it (line 265),
    but no research fact quotes it (notes 11).

## Notes for the coordinator

1. The recipe's check value "module M1 at (7.23, −5.19)" is wrong, as the research said: it is the
   corner origin of the 3D model's M1 sub-assembly. The tools put M1 at (14.38, 0.007).
2. `altium.py` drops free-pad holes under 2 mm without a warning, so a board whose mounting holes are
   plain free pads (this one: 1.651 mm) gets `"holes": []`. The holes here were printed through the
   repository's own reader and `frame.py` by a scratch script. The tool may want a warning, or a
   lower limit for free pads, which are not footprints.
3. The recipe's shape table says `antenna` for a radio module's printed antenna end; the viewer and
   README's conventions draw that antenna as part of `module`. The table could drop `antenna` there.
4. The `castellated` style draws each pin as a strip to the edge with a half-hole; the Nano boards
   also have a full plated hole 1.27 mm in, where pins are soldered on the version with headers. The
   page cannot show that inner hole; the modelNote says it is there.
5. Recipe Pitfall 4 ("Arduino's fork has no Nano ESP32 variant") is true of its default branch only;
   its release tags carry the variant (research F48, F180).
6. Fix round 1: `modelNote` no longer says the pins of the version with headers point down. The
   recipe's decision asks for that sentence, but no researched source gives the direction, and the
   second reader marked it unsupported. Restore it if you accept it as a recipe decision, or add a
   fact from Arduino's own drawing or photo of the version with headers to the research first. Still
   open after fix round 2 (the round 2 reader also put it to you).
7. Fix round 1: D13 is now Careful (built-in LED through Q1, 976 kΩ pull-down R13), against the
   recipe's per-board note, which lists D13 under Notes. README section 4 and every published Arduino
   page make the LED pin Careful (the Nano, UNO R3 and UNO R4 Minima do). If the per-board note was
   meant to forbid it, drop the warning and put the LED sentence back in the note. Fix round 2 added
   the catch (the LED switches with the pin) and kept the question open.
8. Fix round 2: `variant` names no SKU as the version without pins, because no researched fact maps
   ABX00083 and ABX00092 to a version (research leftOut 1). If you accept the recipe's Boards table
   ("ABX00083, the board without pins") as a decision, set `variant` back to "ABX00083, the board
   without header pins (schematic V0.3)" and drop the `modelNote` sentence that says no document
   names the version with headers. A shop page or product photo from Arduino would settle it, but
   the research found the store refuses scripts.
9. Fix round 2: B0 and B1 now carry `pwm` tags (README rule 3: the core's `analogWrite` on
   `LED_RED` and `LED_GREEN` in `variant.cpp`, F173, and the Tech Specs' "All pins", F52, beat the
   pinout's missing `~`). The reviewer called the old choice defensible but a judgement for you; if
   you want them untagged, remove the two tags, the `pinIntro` sentence starting "B0 and B1 can too",
   the "and on B0 and B1" in the features line, and the "PWM on B0 and B1" conflict.
10. Fix round 2: the recipe's "USB-C J1 is at CAD x 3.64" matches no tool output: `altium.py`'s J1
    pad box is at CAD x 3.151 (site −18.439), the board file's J1 origin at 3.288 (F160), and the 3D
    body centre at 2.288 (site −19.302, used on the page; the pinout picture agrees). It looks like a
    second wrong recipe value, like the M1 one in note 1.
11. Fix round 2: the datasheet's sentence that the USB-C port is "used to power and program your
    board" (en-datasheet.md line 265, section 10) is not in `research.json`. If the research adds it,
    the summary and the USB-C part can say USB-C is also where a sketch is uploaded.
