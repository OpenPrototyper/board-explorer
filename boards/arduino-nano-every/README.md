# Arduino Nano Every: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass, not changed here). These notes record how the
geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: SKU ABX00028, the board without header pins, design V4.0 (schematic, netlist and placement
files dated 14/11/2019; research F6, F7). Its two 15-pad edge rows are castellated (recipe
decision), drawn `castellated` with face top (recipe Answer 3). ABX00033 is the same board with
headers (research F3) and is an alias, as are ABX00028-3P and ABX00028-6P (F2; leftOut 9: no
opened document says what the two suffixed SKUs are). Datasheet revision 4 (20/10/2026, F8); full
pinout "Last update: 15/12/2021".

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative), `z` across it (JP2 side positive, JP3 side negative).
Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded with Python `urllib` into
its own new folder under the scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00028-cad-files.zip` (960017 bytes, md5 b6cae0194b509dca4ae8a20b1f40d979, the same file the research read) | https://docs.arduino.cc/static/b6cae0194b509dca4ae8a20b1f40d979/ABX00028-cad-files.zip (changes when Arduino re-uploads; stable parent https://docs.arduino.cc/hardware/nano-every/, whose served HTML links this same `/static/` URL today) | `NANOEveryV4.0.dxf` (outline, holes, castellated pads, part outlines), `NANOEveryV4.0.mnt` and `.mnb` (placement), `NANOEveryV4.0.ipc` (pad numbers, nets and pad positions), `NANOEveryV4.0-Top.png` and `-Bottom.png` (renders: colours, printed labels, which LED each label sits beside), `License.txt` | `License.txt`: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. Positions are facts read from these files. |
| `ABX00071-cad-files.zip`, the Nano 33 BLE Rev2 (3880382 bytes, md5 a6f262bc4e1cf01f704513b233faf5b3) | https://docs.arduino.cc/static/a6f262bc4e1cf01f704513b233faf5b3/ABX00071-cad-files.zip (URL from `research/scouting/arduino-modern.json`; stable parent https://docs.arduino.cc/hardware/nano-33-ble-rev2/) | `Bill of Materials-NANO33BLE(ABX00071).xlsx` row 18: "J1 \| 2219 \| Hirose \| ZX62-AB-5PA(31)", the same part number as the Nano Every's J1 (research F161); `Additional files/NANO33BLE.step`, solid '291' (the socket's body size and height, README 6.3: the maker's 3D file of another board that uses the same part number) | `License.txt` in that zip: the same CC BY-SA 4.0 sentence. Credit: Arduino. |
| `ABX00028-full-pinout.pdf` (237946 bytes, md5 b915c8b5ff83913f4a592d18cb000f65, as the research) | https://docs.arduino.cc/resources/pinouts/ABX00028-full-pinout.pdf | Page 1 rendered at 60 dpi with `pymupdf`: the mirror check. Page 3 rendered at 110 and 400 dpi (fix round 1): where its drawing puts the TX LED and RX LED callouts (research F218) | Footer: CC BY-SA 4.0 (F204). Credit: Arduino. |
| Hardware page HTML (415508 bytes) | https://docs.arduino.cc/hardware/nano-every/ | Has a "Tech Specs" tab (a button; no anchor in the URL) and links the cad zip above (but not the `altium` zip, which the research found only in the page data), so the `tech-specs` and `cad-files` sources link this page. Its one product image, `image.svg` (https://docs.arduino.cc/static/fbb328c2773056060a035421632bf445/image.svg, 23465 bytes, fix round 1), is a vector drawing that fills the board teal `#017481` | Link only. |
| Arduino Store product page (917084 bytes) and its front photo `ABX00028_03.front_1000x750.jpg` (159857 bytes, md5 958d66faa1d9d775f52119847ba7a459), fix round 1 | https://store.arduino.cc/products/arduino-nano-every; photo https://store.arduino.cc/cdn/shop/files/ABX00028_03.front_1000x750.jpg (the page's `og:image`, smaller size) | The board's colours, and which LED each printed label sits beside (research F217). The page opened today (HTTP 200), although the classic recipe found the store refusing scripts; under its answer 1 the store is cited only in a "Where sources disagree" entry | Arduino's photo: facts read, nothing copied. |
| `ABX00028-altium.zip` (212670 bytes, md5 1b9b90b2c37938e5c124a96b65ab1dd5), fix round 1 | https://docs.arduino.cc/static/1b9b90b2c37938e5c124a96b65ab1dd5/ABX00028-altium.zip | `NANOEveryV3.0.brd`: element positions of DL1 to DL4 (the same as V4.0) and its free text (no TX or RX), to see whether it explains the store photo's labels. It does not | No licence file (research notesForBuilder). |

The other sources cited in `board.json` (datasheet, schematic, core code, language reference,
Microchip, Diodes and Atmel datasheets) were read by the research pass; their quotes are in
`research.json`. Licences (research notesForBuilder 16): Arduino's CAD files, schematic and pinout
are CC BY-SA 4.0 (F203 to F205); the docs-content files (datasheet Markdown, Tech Specs, outline
drawing) are under Arduino's documentation licence, whose text is CC BY-SA 4.0 (F206); the
`ABX00028-altium.zip` (V3.0) carries no licence file; the core is LGPL 2.1 or later (F207); the
Microchip, Diodes and Atmel datasheets carry no open licence, so facts and links only.

## How positions were read

All commands run from the repository root, on the files above:

```
uv run --with ezdxf python3 -I tools/positions/dxf.py NANOEveryV4.0.dxf --list-layers
uv run --with ezdxf python3 -I tools/positions/dxf.py NANOEveryV4.0.dxf --top left
uv run --with ezdxf python3 -I tools/positions/dxf.py NANOEveryV4.0.dxf --top left --layers 44_G_Drills,17_G_Pads
uv run --with ezdxf python3 -I tools/positions/dxf.py NANOEveryV4.0.dxf --top left --layers 51_F_ComponentsOutlines,21_F_ComponentsOutlines
python3 -I tools/positions/table.py NANOEveryV4.0.mnt --board 43.18 17.78 --top left --face top
python3 -I tools/positions/table.py ipc-pads.csv --board 1.7 0.7 --unit inch --top left
python3 -I tools/positions/table.py dxf-readings.csv --board 43.18 17.78 --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py NANO33BLE.step --top left
```

`--top left` puts the CAD left edge, where the micro-USB socket sits, at the top of the flat
drawing (recipe Geometry). The recipe's line omits `--board` for `table.py`; the tool needs it
(research notesForBuilder 10).

- **`ipc-pads.csv`** is the IPC-D-356 netlist's 254 pad records (every non-via line of
  `NANOEveryV4.0.ipc`), written by a scratch script as `ref,x,y,w,h,layer` in the netlist's own
  frame and units (0.0001 inch turned into inches, lower-left origin, y up; the file declares
  `UNITS CUST 0`, F40). No axis was converted by hand: `table.py` did it. It gives every edge pad
  with its pad number and net, and the pads of each part (centres and pin-1 pads).
- **`dxf-readings.csv`** holds readings typed from the DXF in the drawing's own frame (README 6.2),
  for outlines `dxf.py` does not box because they are drawn as open strokes: J1's documentation
  outline on layer 51 (x -0.52 to 4.48 with a front lip to -1.12, y 5.14 to 12.64), the reset
  button's silk outline on layer 21 (x 8.99 to 13.19, y 6.19 to 11.59) and IC1's silk outline
  (x 14.15 to 17.15, y 2.70 to 7.70).
- The `.mnb` (bottom) file was not used: it holds only unfitted items, the D+ and D- test points
  and the J2 pads (F176).

Warnings, all expected:

- `dxf.py`: "drawing has no length unit ($INSUNITS 0); read as millimetres" (the DXF declares no
  units and its numbers are millimetres, F197); "outline: 5 inner closed shapes (cutouts or slots)
  left out of the outline": layer `20_G_BoardOutline` is four lines, (0, 0) to (0, 17.78) to
  (43.18, 17.78) to (43.18, 0) and back, plus eight 0.005 mm caps drawn at their ends, and the
  caps are those shapes. The same caps make the tool print 43.185 × 17.785; the board is
  43.18 × 17.78 between the line centres (F32, F197 recheck, drawing F194). On the drill layer, 87
  "closed shapes under 0.3 mm" are line-end dots; the 48 drills of 0.305 mm are vias.
- `table.py`: none on any of the three files.
- `step.py` (Nano 33 BLE Rev2): "board: solid '172', 1.606 thick; its box is taken as the outline's box".

### Check values against tool output

| Recipe or research check value | Tool output | Agrees |
|---|---|---|
| Outline 43.18 × 17.78 mm | `dxf.py` 43.185 × 17.785 (line caps, above); `table.py` frame 43.18 × 17.78 | yes |
| Holes 1.651 mm at x ±20.32, z ±7.62 | `dxf.py` four holes of 1.651 at (±20.32, ±7.62) | yes |
| U1 at (10.13, 0) | `table.py` on the `.mnt`: (10.13, 0); U1 pad box from the netlist (10.134, 0); U1 silk outline (layer 21, a 6.5 mm square turned 45 degrees, 9.19 mm across) centred at (10.135, 0) | yes |
| JP2 pad 1 at (-17.78, +7.62), JP3 pad 1 at (+17.78, -7.62) | `table.py` on the netlist: JP2-1 net SCK at (-17.78, 7.62), JP3-1 net TX1 at (17.78, -7.62) | yes |
| Edge pads 2.54 mm apart | 30 drills of 1.016 mm on `44_G_Drills` at x -17.78 to 17.78, z ±7.62, every 2.54 | yes |
| The 30 castellation half-circles (research note 12) | `dxf.py` prints 30 holes of 1.016 mm at z ±8.89, on the board edge: the castellations, not mounting holes, so they are not in `holes` | yes |

A scratch check then placed all 30 pins from each header's `origin`, `pitch` and `step` with the
formula in design 18.4 and compared each with the netlist pad of the same number and the nearest
drill: all 30 land on both to within 0.001 mm, and every net matches the pin (JP2-1 SCK for D13,
JP2-13 and JP3-3 RESETN, JP3-14 MOSI for D11, and so on).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 43.18 × 17.78 mm | `dxf.py` on layer `20_G_BoardOutline` (line centres); drawing F194 | Exact |
| Thickness | 1.6 mm | No source states it (research leftOut 4); README settled rule | Estimate |
| Outline | `rounded-rect`, radius 0 | Four straight lines with square corners | Exact |
| Holes | (±20.32, ±7.62), 1.651 mm | `dxf.py`, circles on the outline layer; the drawing says Ø1.65 mm (F194) | Exact |
| Mask colour | `#1B4F8F` (blue) | Arduino's store photo of the board (F217): the most common bluish pixels are about `#204868` to `#004068`, nearest to blue on README's list (teal `#0E7C86` and black are further off). Arduino's V4.0 renders are blue too (alsoWorthKnowing 18). Arduino's drawings (the pinout and the hardware page's `image.svg`) are teal, so the drawing colour does not follow the board | Read from a photo; the list colour is the nearest |
| Pad colour | `#D4AF37` (gold) | The same photo shows gold edge pads (its alt text: "gold header pins"), as do the renders. No document states the finish | Read from a photo |

## Headers

| Header | Pin 1 | Origin (x, z) | Axis, step | Pitch | Style |
|---|---|---|---|---|---|
| `jp2` (JP2) | D13 (pad 1, net SCK), USB end | (-17.78, 7.62) | x, +1 | 2.54 | `castellated` |
| `jp3` (JP3) | TX (pad 1, net TX1), far end | (17.78, -7.62) | x, -1 | 2.54 | `castellated` |

The pin position is the 1.016 mm plated hole, 1.27 mm in from the long edge, where a header pin
goes; its pad (1.524 × 3.048 mm on `17_G_Pads`) runs out to the half-hole on the edge.

**Numbering** follows the board file's pads, each row 1 to 15 (README settled rule; F38, F39, F41
and the schematic F44 agree). The datasheet numbers the two rows as one list of 30 (F42, F43),
running the same way: its 16 is JP3 pad 1. That is a conflict on the page.

**Mirror check** against page 1 of the full pinout (rendered here) and research F45, with the data
in the flat-drawing frame (USB end at the top, +z on the left): JP2 is the left column with D13 at
the top and VIN at the bottom; JP3 is the right column with D12 (pad 15) at the top and TX (pad 1)
at the bottom; the built-in LED (DL1, `LED_BUILTIN`, marked L) at (-19.69, 5.79) is top left and the power LED (DL2)
at (-19.69, -5.81) top right, as the pinout's "LED_BUILTIN (D13)" and "Power" callouts show; the
socket is at the top, centred. All match. The coordinator's rendered check is still to do.

### Pin names, printed labels and functions

- `name` follows the pinout (research note 4): D13, +3V3, AREF, A0 to A7, +5V, RESET, GND, VIN,
  TX, RX, D2 to D12. The datasheet table's "A0/DAC0" and "RST" are not used; the bus role sits in
  `buses`.
- `printed` comes from the underside render `NANOEveryV4.0-Bottom.png`, a picture of this board
  (F46, F47; README "printed"), and is set only where it differs from `name`: +3V3 "3.3V", AREF
  "REF", +5V "5V", both RESET "RST", TX "TX1", RX "RX0". The `~` under D3, D5, D6, D9 and D10 goes
  in no field (classic Answer 3).
- TX and RX are category `bus` (README: a pin whose name is a bus role). A4 and A5 are `analog`
  with the I2C bus, as their names are analog names.
- `functions` are the pinout's page 2 cells for each pin (F49 to F71), port first, with cells
  such as `TCA0-WO5/TCB1-WO` and `PA2/PF2` split into their parts. The pinout also lists ADC
  channels on D3, D6, D8, D11, D12 and D13 (AIN[15], AIN[14], AIN[11], AIN[8], AIN[9], AIN[10]);
  they stay in `functions` as the maker's names, but those pins carry no `analog-in` tag because
  `analogRead()` reaches A0 to A7 only (F118, F119; alsoWorthKnowing 8).
- `pwm` comes from `digitalPinHasPWM` only: 3, 5, 6, 9, 10 (F97; classic Answer 3). The TCA0
  outputs the pinout shows on other pins are alternate routings the core does not use (F98).
- No `interrupt` tags: every digital pin can trigger one (F120), so `pinIntro` says so (README
  settled rule).
- AREF has no `code`: the core gives PD7 no number (F127; conflict).
- `type`: P for power, G for ground, I for RESET and AREF, I/O for the rest (the datasheet table
  describes every signal pin as usable as GPIO, F42, F43).

**Twin positions.** The two RESET pads are one net (F128) and each says "Same pin as RESET on" the
other row; neither carries a warning (README settled rule). A4 and A5 are not twins of other
positions here: each is one pad wired to two chip pins, which is why they carry a Careful warning.

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning, `h` up from the top face.

| Part id | Designator | Shape | Centre | w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `mcu` | U1 | `chip-leaded` | 10.13, 0 | 9.0 × 9.0 × 1.2 | 270 | Centre: `.mnt` via `table.py`, equal to its pad box and silk outline. Size 9.00 mm over the leads and 1.20 mm overall height from Microchip's TQFP48 drawing (F190); `chip-leaded` takes `w` and `d` over the legs and draws the body 1.0 mm in from each side at this size, so the drawn body is the drawing's 7.00 mm (fix round 1; the classic Nano draws its 7 mm TQFP32 the same way). Fitted at 135 degrees (F180) and drawn square to the board (README "Turns"). Netlist pad 1 is at (11.21, 4.97), beside the 0.82 mm round silk mark at (10.135, 3.889): +z of the centre and a little toward +x, so `rot` 270 puts the shape's pin-1 corner at (+x, +z), the corner nearest pad 1. | Position ±0.05 mm; angle drawn square |
| `usb-bridge` | U3 | `chip` | -1.04, -0.31 | 4.0 × 4.0 × 0.85 | 0 | `.mnt`, equal to its pad box and its 4.3 mm documentation outline. Body and nominal height from the SAM D11 QFN24 drawing (F191). Pad 1 at (-2.29, 1.74), the -x, +z corner. | ±0.05 mm |
| `regulator-5v` | IC1 | `chip` | -5.94, 3.69 | 5.0 × 3.0 × 1.6 | 90 | Centre: the body, the 3.0 × 5.0 mm silk outline on layer 21 (CAD x 14.15 to 17.15, y 2.70 to 7.70) through `table.py` on `dxf-readings.csv`, which prints (-5.94, 3.69), 3.0 along x and 5.0 along z (fix round 2). The pad box from the netlist, (-5.94, 3.40), is not the body's centre: pads 13 to 18 sit at CAD y 7.65 on one short end and stick out past the outline, and no pads are on the other end, so a body drawn on the pad box sat 0.29 mm off. The `.mnt` point is (-5.94, 3.51), the centre of the pad-centre box. The V3.0 Eagle package draws the same 3.0 × 5.0 mm outline centred on its origin (scratch script on `NANOEveryV3.0.brd`). `rot` 90 lays the 5.0 mm `w` along z. Pad 1 at (-7.39, 2.14), the -x, -z side of the centre, which `rot` 90 gives. | Position ±0.1 mm; size and height estimates |
| `regulator-3v3` | U2 | `chip-soic` | -1.83, 4.04 | 3.0 × 2.8 × 1.1 | 90 | `.mnt`, equal to its pad box. SOT25 body 3.00 mm long, 2.80 mm across the leads, 1.10 mm typical height (F192). `chip-soic` reads `d` as the span over the legs, and under 4 mm long draws a SOT-23 with five legs when `d` is at least 0.9 `w` (fix round 1: 1.6, the body width, drew three legs and a 1.0 mm body). At `d` 2.8 it draws five legs, three toward the shape's +z, and a body about 1.8 mm wide. The legs are on the ±x sides (pads 1 to 3 at x -3.03, pads 4 and 5 at -0.63), so the body's length runs along z: `rot` 90 turns the shape's +z, with its three legs, to -x. Pad 1 at (-3.03, 3.09), the -x, -z corner, where `rot` 90 puts the shape's pin 1. | ±0.05 mm |
| `usb` | J1 | `usb-micro` | -19.91, 0 | 5.6 × 7.5 × 2.75 | 180 | Centre: the documentation outline on layer 51 (CAD x -1.12 to 4.48, y 5.14 to 12.64) through `table.py`; the `.mnt` point (-18.62, 0) is a placement origin, not the body (research note 13). Length and height: solid '291' of the Nano 33 BLE Rev2 STEP, the same Hirose ZX62-AB-5PA(31) by its bill of materials, 5.6 × 8.8 mm from 0.2 mm below to 2.75 mm above the top face; its 5.6 mm length equals this board's outline. Width 7.5 mm: the body on this board's layer 51 outline. The STEP box's 8.8 mm includes the solder tabs (layer 51 draws them out to 8.08 mm), and the `usb-micro` shell fills its whole `w` × `d` box, so 8.8 would draw the shell 1.3 mm too wide (fix round 1). Reaches x -22.71, 1.12 mm past the -x edge (F198): `overhang`. Opening toward -x (`asSocket` rot 180). | Position ±0.1 mm; size ±0.1 mm |
| `reset-button` | PB1 | `button` | -10.5, 0 | 4.2 × 5.4 × 2.5 | 0 | `.mnt`, equal to its pad box. Size is the silk outline (layer 21, x 4.2, z 5.4), legs included, as on the pilot. The PTS820 maker's drawing refused scripted requests (leftOut 6) and the other Arduino 3D file has a different button. | Position ±0.05 mm; size and height estimates |
| `led-builtin` | DL1 | `led` | -19.69, 5.79 | 1.6 × 0.8 × 0.8 | 0 | `.mnt`, equal to its pad box. Size from the IPC package name LEDC1608X80N (recipe step 18; research note 9). The render prints "L" beside it (F216), as does Arduino's store photo (F217). | ±0.05 mm |
| `led-power` | DL2 | `led` | -19.69, -5.81 | 1.6 × 0.8 × 0.8 | 0 | As DL1. "ON" beside it on the render (F216) and the photo (F217). | ±0.05 mm |
| `led-tx` | DL3 | `led` | 4.01, 0.44 | 1.6 × 0.8 × 0.8 | 90 | As DL1; its pads run along z, so `rot` 90. On the ATmega's TX line (F170), the pinout's TX LED (F171); "TX" above it on the V4.0 render (F216). The store photo prints RX here (F217): conflict on the page. | ±0.05 mm |
| `led-rx` | DL4 | `led` | 2.46, 0.44 | 1.6 × 0.8 × 0.8 | 90 | As DL3. On the ATmega's RX line (F170, F171); "RX" above it on the V4.0 render (F216), "TX" on the store photo (F217). | ±0.05 mm |
| `usb-diode` | D2 | `diode` | -13.69, -4.06 | 3.5 × 1.7 × 1.1 | 0 | `.mnt`, equal to its pad box. Size from the IPC package name SODFL3517X110N in the bill of materials (F172; recipe step 18): 3.5 mm over the terminals, 1.7 mm wide, 1.10 mm high. The `diode` shape draws its tinned ends inside `w`, so `w` is the length over the terminals (fix round 1: the layer 51 outline's 2.8 × 1.9 mm drew a 1.9 mm body). Cathode pad (net +5V) at x -12.09, the +x side, where a `diode`'s band goes. | Position ±0.05 mm; size from the IPC name |

**Shapes.** Every kind comes from the shape library and the recipe's shape table: `chip-leaded`
for the TQFP48, `chip` for the QFN24 and for the encapsulated MPM3610 module (recipe table),
`chip-soic` for the five-lead AP2112K (recipe table), `usb-micro`, `button`, `led`, and `diode` for
the Schottky D2. No `box` shape is used.

**Why D2 is drawn.** README "Parts" leaves small parts out unless a watch-out mentions them. The
power watch-out says USB power reaches the 5 V rail through the diode D2, so it is a part.

**Not drawn:** D1 (PRTR5V0U2X USB ESD protection), Q1 and Q2 (BSS138PS level shifters), the
resistors and capacitors, the fiducials FD1 and FD2 and the other unfitted items (D3, R20, the D+
and D- test points, the 2 × 3 debug pads J2 on the underside, F175, F176). The BOM's "DNM" on JP2
and JP3 is the header strip, not the castellated pads (F37; recipe Geometry).

## Estimates

| Value | Data | Why it is an estimate |
|---|---|---|
| Board thickness | 1.6 mm | No source states it (leftOut 4). |
| IC1 size and height | 3.0 × 5.0 × 1.6 mm | MPS refused scripted requests (leftOut 7). The 3.0 × 5.0 mm footprint is the board file's silk outline; the 1.6 mm height is a guess. |
| PB1 size and height | 4.2 × 5.4 × 2.5 mm | C&K's drawing refused scripted requests (leftOut 6). The 4.2 × 5.4 mm footprint is the board file's silk outline; the 2.5 mm height is a guess. |

IC1's position, (-5.94, 3.69), is read from its silk outline, not estimated (fix round 2; Parts
table).

Every pin position is read from the board file. No pin and no other part position is estimated.
The mask and pad colours are no longer estimates (fix round 1): they are read from Arduino's store
photo of the board (Board table).

## Choices made where the research left a question open

1. **USB socket size from another board's 3D file.** README 6.3 ranks "the maker's 3D file of
   another board that uses the same part number" above the part maker's datasheet and estimates,
   and research leftOut 6 points to the Nano 33 BLE Rev2. Its bill of materials names the same
   Hirose ZX62-AB-5PA(31) (checked above), so the socket's length and height come from that STEP and
   are not estimates. Its width is the body on this board's own layer 51 outline, 7.5 mm, because
   the STEP box's 8.8 mm includes the solder tabs that the `usb-micro` shell does not draw (fix
   round 1). This adds no source to `board.json` (the page cites none of it); `modelNote`
   says where the size comes from. The Nano 33 BLE's button is a different part
   (IT-1185AP1C-160G-GTR), so PB1 stays an estimate.
2. **The datasheet as one source.** The research cites both `datasheet` (the PDF) and
   `datasheet-md` (the Markdown it is built from), each fact with the PDF page. `board.json`
   cites only `datasheet`, the page a person can read (README "Sources"; recipe: "read the
   Markdown; link the PDF").
3. **Clock.** The identity chip says "ATmega4809, 20 MHz" (Tech Specs, the recipe's identity
   authority; research conflict 1), and the features, the microcontroller part and a conflict
   entry say sketches run at 16 MHz.
4. **Current per pin.** README rule 3: the drive row is 20 mA (Arduino's recommended figure, in
   Tech Specs and the pinout) and the absolute-maximum row 40 mA (Microchip, and the pinout's
   maximum). Per group, 100 mA (the safer of Microchip's two figures, and the pinout's).
5. **The +5V pin's current.** 950 mA on VIN power only, "Not specified by Arduino" on USB power
   (F209, F215; leftOut 10). The VIN-only condition comes from the board file (F130, F131), so the
   VIN row cites `cad-files` beside `datasheet` (fix round 2).
6. **Injection current.** The absolute-maximum row shows 1 mA, the lower of Microchip's two rows
   (F214). Its note gives each row with Microchip's own conditions (fix round 2): 1 mA with the
   supply above 4.9 V and up to 5.5 V, for a pin below GND − 0.6 V or above 5.5 V and up to 6.1 V;
   15 mA with the supply at 4.9 V or less, for a pin below GND − 0.6 V or at 5.5 V or less. The row
   is named "Current injected into a signal pin", without the earlier "beyond its supply or
   ground", which those conditions do not match (a pin at 5.3 V on a 5 V supply is above the
   supply but outside the 1 mA row).
7. **Groups of pins.** The drive row for groups names the header pins in each of Microchip's
   three groups (F150, ports from `pins_arduino.h`; alsoWorthKnowing 17). AREF (PD7) and RESET
   (PF6) are left out of the list: neither is used as an output.
8. **Watch-outs.** Six, most damaging first: 5 V signals; current per pin; power; A4 and A5;
   `Serial` and `Serial1`; and `analogReference(DEFAULT)` meaning 0.55 V (F210 to F212,
   alsoWorthKnowing 9). The recipe's two other notes, SPI SS on D8 and PWM only on 3, 5, 6, 9 and
   10, are in `pinIntro`, D8's bus role and D11's note.
9. **Wording that compares with the classic Nano.** The research has sources for the Nano Every
   side only (alsoWorthKnowing 1 and 2), so the page does not say "unlike the classic Nano" for
   A6 and A7 or for D0 and D1. The one comparison it makes, `DEFAULT` meaning 5 V on the Uno and
   other 5 V classic AVR boards, is in Arduino's analogReference() reference (F210).
10. **Which label sits beside which LED.** F48 says the top prints ON, L, RX and TX beside LEDs.
    Which LED each label belongs to is now research fact F216 (fix round 1), read from
    `NANOEveryV4.0-Top.png` against the placement file with the mounting holes as the scale: L at
    DL1, ON at DL2, TX at DL3, RX at DL4. On V4.0 the TX and RX labels match the wiring: DL3 is on
    the line from the ATmega's TX, the pinout's TX LED (F170, F171). Arduino's store photo, opened
    in fix round 1 for the board's colour, agrees on L and ON but prints TX and RX the other way
    round (F217), and the pinout's page 3 drawing also puts the TX LED nearer the USB socket (F218).
    No opened source gives the wiring of the board in the photo; its silk differs from the V4.0
    render elsewhere too (ARDUINO.CC where V4.0 prints NANO EVERY), and the V3.0 board file has the
    LEDs in the same places and does not settle it. The page follows the V4.0 board file, the
    model the recipe names: `led-tx` is DL3, labelled TX on the V4.0 render. The two LED summaries
    no longer say "marked TX" or "marked RX"; each body says what "Arduino's V4.0 render of the
    board" prints and points to the new "TX and RX labels" conflict, which cites the store page
    (allowed there only, classic answer 1).
11. **RESET has no warning** (reviewer finding 10, a consistency call for the coordinator). The
    line carries the button, a 100 kΩ pull-up and a 100 nF capacitor (F129), but there is no catch
    beyond the note, and the Minima and Nano 33 BLE pages carry no RESET warning. The classic Nano's
    RESET warning is for its auto-reset capacitor, which this board does not have.
12. **Parts on the +5V pin.** `+5V` lists the step-down regulator (its output), the diode D2 (its
    cathode) and the 3.3 V regulator (its input) in `sharedWith` (F130 to F132), and each of those
    parts lists `5v` in its pins, as the classic Nano lists its regulator and diode both ways.

## Left out

From the research file's `leftOut`, each kept out of the page:

- Absolute maximum at VIN: Arduino states none and MPS refused scripted requests. The row says
  "Not specified by Arduino".
- Whether the +5V pin may feed the board: no opened source says. No note either way.
- A USB input voltage range: no Arduino rating. The row says "Not specified by Arduino"; the
  datasheet's 4.8 to 4.96 V note is in the "USB power path" conflict.
- Board thickness in words (the page uses the 1.6 mm estimate).
- Pins read at reset: none on this board (the chip is programmed through UPDI, wired only to the
  SAMD11).
- Body size and height of PB1 and IC1 (estimates above). J1's came from the Nano 33 BLE Rev2 STEP
  and this board's layer 51 outline.
- Power consumption ("TBC" in the datasheet).
- What ABX00028-3P and ABX00028-6P are (they stay as aliases).
- The +5V pin's current on USB power ("Not specified by Arduino").

Also left out while building the page:

- That the Arduino IDE's "Registers emulation" menu exists (F26): no opened source says what it
  does.
- The underside 2 × 3 debug pads J2 (unfitted, research conflict 13; not a header pin), the D+ and
  D- test points, and that the SAMD11 pins are 3.3 V only beyond the USB bridge part's text.
- That a 3.3 V signal is below the chip's input-high threshold: the watch-out gives the threshold
  (0.7 times the supply, 3.5 V on 5 V) but not the conclusion, which no source states
  (alsoWorthKnowing 6).
- Full asynchronous interrupt detection on Px2 and Px6 pins (alsoWorthKnowing 7): it matters only
  for waking from deep sleep, and Arduino documents nothing about it for this board.
- That uploads use no bootloader (alsoWorthKnowing 12): no source says so in words; the page says
  only that sketches can use 49152 bytes.
- That the socket is micro-AB while the datasheet asks for a micro-B cable (alsoWorthKnowing 14):
  the cable wording has no quote in the facts. The part's facts give "micro-AB" from the BOM.
- That the power LED shows both regulators working (alsoWorthKnowing 15, an inference). The part
  says it lights from the 3.3 V rail.
- The chip's storage temperature, -65 to 150 °C (F148): not a limit a beginner meets.
- What happens when a sketch uses both chip pins on one A4 or A5 pad at once, for example `Wire`
  on PA2 while `digitalWrite(A4)` drives PF2 (fix round 2): F78, F79, F104 and F105 give only the
  wiring and which code uses which chip pin, and alsoWorthKnowing 5 notes that the core's check
  for this case is commented out but gives no consequence. The watch-out gives the wiring and no
  advice.
- That IC1 moved between V3.0 and V4.0 (research F202 and conflict 14), and that C3, R4 and R10
  moved (same fact): see Conflicts below. The page names only the added C12 to C15 and R9's new
  value.
- Whether Arduino's general AREF shorting warning, written for all boards, describes the
  ATmega4809 itself: no opened source says. The AREF warning gives it as Arduino's warning for all
  its boards (fix round 2).
- The core version and package name (F24), and the Arduino IDE board name `nona4809` (F25).
- Which way the pin headers point on ABX00033 (fix round 3): the page data (F3) says only that
  ABX00033 has headers, and the datasheet (F4) that with headers it mounts "as a DIP component".
  The research's "pointing down" is a recipe decision, not a quote, so `modelNote` says only
  "fitted so it mounts like a DIP chip".
- What a pin voltage past Microchip's absolute maximum does to the chip (fix round 3): no fact in
  the research says it damages the chip (F145 gives only the limit). The first watch-out calls it
  the absolute maximum, points to the limits table, and gives Microchip's call for a series
  resistor above the supply plus 0.6 V (F214).

## Conflicts

Shown on the page (16): clock speed; current per pin; current per group of pins; board size; USB
power path; A0 and a DAC; AREF as a GPIO pin; SPI chip select; header numbering; 3.3 V current;
reset button part number; part names in the datasheet; wireless; part J2 (added in fix round 3:
the datasheet topology's "J2 Bridge?" (F166) against the BOM's unfitted 2 × 3 test pads (F175,
BOM line 22), as the recipe's per-board conflict list asks); board file versions; TX and RX
labels (added in fix round 1, research conflict 19). That makes 16.

Kept in the research file only: SPI signal names (MISO/MOSI against CIPO/COPI, research conflict
12; `pinIntro` says it in one sentence instead); debug pads J2 (conflict 13; the pads are not
drawn); comment errors in `pins_arduino.h` (conflict 17; the page follows the arrays, which agree
with the pinout and schematic); analog input count, 8 against the core's `NUM_ANALOG_INPUTS 14`
(conflict 18; the page says 8, and the core constant counts chip channels).

The "Board file versions" entry follows the research's correction of the recipe (conflict 14,
F201): J1's pads did not move between V3.0 and V4.0; only its reference point did.

Fix round 2: the entry no longer names the 5 V regulator's position as a difference. Research
F202 and conflict 14 compare V3.0's Eagle element origin for IC1 (y 5.2) with the V4.0 `.mnt`
point (y 5.38), two different kinds of reference point, the same mistake the research corrected
for J1. The V4.0 `.mnt` is the centre of each part's pad-centre box (the reviewer checked J1, IC1,
U1 to U3, PB1, DL1 to DL4 and D2 against the `.ipc`). A scratch script on `NANOEveryV3.0.brd`
(`scripts/v3_ic1.py` in the scratch folder) prints IC1's element at (15.65, 5.2), its package's
silk wires on layer 21 from x -1.5 to 1.5 and y -2.5 to 2.5 (centred on the origin) and its pad
box centred 0.29 mm toward +y; the V4.0 silk outline is y 2.70 to 7.70, centred on y 5.20. Both
put the body at CAD y 5.20 and the pads at y 5.49, so the regulator did not move. The entry keeps
F202's other changes, which are not positions: C12 to C15 added in V4.0, and R9 39k against 53k6
(written 39 kΩ and 53.6 kΩ). F202's "C3, R4 and R10 moved" is a position comparison of the same
kind and was not checked, so the page does not repeat it. The research file is unchanged; this
note is for the coordinator.

## Sources

Ordered as README section 4 asks: the maker's pages (hardware page, its Tech Specs tab, the page
data), datasheets (Arduino's, its full pinout, then Microchip, Atmel and Diodes), schematic,
drawings and board files (outline drawing, CAD files, the V3.0 download), code, then the language
reference pages.

- `tech-specs` links the hardware page, whose Tech Specs tab shows the same text as
  `tech-specs.yml` (research linkNote: character for character the page data's Tech Specs), as on
  the pilot.
- `cad-files` links the hardware page, whose served HTML links the zip; the `/static/<hash>/` URL
  changes on re-upload and is recorded above and in `research.json`.
- `altium-zip` keeps the research's `/static/<hash>/` URL: the served hardware page does not link
  that zip (only the page data's interactive list does), so the page is not a working parent for it.
- `outline-drawing` stays the docs-content image file the research read (`outline.png`).
- `page-data` is cited once, in `modelNote`, for ABX00033 being the board with headers (F3).
- `core-wiring-analog` is cited once (fix round 1), in the analog reference watch-out, for
  `analogReference(DEFAULT)` switching to 0.55 V (F212).
- `store-page` (added to the research in fix round 1) is last, as on the Uno R3 page, and cited
  only in the "TX and RX labels" conflict (classic recipe answer 1).
- Not cited on the page, so not in `board.json`: `datasheet-md` (see choice 2), `core-variant`,
  `core-readme`, `core-platform` and `docs-licence`.

## Fix round 1

What changed after the reviewer's findings, by finding number: 1 U2 `d` 2.8 (Parts); 2 research
F216 to F218 and conflict 19, the LED summaries and a new page conflict (choice 10); 3 U1 9.0 × 9.0
(Parts); 4 power watch-out credits the 950 mA to the power tree and the VIN-only path to the board
file; 5 `{cad-files}` added to the USB supply row; 6 the 20 mA from Tech Specs and the 40 mA from the
pinout in separate clauses; 7 "but" in the analog reference watch-out, with `{core-wiring-analog}`;
8 card fact "22 I/O pins, 8 analog"; 9 `+5V` shared with three parts (choice 12); 10 no change
(choice 11); 11 "castellated", "UPDI" and "level shifters" explained where they first appear, and
the D13 LED is "the built-in LED" everywhere; 12 the AREF note no longer repeats the warning;
13 D2 3.5 × 1.7 mm (Parts); 14 J1 7.5 mm wide (Parts); 15 the mask stays blue, now read from
Arduino's store photo (Board table). Research changes are additions only: one source
(`store-page`), three facts, one conflict and one alsoWorthKnowing line; no existing fact was
changed.

## Fix round 2

What changed after the second review, by finding number. The research file is unchanged.

1. "Board file versions" no longer says the 5 V regulator moved; its example is the four added
   capacitors C12 to C15 and R9 going from 39 kΩ to 53.6 kΩ (Conflicts, above).
2. One name per document: "Arduino's board drawing" is the DXF only (as in `modelNote` and the
   `cad-files` label), "Arduino's outline drawing" is `outline.png` (the board-size conflict), and
   "Arduino's V4.0 render of the board" is `NANOEveryV4.0-Top.png` (the TX and RX LED bodies and
   the "TX and RX labels" conflict, F216).
3. The AREF warning is one sentence, and it gives the shorting warning as Arduino's warning for
   all its boards (F213: the 0 to 5 V range is from the megaAVR EXTERNAL entry, the shorting
   sentence from "Notes and Warnings", written for all boards).
4. The A4 and A5 watch-out drops "Use each pad for I2C or for your own signal, not both at once":
   no fact gives a consequence (Left out).
5. The "+5V pin, on VIN power" row cites `cad-files` and says only VIN feeds the regulator
   (choice 5).
6. The injection-current note gives Microchip's own conditions for each row (choice 6).
7. The USB bridge part explains UPDI as "that chip's programming pin" through which it loads new
   code (F22, F115), not by repeating itself.
8. IC1 is drawn on its body, the silk outline's centre (-5.94, 3.69), not the pad box (Parts).

`board:validate` prints OK after these changes.

## Fix round 3

What changed after the third review, by finding number.

1. `modelNote` says ABX00033 has headers "fitted so it mounts like a DIP chip"; the direction
   is not in any quote (Left out).
2. The first watch-out names the 0.5 V figure as Microchip's absolute maximum, points to the
   limits table, and adds Microchip's series-resistor rule for signals more than 0.6 V above the
   supply (F214). No fact says what damage follows, so the page does not claim one (Left out).
3. The +3V3 drive note reads "Arduino's datasheet allows up to 550 mA for your circuit".
4. The chip feature cites only `{atmega4809-datasheet}` for "rated for 20 MHz".
5. `checkedOn` is 2026-11-25, the day the store page was opened (the research file's own
   `checkedOn` stays 2026-11-24; it is the research date).
6. New page conflict "Part J2": the datasheet's "J2 Bridge?" against the BOM's unfitted test pads.
7. Research `sources.store-page.covers` now says the mask and pad colours are read from its photo
   (F217). This is a note on the source, not a fact; no fact was changed.

`board:validate` prints OK after these changes.
