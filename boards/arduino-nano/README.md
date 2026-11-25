# Arduino Nano: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact behind it (154 facts, all confirmed by the research's second pass). These notes record how
the geometry was read, what is an estimate, the licence of every maker file used, and what was
left out. `research.json` was not changed by this build.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative, as at the top of Arduino's full pinout poster), `z` across
it (`+z` is header J2, the left of the flat drawing; `-z` is header J1, the right). Shapes on the
top face stand on it; shapes with `face: "bottom"` hang from the underside at the same `x`, `z`.
`h` is height away from the face a part sits on.

## Maker files used for the model

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 to its own
new folder under the scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `A000005-cad-files.zip`: `A00005-cad-files/NanoV3.3.brd` (Eagle 7.7.0, 625103 bytes) and `NanoV3.3.sch` | Listed under Downloads on https://docs.arduino.cc/hardware/nano/ (downloaded from https://docs.arduino.cc/static/e3c4fe1f9bee7ec63df398422b3257f4/A000005-cad-files.zip, 197483 bytes, Last-Modified 05 Oct 2026, the same size the research recorded; the hash part of that URL changes when Arduino updates the file). The folder in the zip has one zero less than the SKU | Outline, holes, header pads, part positions and pads, footprint outlines (layers 21 and 51), silk text | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." (F133). Positions are used as facts, with attribution through the source list. |
| `A000005-full-pinout.pdf`, page 1 | https://docs.arduino.cc/resources/pinouts/A000005-full-pinout.pdf (235594 bytes, "Last update: 30/06/2021") | Rendered at 80 dpi for the mirror check | CC BY-SA 4.0 (licence box on the page, F135). Not copied. |

`A000005-altium.zip` holds the same design re-saved in Eagle 9.2.2 (research F137); the recipe
says to use the CAD zip, so it was not opened. Body sizes and heights come from the part makers'
datasheets named in the parts table (Microchip, Texas Instruments, Vishay, Bourns) and from
Arduino's datasheet drawing for the board thickness. None of those prints an open licence:
numbers only, with links.

## How positions were read

One command, from the repository root, with the `--top` value the recipe gives (USB socket on the
left in the Eagle file, at the top of the flat drawing):

```
python3 -I tools/positions/eagle.py <scratch>/downloads/2/NanoV3.3.brd --top left
```

The tool printed no warnings. Its frame matched the recipe's anchors exactly: outline
43.18 × 17.78 mm as four points (the file's four straight layer-20 wires, F126); holes at
(±20.32, ±7.62), 1.651 mm drill; J1 pad 1 (TX1) at site (17.78, -7.62) from Eagle (17.78, 7.62).
So site x is Eagle x and site z is minus Eagle y, as the recipe requires. The outline polygon and
the four holes in `board.json` are the tool's numbers unchanged. No scaling was needed: the Eagle
file is in millimetres.

The tool lists pads only for through-hole parts, and its part boxes are pad areas. One helper
script in the scratch folder (`scripts/pads.py`) imported `tools/positions/eagle.py` and
`frame.py` unchanged and called their own loader, placer and `Frame.point`, so no axis was
converted by hand. It printed every pad of IC1, IC2, IC3, D1, F1, SW1, J3, Y1 and the four LEDs,
and the box of each footprint's drawn outline (layer 21 top silk, layer 51 documentation). Pin 1
or the lead side of each part, used to set `rot`, was read from it.

A second script (`scripts/check.py`) recomputed every pin position from `board.json` with the
rule in design 18.4 and compared it with the tool's pads: all 36 match to 0.000 mm. It also
checked that every `sharedWith` and every part's `pins` agree both ways, that the pins sharing a
code (D11 and ICSP MOSI, D12 and ICSP MISO, D13 and ICSP SCK) have the same functions, tags and
buses, and that every `printed` value is the silk text nearest its pad (the only other nearest
texts are the `*` PWM marks over D3, D5, D6, D9, D10 and D11).

**Mirror check** (against page 1 of the full pinout, USB at the top, rendered today): USB socket
at the top end (x -18.2); J2 on the left (z +7.62) with D13 at the top and VIN, the square pad, at
the bottom; J1 on the right (z -7.62) with D12 at the top and D1/TX, the square pad, at the
bottom; the 2 × 3 ICSP header at the bottom end with pin 1 on the J2 side; the reset button just
below the middle, the main chip above it, the resonator to its right; the LEDs in a row near the
bottom end, L, PWR, RX and TX from left to right. All match the poster. This was checked on
coordinates; the rendered check is left to `board:check`, which this build did not run.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 43.18 × 17.78 mm | Eagle outline (tool) | Exact to the file |
| Thickness | 1.6 mm | Arduino's side view, datasheet p.11 (F130) | Printed dimension |
| Outline | Polygon, 4 points | Tool | Exact |
| Holes | (±20.32, ±7.62), all 1.651 mm | Tool | Exact; the drawing gives the same centres and Ø1.8 (conflict shown) |
| Mask colour | Teal `#0E7C86` | No Arduino text states the colour; the pinout drawing is teal (research leftOut) | Choice, not a sourced fact |
| Pad colour | Tinned `#C3CBD8` | No source states the pad finish | **Estimate** |

## Headers

| Header | Eagle element | Style | Origin (pin 1) | Direction | Pin 1 is |
|---|---|---|---|---|---|
| `j1` | J1, `HEAD15-NOSS`, value `XXXX_STRIPNANO` | `male-down` | (17.78, -7.62) | step -1 along x | D1/TX, at the end away from the USB socket |
| `j2` | J2, `HEAD15-NOSS`, value `XXXX_STRIPNANO` | `male-down` | (17.78, 7.62) | step -1 along x | VIN, at the end away from the USB socket |
| `icsp` | J4, `2X03`, silk `ICSP` | `male-up`, 2 rows, zigzag | (20.218, 2.54) | step -1 along z, second row at -x | MISO; pins 1, 3 and 5 are the row nearer the board end |

Pins are in the board file's pad order (pad 1 is pin 1), not the datasheet's table order. The
header pads and their nets were checked in the research (F21, F26, F31) and the tool's pad
positions agree. The J1 and J2 rows are sold fitted, pointing down, with a 2.5 mm plastic spacer,
and the ICSP pins stand up (datasheet side view, F130, F131). The data format has no header
height field, so the spacer and the 18.6 mm overall height are not in `board.json`.

**Printed labels.** From the silk text on layer 21 (there is no bottom silk text), matched to the
nearest pad: `TX1`, `RX0`, `RST` (both RESET pads), `5V`, `REF` and `3V3` differ from the pin
table's names and are set as `printed`. The `D2` to `D13`, `A0` to `A7`, `GND` and `VIN` labels
print the same as their names, so `printed` is left out. The ICSP header has only `ICSP` and a
`1` beside pad 1. The `*` PWM marks go in no field (recipe answer 3); the `pwm` tags come from
`digitalPinHasPWM` (3, 5, 6, 9, 10, 11). Logo and wordmark texts (`ARDUINO.CC`, `ARDUINO`,
`NANO`) are left out (recipe decision).

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning. "Tool" means
`eagle.py`'s part centre (the pad area's centre). Every value marked **estimate** has no source.

| Part | Designator | Centre | w × d × h, rot, face | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` ATmega328P (`chip-leaded`) | IC3, 328P-MUR, `VQFN32`, R225 | -6.096, 0.051 | 9.0 × 9.0 × 1.2, rot 180, top | Centre: tool, which is also the element origin and the thermal pad's centre. The footprint is turned 45 degrees (R225); `rot` takes right angles only, so the chip is drawn square to the board (recipe answer 2). Pad 1 of the board file's footprint is at (-3.126, -0.444), the first pad after the diamond's +x corner, on the -z side of it, so the drawn pin-1 corner is (+x, -z): `rot` 180 puts the builder's (-x, +z) mark there. No source places pin 1 of the leaded chip in Arduino's drawing, so the board file's pad 1 sets it. Size: Microchip's 32A TQFP, p.636 (F104): 9.00 BSC across the legs, 7.00 BSC body, 1.20 mm at most; the `chip-leaded` builder takes `w` and `d` across the legs and draws a 7.0 mm body with 1.0 mm legs. See "Main chip shape" below | Position exact; size exact to the TQFP datasheet; the package itself follows the recipe decision, not the board file |
| `usb-chip` FT232RL (`chip-soic`) | IC1, FT232RL, `SSOP28`, MR0 | -11.21, 0.025 | 9.91 × 8.07 × 1.8, rot 180, bottom | Centre: tool (the pad rows' centre; the layer-51 outline's centre is (-11.176, -0.038)). Pad 1 is at (-6.985, 3.581), the +x end of the +z row seen from above. On the underside the builder's (-x, +z) pin-1 corner flips to (-x, -z), and `rot` 180 turns it to (+x, +z). `w` 9.91 is the footprint's layer-51 outline, a drawing, not a maker figure. `d` (across the legs) 8.07 is chosen so the drawn body is the outline's 5.97 mm wide (the builder takes legs of 1.05 mm each side). FTDI's datasheet is barred by the recipe | Position exact. **w, d and h 1.8 are estimates** |
| `usb` Mini-B socket (`usb-mini`, overhang) | J3, deviceset `0219_14850`, no part number, R90 | -18.212, 0.0 | 10.41 × 7.6 × 4.0, rot 180, top | x and `w`: the footprint's layer-51 outline as placed by the tool's frame, x -23.419 to -13.005, 1.83 mm past the board edge at -21.59 (F111). z: tool (the signal pads are centred on z 0). The outline is 11.30 mm wide because it takes in the shell's four solder pads (6 to 9, centres at z ±4.318), so `d` 7.6, a little inside those pad centres, is an estimate of the shell. The opening faces -x (tool `asSocket` rot 180) | Position ±0.3 mm. **w from the documentation outline, an estimate of the body; d 7.6 and h 4.0 are estimates** |
| `reset-button` (`button`) | SW1, IT-1185AP1C-160G-G, `SMD_157SW`, R270 | 2.921, -0.032 | 3.99 × 2.54 × 2.0, rot 90, top | Centre: tool. Pads at z -2.032 and 1.968, so the legs run along z; the builder puts legs at its ±x ends, so `rot` 90. Body from the footprint's layer-51 rectangle (3.988 along z, 2.54 along x). No maker datasheet was found for this part number (research leftOut) | Position exact. **Body size and height 2.0 are estimates** |
| `regulator` (`regulator`) | IC2, LM1117IMPX-5.0, `LINEAR_SOT223`, MR270 | 11.557, 2.413 | 7.0 × 6.5 × 1.8, rot 0, bottom | Centre: the layer-51 outline's centre, which is also the midpoint between the lead pads (x 14.656) and the tab pad (x 8.458); the tool's pad-box centre is (11.566, 2.413). Leads face +x, so `rot` 0 (the turn-over keeps x). 6.7 to 7.3 mm over leads and tab (7.0, the middle), 6.50 mm body, 1.8 mm at most: TI DCY0004A, p.1, p.25 and p.44 (F109) | Exact to the datasheet's range |
| `usb-diode` (`diode`) | D1, SS1P3L, `DO220AAL`, MR90 | 6.985, -3.429 | 3.85 × 2.03 × 1.15, rot 90, bottom | Centre: the footprint's silk outline (layer 21), which is also the element origin; tool (6.985, -3.428). The cathode pad P$1 is on the +5V net (F80, the schematic's K, F79) at z -2.729, toward +z, so the band faces +z: `rot` 90. Vishay SMP outline p.4 (F116): 3.70 to 4.00 mm with leads (3.85), body 1.88 to 2.18 wide (2.03), 0.85 to 1.15 high (the maximum) | Exact to the datasheet's range |
| `usb-fuse` (`fuse`) | F1, MFFSMF050, `0603-1608X90N`, MR180 | -19.507, 4.394 | 1.65 × 0.85 × 1.0, bottom | Centre: tool (pads along x). Bourns MF-FSMF050X, p.2 (F118): middle of 1.45 to 1.85 and 0.65 to 1.05 mm, and the 1.00 mm maximum height | Exact to the datasheet's range |
| `resonator` (`crystal-smd`) | Y1, CSTCE16M0V53-R0 16MHz, `RESONATOR`, R315 | -0.737, -4.316 | 2.8 × 1.6 × 1.0, rot 90, top | Centre: tool (also pad 2). Fitted at 315 degrees and drawn square to the board. Both right-angle choices are 45 degrees from the real turn; `rot` 90 (long side along z) is used because with `rot` 0 its drawn body overlaps the corner of the 9 mm main chip (x -2.137 against the chip's -1.596). With `rot` 90 it spans x -1.537 to 0.063, z -5.716 to -2.916, 0.06 mm clear of the chip. Size from the footprint's layer-51 outline (2.8 × 1.6 in the package). Murata's datasheet was not opened (research leftOut) | Position exact. **Size and height are estimates** |
| `led-tx`, `led-rx`, `led-pwr`, `led-l` (`led`) | TX, RX, PWR, L, `CHIPLED_0805` | (7.366, -4.572), (7.366, -1.524), (7.366, 1.524), (7.366, 4.572) | 2.0 × 1.25 × 0.8 each, top | Tool centres; pads along x. Size from the footprint's layer-51 outline. Kingbright's datasheets were not opened (research leftOut) | Position exact. **Size and height are estimates** |

### Every estimate, in one list

1. Pad colour (tinned); mask colour chosen from the pinout drawing.
2. FT232RL (IC1): length 9.91 mm (the board file's drawn outline, not a maker figure), 8.07 mm
   across the legs, height 1.8 mm.
3. Mini-B socket (J3): length 10.41 mm (the board file's drawn outline), width 7.6 mm, height
   4.0 mm.
4. Reset button (SW1): 3.99 × 2.54 mm (the board file's drawn outline), height 2.0 mm.
5. Resonator (Y1): 2.8 × 1.6 mm (the board file's drawn outline), height 1.0 mm.
6. The four LEDs: 2.0 × 1.25 mm (the board file's drawn outline), height 0.8 mm.

No pin position is estimated. The board's 1.6 mm thickness is Arduino's printed dimension, not an
estimate. The page's `modelNote` names items 2 to 6 in words.

### Main chip shape

The board file places IC3 as 328P-MUR on a 5 × 5 mm VQFN footprint (F98, F99); the datasheet's
power tree also names ATMEGA328P-32MUR (F100); Arduino's 2020 drawing shows a leaded chip (F101),
and the second pass read its marking, uncertainly, as "MEGA328P AU 1228" (AU is the TQFP).
This page draws `chip-leaded`, 9.0 × 9.0 × 1.2 mm (Microchip 32A, F104), at the board file's
position, and shows the board file's VQFN in the conflict "Main chip package". That follows the
recipe's Nano decision ("`chip-leaded` (the TQFP in Arduino's datasheet drawing) at the board
file's position"), the recipe's shapes table ("`chip` ... not the Nano MCU"), recipe answer 2
("Draw `chip-leaded` square to the board") and research conflict 0 ("The page follows the recipe
decision"). The first build had drawn the VQFN under the README's general settled rule; fix
round 1 changed it on the reviewer's finding. Fix round 2's reviewer again found the two rules in
conflict and left the ruling to the coordinator, so the data is unchanged. See Notes for the
coordinator.

### Turned parts

IC3 is fitted at 225 degrees and Y1 at 315 degrees (F98, F114). Both are drawn square to the board
(README "Turns", recipe answer 2), and the `modelNote` says so. Y1 is drawn with its long side
along z so that it clears the 9 mm chip (parts table).

### Shapes

No part uses `box`. Shapes follow the recipe's table: `chip-leaded` for the ATmega328P (recipe
decision, see above),
`chip-soic` for the SSOP-28 FT232RL, `regulator` for the SOT-223, `diode` for the SS1P3L, `fuse`
for F1, `crystal-smd` for the CSTCE resonator ("nearest shape; it is a resonator, not a
crystal"), `usb-mini`, `button` and `led`.

Shape note for IC1: the `chip-soic` builder draws legs at 1.27 mm, so the 28-pin SSOP (0.65 mm
pitch in the footprint) shows eight legs a side. The data gives its size; the leg count is a
builder limitation.

Not modelled: the resistor arrays RP1 and RP2, the tantalum capacitors C2 and C5, the 0603
capacitors C1, C3, C4 and C6 to C9 (all on the underside), the test points D+ and D- and the
fiducials U$4, U$5, U$53 and U$54 (all valued DNP), and FRAME1 (DNP). F1 is modelled although the
recipe's underside list omits it, because it is a part a person asks about and the power
watch-out names it.

## Left out

From `research.json` (no allowed source):

- That the board has no radio: no Arduino document says so in words.
- Absolute maximum VIN for the board: Arduino states none. The row says "Not specified by
  Arduino" and gives the LM1117's 20 V in its note as the regulator's own rating.
- Maximum voltage at the USB socket: the power tree gives only "V USB RANGE 5V". The row gives
  5 V typical with a note.
- Total current through all I/O pins, and current limits for AREF and RESET: not specified by
  Arduino. The total has a row with "Not specified by Arduino" and the chip's 200 mA in its note.
- Power consumption: the datasheet's rows read "TBC mW".
- FT232RL ratings (3V3OUT current, absolute maximums) and its body size and height: FTDI's
  datasheet is barred by the recipe. The 50 mA on 3V3 comes from the pinout and the power tree.
- Body sizes and heights with no maker datasheet opened: resonator, reset button, Mini-B socket,
  LEDs, C2 and C5, the ICSP header and the J1 and J2 strips above the board (estimates above,
  where the part is drawn).
- Differences between Nano hardware revisions: Arduino publishes only NanoV3.3.
- Which bootloader a given board carries, and so which IDE Processor choice it needs. The page
  lists both choices (F20) without saying which to pick.
- What the auto-reset does in use, and how the fuse behaves after a trip, in words. The wiring is
  on the page (DTR# through C4 to RESET; F1 between VBUS and the board).
- Pins read at reset: none named for this board. Pins driven at reset are on the page (D13).
- Weight 7 g (Tech Specs only).
- Board colour (see Board).
- What D1 protects against in words. The page says where it sits and that the schematic titles
  the block +5V AUTO SELECTOR.

Added while building:

- The header spacer (2.5 mm) and the 18.6 mm overall height: sourced (F130), but the format has
  no header height field.
- How many times the bootloader flashes the L LED (three with Optiboot, the IDE's "ATmega328P"
  choice, F145; once with the old bootloader, F148) and that Optiboot skips straight to the sketch
  after power-on while the old bootloader runs on every start (F144, F147, F148). The page says
  only that the bootloader flashes the LED when the reset button is pressed, which holds for both.
- The time from the reset button to the sketch, about 1.4 s with Optiboot: worked out from the
  code (F153), not stated in it. The page says "before your sketch starts".
- That the D0 and D1 pins are set up by the bootloader's UART before the sketch starts (F153): the
  watch-out says every pin floats until "the bootloader or your sketch" sets it, as F152 does.
- The per-port current sums (150 mA sourced, 100 mA sunk per group, alsoWorthKnowing): not on the
  page; the limits give the 200 mA through VCC and GND.
- Pin-change interrupts on every port pin (alsoWorthKnowing): the PCINT names are in each pin's
  functions, and the `interrupt` tag is on pins 2 and 3 only, as `attachInterrupt()` allows.
- That the IDE's ATmega168 menu choice is for older Nanos with that chip (alsoWorthKnowing): the
  page names the choice (F20) but says only that the other two are for this board's chip.
- The regulator's current at a given VIN (about 0.8 A at 7 V, 0.4 A at 9 V and 0.23 A at 12 V,
  or 0.37, 0.18 and 0.1 A with the least copper): the research worked these out from TI's
  thermal figures (F151), and no source prints them (README rule 2; fix round 1, finding 3). The
  page keeps what TI states: the regulator turns about (VIN − 5 V) × current into heat and has a
  thermal shutdown.
- The datasheet's "(pin 30)" and "(pin 27)" numbering beside its VIN and 5 V lines: the input
  voltage conflict gives the datasheet's 7 to 15 V without the pin number.
- Whether the 3V3 pin has power on VIN power alone: no fact says so.
- The ATmega328P's own RESET rating, −0.5 to 13 V (F94, p.308): removed from the absolute
  maximum table in fix round 2. It is the bare chip's figure, and on this board RESET is also
  wired to the board's 5 V through a 1 kΩ pull-up (RP1D), to the USB chip's DTR# through C4 and to the
  reset button (F72), so no source gives a limit for the board's RST pins. The Uno page has no
  RESET row either. The signal-pin watch-out still says the chip's −0.5 to 5.5 V applies to every
  pin "except RESET", as Microchip words it.

## Conflicts between sources not shown on the page

The page shows nineteen of the twenty-two in `research.json`, plus one built from research facts
in fix round 1: "Current from the 5V pin" (F139 the guide's 0.8 A from the regulators or the connected source; F79 and F97 the USB
fuse that holds 500 mA; F90 a computer's USB port usually 500 mA), which reconciles the two 5V
rows in the drive table. Not shown:

- The datasheet's "(pin 30)" and "(pin 27)" numbering (research conflict 4). The page's "Input
  voltage" conflict gives the datasheet's 7 to 15 V without the pin number (see "Left out").
- The PWM mark: the silk marks PWM with `*` and the poster with `~`; both mark the same six pins
  as the core (research conflict 16).
- The docs-content licence file names CC BY 4.0 in words but links CC BY-SA 4.0 (research
  conflict 19); nothing from docs-content is copied.
- The RX LED's part number is spelled KTP-2012SURCK in the `.sch` and KPT-2012SURCK in the power
  tree (inside research conflict 10); the page gives no LED part numbers.

## Notes for the coordinator

- **Main chip shape: two settled rules still disagree.** The recipe's decision "Nano main chip:
  `chip-leaded` (the TQFP in Arduino's datasheet drawing) at the board file's position" and the
  README's settled rule "The package drawn is the footprint the board file places ... (a TQFP
  where the board file places a QFN), draw the board file's" point opposite ways for this exact
  case. Fix round 1 follows the recipe (board-specific decision, answer 2, the research file, and
  the drawing a beginner compares with): `chip-leaded` 9.0 × 9.0 × 1.2 mm, same centre and
  `rot` 180, resonator turned to `rot` 90. To go back to the README rule: `chip` 5.0 × 5.0 × 1.0
  (F103), resonator `rot` 0, the last sentence of the "Main chip package" conflict ("This page
  draws the board file's VQFN."), the last sentence of the `mcu` body, the `modelNote`, and
  research conflict 0's last sentence. Either way, one of the two rules wants a line saying the
  other gives way for the Nano. Still open after fix round 2 (finding 2). A suggested line for
  the README's settled rule, if the recipe is to win: "A category recipe's decision for a named
  board (the Nano's `chip-leaded`) overrides this rule; the board file's package then goes in
  the conflicts."
- **Shared pins without a warning (fix round 2, finding 6).** README §4 says a note must not
  repeat the warning, and the settled rule requires the note "Same pin as <other name>.". The
  warnings "Wired to MOSI on the ICSP header, so anything on either one is on both" said the same
  thing, so they are gone: D11, D12, ICSP MISO and ICSP MOSI now have no warning (their only
  catch was the shared pin), and D13 and ICSP SCK keep their L LED and bootloader warning without
  the shared-pin sentence. The published Uno page still has those warnings (D11, D12, D13, SDA,
  SCL, A4, A5 and its ICSP pins), so the two Arduino pages now differ. If the coordinator rules
  that a shared pin is Careful, restore the six sentences and add a line to README §4 saying
  the warning may repeat the shared-pin note. The removed text: D11 and D12 "Wired to MOSI (MISO)
  on the ICSP header, so anything on either one is on both. {cad-files}"; ICSP MOSI and MISO
  "Wired to D11 (D12), so anything on either one is on both. {cad-files}"; D13 and ICSP SCK, as
  their second sentence, "It is also wired to SCK on the ICSP header (to D13), so anything on
  either one is on both. {cad-files}".
- **A4 and A5 are now Careful (fix round 2, finding 3):** "I2C needs pull-up resistors. The
  board has none on this pin." (F140, F141), so the page's Careful filter lights them. The note
  keeps the digital pin number and that `Wire.begin()` turns on the chip's own pull-up (F142,
  F143). No watch-out was added: the page already has six, the most README §4 allows.
- **Glosses with no research fact behind them** (fix round 1, finding 11): "ICSP (in-circuit
  serial programming: programming the chip while it is on the board)" in `pinIntro` and the
  features, and "a type of diode (a part that lets current flow one way only)" for the Schottky
  rectifier, worded as the published Pico page words it. They explain words, like the page's
  existing EEPROM gloss, and add no fact about the board. The bootloader gloss ("the program that
  waits for a new sketch after a reset") rests on F153 (`optiboot-c`).
- The `cad-files` source in `board.json` links the hardware page, as the recipe says (the zip's
  `/static/HASH/` URL changes); `research.json` keeps the zip URL it was checked at.
- `research.json`'s builder note says `tools/positions/` did not exist on 2026-11-24. It does now;
  `eagle.py` read the file with no warnings and matched every anchor.
- The `chip-soic` builder cannot draw a 0.65 mm pitch SSOP's 14 legs a side (IC1). Not blocking.
- `checkedOn` is 2026-11-24, the research date. Only the CAD zip and the full pinout were fetched
  again on 2026-11-25, for geometry and the mirror check; both were the sizes the research
  recorded.

## Fix round 1 (2026-11-25)

What changed in `board.json`, one line per reviewer finding:

1. Main chip: `chip` 5.0 × 5.0 × 1.0 became `chip-leaded` 9.0 × 9.0 × 1.2 (F104) at the same
   centre and `rot` 180; resonator `rot` 0 became 90; the "Main chip package" conflict, the `mcu`
   body and the `modelNote` now say the page draws the leaded chip at the board file's position.
2. Resonator text: its outer pads go to "the ATmega328P's two clock pins (the chip's own pins 7
   and 8, not D7 and D8)" (F114; D7 and D8 are J1 pads 10 and 11, F21).
3. Regulator: the worked figures (0.8, 0.4, 0.23 A) are gone from the drive row and the
   regulator part; both now say only what TI states (F151 quote). Listed under "Left out".
4. "Pin tables in the datasheet" conflict: the numbering is credited to the board file and the
   schematic only; the full pinout backs only "D13 beside 3V3".
5. 5V drive rows: the USB row no longer says "Not specified by Arduino"; it says the guide's one
   figure covers every supply, then gives the fuse and the USB port. The 0.8 A row's note says
   the fuse and port hold less on USB. New conflict "Current from the 5V pin".
6. D13 and ICSP SCK warnings, the D13 watch-out and the L LED body now cite `optiboot-pin-defs`,
   `atmegaboot-makefile` and `pins-arduino-h` on the bootloader sentence, and both warnings say
   the pin is wired to the other (as D11, D12 and the Uno's D13 do).
7. Features: "Three Processor choices in the IDE: ATmega328P and ATmega328P (Old Bootloader) for
   this board's chip, both leaving 30720 bytes for sketches, and ATmega168" (F20).
8. `modelNote` names the USB chip's length among the estimates.
9. USB chip summary cut to one sentence; the serial-ref sentence moved to its first body line.
10. `analogWrite()` in backticks in the "PWM pins in use at once" conflict.
11. Glosses: ICSP in `pinIntro` and the features, bootloader in the D13 warning and the D13
    watch-out, Schottky in the USB diode's body.

`board:validate` prints OK; `scripts/check.py` again matches all 36 pins to the tool's pads
(worst error 0.000 mm), and no two top-face shapes overlap.

## Fix round 2 (2026-11-25)

No geometry, part, size or estimate changed. What changed, one line per reviewer finding:

1. Absolute maximum: the "Voltage on RESET" row (−0.5 to 13 V) is gone, as on the Uno page. It
   was the bare chip's rating, and the board's RESET also has the 1 kΩ pull-up, C4 to DTR# and the
   button (F72). Listed under "Left out".
2. Main chip shape: unchanged; the ruling is the coordinator's (Notes for the coordinator, with a
   suggested line for the README).
3. A4 and A5: new Careful warning "I2C needs pull-up resistors. {wire-ref} The board has none on
   this pin. {cad-files}"; the note now gives the digital pin number and that `Wire.begin()`
   turns on the chip's own pull-up (`wire-cpp`, `wire-twi-c` added to the pins' sources).
4. PWR LED summary: "Green, printed PWR.", worded like the TX, RX and L LEDs, since TX is green
   too.
5. One name per thing: the USB connector is "Mini-B USB socket" everywhere (the part name, the
   board summary, `pinIntro`, the power watch-out, a recommended-limits parameter, the limits
   note, the features, the USB chip and USB fuse text, two conflicts and the `modelNote`); the
   supply is "the board's 5 V" everywhere (the USB diode's body and the "Path of USB power"
   conflict said "the 5 V rail").
6. Shared pins: the shared-pin sentence is out of every warning; D11, D12, ICSP MISO and ICSP
   MOSI have no warning left, D13 and ICSP SCK keep the LED and bootloader sentences. Their notes
   ("Same pin as ...") are unchanged. The Uno page differs (Notes for the coordinator).
7. This README: the "Conflicts between sources not shown on the page" opening no longer says the
   input voltage conflict takes in the pin 30 note; the pin 30 line says the page gives the 7 to
   15 V without the pin number.

`board:validate` prints OK (pins 36, headers 3, parts 12, shapes 12, sources 30, watch-outs 6,
limit rows 13); `scripts/check.py` matches all 36 pins to the tool's pads, and the pins sharing a
code still have the same functions, tags and buses.
