# Arduino Due: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact behind it (191 facts, F1 to F191, all confirmed by the research file's second pass). These
notes record how the geometry was read, what is an estimate, the licence of every maker file used,
and what was left out. `research.json` was not changed by this build.

The page models the Arduino Due as sold under SKU A000062 (recipe decision; the design files carry
A000056, listed as an alias), design DUE_V02g with the ATSAM3X8EA-AU and its headers fitted.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative, as at the top of Arduino's full pinout), `z` across it
(`+z` is the POWER, ADCL and ADCH side, the left of the flat drawing; `-z` is the PWMH, PWML and
COMMUNICATION side). Shapes stand on the top face; `h` is height above it. Every part on this
board is on the top face (no Eagle rot with `M`).

## Maker files used for the model

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 into its own
new folder under `~/.cache/board-explorer-scratch/build/arduino-due/downloads/`, read there, and
only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `A000056-cad-files.zip`: `DUE_V02g.brd` (Eagle 9.3.0, 1152732 bytes) and `DUE_V02g.sch` | Listed under Downloads on https://docs.arduino.cc/hardware/due/ (downloaded from https://docs.arduino.cc/static/f051671bbed80ddf7352991d62cb0d5c/A000056-cad-files.zip, 297561 bytes, Last-Modified 5 Oct 2026, the same size the research recorded; the hash part of that URL changes when Arduino updates the file) | Outline, holes, header pads and their nets, part positions, footprint outlines, silk text | The zip holds no licence text: `License.textClipping` contains only the word "License" (checked again; research F177). By recipe step 4 the licence comes from the schematic PDF, CC BY-SA 4.0 (F178). Positions are used as facts, with attribution through the source list. |
| `A000056-full-pinout.pdf`, page 1 | https://docs.arduino.cc/resources/pinouts/A000056-full-pinout.pdf (826087 bytes, the same size the research recorded; "Last update: 29 Jun, 2022") | Rendered at 80 dpi for the mirror check and the board colour as drawn | CC BY-SA 4.0 (licence box on every page, F179). Not copied. |

Body sizes and heights that are not estimates come from Microchip (SAM3X8E LQFP144, F147;
ATmega16U2 QFN-32, F149), Bourns (MF-MSMF050, F166) and Arduino's datasheet side views (barrel
jack, F173). None of those PDFs prints an open licence: numbers only, with links. The core code
cited on the page is LGPL 2.1 or later (F180).

## How positions were read

One command, from the repository root, with the `--top` value the recipe gives (USB end at the
top):

```
python3 -I tools/positions/eagle.py <scratch>/downloads/2/DUE_V02g.brd --top left
```

The tool printed no warnings. Its frame matched the recipe's anchors: outline 101.6 × 53.34 mm;
hole at site (45.72, 24.13), 3.2 mm, from the anchor's Eagle (45.72, -24.13); U1 at site
(-1.905, 0.635) from Eagle (-1.90, -0.64). So site x is Eagle x and site z is minus Eagle y, as
the recipe requires. The three rounded corners came out as 15 degree chords and the stepped far
end is in the polygon (27 points, not a plain rectangle), so the outline is the tool's polygon
unchanged. The six holes are the tool's. No scaling was needed: the Eagle file is in millimetres.

The tool lists pads only for through-hole parts, and its part boxes are pad areas. One helper
script in the scratch folder (`scripts/outlines.py`) imported `tools/positions/eagle.py` and
`frame.py` unchanged and called their own `placer` and `Frame.point`, so no axis was converted by
hand. For each footprint it printed every pad (surface pads too) and the box of the drawn outline
on layers 21 (top silk) and 51 (documentation), also split by line width so a thin board-edge
marker line could be told apart from a socket's body. Pin 1 of U1, IC6, IC5 and IC1, the lead side
of IC4, the minus pad of PC1 and the bodies of the two USB sockets, the jack and both buttons were
read from it.

A second script recomputed every pin position from `board.json` with the rule in design 18.4
(`src/lib/pins.ts`) and compared it with the tool's pads: all 112 match to 0.000 mm. It also
checked every `sharedWith` against the parts' `pins`, both ways: no mismatch. The header pad nets
were dumped from the `.brd` signals and match research facts F65 to F100.

**Mirror check** (against page 1 of the full pinout, USB at the top, on coordinates): the barrel
jack top left (z +18.87), both micro-USB sockets at the top end right of it (programming z +4.45,
native z -11.43), POWER, ADCL and ADCH down the left (z +24.13) with NC at the top and A0 to A11
then DAC0, DAC1, CANRX, CANTX going down, PWMH, PWML and COMMUNICATION down the right (z -24.13)
with SCL1 at the top, D0 at the bottom of PWML and D14 to D21 below it, XIO across the bottom
(x 43.18 and 45.72) with its +5V pads on the right and GND on the left, the reset button top right,
the 2 × 5 JTAG block and the 1 × 4 DEBUG row right of centre near the top, ICSP1 left of centre
near the top, and the SPI header below the main chip. All match the poster. The rendered check is
left to `board:check`, which this build did not run.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 101.6 × 53.34 mm | Eagle outline (tool) | Exact to the file |
| Thickness | 1.6 mm | No source gives it (research leftOut; the p.24 side views imply about 1.65 mm, alsoWorthKnowing) | **Estimate** (settled rule) |
| Outline | Polygon, 27 points | Tool | Exact; arcs as 15 degree chords |
| Holes | (45.72, 24.13), (-35.56, -24.13), (39.37, -24.13), (-36.83, 24.13), (15.24, -8.89), (15.24, 19.05), all 3.2 mm | Tool | Exact; these are research F170's Eagle positions with z negated |
| Mask colour | Teal `#0E7C86` | No Arduino text states the colour; the full pinout draws the board teal | Choice, not a sourced fact |
| Pad colour | Tinned `#C3CBD8` | No source states the pad finish | **Estimate** |

## Headers

| Header | Eagle element | Style | Origin (pin 1) | Direction | Pin 1 is |
|---|---|---|---|---|---|
| `power` | POWER, 1x08, FH254-108DF08500V | `female-up` | (-22.86, 24.13) | step +1 along x | NC, at the USB end |
| `adcl` | ADCL, 1x08 | `female-up` | (0.0, 24.13) | step +1 along x | A0 |
| `adch` | ADCH, 1x08 | `female-up` | (22.86, 24.13) | step +1 along x | A8 |
| `pwml` | PWML, 1x08 | `female-up` | (12.7, -24.13) | step -1 along x | D0, at the far end of PWML |
| `pwmh` | PWMH, 1x10, FH254-110DF08500V | `female-up` | (-9.144, -24.13) | step -1 along x | D8; pad 10 (SCL1) is nearest the USB end |
| `communication` | COMMUNICATION, 1x08 | `female-up` | (17.78, -24.13) | step +1 along x | D14 |
| `xio` | XIO, 2x18, 18x2F-H8.5 | `female-up`, 2 rows, zigzag | (43.18, -24.13) | step +1 along z, second row at +x | +5V; pads 35 and 36 are GND |
| `spi` | SPI, 2x03 | `male-up`, 2 rows, zigzag | (12.827, -3.81) | step +1 along z, second row at +x | CIPO |
| `icsp1` | ICSP1, 2x03 | `male-up`, 2 rows, zigzag | (-24.741, 14.478) | step -1 along z, second row at -x | CIPO of the ATmega16U2 |
| `jtag` | CN2, 2x05 at 1.27 mm, PINHEAD_2X05_127 | `male-up`, 2 rows, zigzag, pitch 1.27 | (-27.813, -9.296) | step -1 along z, second row at -x | +3V3 (square pad) |
| `debug` | DEBUG, 1x04, PH1X4-THT | `male-up` | (-17.145, -16.815) | step -1 along x | GND |

Pins are in the board file's pad order (pad 1 is pin 1), not the datasheet's merged 24-pin and
26-pin tables (Pitfall 4; conflict "Header numbering"). PWML pad 8 (D7) and PWMH pad 1 (D8) are
4.064 mm apart, not 2.54 mm (F81); two headers express that without any trick. The `jtag` header
is Eagle element CN2; its label on the page is JTAG, Arduino's name for it on the pinout (F97).
The XIO numbering follows research notesForBuilder: pad n (3 to 32) is D(n+19), pad 33 is D52,
pad 34 is D53.

CN2 and DEBUG are drawn because Arduino's full pinout draws both fitted (F103; recipe answer 8).
Their pin names are the schematic's net names, as recipe answer 8 asks: `JTAG_TMS`, `JTAG_TCK`,
`JTAG_TDO` and `JTAG_TDI` on CN2, and `JTAG_TCK` and `JTAG_TMS` on DEBUG (F96, F100), 8 characters
each, inside the 9-character limit. The same signal has the same name on both headers. The reset
positions stay `RESET`, because their net names, `JTAG_RESET` (10 characters, F96) and
`MASTER-RESET` (12, F100, F117), do not fit; `JTAG_RESET` is in the CN2 pin's `functions`. The
pinout's combined forms (`JTAG_TMS/SWDIO`, `JTAG_TDO/TRACESWO`, F97) are too long for a pin name,
so the second names (`SWDIO`, `SWCLK`, `TRACESWO`) are in `functions` and the SWD names in `buses`.

The shield headers are 8.3 mm tall by the datasheet's side view (F173), 8.5 mm by the `.sch`
values (F174, research conflict 8). The data format has no header height field. The viewer draws
every `female-up` socket 8.5 mm tall (`SOCKET_H = 8.5` in `src/viewer/headers.ts`, used by
`femaleUp()` for the body, the surface and the tip), so the page shows the board files' 8.5 mm,
and the datasheet's 8.3 mm, which research conflict 8 says the page follows, cannot be expressed.
The conflict entry "Header height" says so (see the coordinator notes). DEBUG's "H11,8" in its
`.sch` description (F102) is not on the page.

**Printed labels.** From the silk text on layers 21 and 25, matched to the nearest pad: POWER
`3V3` and `5V` (where the pin table says +3V3 and +5V; IOREF, RESET, GND and VIN print as named,
one GND label over pads 6 and 7); ADCL `0` to `7` beside A0 to A7, ADCH `8` to `11` beside A8 to
A11 (DAC0, DAC1, CANRX and CANTX print as named); PWML `0` to `7`, with `RX` beside pad 1 and `TX`
beside pad 2, so those two are `RX 0` and `TX 1`; PWMH `8` to `13` (GND, AREF, SDA1 and SCL1 print
as named); COMMUNICATION `14` to `21` with `TX0`, `RX0`, `TX1`, `RX1`, `TX2`, `RX3`, `SDA` and
`SCL` beside them, so `TX0 14` and so on (F84; these differ from the serial ports in code, shown as
a conflict and in each pin's note); XIO the numbers 22 to 53 except 23, 25, 27 and 29, which have
no print (F89), and one `5V` label over pads 1 and 2. The SPI header has only a `1` beside pad 1;
ICSP1, CN2 and DEBUG have no pin labels. The logo, "Arduino", "DUE" and "arduino.cc" texts go
nowhere (recipe).

## Parts

Centres are (x, z); sizes are w along x and d along z before turning. "Tool" means `eagle.py`'s
part centre (the pad area's centre). Every value marked **estimate** has no source.

| Part | Designator | Centre | w × d × h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` SAM3X8E (`chip-leaded`) | U1, ATSAM3X8EA-AU, LQFP144 | -1.905, 0.635 | 22.0 × 22.0 × 1.5, rot 180 | Tool centre (also the 20 × 20 silk outline's centre). Pad 1 at (6.845, -10.165), the +x, -z corner, so `rot` 180 puts the builder's -x, +z pin-1 mark there. 22.00 over the leads (D, E) and 20.00 body (D1, E1) from Microchip Figure 46-3 (F147); `chip-leaded` takes `w`, `d` over its legs. Height 1.5 is A2 1.40 nominal plus A1 0.10, the middle of 0.05 to 0.15 (F147) | Exact |
| `usb-chip` ATmega16U2 (`chip`) | IC6, ATMEGA16U2-MU, MLF32 | -32.614, 7.163 | 5.0 × 5.0 × 1.0, rot 90 | Tool centre. Pad 1 at (-35.064, 5.413), the -x, -z corner, so `rot` 90. 5 × 5 × 1 mm from Microchip (F149) | Exact |
| `usb-programming` (`usb-micro`, overhang) | USB2, MCR-B-S-RA-SMT-CS1TR | -49.149, 4.445 | 5.08 × 7.11 × 2.6, rot 180 | Centre and `w` from the footprint's silk body (layer 21, the 0.254 mm lines; x -51.689 to -46.609), 0.89 mm past the board edge, so the opening faces -x. `d` 7.11 is the body's width without its side flanges (the silk box with flanges is 8.64). The tool's pad-box centre is (-48.16, 4.445). No maker or datasheet is named for the socket | Position ±0.3 mm. **Body size and height 2.6 are estimates** |
| `usb-native` (`usb-micro`, overhang) | USB1, MCR-AB1-S-RA-SMT-TR | -48.553, -11.43 | 6.0 × 7.0 × 2.6, rot 180 | Centre and `w` from the footprint's documentation outline (layer 51; x -51.553 to -45.553), 0.75 mm past the board edge. `d` 7.0 is the body without its side flanges (with flanges 10.0). The tool's pad-box centre is (-48.415, -11.43) | Position ±0.3 mm. **Body size and height 2.6 are estimates** |
| `power-jack` (`barrel-jack`, overhang) | X2, POWERSUPPLY_DC-21MM | -45.86, 18.872 | 13.49 × 9.14 × 11.18, rot 180 | Centre and length from the silk outline (x -52.603 to -39.116, z 14.376 to 23.368), 1.80 mm past the board edge at -50.8, so the opening faces -x. Width 9.14 mm and height 11.18 mm above the board from Arduino's side views (F173); the silk is 8.99 mm across. The tool's pad-box centre is (-42.113, 20.866) and its `asSocket` points at +z, which is wrong for this jack (its pins sit behind the body) | Position ±0.3 mm; width and height sourced. **Length 13.49 (silk outline) is an estimate** |
| `regulator-5v` 5 V module (`chip`) | IC5, MPM3610 (MPM3610GQV-P), QFN-20 | 30.734, -0.152 | 5.0 × 3.0 × 1.6, rot 270 | Centre and size from the silk outline (3.0 along x, 5.0 along z); the tool's pad-box centre is (30.734, 0.135). Pad 1 at (32.184, 1.398), the +x, +z corner, so `rot` 270, which also swaps `w` and `d`. Monolithic Power's datasheet could not be opened (research leftOut) | Position ±0.2 mm. **Size and height are estimates** |
| `regulator-3v3` (`regulator`) | IC4, NX1117CE33Z, SOT223 | 30.836, -6.807 | 7.0 × 6.5 × 1.8, rot 180 | Centre of the documentation outline (7.315 × 6.553), midway between the lead row and the tab. Leads (pads 1 to 3) at x 27.737, tab (pad 4) at x 33.935, so the leads face -x: `rot` 180. Nexperia's datasheet refused scripted requests (research leftOut) | Position exact. **Size and height are estimates** (usual SOT-223) |
| `reset-button` (`button`) | RESET, IT-1157AHNP-160G-G_GTR, TS42 | -44.577, -22.098 | 6.0 × 6.0 × 2.5, rot 0 | Tool centre; pads at x -48.777 and -40.377, so the legs run along x. Body from the silk rectangle (about 5.9 × 6.0) | Position exact. **Body size and height are estimates** |
| `erase-button` (`button`) | ERASE, IT-1185AP1C-160G-G_T&R, SMD_157SW | 21.882, -12.04 | 3.99 × 2.54 × 1.5, rot 0 | Centre and size from the documentation rectangle; pads at x 19.876 and 23.876, so the legs run along x. The element origin (23.876) is pad 1, not the body centre | Position ±0.1 mm. **Body size and height are estimates** |
| `op-amp` (`chip-soic`) | IC1, LMV358IDGKR, MSOP08 | -31.445, -1.269 | 3.0 × 4.9 × 1.1, rot 270 | Tool centre. Pad rows at x -29.332 (pads 1 to 4) and -33.557; pad 1 at (-29.332, -0.294), the +x, +z corner, so `rot` 270 turns the builder's ±z leg rows to ±x. No datasheet was opened for this board | Position exact. **Size and height are estimates** (usual VSSOP-8). See the shape note below |
| `usb-fuses` (`fuse`, two shapes) | F1 and F2, MF-MSMF050-2, L1812 | (-38.252, -14.122) and (-46.533, -3.2) | 4.55 × 3.24 × 0.85 (F1, along x) and 3.24 × 4.55 × 0.85 (F2, along z) | Tool centres; pads along x for F1 and along z for F2. Middle of Bourns' 4.37 to 4.73 and 3.07 to 3.41 mm, and the 0.85 mm maximum height (F166) | Exact to the datasheet's ranges |
| `crystal-12mhz` (`crystal-smd`) | Y1, 12 MHz, CRYSTAL-3.2-2.5 | -13.284, -13.843 | 2.5 × 3.2 × 0.8 | Tool centre; 3.2 × 2.5 mm is the package (F167), long side along z | Position exact. **Height is an estimate** |
| `crystal-32khz` (`crystal-smd`) | Y2, ABS07-32.768KHZ-T, RESONATOR_EPSON_FC_145 | -19.507, -2.591 | 1.5 × 3.2 × 0.9 | Tool centre; pads 3.1 mm apart along z; width from the silk lines either side (1.524 mm apart) | Position exact. **Size and height are estimates** |
| `crystal-16mhz` (`crystal-smd`) | Y4, 16 MHz, CRYSTAL-3.2-2.5 | -41.25, 10.719 | 3.2 × 2.5 × 0.8 | Tool centre; 3.2 × 2.5 mm package (F167), long side along x | Position exact. **Height is an estimate** |
| `vin-capacitor` (`capacitor-can`) | PC1, 47uF, PANASONIC_D | -27.762, 20.676 | 6.3 × 6.3 × 5.4, rot 90 | Tool centre. Minus pad at z 18.276, below the centre, so the minus mark faces -z: `rot` 90. The silk outline is 6.5 × 6.5 | Position exact. **Size and height are estimates** (usual Panasonic size D can) |
| `led-on`, `led-l`, `led-tx`, `led-rx` (`led`) | ON, L, TX, RX, CHIPLED_0805 | (-40.259, -1.016), (-40.259, -2.896), (-40.259, -4.775), (-40.259, -6.655) | 2.0 × 1.25 × 0.8 each | Tool centres; pads along x; 2.0 × 1.25 is the documentation outline | Position exact. **Size and height are estimates** |
| `led-tx1`, `led-rx1` (`led`) | TX1, RX1, CHIPLED_0805 | (-46.431, 13.259), (-46.533, 9.804) | 2.0 × 1.25 × 0.8 each | Same method | Position exact. **Size and height are estimates** |

### Every estimate, in one list

1. Board thickness 1.6 mm.
2. Pad colour (tinned); mask colour chosen from the pinout drawing.
3. Programming USB socket body 5.08 × 7.11 mm (silk outline without flanges) and height 2.6 mm.
4. Native USB socket body 6.0 × 7.0 mm (documentation outline without flanges) and height 2.6 mm.
5. Barrel jack length 13.49 mm (silk outline). Its width 9.14 mm and height 11.18 mm are sourced (F173).
6. Reset button body 6.0 × 6.0 mm (silk outline) and height 2.5 mm.
7. Erase button body 3.99 × 2.54 mm (documentation outline) and height 1.5 mm.
8. 5 V module body 5.0 × 3.0 mm (silk outline) and height 1.6 mm.
9. 3.3 V regulator body 7.0 × 6.5 mm and height 1.8 mm.
10. Op amp body 3.0 × 4.9 mm and height 1.1 mm.
11. Y1 and Y4 heights 0.8 mm.
12. Y2 body 1.5 × 3.2 mm and height 0.9 mm.
13. PC1 can 6.3 × 6.3 × 5.4 mm.
14. The six LEDs, 2.0 × 1.25 × 0.8 mm each.

No pin position is estimated. The page's `modelNote` names items 1 and 3 to 14 in words.

### Shapes

No part uses `box`. Shapes follow the recipe's table: `chip-leaded` for the LQFP-144 SAM3X8E,
`chip` for the QFN ATmega16U2 and the QFN-20 MPM3610 module, `regulator` for the SOT-223,
`chip-soic` for the LMV358 (the recipe's `small-smd-ic` row), `usb-micro` for both the micro-B and
the micro-AB socket, `barrel-jack`, `button` for RESET (TS42) and ERASE (157SW), `led`, `fuse`,
`crystal-smd` for the 3.2 × 2.5 mm crystals and the 32.768 kHz crystal, and `capacitor-can` for
PC1.

Shape note for IC1: the LMV358IDGKR is an 8-pin package only 3 mm long. The `chip-soic` builder
draws any package under 4 mm long as a SOT-23-5 (shape conventions), so it shows five legs, not
eight. The data gives its size; the drawing is a builder limitation (the Uno pilot has the same).

Not modelled: the resistor arrays RN1 to RN5, the 0402 and 0603 resistors and capacitors, the
22 µF moulded capacitors (PC2, C1 to C3, C11, C27, C29, C33, C35, C49), the ferrites L1 to L6,
the varistors Z1 to Z5, the transistors T1 to T3 and Q2, the buffer IC10, the diodes D1, D2 and D5,
the fiducials FID1 to FID4, the `DNP` test points UD-1, UD+1, UVB1, UGND1, UD-2, UD+2, UVB2 and
UGND2, the frames U$1 and U$2, BR1 (value NM) and the unfitted 2 × 2 JP5 (value "2x2M - NM",
F106). The jack diode, the buffer and the USB power switches are named in text where a pin or part
needs them, without a part of their own.

## Left out

From `research.json` (leftOut):

- Board thickness: no Arduino document gives it (estimated above).
- Current from the +5V and +3V3 pins: Arduino states none for the Due. Both are drive rows with no
  number and "Not specified by Arduino".
- MPM3610 and NX1117CE33Z body sizes and heights (makers' datasheets refused scripted requests):
  estimated above.
- Body sizes and heights of the USB sockets, the buttons, the LEDs, the crystals and the capacitor:
  estimated above.
- Current limits for IOREF, AREF, VIN and the +5V pins on XIO, SPI and ICSP1: no rows.
- Maximum current through VIN or the jack beyond the 1.5 A supply recommendation.
- Whether shipping boards print the same COMMUNICATION labels (TX0 ... RX3) as the DUE_V02g silk.
- A Due-specific statement that pins 0 and 1 interfere with uploads: the page gives only the
  wiring (F108) and the connection to the programming port (F109, F110).
- The Fritzing part and `pinout.png` (not geometry sources).
- Pins read at reset: none named for any header pin. Input-only pins: none.
- Differences between board revisions.
- The alternate functions on pinout pages 5 to 8 (PWMHx, TIOAx and so on): `functions` give the
  port names from page 1 and the names from the datasheet, pinout and core tables only.
- The ATmega16U2's programming names for the ICSP1 pins (PDO, PDI): the page gives the port names
  PB3, PB1 and PB2 from the pinout (F95) and the CIPO, SCK and COPI names.

Added while building:

- IC1's package (MSOP08 in the board file): no research fact, so the op amp has no Package fact.
- That the TX and RX LEDs' chip pins (PA21, PC30) reach no header: it follows from the header
  nets but no research fact says it. The page says only which chip pin drives each.
- What the TX, RX, TX1 and RX1 LEDs show (serial activity): no research fact says it.
- The voltage at which the op amp's comparator switches USB power: no source gives it.
- The schematic note that power to the native USB port is forced off in host mode (F158 quotes
  it): the direction of that power is not clear from the note alone, so the page says only that a
  transistor the op amp switches joins the native port's power to the board's 5 V.
- DEBUG's "H11,8" (F102): sourced, but the format has no header height field.
- The datasheet's 8.3 mm shield header height (F173): the format has no header height field and
  the viewer draws every `female-up` socket 8.5 mm tall, the `.sch` figure (F174). The 8.3 mm is on
  the page only in the conflict entry "Header height".
- PWM on A4, A6 and A7 (fix round 2): `digitalPinHasPWM()` answers yes for them (F42, F44), but
  `analogWrite()` gives them only a plain digital write (F46, F185), so they carry no `pwm` tag. The
  macro's wider answer is only in the conflict entry "PWM pins".
- Advice to use a level shifter for 5 V signals: no research fact; the watch-out gives only the
  3.3 V limit, the 4.0 V absolute maximum and the datasheet's damage warning.
- The datasheet's "Compatible with all Arduino shields designed for operation at 3.3 V" and "1.0
  Arduino pinout" sentences (alsoWorthKnowing 10): not on the page. `filters.shape` is `[]`, as on
  the published Mega (see the coordinator notes).
- The ATmega16U2's absolute maximum ratings (F144), the SAM3X8E's VDDIO maximum (F122), the core's
  pull-up on pin 0 at start-up (F59), ADC channel 15 (alsoWorthKnowing 0) and the USB IDs and
  1200 bps touch (alsoWorthKnowing 6 and 11): true, but not needed on the page.

## Conflicts between sources

The page shows 24 entries under "Where sources disagree": 22 of the research file's 25
conflicts (research conflict 18, the default I2C marker on the poster, is merged into "The I2C
pins by AREF"), plus two built while writing the page from research facts, not listed in the
research file's conflicts:

- "5 V pins on the SPI and ICSP1 headers": the full pinout labels the POWER +5V an output (F66) and
  the SPI and ICSP1 +5V pins inputs (F91, F95); the board file wires all of them to one +5V net
  (F65, F90, F94, F145); the power guide does not recommend feeding the +5V pin (F140). Every +5V
  position carries a Careful warning that feeding power into it is not recommended. Only the POWER
  header's +5V and +3V3 warnings also say "An output", because only those two carry the pinout's OUT
  label in the research file (F66).
- "Licence of the board files": the CAD zip holds no licence text (F177) and the schematic PDF is
  CC BY-SA 4.0 (F178). The recipe's Due conflict list ends with this item.

"Header height" (research conflict 8: 8.3 mm on datasheet p.24, F173, against 8.5 mm in the `.sch`
values, F174) is on the page as plain text. Research conflict 8 says the page follows 8.3 mm, but
the data has no header height field and the viewer draws every `female-up` socket 8.5 mm tall, so
the entry says the model draws them 8.5 mm tall, the board files' figure, and cannot show 8.3 mm.

"Mounting holes" (research conflict 7, hole size and positions) names the largest differences:
both datasheet drawings give 2.25 mm for the step at the far end where the board file steps
2.54 mm (F171, F172), and other distances differ by up to about 0.3 mm (p.23's 37.55 mm against
the board file's 37.846 mm; p.24's 27.85 and 7.75 mm against 27.94 and 7.62 mm).

Not shown on the page:

- The datasheet's "LED (DL1)": research conflict 20. The board file has no DL1; the power LED is ON.
- The datasheet's double-tap recovery sentence: research conflict 21 says to leave it off the page.

## Fix round 1

The reviewer's 14 findings were applied to `board.json`; no position, size or shape changed, and
`research.json` was not touched. In short: group 2 Careful warnings added to the six JTAG and DEBUG
positions (TDO at 2 mA) and `{sam3x-datasheet}` added to every group 2 warning and to the
`pinIntro` sentence; `pwm` on A4, A6 and A7 with `limited: true` and a `tagFootnote`, following
recipe answer 3; conflict entries "Header height" and "Licence of the board files" added;
`{product-page}` added to the A000056 file-name sentence; `{cad-files}` added to the two "2 × 3 SPI
header in the middle of the board" sentences; the first drive row renamed "Current per signal pin
in group 1" and `driveNote` now places Tech Specs on the hardware page; VIN's `sharedWith` and the
VIN capacitor's `pins` joined; `filters.shape` set to `[]`; `modelNote` now says only the heights
of Y1 and Y4 are estimates; "op amp", "LQFP", "QFN", "low-dropout" and "step-down module" explained
where they first appear; part numbers added for both USB sockets (F153, F154) and the TX1 and RX1
LEDs (F162 second pass); "some of its ports" changed to "some of its pins". Nothing was moved to
"Left out" in this round. (The `pwm` tags on A4, A6 and A7 and the `tagFootnote` were removed again
in fix round 2.)

## Fix round 2

The reviewer's nine findings were applied to `board.json`; no position, size or shape changed, and
`research.json` was not touched.

1. PWM (wrong): `pwm` removed from A4, A6 and A7, `tagFootnote` removed, and `wiring-analog-c`
   dropped from those three pins' `src`. Conflict "PWM pins" now ends "This page marks PWM on pins
   2 to 13 only." Twelve pins carry `pwm`, matching the feature line "54 digital pins, 12 of them
   with PWM". The macro's wider answer is listed under "Left out" and stays in the conflict entry.
2. Header height (wrong): the conflict entry now says the model draws the shield headers 8.5 mm
   tall, the board files' figure, and cannot show the side views' 8.3 mm. The Headers and
   Conflicts paragraphs above say the same.
3. Mounting holes (polish): the entry names the 2.25 mm step against the board file's 2.54 mm and
   says other distances differ by up to about 0.3 mm.
4. POWER RESET note (polish): now also says it is joined to RESET on the JTAG header through a
   0 Ω resistor (F96, F117).
5. ICSP1 exception (polish): watch-out "Signals are 3.3 V, not 5 V" adds "The one exception is
   ICSP1: its signal pins belong to the USB chip, which works at 5 V" (F145), with badge label
   "Every signal pin but ICSP1"; the absolute-maximum and recommended signal-pin rows are now
   "... but ICSP1's", each with that note. "The chip's absolute maximum" became "The SAM3X8E's",
   since the page now names two chips in that place.
6. VIN absolute maximum (polish): the 6.0 V minimum is dropped; the note reads "The top of
   Arduino's permissible range of 6 to 16 V" (F132).
7. USB power option (polish): see the coordinator note on F136. The watch-out and `limits.note`
   now say "A USB socket takes 4.8 to 5.5 V" (F131) and "the jack and VIN take 7 to 12 V" (F136).
8. Debug pin names (polish): CN2 and DEBUG use the schematic net names `JTAG_TMS`, `JTAG_TCK`,
   `JTAG_TDO` and `JTAG_TDI`; DEBUG's two signal pins were renamed too, so each signal has one name
   on both headers. The DEBUG header title, the pin-current watch-out, the group 2 drive row note
   and the "Same pin as" notes follow. The README's Headers paragraph gives the reason.
9. One name per power pin (polish): the page now says `+5V` and `+3V3` (the pin-table names)
   everywhere it names those pins: watch-out "Power it through USB, the jack or VIN", the two
   drive rows ("Current from the +3V3 pin", "Current from the +5V pin"), `limits.note`, conflict
   "5 V pins on the SPI and ICSP1 headers", and the XIO, SPI, ICSP1 and JTAG power pin notes ("the
   same as +5V on the power header", "the same as +3V3 on the power header"). "5V" and "3V3"
   remain only as `printed` values. "5 V" and "3.3 V" with a space are voltages, not pin names.

The new term explanations are plain definitions with no citation: "an amplifier chip on the board"
(D13 warning), "operational amplifier, a chip with two amplifiers in it" (the two halves are the
op amp summary's own cited sentences), "a thin square package with 144 legs on its four sides"
(LQFP; F147 gives the leads on both axes), "a flat package with ... pads and no legs" (QFN; F149
"Quad Flat No lead"), "keeps its output steady even when its input is only a little higher than
that output" (low-dropout) and "a small power supply that turns a higher voltage into a lower one"
(step-down module).

## Notes for the coordinator

- `filters.shape` is now `[]` (fix round 1), to match the published sibling with the same form
  factor, `boards/arduino-mega-2560-r3`. The Due takes only shields made for 3.3 V (F23,
  alsoWorthKnowing 10), so listing it beside the 5 V Uno-shape boards under `uno-shield` could lead
  a beginner to fit a 5 V shield. If the coordinator wants the 1.0 shield layout in the filter for
  both the Mega and the Due, both should change together.
- **Ruling needed for the recipe: PWM on the Due.** Fix round 2 drops `pwm` from A4, A6 and A7 and
  removes `tagFootnote`, so PWM is tagged on D2 to D13 only (12 pins). That follows research
  notesForBuilder 0 and research conflict 1, the reviewer's finding, Tech Specs (12 PWM pins, F20),
  the datasheet (D2 to D13, F184), the German `analogWrite()` reference (2 to 13, F47) and the core's
  own `analogWrite()` (F46, F185: no PWM on those three, only a digital write). It departs from the
  letter of recipe answer 3 ("`pwm` comes from `digitalPinHasPWM`"), which tags 15 pins here. The
  "coordinator's ruling of 2026-11-24" that the research cites is not in
  `docs/recipes/arduino-classic.md` (second pass on F44). Please write the rule into the recipe
  either way, for example: "`pwm` goes on pins where `analogWrite()` makes PWM; where
  `digitalPinHasPWM` says more, the extra pins go under Where sources disagree." If the ruling goes
  the other way, the round 1 tags and footnote come back.
- **Format limit: header height.** The viewer draws every `female-up` socket 8.5 mm tall
  (`src/viewer/headers.ts`, `SOCKET_H`), and the format has no header height field. The Due's
  datasheet side view gives 8.3 mm (F173), which research conflict 8 and the recipe's Geometry line
  ("headers 8.3 mm") say the page follows. The page shows 8.5 mm, the `.sch` part values (F174),
  and the conflict entry says the 8.3 mm cannot be shown. Not treated as a blocker: 0.2 mm on a
  drawn socket changes no pin. A `height` on headers, or a recipe line accepting the viewer's
  8.5 mm, would settle it.
- **F136 does not quote the USB power option.** The reviewer suggested adding the datasheet's
  "USB Type-B port (Native port and Programming port)" line (docs-content
  `content/hardware/mega/boards/due/datasheet/en-datasheet.md`, section Power Supply) to F136's
  quote. This build does not change research facts, so instead the watch-out "Power it through
  USB, the jack or VIN" and `limits.note` now state only what F131 and F136 quote: a USB socket
  takes 4.8 to 5.5 V (F131, "Input voltage from USB connector") and the jack and VIN take 7 to
  12 V (F136). If the coordinator extends F136, the sentence "Use a USB socket, the barrel jack or
  the VIN pin" can come back.
- The COMMUNICATION printed labels come from the DUE_V02g design file's silk (TX0, RX0, TX1, RX1,
  TX2, RX3 beside 14 to 19) and disagree with the core (TX3, RX3, TX2, RX2, TX1, RX1). No source
  opened shows the silk of a board as sold. A maker photo, if one is found, would settle it; until
  then each of those pins' notes says what the board file prints and what the port is in code.
- `category` follows research notesForBuilder: DAC0 and DAC1 are `digital` with the `dac` tag
  (README's `analog` is for analog inputs), and CANRX and CANTX are `bus`. Recipe answer 4 does not
  settle pins on ADCH that are not analog inputs; flag it if the reading should differ.
- Careful warnings: every position in the chip's group 2 carries one for its lower current (recipe
  answer 6). That is the 28 code pins of F127 plus, from fix round 1, the six JTAG and DEBUG
  positions on PB28 to PB31 (TMS and TCK on both headers, TDI and TDO on CN2; F126, F127), 34 in
  all. TDO's warning gives 2 mA, the chip's figure for the TDO output (F124), the lower one. Each
  group 2 warning cites `{product-page}` for the 3 mA and `{sam3x-datasheet}` for the group (Tech
  Specs list no pins per group). With pins 0 and 1 (USB chip), 13 (L LED), 20 and 21 (pull-ups),
  AREF (not connected), the four RESET positions, and the power pins' "feeding power" warning on
  every +5V and +3V3 position, 48 of the 112 pins are Careful.
- The `cad-files` source in `board.json` links the hardware page, as the recipe says (the zip's
  `/static/HASH/` URL changes); `research.json` keeps the zip URL it was checked at.
- `eagle.py` prints pads only for through-hole and edge pads and gives pad-area boxes, so the two
  USB sockets, the jack, the buttons and the surface-mount pin-1 corners needed the helper that
  reuses the tool's placer (`scripts/outlines.py` in the scratch folder). An option in the tool to
  print outline boxes per layer and all pads would remove that step.
- The `chip-soic` builder cannot draw an 8-leg package under 4 mm long (IC1). Not blocking.
- The rendered mirror check and screenshots are for `board:check`, which this build did not run.
