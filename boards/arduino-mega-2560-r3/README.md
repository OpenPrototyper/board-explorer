# Arduino Mega 2560 Rev3: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact behind it (181 facts: F1 to F179 confirmed by a second pass on 2026-11-24; F180 and F181
added by this build in fix round 1 on 2026-11-25, see below, and not yet checked by a second
reader). These notes record how the geometry was read, what is an estimate, the licence of every
maker file used, and what was left out. No existing fact in `research.json` was changed; fix round
2 added one source entry to it (`servo-cpp`, below) and no fact.

## Fix round 2 (2026-11-25)

What changed after the second review, finding by finding:

1. The note on the absolute-maximum row "Voltage at VIN" no longer says Arduino gives the barrel
   jack no maximum. That was wrong: the datasheet gives the jack and the VIN pad one row, 7 to
   12 V (F107), and the full pinout labels the jack 6 to 20 V (F109). The note now ends with "No
   Arduino document gives a separate absolute maximum" (`research.json` leftOut 1). Fix round 1
   item 3 and the matching "Left out" bullet below are corrected.
2. The "Board size" conflict now says the datasheet's 99 mm measures the shorter part of the board
   (the far end is stepped, so the board is 101.6 mm long only beside the step, F151), not the
   narrower part.
3. The Servo library's code now has two links. `servo-library-code` still links
   `src/avr/ServoTimers.h`, which holds the order the library takes its timers in (timer 5 first,
   F171). A new key, `servo-cpp`, links `src/avr/Servo.cpp`, which holds `attach()` starting timer 5
   through `initISR()`, which sets `TCCR5A = 0` (lines 247-249 and 173-180, F171), and `detach()`
   with `finISR()` (lines 255-262 and 184-208, F180). The PWM footnote and the "Servo and PWM on pins 44 to 46" conflict cite both for "takes
   timer 5 ... and switches it out of PWM mode"; the footnote cites only `servo-cpp` for what
   `detach()` does; pins 44 to 46 list both. Servo.cpp, ServoTimers.h and Servo.h were downloaded
   again on 2026-11-25, each into its own empty scratch folder (10791, 2174 and 5528 bytes, the
   sizes the research recorded); Servo.cpp matched the fix round 1 download byte for byte. The
   `servo-cpp` entry was added to `research.json` sources after `servo-library-code`, because the
   validator requires every page key there. F171 and F180 still name `servo-library-code` as their
   source, as the researcher and fix round 1 wrote them.

## Fix round 1 (2026-11-25)

What changed after the review, finding by finding:

1. The absolute-maximum row "Voltage on RESET", −0.5 to 13 V, is gone. That figure is Microchip's
   rating for the chip's own RESET pin (F114); on this board diode D3 joins the RESET line to the
   5 V rail (F97), so it is not a limit for the board's RESET pins. See "Left out".
2. The PWM footnote now says PWM on pins 44 to 46 stops from the first `attach()` and stays off
   until the board is reset. Two facts were added to `research.json` for it, each quoted from a
   file downloaded on 2026-11-25 into its own empty scratch folder:
   - F180, `servo-library-code`: Servo.cpp lines 255-262 (`detach()` calls `finISR()` once no
     servo is left on the timer) and 184-208 (`finISR()` changes the timer only under
     `#if defined WIRING`; the Arduino branch is `(void) timer;`). The file was 10791 bytes, the
     size the research recorded.
   - F181, new source `wiring-analog-c` (ArduinoCore-avr `cores/arduino/wiring_analog.c`,
     7637 bytes, LGPL 2.1 or later): `analogWrite()` on TIMER5A, TIMER5B and TIMER5C sets only
     the compare-output bit and the duty value (lines 252-272), and no WGM (waveform mode) bit
     appears anywhere in the file, so it does not put timer 5 back into PWM mode. Start-up sets
     that mode (F172, `wiring-c`), which is why the footnote says "until the board is reset".
   The new source is in `board.json`'s source list after `wiring-c`.
3. The absolute-maximum VIN row is now "Voltage at VIN", because its 12 V comes from the power
   guide's VIN table (F169). This round also added a sentence to its note saying Arduino gives the
   barrel jack no maximum; that sentence was wrong and fix round 2 removed it.
4. `filters.shape` is empty: no research fact says the board takes Uno shields. See "Left out".
5. The 5V pin's 750 mA drive note now says the power tree gives it for an SPX1117M3-L-5-0/TR, a
   regulator part this board does not carry (the board file fits an LD1117S50CTR, F103).
6. ICSP1's MISO, SCK and MOSI now list Arduino's names from its ICSP1 table first (CIPO, SCK,
   COPI, F79), then the port, then Microchip's programming name (PDO, SCLK, PDI, F81). The
   `PCINT[n]` entries are removed: Arduino's ICSP1 table has none, and Microchip writes them
   PCINT1 to PCINT3.
7. `analog-in` on A0 to A15: unchanged, left for the coordinator (see notes).
8. The "5 V regulator part number" conflict now also names the LM1117IMPX-5.0 in the `.sch`
   deviceset description (line 1438, checked again in the downloaded file).
9. Every part summary is one sentence. The second sentences of the USB chip, USB fuse, jack
   diode, L, TX and RX LED summaries moved into their `body` or were joined into one sentence.
10. The conflicts section below names research entries by topic instead of by number.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative, as at the top of Arduino's full pinout poster), `z` across
it (`+z` is the POWER and analog side, the left of the flat drawing; `-z` is the digital side).
Shapes stand on the top face; `h` is height above it. Every part drawn is on the top face.

## Maker files used for the model

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 into its own
empty folder under the build scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `A000067-cad-files.zip`: `MEGA2560_Rev3e.brd` (Eagle 9.3.0, 846199 bytes) and `MEGA2560_Rev3e.sch` (1265605 bytes) | Listed under Downloads on https://docs.arduino.cc/hardware/mega-2560/ (downloaded from https://docs.arduino.cc/static/00ab83283ad8f7aae17832d0fe1b1d51/A000067-cad-files.zip, 240829 bytes, Last-Modified 07 Sep 2026, the same size and date the research recorded; the hash part of that URL changes when Arduino updates the file) | Outline, holes, header pads and their nets, part positions, footprint outlines, silk text | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Positions are used as facts, with attribution through the source list. |
| `A000067-full-pinout.pdf`, pages 1 and 3 | https://docs.arduino.cc/resources/pinouts/A000067-full-pinout.pdf (455940 bytes, "Last update: 16/12/2020") | Rendered at 80 dpi for the mirror check | CC BY-SA 4.0 (licence box on every page). Not copied. |
| `page-data.json` of the hardware page | https://docs.arduino.cc/page-data/hardware/mega-2560/page-data.json (240883 bytes) | Only to confirm the CAD zip's current URL | Arduino documentation; nothing copied. |

Body sizes and heights come from the part makers' datasheets named in the parts table below
(Microchip, Texas Instruments, Bourns), all opened by the researcher on 2026-11-24 and quoted in
`research.json`. None prints an open licence: numbers only, with links.

## How positions were read

One command, from the repository root, with the `--top` value the recipe gives (USB end at the
top):

```
python3 -I tools/positions/eagle.py <scratch>/MEGA2560_Rev3e.brd --top left
```

The tool printed no warnings. Its frame matched every anchor in the recipe: outline
101.6 × 53.34 mm; XIO pad 1 at site (43.206, -24.143) from Eagle (43.206, 24.143); IC3 at site
(0.026, -1.689) from Eagle (0.026, 1.689); hole at site (45.746, 24.117) from Eagle
(45.746, -24.117). So site x is Eagle x and site z is minus Eagle y, as the recipe requires. The
outline came out as 27 points: the three 1 mm arcs as 15 degree chords (two at the USB end, one at
the far end) and the stepped, chamfered far end, so `outline` is the tool's polygon unchanged.
No scaling was needed: the Eagle file is in millimetres. The tool found six holes, all 3.2 mm; the
USB socket's two 2.2 mm shield-tab holes are pads of that part, not mounting holes, and are not in
the list.

Header origins are the tool's pad 1 positions. The tool lists pads only for through-hole parts and
its part boxes are pad areas, so a helper script in the scratch folder imported
`tools/positions/eagle.py` and `frame.py` unchanged and called their own `placer` and
`Frame.point` (no axis converted by hand) to print:

- every pad of every part, surface pads included. Pin 1 of IC3, IC4, IC6, IC7 and T1, the lead
  side of IC1, the cathode of D1 and the minus pads of PC1 and PC2 were read from it, to set `rot`;
- the box of each footprint's drawn outline (top silk, layer 21, and documentation, layer 51). The
  USB-B socket and the barrel jack hang over the board edge and their pads sit well behind their
  bodies, so their centres and `w` × `d` come from these outlines, not from the pad box.

The script that writes `board.json` reads every number for the outline, holes, header origins and
part centres from those two outputs. It also recomputed every pin position from the header data
with the rule in design 18.4 and compared it with the tool's pads: all 98 match to 0.001 mm.

A third scratch script read each header pad's net straight from the `.brd` signals (contactrefs).
Every one matches the pin list: POWER 1 to 8 no net, +5V, RESET, +3V3, +5V, GND, GND, VIN; ADCL
ADC0 to ADC7; ADCH ADC8 to ADC15; JP6 SCL, SDA, AREF, GND, PB7, PB6, PB5, PB4, PH6, PH5; PWML PE0,
PE1, PE4, PE5, PG5, PE3, PH3, PH4; COMMUNICATION SCL, SDA, RXD1, TXD1, RXD2, TXD2, RXD3, TXD3; XIO
+5V, +5V, PA0 to PA7, PC7 to PC0, PD7, PG2, PG1, PG0, PL7 to PL0, PB3 to PB0, GND, GND; ICSP PB3,
+5V, PB1, PB2, RESET, GND; ICSP1 MISO2, +5V, SCK2, MOSI2, RESET2, GND.

**Mirror check** (against page 1 of the full pinout, USB at the top, and page 3 for XIO): a scratch
drawing of `board.json` in the flat drawing's frame (`-x` up, `+z` left) puts the USB socket top
right (z -11.44), the barrel jack top left (z +18.86), the reset button right of the USB socket,
POWER and the analog headers on the left with NC and A0 at their top ends, JP6 at the top of the
right side with D21 (SCL) first, PWML below it with D0 at its lower end, COMMUNICATION with D21 at
the bottom, and XIO across the far end with its two +5V pads on the digital side and the odd
numbers (D23 to D53) on the board-edge row. ICSP sits below the main chip and ICSP1 beside the USB
socket. All match the poster. This was checked on coordinates and the scratch drawing; the rendered
check is left to `board:check`, which this build did not run.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 101.6 × 53.34 mm | Eagle outline (tool) | Exact to the file |
| Thickness | 1.6 mm | No source gives it (`research.json` leftOut) | **Estimate** (settled rule) |
| Outline | Polygon, 27 points | Tool | Exact; arcs as 15 degree chords |
| Holes | (45.746, 24.117), (-35.534, -24.143), (39.396, -24.143), (-36.804, 24.117), (15.266, -8.903), (15.266, 19.037), all 3.2 mm | Tool | Exact |
| Mask colour | Teal `#0E7C86` | No Arduino text states the colour; the pinout drawing is teal (`research.json` notesForBuilder) | Choice, not a sourced fact |
| Pad colour | Tinned `#C3CBD8` | No source states the pad finish | **Estimate** |

`filters.shape` is empty (`[]`): no research fact says the board takes Uno shields (see "Left out"
and the notes for the coordinator).

## Headers

| Header | Eagle element | Style | Origin (pin 1) | Direction | Pin 1 is |
|---|---|---|---|---|---|
| `power` | POWER, 1x08 | `female-up` | (-22.834, 24.117) | step +1 along x | NC, at the USB end |
| `adcl` | ADCL, 1x08 | `female-up` | (0.026, 24.117) | step +1 along x | A0 |
| `adch` | ADCH, 1x08 | `female-up` | (22.886, 24.117) | step +1 along x | A8 |
| `jp6` | JP6, 1x10 | `female-up` | (-31.978, -24.143) | step +1 along x | D21 (SCL), at the USB end |
| `pwml` | PWML, 1x08, R180 | `female-up` | (12.726, -24.143) | step -1 along x | D0, at the end away from the USB |
| `communication` | COMMUNICATION, 1x08, R180 | `female-up` | (35.586, -24.143) | step -1 along x | D21 (SCL), at the end away from the USB |
| `xio` | XIO, 2x18, R270, value `18x2F-H8.5` | `female-up`, 2 rows, zigzag | (43.206, -24.143) | step +1 along z, second row at +x (the board edge) | +5V; pad 2 (+5V) is across from it at the edge |
| `icsp` | ICSP, 2x03, R270 | `male-up`, 2 rows, zigzag | (12.853, -3.823) | step +1 along z, second row at +x | MISO (D50) |
| `icsp1` | ICSP1, 2x03, R180 | `male-up`, 2 rows, zigzag | (-29.946, -20.841) | step -1 along x, second row at +z | MISO of the ATmega16U2 |

Pins are in the board file's pad order (pad 1 is pin 1), not the datasheet's merged 24-pin and
26-pin connector tables. The gaps between headers (JP6 pad 10 to PWML pad 8 is 4.064 mm; PWML to
COMMUNICATION, POWER to ADCL and ADCL to ADCH are 5.08 mm, F67) come out of the separate origins.
XIO numbers its pads in zigzag order across its two rows (odd pads on the inner row, even pads on
the edge row), so `order: "zigzag"` with the second row toward +x. The shield headers and XIO are
8.5 mm female headers (F84); the data format has no header height field, so that number is not in
`board.json`.

**Names.** Pin names follow the pilot's pattern: Arduino's pinout name without the bus suffix
(`D0/RX0` is `D0`, `D21/SCL` is `D21`), with the bus role in `buses` and the board's print in
`printed`. The pins of both ICSP headers are named MISO, MOSI and SCK as in the core and the board
file; Arduino's names from its ICSP and ICSP1 tables, CIPO, SCK and COPI (F75, F79), come first in
their `functions`, and `pinIntro` gives both names. ICSP1's functions add Microchip's programming
names PDO, SCLK and PDI (F81), which the pin notes explain.

**Printed labels.** From the silk text on layers 21 and 25, matched to the nearest pad: `3V3` and
`5V` on POWER; `0` to `7` on ADCL and `8` to `15` on ADCH (the board prints only digits there);
`13` to `8` on JP6; `0` to `7` on PWML with `RX` and `TX` printed above 0 and 1, so those two are
`RX 0` and `TX 1`; `14` to `21` on COMMUNICATION with `TX3`, `RX3`, `TX2`, `RX2`, `TX1`, `RX1`,
`SDA` and `SCL` printed above them, written the same way (`TX3 14` ... `SCL 21`); on XIO the even
numbers 22 to 52 beside the inner row, the odd numbers 31 to 53 beside the edge row, and one `5V`
label for pads 1 and 2 (both get `printed` "5V"). IOREF, RESET, GND, VIN and AREF print the same as
their names, so `printed` is left out. POWER pad 1 has no label. JP6 pads 1 and 2 get no
`printed`: the file's SDA and SCL texts lie outside the outline (z -29.1 against the edge at
-26.67), as F58 says. XIO pads 4, 6, 8 and 10 (D23, D25, D27, D29) have no silk text (F70). ICSP
has only a `1` beside pad 1; ICSP1 has no silk label. The silk word `PWM` and the poster's `~` go in
no field (recipe answer 3).

## Parts

Centres are (x, z); sizes are w along x and d along z before turning. "Tool centre" means
`eagle.py`'s part centre (the pad area's centre). Every value marked **estimate** has no source.

| Part | Designator | Centre | w × d × h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` ATmega2560 (`chip-leaded`) | IC3, value ATMEGA2560-15AU, part number ATMEGA2560-16AU, TQFP100 | 0.026, -1.689 | 16.0 × 16.0 × 1.2, rot 90 | Tool centre (also the element origin and the silk outline's centre). Pad 1 at (-7.974, -7.689), the -x, -z corner; `rot` 90 turns the builder's -x, +z pin-1 corner there. Microchip 100A (F125): 16.00 mm across the leads, which the `chip-leaded` builder takes as `w` and `d` (it draws the 14 × 14 mm body inside), and 1.20 mm maximum height | Exact |
| `usb-chip` ATmega16U2 (`chip`) | IC4, ATMEGA16U2-MU, MLF32 | -30.835, -8.141 | 5.0 × 5.0 × 1.0, rot 0 | Tool centre. Pad 1 at (-32.585, -5.691), the -x, +z corner, so `rot` 0. 5 × 5 × 1 mm from Microchip (F127) | Exact |
| `usb` USB-B socket (`usb-b`, overhang) | X2, PN61729 (deviceset USB-B-S-RA-WT-SPCC) | -49.239, -11.443 | 15.75 × 11.8 × 10.9, rot 180 | Centre, w and d: the footprint's silk outline placed by the tool's frame (x -57.114 to -41.364, z -17.343 to -5.543). The tool's pad-box centre is (-44.994, -11.443). The outline runs 6.31 mm past the board edge at -50.8, so the opening faces -x. No maker is named for the part (F135) | Position ±0.3 mm. **w × d from the silk outline, an estimate of the body; height 10.9 is an estimate** |
| `power-jack` barrel jack (`barrel-jack`, overhang) | X1, POWERSUPPLY_DC21MMX | -45.834, 18.859 | 13.487 × 8.992 × 11.0, rot 180 | Same method: silk outline x -52.578 to -39.09, z 14.364 to 23.355; 1.78 mm past the edge. The tool's pad-box centre is (-42.088, 20.853) and its `asSocket` points at +z, which is wrong for this jack (its pins sit behind the body); the silk front line is past the USB edge | Position ±0.3 mm. **w × d from the silk outline, an estimate; height 11.0 is an estimate** |
| `reset-button` (`button`) | RESET, value TS42, device TS42031-160W-TR-7260 | -44.551, -22.112 | 6.0 × 6.0 × 4.3, rot 0 | Tool centre (the pad box, which is the element origin; the silk body's centre is 0.075 mm toward +x). Pads at x ±4.2 from the centre, so the legs run along x: `rot` 0. Body from the footprint's silk rectangle (5.85 × 6.0 mm) and the schematic's description "Pushbutton 6x6 Smd" (F141). No maker datasheet for either part number (`research.json` leftOut) | Position exact. **Body size and height 4.3 are estimates** |
| `regulator-5v` (`regulator`) | IC1, LD1117S50CTR, LINEAR_SOT223 | -42.138, 8.877 | 7.0 × 6.5 × 1.8, rot 0 | Centre of the documentation outline (layer 51), which is also the element origin; the tool's pad-box centre is (-42.13, 8.877). Leads (pads 1 to 3) at x -39.040, tab pad 4 at x -45.237, so the leads face +x, where the `regulator` builder puts them: `rot` 0. ST's datasheet did not open for the researcher (two timeouts, `research.json` leftOut) | Position ±0.01 mm. **Size and height are estimates** (the usual SOT-223 package) |
| `regulator-3v3` (`chip-soic`) | IC6, LP2985-33DBVR, SOT23-DBV | -22.834, 1.486 | 2.9 × 2.8 × 1.45, rot 180 | Tool centre. The three-pin row (pads 1 to 3) is at z 0.186, on the -z side; the builder draws the three-leg row at +z, so `rot` 180. TI DBV0005A (F131): body length 2.9 (middle of 2.75 to 3.05), 2.8 across the legs (middle of 2.6 to 3.0), 1.45 maximum. `d` is across the legs because `chip-soic` legs are on its ±z sides | Exact to the datasheet's range |
| `op-amp` (`chip-soic`) | IC7, LMV358IDGKR, MSOP08 | -32.359, 5.322 | 3.0 × 4.9 × 1.1, rot 270 | Tool centre. Pad rows at x -30.246 (pads 1 to 4) and -34.471; pad 1 at (-30.246, 6.297), so pin 1 is +x, +z: `rot` 270. 3 × 3 body, 4.9 over the leads, 1.1 maximum: TI DGK0008A (F133) | Exact. See the shape note below |
| `usb-power-switch` (`chip-soic`) | T1, PMV48XP, SOT-23 | -41.63, 0.775 | 2.9 × 2.4 × 1.1, rot 270 | Tool centre. Pads 2 and 3 at x -40.614, pad 1 at -42.646: the two-leg side faces +x; the builder's SOT-23 has its two legs at +z, so `rot` 270. Nexperia's datasheet and product page returned HTTP 403 (`research.json` leftOut) | Position exact. **Size and height are estimates** (the usual SOT-23 package) |
| `usb-fuse` (`fuse`) | F1, MF-MSMF050-2 500mA, L1812 | -46.329, -0.013 | 3.24 × 4.55 × 0.85 | Tool centre; pads at z 1.937 and -1.963, so it lies along z. Middle of Bourns' 3.07 to 3.41 and 4.37 to 4.73 mm, and the 0.85 mm maximum height (F140) | Exact to the datasheet's range |
| `jack-diode` (`diode`) | D1, M7, SMB | -29.184, 23.863 | 5.4 × 3.6 × 2.3, rot 0 | Tool centre. Cathode pad C at x -26.984 (+x), so the band is at +x: `rot` 0. "M7" is the board file's value, not a part number, so the page shows it as a fact ("Value in the board file") and sets no `partNumber` | Position exact. **Size and height are estimates** (usual SMB body) |
| `supply-capacitors` (`capacitor-can`, two shapes) | PC1 (VIN), PC2 (5 V), 47uF, PANASONIC_D | -32.359, 17.513 and -25.247, 17.513 | 6.3 × 6.3 × 5.4, rot 270 | Tool centres. Minus pads at z 19.913, so the minus mark faces +z: `rot` 270. The silk outline is 6.5 × 6.5 mm | Position exact. **Size and height are estimates** (the usual Panasonic size D can) |
| `crystal` (`crystal`) | Y2, 16MHz, QS (through-hole) | -32.359, 0.622 | 11.43 × 4.572 × 3.5 | Tool centre (pads at x -29.819 and -34.899); w × d from the footprint's silk outline | Position exact. **w × d from the silk, an estimate; height 3.5 is an estimate** |
| `resonator` (`crystal-smd`) | Y1, CSTCE16M0V53-R0, RESONATOR | -12.42, 12.052 | 1.6 × 2.8 × 1.0 | Tool centre; pads along z; w × d from the footprint's documentation outline (layer 51). Murata's page is a JavaScript shell (`research.json` leftOut) | Position exact. **Size and height are estimates** |
| `led-on`, `led-l`, `led-tx`, `led-rx` (`led`) | ON, L, TX, RX, CHIPLED_0805 | (25.426, -10.173), (-22.834, -15.507), (-22.834, -9.919), (-22.834, -7.633) | 2.0 × 1.25 × 0.8 each | Tool centres; pads along x; w × d from the footprint's documentation outline. Kingbright's spec URLs returned 404 (`research.json` leftOut) | Position exact. **Size and height are estimates** |

### Every estimate, in one list

1. Board thickness 1.6 mm.
2. Pad colour (tinned); mask colour chosen from the pinout drawing.
3. USB-B socket body 15.75 × 11.8 mm (silk outline) and height 10.9 mm.
4. Barrel jack body 13.487 × 8.992 mm (silk outline) and height 11.0 mm.
5. Reset button body 6.0 × 6.0 mm (silk outline and the "6x6" description) and height 4.3 mm.
6. 5 V regulator IC1 body 7.0 × 6.5 × 1.8 mm.
7. USB power switch T1 body 2.9 × 2.4 × 1.1 mm.
8. Jack diode D1 body 5.4 × 3.6 × 2.3 mm.
9. PC1 and PC2 cans 6.3 × 6.3 × 5.4 mm.
10. Crystal Y2 body 11.43 × 4.572 mm (silk outline) and height 3.5 mm.
11. Resonator Y1 body 1.6 × 2.8 mm (documentation outline) and height 1.0 mm.
12. The four LEDs, 2.0 × 1.25 mm (documentation outline) × 0.8 mm each.

No pin position is estimated. The page's `modelNote` names items 1 and 3 to 12 in words, so a
reader of the page sees which sizes are estimates without this file. The colours (item 2) are
appearance, not model size, and are not in it.

### Shapes

No part uses `box`. Shapes follow the recipe's table: `chip-leaded` for the TQFP ATmega2560,
`chip` for the QFN ATmega16U2, `regulator` for the SOT-223 IC1, `chip-soic` for IC6, IC7 and T1,
`crystal-smd` for the CSTCE resonator ("nearest shape; it is a resonator, not a crystal"),
`crystal` for Y2, `capacitor-can`, `fuse`, `diode`, `button`, `led`, `usb-b` and `barrel-jack`.

Shape note for IC7: the LMV358IDGKR is an 8-pin VSSOP only 3 mm long. The `chip-soic` builder draws
any package under 4 mm long as a SOT-23-5 (shape conventions), so it shows five legs, not eight.
The data gives its true size; the drawing is a builder limitation, reported below.

Not modelled: the resistor arrays RN1 to RN5, the 0603 capacitors C1 to C16, R1 and R2, L1 and L2,
the varistors Z1 and Z2, diodes D2 and D3, the solder jumpers RESET-EN (top) and GROUND (bottom,
MR180), the fiducials FD1 to FD4, the empty footprint JP5 (value "2x2M - NM") and U$1 and U$2
(value DNP, package FRAME). This design has no `TP_` test points. RESET-EN is described in the USB
chip's text (F98, F99, F175).

## Left out

From `research.json` (no allowed source, or nothing to check it against):

- Board thickness: no Arduino document gives it (estimated above).
- An absolute-maximum rating for VIN: no document gives one. The absolute-maximum table uses 12 V,
  which Arduino's power guide gives as the maximum that can be applied to VIN (F169), with a note
  saying so. The regulator maker's datasheet (ST LD1117) did not open for the researcher.
- An absolute-maximum row for the barrel jack: the 12 V row's source, the power guide, speaks of
  the VIN pin only (F169). The datasheet gives the jack and the VIN pad one recommended row, 7 to
  12 V (F107), and the full pinout labels the jack 6 to 20 V (F109); the page shows the first in
  the recommended table and both in the "Input voltage" conflict. The jack reaches VIN through D1
  (F102).
- Body sizes and heights with no maker datasheet (the estimates above).
- Current the 5V pin can give on USB power, and total current through all I/O pins: Arduino
  states neither. Both are drive rows with "Not specified by Arduino" and the nearest sourced facts
  in their notes.
- Current limits for IOREF and AREF: not specified by Arduino; no row.
- Pins read at reset or input-only pins: none named by Arduino or Microchip for this board.
- Differences between board revisions (R1, R2, R3 and the Rev3 sub-revisions): only a sibling
  board's retired page describes them.
- What auto-reset does in use and what the fuse does after a trip, in words: those sentences exist
  only on a sibling board's retired page and the store page. The mechanism (the DTR line through
  C7 and RESET-EN, the MF-MSMF050's hold and trip currents) is on the page.
- Why POWER pad 1 exists: the sources say only "Not Connected".
- What D1 protects against: only its place between the jack and VIN is sourced.
- That the board has no radio: not stated in words anywhere.
- Printed labels for JP6 pads 1 and 2 and XIO pads 4, 6, 8 and 10.
- Whether PWM on pins 4 and 13 shows the higher-than-set duty cycle the English analogWrite()
  reference describes for pins 5 and 6: not stated for this board.
- Weight 37 g (Tech Specs only; a sibling page says 36 g).

Added while building:

- Whether JTAG is on: A4 to A7 carry the chip's JTAG names (TCK, TMS, TDO, TDI) in their
  `functions`, from the pinout (F51). `research.json` alsoWorthKnowing works out from the fuse
  byte that JTAG is off on a board whose bootloader the IDE burned, but no Arduino document says
  so in words, so the page says nothing about it.
- Which pins the Servo library's third and fourth timers (timers 3 and 4, from 25 servos up)
  drive: the research gives the timer order (F171) but no pin map for those timers. The footnote
  names only pins 44 to 46 (timer 5, F40) and pins 11 and 12 (the library's own documentation,
  F161).
- That the 5 V pull-ups on pins 20 and 21 put 5 V on a 3.3 V I2C device's lines: no fact says so.
  The page gives only the pull-ups (F90), that they cannot be turned off (F31), and the 3.0 V input
  threshold (F179).
- That Uno shields which take SPI from pins 11 to 13 need the ICSP header on this board: the recipe
  says so, but no research fact speaks of shields. The page says only that SPI is on 50 to 53 and
  the ICSP header, not on 10 to 13 (F27, F37).
- "Ceramic" for the resonator: F144 calls Y1 a resonator and says nothing of ceramic, so the part's
  type fact is "Resonator".
- What the op amp's switching does in use (USB power off when an external supply is present) and
  at what voltage: `research.json` alsoWorthKnowing infers the first from the wiring and says no
  Arduino document states the voltage. As on the pilot, the page gives only the wiring (F106).
- An `analog-in` tag on A0 to A15: `research.json` notesForBuilder asks for it, but the finished
  pilot (`arduino-uno-r3`) gives analog-category pins no `analog-in` tag, and the Analog focus
  already selects them by category. This page follows the pilot (see notes for the coordinator).

Taken out in fix round 1:

- The chip's RESET rating, −0.5 to 13 V (F114), as a limits row. On this board diode D3 joins the
  RESET line (POWER pad 3, ICSP pad 5) to the 5 V rail (F97), so the chip's figure is not a limit
  for the board's RESET pins, and no source gives one for them. The 13 V figure is nowhere on the
  page.
- `filters.shape` `uno-shield`: no research fact says the board takes Uno shields. F23 says only
  that it takes Wi-Fi shields, and the only text about the Uno-style "1.0 pinout" is on the
  retired Mega ADK page, a sibling board, which may not be a fact's only source (recipe decision).
- `PCINT[1]` to `PCINT[3]` in ICSP1's functions: Arduino's ICSP1 table has no PCINT names (F79);
  they came from the ATmega16U2 datasheet, which writes PCINT1 to PCINT3 (F81).

## Known but not shown on the page

These are sourced in `research.json` but have no place on the page:

- Tech Specs name a 9 V battery as a supported supply (F18).
- The IDE's processor menu also offers ATmega1280 for the older Mega (alsoWorthKnowing).
- The Servo library drives up to 48 servos on the Mega (F161).
- The internal pull-up of an I/O pin is 20 to 50 kΩ (F116).
- `analogReference()` on the Mega offers INTERNAL1V1 and INTERNAL2V56 instead of INTERNAL (F95).
- Diodes D2 and D3 clamp the two reset lines to 5 V (alsoWorthKnowing).
- The datasheet's power tree "Max Current" labels for each chip and LED (F119).
- Pin-change interrupts on pins 10 to 13, 50 to 53 and A8 to A15 (alsoWorthKnowing); the PCINT
  names are in those pins' `functions`.

The port-group current limits (alsoWorthKnowing, F115 with the pin map F39) are on the page, as
five rows of the drive table.

## Conflicts between sources not shown on the page

The page shows twenty-three conflicts and covers every entry of `conflictsBetweenSources` in
`research.json` but one. The research entry "Other power-tree part names" is split into the page's
"Other part numbers" and "Power tree wiring", and the research entry "F1" (the datasheet calling F1
a chip capacitor) is part of the page's "Other part numbers". Not shown:

- The research entry "Licence of the docs-content repository": the licence file names CC BY 4.0
  in words but links CC BY-SA 4.0. Nothing from docs-content is copied, so it does not touch the
  page.

## Notes for the coordinator

- `research.json` notesForBuilder 0 says `eagle.py` exists only in a worktree. It is in the main
  tree now (`tools/positions/eagle.py`), and this build ran it from there; it gave the numbers the
  researcher recorded. notesForBuilder 12 (the main tree's schema lacks `rows` and `order`) is also
  out of date: `src/schema/board.ts` has them.
- The `chip-soic` builder cannot draw an 8-leg package under 4 mm long (IC7). Not blocking: the
  data is true, only the leg count in 3D is off. Same limitation as on the Uno.
- The `button` builder draws its body at 0.8 of `w` with the legs inside `w`. With `w` set to the
  6 mm body outline, as the pilots do, the drawn body is 4.8 mm and the legs sit inside the 6 mm,
  while the real pads are at ±4.2 mm. Not blocking; worth a look if buttons should match pads.
- `eagle.py` prints pads only for through-hole and edge pads, and its boxes are pad areas, so the
  two overhanging sockets and every `rot` needed a helper that reused the tool's placer to read
  footprint outlines and surface pads. An option in the tool for outline boxes and all pads would
  remove that step (the Uno build asked for the same).
- `analog-in` on A0 to A15: the research asked for it; this page follows the pilot, which does not
  tag analog-category pins. If the coordinator wants the tag, it is a one-line change per pin.
- JP6 pads 1 and 2 are named `D21` and `D20` (Arduino's pinout says "D21/SCL" and "D20/SDA" at both
  places), following the pilot's rule of dropping the bus suffix (`D0/RX` became `D0`). The Uno
  page names the same positions `SCL` and `SDA` because its pinout does. Each carries its I2C role,
  a Careful warning and "Same pin as D21 on the COMMUNICATION header."
- Serial1 to Serial3 pins are marked `default: true`: the core fixes each port to its pins
  (F32, F33), which the recipe did not settle (notesForBuilder 8).
- The 5V pin's drive row is 750 mA (the datasheet's power tree, for a regulator part the schematic
  does not have) rather than the power guide's 0.8 A, by README rule 3 (lower current wins), as the
  research suggested; both are in the note and the conflict.
- `filters.shape` is now empty, as the review asked: no research fact says the board takes Uno
  shields (F23 says only Wi-Fi shields). If the coordinator rules that `uno-shield` is a catalogue
  grouping by header layout rather than a page fact, it is one word to put back. The Uno pilot and
  the Leonardo carry it.
- The watch-out "Signals are 5 V, at most 20 mA per pin" quotes Microchip's −0.5 to 5.5 V "on any
  pin except RESET" (F114). It is the chip's figure and says so, and the review did not flag it,
  so it is unchanged; with the 13 V RESET row gone, the page no longer says what RESET takes.
- F180 and F181 were added to `research.json` by the builder in fix round 1 and have no
  `secondPass` entry; a second reader should check them against Servo.cpp and wiring_analog.c.
- Fix round 2 added the source `servo-cpp` (Servo.cpp) to `research.json` so the page can link
  the file that holds `attach()` and `detach()`. F171 and F180 still name `servo-library-code`
  (the researcher's three-file source) as their source; the page cites `servo-cpp` for their
  Servo.cpp parts. If the coordinator prefers one key per file in the facts too, F180's `source`
  becomes `servo-cpp`; F171 spans all three files and fits `servo-library-code`.
- `checkedOn` is 2026-11-24, the date the research opened every source. The CAD zip, the pinout PDF
  and the hardware page's page data were fetched again on 2026-11-25 and matched the sizes and
  dates the research recorded.
- `board:check` and the rendered mirror check were not run (builders may not). The mirror check
  above was done on coordinates and a scratch drawing.
