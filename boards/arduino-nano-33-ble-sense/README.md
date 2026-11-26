# Arduino Nano 33 BLE Sense Rev2: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass, not changed here). These notes record how the
geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: SKU ABX00069, the board without headers, as sold: two rows of 15 castellated pads (JP2 and
JP3), no header strips fitted. Schematic and board files V6.2 (schematic printed 18 December 2023,
research F27), datasheet revision 6 (20/10/2026, F25), full pinout "Last update: 22 Dec, 2022"
(F26). ABX00070 (with headers) and the end-of-life first version (ABX00031, ABX00035) appear only
as aliases and in the conflicts. Recipe: `docs/recipes/arduino-modern.md` ("derived from the Nano
33 BLE"). Shared wording follows the sibling page `wip/boards/arduino-nano-33-ble/`, but every fact
here comes from this board's own `research.json`.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative), `z` across it (JP2 side positive, JP3 side negative).
Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 with Python
`urllib` into its own new folder under
`~/.cache/board-explorer-scratch/build/arduino-nano-33-ble-sense/downloads/`, read
there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00069-cad-files.zip` (2674192 bytes, md5 97cc3394843ae71ee7a3dd1dc8c7ec8c, the hash in the hardware page's `/static/` URL) | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-33-ble-sense-rev2/downloads/ABX00069-cad-files.zip (byte-identical to https://docs.arduino.cc/static/97cc3394843ae71ee7a3dd1dc8c7ec8c/ABX00069-cad-files.zip; stable parent https://docs.arduino.cc/hardware/nano-33-ble-sense-rev2/) | `NANO33BLE_SENSE.PcbDoc`: outline, edge pads, part positions, surface-pad positions | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. |
| `ABX00071-cad-files.zip` (3880382 bytes, md5 a6f262bc4e1cf01f704513b233faf5b3), the Nano 33 BLE Rev2, same layout | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-33-ble-rev2/downloads/ABX00071-cad-files.zip | `Additional files/NANO33BLE.step`: bodies and heights of the parts the two boards share | `License.txt` in the zip: CC BY-SA 4.0, same text. Credit: Arduino. |
| `ABX00069-full-pinout.pdf` (4 pages) | https://docs.arduino.cc/resources/pinouts/ABX00069-full-pinout.pdf | Page 1 rendered at 60 dpi: mirror check and board colour only | Footer: CC BY-SA 4.0 (research F159). Credit: Arduino. |

Every other source cited in `board.json` was read by the research pass; quotes and licences are in
`research.json` (F158 to F166): Arduino's schematic, pinout and docs-content files CC BY-SA 4.0;
the mbed core and Arduino's sensor libraries LGPL 2.1; the Bosch API files bundled in the motion
library BSD-3-Clause; the language reference CC BY-SA 3.0; the separate Altium zip and the first
version's CAD zip carry no licence file; the u-blox and Broadcom data sheets carry no open
licence: facts and links only.

## How positions were read

All with the repository's tools, from the repository root:

```
uv run --with olefile python3 -I tools/positions/altium.py NANO33BLE_SENSE.PcbDoc --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py NANO33BLE.step --top left
```

`altium.py` printed `"warnings": []`, size 43.18 x 17.78 mm, and `"holes": []` (see Board).
`step.py` warned only "board: solid '172', 1.606 thick; its box is taken as the outline's box".

`altium.py` prints `pads` only for through-hole and edge pads. For the surface pads of D2, Q1, U3,
PB1, J1 and DL1 to DL3 (used to read polarity and turns, not positions) a short script in the
scratch folder (`scripts/smdpads.py`) imported the tool's own `altium.pads6` reader and
`frame.Frame` and printed each pad through `Frame.point`, so no axis was converted by hand.

### Check values against tool output

| Check (recipe Geometry and research notes) | Tool output | Agrees |
|---|---|---|
| Outline 43.18 x 17.78 mm | `"size": {"x": 43.18, "z": 17.78}` | yes |
| JP2 pin 1 at (-17.78, 7.62) | JP2 pad 1 inner (-17.78, 7.62), edge (-17.78, 8.89) | yes |
| JP3 pin 1 at (17.78, -7.62) | JP3 pad 1 inner (17.765, -7.62), edge (17.78, -8.89) | yes (see Headers) |
| U1 at (13.96, 0) | component origin 13.962 (F141, F173); STEP module body (13.962, 0) | yes |
| U2 (-3.413, 0), U3 (4.44, -0.491), U5 (0.699, 0), U8 (-3.213, -3.41), U9 (-2.163, 3.79), U6 (-7.60, 3.995) | the same numbers | yes |
| U7 origin (0.699, -2.61) | pad box (0.664, -2.645); STEP body (0.664, -2.61) | within 0.035 mm |

### Mirror check

Pinout page 1 (top view, USB at the top): D13 to VIN on the left, D13 nearest the USB; D12 to
D0/TX on the right, D12 nearest the USB; the yellow built-in LED top left and the power LED top
right; the module at the bottom. In the data: JP2 at z +7.62 (left) with pin 1 at x -17.78 (top);
JP3 at z -7.62 (right) with pin 1 (TX) at x +17.78 (bottom) and pin 15 (D12) at the top; DL1 at
z +5.515, DL2 at z -5.55; USB at -x; U1 at +x. Same side everywhere. The coordinator's render
should repeat this check.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 43.18 x 17.78 mm | `altium.py` outline (Board6, F22) | Board file |
| Outline | rectangle, radius 0 | Board6 vertices are four square corners (F22) | Board file |
| Thickness | 1.6 mm | No document states it. **Estimate**: README default, backed by the layer stack (1.586 to 1.606 mm, F24) and the BLE Rev2 STEP board solid (1.606 mm, F169) | Estimate |
| Holes | (±20.32, ±7.62), 1.651 mm | The four free pads of the board file (F150, CAD (1.27 / 41.91, 1.27 / 16.51) mm, which is site x = CAD x - 21.59, z = 8.89 - CAD y). `altium.py` prints `"holes": []` because these pads are 1.651 mm and the tool keeps free pads of 2.0 mm or more only (coordinator ruling in the research notes). The outline drawing agrees: 1.65 mm, 40.64 x 15.24 mm apart, 1.26 mm in (F21) | Board file |
| Mask | `#0E7C86` (teal) | No text source; the board renders on the pinout pages are teal (research note; seen again on page 1) | Matched to picture |
| Silk | `#E9EDF5` | README rule for dark boards | Rule |
| Pad finish | `#C3CBD8` (tinned) | No file gives a finish. **Estimate**, chosen to match the sibling Nano 33 BLE page | Estimate |

## Headers

Both rows are style `castellated`, `face` top (recipe decision and Answer 3), pitch 2.54 mm.

- JP2: origin (-17.78, 7.62), `step` 1. Pads 1 to 15 run from the USB end (F35, tool pads).
- JP3: origin (17.78, -7.62), `step` -1. Pads 1 to 15 run from the far end back to the USB (F36).

On the inner hole row, pads 3 to 15 of JP2 and pads 1 to 13 of JP3 sit 0.015 mm off the 2.54 mm
grid that the edge half-holes keep (JP2 pad 3 inner x -12.715 against edge -12.70; JP3 pad 1
inner 17.765 against edge 17.78). Following the research note, x is taken from the edge holes and
z from the inner row (±7.62), so JP3's origin is 17.78. The tool's JP2/JP3 part centres
(-0.007, ±7.668) are pad-box centres, not row centres, and were not used.

Pin names, codes, ports and buses follow the research notes for JP2 and JP3 (board file F35, F36;
datasheet names F38; printed labels F39, F40; code F41 to F43; ADC channels from the net names in
F35). `printed` comes from the pinout (recipe Answer 9: no silk layer can be read, research
leftOut) and is set only where it differs from `name`: `A4/SDA` and `A5/SCL` print A4 and A5,
`VUSB` prints +5V, `RST` prints RESET, `TX` and `RX` print D0/TX and D1/RX, `D11/MOSI` and
`D12/MISO` print D11 and D12. The `~` the pinout puts before D2 to D12 and after D13 is a PWM
mark, not part of the label (classic Answer 3).

Categories: AREF is `nc` (coordinator ruling of 2026-11-25 in the research: it connects to
nothing, F47 to F50). TX and RX are `digital` with UART buses, A4/SDA and A5/SCL `analog`,
D11/MOSI and D12/MISO `digital`, as the research notes ask. Tags: `pwm` with `limited: true` on
D0 to D13 and A0 to A7 (the core accepts any pin, F117; four at once, F116), `interrupt` on none
(every pin can, F120, F121; said once in `pinIntro`). No pin is input-only, 5 V tolerant or touch,
and none has a DAC.

## Parts

Centres are (x, z) in site mm. Sizes are `w` along x and `d` along z before turning. Heights are
from the board's top face. "Sense file" is this board's PcbDoc; "BLE STEP" is the Nano 33 BLE Rev2
model, which the recipe names for the shared parts.

| Part | Designator | Shape | Centre | w x d x h, rot | How obtained | How sure |
|---|---|---|---|---|---|---|
| NINA-B306 module board | U1 | `module` | 13.962, 0 | 15.0 x 10.0 x **0.8**, rot 0 | Centre: component origin, which is the module body centre (research coordinator ruling; F141, F173; BLE STEP body at the same point, F168). `altium.py`'s (12.262, 0) is the pad box and was not used. Plan 15.0 x 10.0 (u-blox F19; BLE STEP). The module board's own thickness (0.8) is not in any source: **estimate**. Antenna end at +x (rot 0) because the module sits at the far end (F137) and the pinout picture shows the antenna region at the board's far end | Position from file; module-board height estimate |
| Module cover | U1 | `can` | 12.262, 0 | **11.0 x 9.4** x 2.27 | Top at 2.27 mm (Sense file 3D body, F142; BLE STEP 2.27, F168; u-blox gives 2.23 nominal, F19). The cover's plan size is in no source, and the BLE STEP draws the module as one solid: **estimate**, taken as U1's pad area from `altium.py` (11.0 x 9.4 mm centred at 12.262), which leaves the module's +x 3.7 mm for its antenna, close to the viewer's quarter | Height from file; plan size estimate |
| Micro-USB socket | J1 | `usb-micro`, `overhang` | -20.26, 0 | 5.6 x 8.8 x 2.75, rot 180 | BLE STEP body (F168): from 0.2 mm below to 2.75 mm above the top face, 1.47 mm past the edge. Same CAD origin on both boards (1.28 mm, recipe). Opening toward -x, so rot 180. `altium.py` prints the pad box at -19.06 | File |
| Step-down converter | U6 | `chip` | -7.60, 3.995 | 1.6 x 2.1 x 0.9 | BLE STEP solid at the same point (F168); Sense file height 0.90 (F142) | File |
| Inductor | L2 | `inductor` | -4.47, 3.12 | 1.6 x 2.0 x 1.0 | Position from `altium.py`; plan from the BLE STEP solid at the same point; height 1.00 from the Sense file (F142) | File |
| USB power diode | D2 | `diode` | -13.875, 5.09 | 3.0 x 2.0 x 1.27, rot 0 | Position from `altium.py`; plan from the BLE STEP body solid at the same point (its leads are separate solids); height 1.27 from the Sense file (F142; the BLE STEP body is 1.205). Cathode pad C is at x -12.24, the +x end, so rot 0 puts the band there (shape convention), although the board file turns the part 180 | Position from file; band from pads |
| Motion sensor | U2 | `chip` | -3.413, 0 | 3.1 x 2.6 x 0.86 | BLE STEP (F168, research note); see Conflicts for the IPC model name | File |
| Magnetometer | U7 | `chip` | 0.664, -2.61 | 1.56 x 1.56 x 0.595 | BLE STEP body centre and box (F168, research note: use the STEP centre, 0.035 mm from the Sense origin). Body from 0.195 to 0.595 mm; `h` is its top. The Sense record's 0.254 mm was not used | File |
| Microphone | U3 | `microphone` | 4.44, -0.491 | 4.0 x 3.0 x 1.0, rot 90 | Position from `altium.py`. Body 4.0 x 3.0 x 1.0 from the model embedded in the Sense file (F143). Turned 90 in the board file; its pad ring spans 2.8 mm along x and 3.8 mm along z, so the 4.0 mm side runs along z | File |
| Gesture sensor | U5 | `chip` | 0.699, 0 | 3.94 x 2.36 x 1.30 | Position from `altium.py`. Plan from Broadcom (F170), long side along x as the pad box (3.63 x 2.0). Height 1.30 from the Sense file (F142; Broadcom says 1.35, see Conflicts) | Position from file; plan from part maker |
| Pressure sensor | U9 | `chip` | -2.163, 3.79 | 2.0 x 2.0 x 0.80 | Position from `altium.py`; size from the embedded model (F143) and F142 | File |
| Temperature and humidity sensor | U8 | `chip` | -3.213, -3.41 | 3.0 x 2.41 x 0.905, rot 90 | Position from `altium.py`; body 3.0 x 2.41 from the embedded model (F143), height F142. Turned 90 in the board file; the pad box (2.71 along x, 2.35 along z) agrees with the 2.41 mm side along x | File |
| Reset button | PB1 | `button` | -10.49, 0 | 4.5 x 2.9 x 2.005, rot 90 | BLE STEP (F168, research note). Its contacts are at z ±2.1 (pads), so the legs run along z: rot 90 | File |
| LED L | DL1 | `led` | -19.515, 5.515 | 1.6 x 0.8 x 0.795 | Position `altium.py`; size and height from F142, F143 and the BLE STEP. No turn: the `led` shape has no polarity mark | File |
| Transistor | Q1 | `chip-soic` (in part `led-builtin`) | -14.825, 3.165 | 1.6 x **1.4** x 0.8, rot 270 | Position `altium.py`; height F142; BLE STEP box 1.6 x 1.6. Pads: drain alone at -x, gate and source at +x, so rot 270 puts the shape's two-leg row at +x. **`d` 1.4 is an estimate**: with the STEP's 1.6 the viewer would draw five legs (it draws three only when `d` is under 0.9 of `w`) | Position from file; `d` estimate |
| Power LED | DL2 | `led` | -19.515, -5.55 | 1.6 x 0.8 x 0.795 | As DL1 | File |
| RGB LED | DL3 | `led-rgb` | 5.06, -3.61 | 1.0 x 1.0 x 0.20 | Position `altium.py`; size and height F142, F143 | File |

The `antenna` shape is not used: the viewer's `module` shape draws the module's own printed
antenna on its +x quarter, and `antenna` is for antennas printed on the main board (see
`src/viewer/shapes/chips.ts`). The research note named both; the module shape covers it.

No part needed `box`.

## Estimates

- Board thickness 1.6 mm (README default; layer stack 1.59 to 1.61 mm, BLE STEP 1.606 mm).
- Module board thickness under the cover, 0.8 mm (`module` h).
- Module cover plan size, 11.0 x 9.4 mm, centred at x 12.262 (U1's pad area).
- Q1 `d` 1.4 mm (STEP box 1.6 mm), so the viewer draws three legs.
- Pad colour, tinned.

No pin position is estimated.

## Choices made where the research left a question open

- **Solder jumpers.** The research notes put SJ1 to SJ5 under "Do not draw" and ask that SJ5 be
  named in the VUSB pin note. They are not drawn; SJ5 and SJ1 are named in the +5V pin's note, SJ4
  in the 3V3 pin's note and the converter part, SJ2 and SJ3 in the D7 and D8 notes. The sibling BLE
  page draws them as `pad` shapes; the coordinator may want the same here.
- **Support parts.** D2 (named in the USB-voltage watch-out and the USB socket) and Q1 (named in
  the D13 warning) are drawn; L2 is drawn inside the converter part because its text names it. D1,
  L1, the passives, the test points D+ and D-, the fiducials, the empty U4 footprint and the SWD
  test pads (Answer 5) are left out.
- **Sensor supply watch-out.** It names no header pin, so it has no `pins` and a `badgeLabel`.
- **Watch-outs.** The research lists six; the per-pin current and the four-PWM limit share the
  sixth item to keep the list at six.
- **Heights.** Where the Sense file's 3D body heights (F142) and the BLE STEP differ, the research
  note's named source wins (PB1 2.005 STEP, U7 0.595 STEP); otherwise the Sense file (D2 1.27).
- **modelNote "pointing down".** The recipe decision asks modelNote to say the with-pins
  version's pins point down, but no Arduino document opened states the direction (research
  leftOut), so the sentence is left out (fix round 2), matching the Nano 33 BLE page. The page
  cites only the same-PCB and DIP sentence to the schematic and datasheet (F4, F7).
- **No `analog-in` tag on A0 to A7.** The research notes (Tags) ask for `analog-in` on A0 to A7.
  The page gives them category `analog` with only the limited `pwm` tag, as the published Nano 33
  BLE page and the other Arduino pages do, where the `analog` category already says the pin reads
  analog. This departs from the research note.
- **Drive note.** It no longer tells the reader to keep to Arduino's figures; it says a pin at
  standard drive gives only 1 to 4 mA (u-blox, F133), well under Arduino's 10 mA (F128) (fix
  round 3).
- **Source links.** `user-manual`, the tutorials and the language reference link the raw
  docs-content and reference-en files the research opened, not the docs.arduino.cc pages, whose
  URLs the research did not record.

## Left out

- Absolute maximum VIN: no Arduino document gives one, and the MP2322 maker's datasheet was not
  opened (research leftOut). The limits row says "Not specified by Arduino".
- Current from the 3V3 pin on Rev2 and from the +5V pin: not stated (leftOut); the 950 mA power
  tree figure is the first version's and is shown only in the conflicts.
- Total current from the module maker; the microphone supply pin's current; the four sensors'
  total draw (leftOut).
- Sensor performance figures from the sensor makers; the HS3003 accuracy, on which Arduino's three
  documents disagree (±0.1, ±0.2, ±0.5 °C, research conflicts): the page gives no accuracy.
- nRF52840-only limits from Nordic (recipe decision).
- Power consumption (datasheet "TBC").
- Which NINA-B306 ordering code (-00B or -01B) is fitted.
- The NINA-B306 cover's plan size and the module board's thickness (estimated above).
- Silk-screen labels from the board file (none in the PcbDoc; `printed` is from the pinout).
- The SWD test pads, solder jumpers and empty U4 footprint (see Choices).
- The `INPUT_PULLUP` 10 kΩ figure is only in the conflicts.
- The power LED's colour: the schematic quote for DL2 (F148) has no colour word, unlike DL1's
  "YELLOW" (F70), and no other quoted fact gives one; only the pinout picture's icon is green.
  The page names no colour (fix round 3).
- The direction the pins point on ABX00070 (the recipe's "Its pins point down."): no Arduino
  document opened states it (research leftOut).
- What the reset button's other contact connects to (GND): the schematic net list quoted gives
  only PB1 on RESETN (F59), so the reset-button text says only that it is on the reset line.

## Conflicts

The page shows 23 conflicts. These research conflicts are kept here instead:

- Sensor power: the recipe's per-board note says P0.22 powers "the sensors"; the pinout,
  schematic and board file show it powers four (BMI270, BMM150, LPS22HB, HS3003), the microphone
  has P0.17 and the gesture sensor is on +3V3. The page follows the documents (sensor-power
  watch-out).
- HS3003 accuracy (see Left out).
- Mounting holes: drawing 1.65 mm and 1.26 mm in, board file 1.651 mm and 1.27 mm: the same values
  rounded.
- Gesture sensor height: board file 1.30 mm, Broadcom 1.35 mm. The page uses the board file
  (README 6.3).
- U2 and U6 bodies: the board file's model names are IPC names for 3.00 x 2.50 x 0.86 and 1.50 x
  2.00 x 0.90 mm packages; the BLE STEP draws 3.1 x 2.6 x 0.86 and 1.6 x 2.1 x 0.9 mm. The page uses
  the STEP.
- Microphone across versions: folded into the page's "First version" entry.

## Sources

`board.json` cites 35 of the research file's 45 sources. Not cited: `tutorial-bluetooth` (a
first-version tutorial, recipe Pitfall 7; fix round 3 moved its citations to the Rev2 microphone
tutorial and the schematic), `page-data`, `product-md`,
`altium-files`, `cad-files` (the zip is cited through `pcb-layout`, whose link is the hardware
page because the `/static/<hash>/` URL changes on re-upload), `topology-top`, `topology-bottom`,
`docs-content-licence`, `reference-licence`, `rev1-pinout`.
