# BBC micro:bit V2: research notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
what is an estimate, the licence of every file read, and what was left out. Checked on 2026-11-24.

The model is the V2.2x board on sale: the V2.21 schematic and bill of materials, with the nRF52833
main chip and the nRF52820-QDAA interface chip. Geometry comes from the Foundation's V2 assembly
drawing; its back sheet shows a V2.00 board.

Coordinates are millimetres from the centre of the outline's box: `x` runs from the USB edge
(`-x`) to the edge connector (`+x`), `z` from the GND ring end (`-z`) to the P3 end (`+z`).
Shapes on the back carry `face: "bottom"`; `h` is the height away from that face.

## Credits and licences

- Schematics and bills of materials: copyright the Micro:bit Educational Foundation, licensed
  under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/). The V2.21 schematic's
  title block prints the same licence. Only facts were read from them; nothing is copied here.
- Dimensions read from drawings published by the Micro:bit Educational Foundation at
  tech.microbit.org. Their dev-docs licence file names both CC BY-SA 4.0 and CC BY-NC-SA 4.0. No
  drawing is copied here.
- The assembly drawing PDF, the vector source of both drawing PNGs, also carries an Avnet Design
  Services proprietary-rights notice. Numbers only were read from it, in a scratch folder.
- Trademarks, the micro:bit logo included, are licensed separately (hardware repository README).
- CODAL (`MicroBitIO.h`, `MicroBit.cpp`, `MicroBitAudio.cpp`, codal-nrf52) and the MicroPython
  port are MIT licensed. Read, not copied.

## Vendor files used for the model

None of these is in the repository. Each was downloaded to a scratch folder outside it and read
there.

| File | Link | What was read | Licence |
|---|---|---|---|
| V2 assembly drawing, PDF, 2 sheets, drawing 1.48 dated 9/30/2020 | https://tech.microbit.org/hardware/assets/Microbit_V2_Assembly.pdf | Sheet 1 (front): outline path, ring and strip centres, LED bodies, button bodies, side holes, logo, sound hole. Sheet 2 (back): every back part's outline by designator; in fix round 2, the + and 0 silkscreen marks at J2's two contacts and the 3V DC mark beside it (research F188) | dev-docs licence (see above) plus the Avnet notice |
| Front assembly drawing, PNG | https://tech.microbit.org/assets/images/microbit-v2-assembly-front-e8f614f153f5c6c8fbe4f12be9aa1ad4.png | The printed dimensions, to check the PDF readings | dev-docs licence |
| Back assembly drawing, PNG | https://tech.microbit.org/assets/images/microbit-v2-assembly-back-1a15a1a3646ade1cf6b4752ddc4ab7d9.png | Opened to confirm it is the same sheet as PDF sheet 2 (silk "V2.00"); in fix round 2, that it shows the same 0 and + marks under J2 | dev-docs licence |
| V2.2 overview picture, PNG | https://tech.microbit.org/assets/images/microbit-overview-2-2-ceca0445bf1a5732d2d54bfca3ea856b.png | Where the Bluetooth antenna is on the back, and the ring labels | dev-docs licence |
| Edge connector page | https://tech.microbit.org/hardware/edge-connector/ | Column headings of the nRF52 GPIO table (Min, Max), for the drive rows. Fix round 3 (2026-11-25): NOTE 4 in the NRF51 section, quoted in research conflict entry 2; the bold marks in the V2 table's functions column; no sentence about 5 V signals or level shifters | dev-docs licence |
| Power supply page (fix rounds 1 to 3) | https://tech.microbit.org/hardware/power-supply/ | The Overview list around the 30 mA sentence, to check which board it describes (research F189; see "Where the page departs"); fix round 3, no sentence about level shifters | dev-docs licence |

No position tool reads a PNG or this PDF, and the hardware repository has no layout. As recipe
Answer 1 says, the readings were typed into a placement CSV in the front sheet's own frame and
converted by the tool:

```
python3 -I tools/positions/table.py readings.csv --board 51.6 42 --top up
```

The tool printed no warnings. Outline points, hole centres, the J1 contact positions and every
part centre in `board.json` are copied from its output by name, by a script, with no hand
conversion.

## How the drawing was read and calibrated

The PDF is vector. Its paths were read with PyMuPDF; nothing was measured by eye.

- **Scale.** The board outline path on sheet 1 is 707.725 pt wide and 576.054 pt high for the
  dimensioned 51.60 × 42.00 mm: 13.7156 pt per mm on both axes, equal to 0.0002 %.
- **Front frame.** Millimetres from the outline's lower-left corner on sheet 1, x to the right,
  y up, the USB edge at the top. `--top up` turns that into site coordinates.
- **Checks against the printed dimensions.** Ring centres read 4.21, 14.37, 25.80, 37.23, 47.39
  at y 6.86; LED body centres 17.80 to 33.80 by 12.00 to 28.00; button centres 5.861 and 45.739;
  side holes 1.543 and 50.057 at y 20.955. All match the drawing's dimensions to 0.005 mm.
- **Back sheet.** Sheet 2 shows the board from behind, so its right edge is the front's left
  edge. Its outline path, read from its right edge, matches sheet 1's outline point for point,
  and its own three dimensions (J3 25.93, SW1 16.27, J2 7.00 mm) are measured from that edge. Back
  parts were therefore read as distance from sheet 2's right edge and height above the bottom
  edge, which is the front frame, and typed into the same CSV with `layer` bottom. No other
  conversion was made.
- **Mirror check.** Drawn from `board.json` with `-x` at the top: P3 and ring 0 on the left
  (+z), the GND ring on the right, the USB socket at the top, button A on the left, as on the
  front drawing. Seen through the board, the battery socket sits behind the A side and the
  processor and antenna behind the B side, which is the back sheet turned over.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | x 42.00, z 51.60, t 1.6 | Drawing: 51.60 mm, 42.00 mm, 1.6 mm ±0.16 | Printed dimensions |
| Outline | polygon, 70 points | Sheet 1 outline path: straight lines kept, each curve sampled at its ends and middle (corner arcs at quarters) | ±0.01 mm on the path |
| Corner radius | 3.0 mm, all four | Corner arcs on the outline path (centres 3.0 mm in from both edges). Not dimensioned | Measured |
| Bottom corner step | 0.125 to 0.127 mm | Outline path; the drawing prints 0.127 mm | Printed and measured |
| Notches | 5, centred under the rings (within 0.005 mm): 3.80 mm wide at the edge, 0.74 mm deep, flat top 1.15 mm | Outline path. Not dimensioned. Recipe step 13 says "between the rings"; the path puts them under the rings, as research note 10 says | Measured |
| Ring holes | 5 × 4.0 mm, at the ring centres | Revision page "5 pads, with 4mm holes"; the drawing's inner circles are 3.98 mm | Sourced |
| Side holes | 2 × 1.0 mm, x 0.045, z ±24.257 | Sheet 1 circles, 0.995 mm across, at 1.543 and 50.057 mm from the left, 20.955 mm up. Diameter not dimensioned | Position printed; diameter measured |

## Edge connector J1

One header, style `edge`, along z, pitch 1.27, `step` -1, origin x 14.14, z 24.765 (P3).

- **Numbering.** Pin 1 is P3, as schematic J1 numbers it (position 1 = P3, 40 = GND guard strip),
  and as the edge page lists its rows from the front's left. 21 entries; spans P0, P1, P2 4 each,
  3V and GND 6 each (guard strips included, recipe Answer 4). Spans add to 40.
- **Positions.** Sheet 1's strip centres are 1.035 mm + n × 1.27 mm from the left edge, for
  positions 1 and 6 to 9, 14 to 18, 23 to 27, 32 to 35 and 40; the tool put position 1 at
  z 24.765 and position 40 at z -24.765. With the spans, the ring centres fall at z 21.59, 11.43,
  0, -11.43 and -21.59, the drawing's ring centres (recipe anchor 2).
- **x.** Every contact sits on the ring-centre line, 6.86 mm above the bottom edge, x 14.14
  (recipe Answer 5). The small strips actually run from 0.28 mm to 5.32 mm above the bottom edge
  on sheet 1 (P3's and position 40's are shorter, 1.87 to 4.85 mm and 2.12 to 4.60 mm); the
  data format gives a pin one point, so they are drawn at the ring line.
- **Back face.** The rings are plated on both faces and joined; the small strips on the back
  are not connected. `modelNote` says so; the format draws the header on one face.
- **`printed`.** Only the rings: 0, 1, 2 (3V and GND print their names). From the overview
  picture. No source shows labels beside the small strips.
- **`functions`.** As the edge table prints them, with the brackets kept (a bracketed function is
  one to use with caution). The table's bold, which marks each pin's default function, is not
  kept: the data format has no mark for it, so `LEDCOL(3)` on P3 and `GPIO` on P0 are plain
  text. Checked against the live V2 table on 2026-11-25. The bold defaults that matter reach the
  page another way: the display columns (P3, P4, P6, P7, P10), the buttons (P5, P11) and
  accessibility (P12) are in those pins' Careful warnings, and I2C on P19 and P20 is their
  default bus role. The other bold defaults are `GPIO` (P0, P1, P2, P8, P13 to P16); P9 has none,
  and 3V and GND have none. 3V is
  `PSU(V_TGT)` and GND `PSU(GND)`: `V_TGT` is the table's net name, which the V2.21 schematic
  calls VREG (see "Conflicts not shown on the page"). Fix round 1 had written 3V as `PSU`; fix
  round 2 restored the table's text.
- **Crocodile clips.** The edge page's caution for rings 0, 1 and 2 (research F89) is in
  `pinIntro` and in the P0, P1 and P2 notes, which name the strips beside each ring from the
  pin table's order: P3 and P4, P7 and P8, P12 and P13.

## Parts

Centres are (x, z) in site coordinates, from the tool. Sizes are w along x, d along z, h away from
the board face. "Sheet 2" is the back sheet of the assembly PDF.

| Part | Designator, shape | Centre | w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|
| nRF52833 processor | U2, `chip`, back | -4.146, -13.794 | 7.0 × 7.0 × 0.85 | Sheet 2 outline, a 7.000 mm square at 45 degrees, drawn square to the board. Height 0.85 is an estimate | Position ±0.05 (V2.00 sheet); height estimate |
| USB interface chip | U5, `chip`, back | -3.262, 15.0 | 5.0 × 5.0 × 0.85 | Sheet 2 outline, a 5.000 mm square at 45 degrees. The sheet is V2.00 and shows the KL27; the V2.21 nRF52820 is placed at the same spot with the same size. Size and height of the nRF52820 are not in any source opened | Approximate (recipe decision); size and height estimate |
| LED display | D2 to D50, 25 `led`, front | rows x -7, -3, 1, 5, 9; columns z 8, 4, 0, -4, -8 | 1.6 × 0.8 × 0.8 each | Sheet 1 LED bodies, 0.8 × 1.6 mm, long side toward the edge connector. Height 0.8 is an estimate | Position printed; height estimate |
| Button A | SW2, `button`, front | 0.045, 19.939 | 6.5 × 6.0 × 4.55 | Sheet 1 body outline 6.0 × 6.5 mm at 5.861 mm (printed 5.86) and 20.955 mm up. Height: drawing side view and revision page, 4.55 mm | Position printed across, measured up; height printed |
| Button B | SW3, `button`, front | 0.045, -19.939 | 6.5 × 6.0 × 4.55 | As button A, at 45.739 mm (printed 45.74) | Same |
| Touch logo | LOGO1, `pad`, front | -13.021, 0.0 | 4.879 × 8.679 | Sheet 1 grey oval's box, 8.679 × 4.879 mm, centre 25.800, 34.021. The `pad` is its box, not the oval. Not dimensioned | Measured |
| Microphone | U4, `microphone`, back | -10.259, -7.58 | 3.0 × 3.8 × 1.1 | Sheet 2 outline, 3.8 × 3.0 mm at 45 degrees, drawn square. Height 1.1 is an estimate | Position V2.00 sheet; height estimate |
| Microphone LED | D70, `led`, back | -12.628, -9.912 | 1.0 × 1.8 × 0.8 | Sheet 2 outline of the side-view LED, 1.8 mm long and 1.0 mm across with its tab, at 45 degrees, drawn square. Height 0.8 is an estimate | Position V2.00 sheet; height estimate |
| Speaker | SP1, `speaker`, back | -0.746, 0.0 | 8.0 × 8.0 × 3.0 | Sheet 2 outline, an 8.0 mm square with 0.5 mm chamfers at 45 degrees, drawn square. Height: drawing side view and revision page, 3.00 mm. The bill of materials calls it "9mm"; the drawing's outline is 8.0. Fix round 3: the speaker's summary no longer says "9 mm" and the page states no speaker size in text | Position V2.00 sheet; height printed |
| Motion sensor | U6, `chip`, back | 8.925, -16.901 | 2.0 × 2.0 × 1.0 | Sheet 2 outline, 2.000 mm square. Height 1.0 is an estimate | Position V2.00 sheet; height estimate |
| 3.3 V regulator | U3, `chip`, back | -13.425, 13.8 | 1.0 × 1.0 × 0.5 | Sheet 2 outline, 1.000 mm square. Height 0.5 is an estimate | Position V2.00 sheet; height estimate |
| Micro-USB socket | J3, `usb-micro`, back, rot 180 | -18.569, -0.127 | 4.862 × 8.0 × 2.6 | Sheet 2 outline 8.000 × 4.862 mm, front flush with the USB edge; centre 25.927 mm from the left (printed 25.93). Opening toward the USB edge (-x): the tool's `asSocket`. Height 2.6 is an estimate | Position printed; height estimate |
| Battery socket | J2, `jst`, back, rot 180 | -16.262, 18.822 | 8.6 × 7.9 × 5.5 | Sheet 2 outline 7.900 × 8.600 mm, its two 2 mm pitch signal pads 7.00 mm from the left (printed 7.00) at the end away from the USB edge, its mounting tabs at the end near it. The socket's contact tails leave on the pad side, so the opening faces the USB edge (-x); the overview picture shows the socket's open end at that edge. Height: drawing side view and revision page, 5.50 mm. Contact marks (fix round 2): sheet 2's silkscreen prints + below the pad 5.51 to 6.49 mm from the left edge (site x about -13.5, z about +19.8) and 0 below the pad 7.51 to 8.49 mm (z about +17.8), both pads 5.74 to 9.22 mm from the USB edge, with 3V and the DC symbol between the socket and the board edge (research F188, V2.00 silk). The part's text names them; both pads are the same distance from the USB edge, so the text says + is nearer the side edge (fix round 3) | Position printed; height printed; marks read from V2.00 silk |
| Reset button | SW1, `button`, back | -17.863, 9.525 | 6.0 × 6.5 × 4.55 | Sheet 2 outline 6.5 × 6.0 mm at 16.275 mm (printed 16.27). Height 4.55 is the front buttons' figure: the bill of materials gives the same part number for SW1 to SW3 | Position printed; height from the same part |
| 32 MHz crystal | X1, `crystal-smd`, back | 1.428, -20.3 | 2.5 × 3.2 × 0.6 | Sheet 2 outline 3.2 × 2.4 mm at 45 degrees, drawn square. Size and height from the bill of materials, 3.2 × 2.5 × 0.6 mm | Position V2.00 sheet; size sourced |
| Power LED | D60, `led`, back | -18.951, -7.3 | 1.6 × 0.8 × 0.8 | Sheet 2 body outline 0.8 × 1.6 mm. Height 0.8 is an estimate | Position V2.00 sheet; height estimate |
| USB LED | D61, `led`, back | -19.276, 4.975 | 1.6 × 0.8 × 0.8 | Sheet 2 body outline 0.8 × 1.6 mm. Height 0.8 is an estimate | Position V2.00 sheet; height estimate |
| Battery pads | TP10 (GND) and TP9 (3V), 2 `pad`, back | TP10 -6.102, 24.53; TP9 4.414, 24.53 | 0.979 × 0.979 each | Sheet 2 draws both as 0.979 mm round test-point marks at 1.270 mm from the left, 27.102 and 16.586 mm up. The real pads are rounded rectangles whose size no source gives, so the marks' size is used | Position V2.00 sheet; size is the mark, not the pad |
| Bluetooth antenna | `antenna`, back | -14.05, -19.2 | 11.9 × 10.8 | Overview picture, back view: the gold trace's box is 845 to 1069 px across and 1246 to 1477 px down, on a board 833 to 1846 px wide and 1238 to 2017 px high. The picture is not to scale (19.63 px per mm across, 18.55 down, checked on the ring holes), so each axis uses its own scale. Box in the front frame: x 39.58 to 50.99, y 29.11 to 41.57 mm, trimmed to 39.60 to 50.40 and 29.10 to 41.00 so its corner stays inside the rounded corner. The trace runs at 45 degrees; the area is its box. Sheet 2 only points at it ("BLE ANTENNA"). The part's summary says "top left corner of the back, seen from the back with the USB socket at the top" (research F190, added in fix round 2); that is the top right of the flat drawing, which shows the front | Approximate, about ±1 mm |

`pad` and `antenna` heights are 0.05; the builders ignore them.

**Turns.** U2, U5, SP1, U4, D70 and X1 are fitted at 45 degrees on sheet 2 (U6 is square). The
format takes right angles only, so each is drawn square to the board at the same centre, with
its own side lengths. The antenna trace is also at 45 degrees; its area is drawn as its box.

**Back positions are V2.00.** Sheet 2 is silk-marked V2.00, and no V2.2x assembly drawing exists.
The interface-chip area (U5 and the parts the V2.21 bill of materials adds: X2, L1, D74, C39,
C41, C42, C43, C47, R3, R6) is approximate, as the recipe decision says. X2 is not drawn.

**Not modelled:** resistors, capacitors, inductors, the transistors, the diodes other than the
LEDs (D1, D5, D51, D59, D71 to D73), test points other than TP9 and TP10, the empty footprint
for the alternative motion sensor (U1), the USB socket's two slots and two locating holes
(visible on sheet 1), the 0.38 mm microphone sound hole (named in the microphone's text), and the
printed graphics on the front (the corner stripes and the A and B marks).

**Shapes.** Every shape is from the library and as the recipe's shape table gives: `usb-micro`,
`jst`, `speaker`, `microphone`, `button`, `led`, `chip` (also for the uDFN regulator, which has
no legs), `crystal-smd`, `pad`, `antenna`. No part uses `box`.

## Estimates

Every value below is an estimate; no source opened gives it.

- Heights: nRF52833 0.85 mm, interface chip 0.85 mm, motion sensor 1.0 mm, regulator 0.5 mm,
  microphone 1.1 mm, micro-USB socket 2.6 mm, display LEDs and D60, D61, D70 0.8 mm.
- Size of the V2.21 interface chip (nRF52820): drawn at the V2.00 sheet's 5 × 5 mm for the KL27.
- Positions of every back part on a V2.2x board: read from the V2.00 sheet; the interface-chip
  area is approximate.
- The antenna area: read from a picture that is not to scale, then trimmed at the corner.
- The battery pads' size: the drawing's test-point marks, not the pads.

Measured, not printed (labelled here, not estimates): corner radius, notch size, side-hole
diameter, touch-logo size, vertical position of buttons A and B (20.955 mm on sheet 1, the side
holes' line), body sizes of the back parts.

## Where the page departs from the recipe text

- **Reset is SW1, not SW3.** Schematic and sheet 2: SW1 on SW_RESET; SW2 is button A (BTN_A,
  P5) and SW3 button B (BTN_B, P11). Recipe step 15 calls reset SW3.
- **Button pull-ups are 10 kΩ,** from the schematic (R4, R5) and both bills of materials, not
  the 4K7 the recipe's watch-out repeats from the revision page. Shown under "Where sources
  disagree".
- **PWM: 4 pins at once, tagged `limited` on all 19 signal pins.** Settled: recipe Answer 2 ranks
  the sources by the defaults in README rule 3, and rule 3 gives PWM to the maker's code.
  codal-nrf52 shares 4 channels (`NRF52PIN_PWM_CHANNEL_MAP_SIZE 4`, research F83) with
  round-robin reuse (F84). The edge page and the revision page say 3, and so does the recipe's
  per-board watch-out ("Only 3 pins can output PWM at once"), so the disagreement stays under
  "Where sources disagree".
- **Display pins: 5** (P3, P4, P6, P7, P10), not the revision page's 6 (the V1 count).
- **Notches are centred under the rings,** not between them (outline path).
- **MicroPython names** come from `modmicrobit.c`, not `microbit_pin.c`.
- **No limits row for the board's own parts (the on-board peripheral budget) until the
  coordinator signs off a figure.** Recipe Answer 2 ("the lowest peripheral budget") read
  literally gives the power page's 30 mA. Fix rounds 1 and 2 showed the revision page's 90 mA
  instead, without sign-off, and the fix round 3 review marked that row wrong; so the row is
  removed (fix round 3, 2026-11-25) and listed under "Left out". The evidence, for the
  coordinator:
  - The 30 mA sentence (F109) is one bullet in the power page's Overview list of design
    parameters, between two bullets about the V1 board's KL26 interface chip (F189). It gives
    what is left on both boards ("leaving 90mA V1 / 270mA V2"), and the page already rejects its
    270 mA for 190 mA.
  - The edge page's NOTE 4 (reopened 2026-11-25, quoted in research conflict entry 2) says the
    V1 90 mA "is set based on the 30mA budget for on-board peripherals, and the fact that the
    on-board regulator of the KL26 when powered from USB is rated at a maximum of 120mA", and
    marks the V2 270 mA TBC because "the on-board mic and speaker can draw more current". So the
    30 mA is a V1 figure.
  - For V2 alone the sources give 90 mA (revision page, F105) and 110 mA (accessory article,
    F106). Shown with 30 mA, the row would understate what the board keeps for itself by three to
    four times.
  The page's "Where sources disagree" entry gives all three figures and NOTE 4's explanation, and
  tells the reader to plan with the 190 mA edge-connector row. To restore the row, add this to
  `limits.recommended` after the edge-connector row, with the figure the coordinator picks:
  `{"parameter": "Current to allow for the board's own parts", "max": "90", "unit": "mA", "src": ["rev-22-page"], "note": "The revision page's budget for the board's own parts on V2.2x. The accessory article reserves 110 mA, and the power page gives 30 mA; see Where sources disagree."}`,
  and change the conflict entry's last two sentences to say which figure the page shows.
- **Battery socket text.** The settled rule for a connector whose pin 1 no source places (check
  with a meter) applies only when no document or photo shows the polarity. The assembly drawing's
  back sheet shows it: silkscreen + at the contact nearer the board's side edge (the front's left
  edge) and 0 at the other; both are the same distance from the USB edge (research F188; the back
  PNG shows the same). The socket's text names the two contacts by those
  marks and says the drawing shows a V2.00 board; the meter advice is gone. J2 stays a part with
  the `jst` shape, not a two-pin header, because no research fact gives J2's pin numbers or the
  schematic's names for its two nets (under "Left out").
- **One name per chip.** The nRF52833 is "the processor" everywhere on the page (part name
  "nRF52833 processor"; the back silkscreen also says PROCESSOR); the nRF52820 is the "USB
  interface chip". Fix round 3 changed the last place that said "the two nRF52 chips" (the 3V
  ring's absolute-maximum note).

## Left out

- The limits row for the board's own parts (on-board peripheral budget): the sources give 90,
  110 and 30 mA, and recipe Answer 2 read literally picks 30 mA, a V1 figure. Removed in fix
  round 3 until the coordinator confirms a figure (see "Where the page departs"). All three
  figures stay under "Where sources disagree".
- Advice to put a level shifter between a 5 V signal and a pin: no source in the research file
  says it, and the edge and power pages (read in full on 2026-11-25) say nothing about 5 V
  signals or level shifting. The signal watch-out gives the limits (VDD + 0.3 V on a pin, 3.6 V
  on USB; 3.6 V on the 3V ring) and says a 5 V signal is above them.
- A size for the speaker in the page text: the bill of materials says "9mm" and the drawing's
  outline is an 8.0 mm square, so the summary states neither; the shape uses the drawing.
- `printed` for the small edge strips: no source shows any label beside them.
- The schematic's names for the battery socket J2's two nets, and which contact is pin 1: no fact
  in the research file records J2's nets or pin numbers (the schematics page's test-point list,
  in "also worth knowing", says only that TP17 is "battery connector pin 1"). The socket's text
  names the contacts by the back sheet's + and 0 silkscreen marks instead (research F188), which
  are V2.00 silk; no V2.2x drawing exists to confirm them.
- Highest current per pin and total current of the nRF52833: no Foundation page states them,
  and Nordic's specification refused scripted requests. Both drive rows read "Not specified by
  the Micro:bit Educational Foundation".
- Maximum battery voltage on J2 and the regulator's input limit: not in any source opened. The
  battery row gives the schematic's 3 V and says no maximum is specified.
- Pins read at reset: no source names any edge pin. None is marked.
- Interrupt-capable pins: no source lists them, so no `interrupt` tag and no sentence about it.
- Analog reference and input range: only the 10-bit resolution is sourced; not on the page.
- Positions of the parts added on V2.21 (X2, L1, D74, C39, C41, C42, C43, C47, R3, R6): no V2.2x
  drawing.
- Heights of the back parts other than the speaker and the battery socket (estimated above).
- Board weight: the revision page says "TBC".
- How the microphone LED's light reaches the front: sources put the indicator on the front, the
  drawing puts D70 on the back. Shown under "Where sources disagree"; the model follows the
  drawing.
- The real shape and size of the battery pads.
- From the research's "also worth knowing", not on the page: the 54 ms button debounce, the
  internal I2C's 1 kΩ pull-ups, I2C accessory capacitance limits, the temperature sensor, the
  sensor interrupt on P0.25 for waking, inductive-load back-EMF (V1 section), the hardware
  revision resistors R3 and R50, the test point list, CODAL's unused reset define, touch modes.

## Conflicts not shown on the page

The page shows eleven. These stay here:

- **Serial line names.** The schematics page's pinmap names the UART lines from the interface
  chip's side (its footnote says so), which agrees with CODAL (`UART_TX` P0_06, `UART_RX`
  P1_08). The V2.21 schematic's design notes say the opposite direction. The page names no
  direction and only says serial goes through the interface chip.
- **Net names in the edge table.** Row 16 prints "COL5R" where the schematic prints "COLR5"; rows
  27 to 32 print the V1 net "+V_TGT" where the V2.21 schematic has VREG. The page follows the
  schematic wherever it names a net. The one exception is 3V's `functions`, which keep the
  table's function text `PSU(V_TGT)` as printed (README section 4: functions come from the pin
  table).
- **Tech-site licence.** dev-docs `LICENSE.MD`: badge CC BY-SA 4.0, heading CC BY-NC-SA 4.0. The
  credit line above names both (recipe Answer 6).
