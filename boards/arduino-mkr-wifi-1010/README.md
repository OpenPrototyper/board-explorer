# Arduino MKR WiFi 1010: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass; its facts are not changed here, and fix round
1 changed only three pointers that named a missing `recipeGaps` list, so they now point to "Notes
for the coordinator" below; fix round 2 changed nothing in it). These notes record how the
geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: SKU ABX00023 (the only SKU, not end-of-life; research F2), board version 2.0 (Eagle
`MKRWiFi1010V2.0`, schematic title block "28/01/19 12:22", F4), datasheet revision 6 (last
Revision History row "20/10/2026 | 6", F5), full pinout "Last update: 7/08/2020" (F182). The two
14-way rows J3 and J5, the 5-pin JST SH socket J4 and the 2-pin JST PH battery socket J7 are
modelled. The 2x3 SWD pads J2 on the underside are valued DNP (F172) and are left out.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (micro-USB end negative, radio-module end positive), `z` across it (analog
row J3 positive, digital row J5 negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 with Python
`urllib` into its own new folder under
`~/.cache/board-explorer-scratch/build/arduino-mkr-wifi-1010/downloads/`, read there, and
only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00023-cad-files.zip` (282344 bytes, md5 696878518f486c07e1a416ecd44c3729, the same file as the research pass) | https://docs.arduino.cc/static/696878518f486c07e1a416ecd44c3729/ABX00023-cad-files.zip (changes when Arduino re-uploads; stable parents: https://docs.arduino.cc/hardware/mkr-wifi-1010/ and https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/mkr/01.boards/mkr-wifi-1010/downloads/ABX00023-cad-files.zip) | `ABX00023-cad-files/MKRWiFi1010V2.0.brd` (Eagle 9.3.0 XML, 964040 bytes, dated 2019-01-28): outline, holes, header and socket pads, part positions, pin-1 marks and drawn body outlines | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. Positions are facts read from the file. |
| `ABX00023-full-pinout.pdf` (258368 bytes, md5 9d6534bb9783a42e3527a8c03472ad10, the same file as the research pass) | https://docs.arduino.cc/resources/pinouts/ABX00023-full-pinout.pdf | Page 1 rendered at 80 and 300 dpi: mirror check, socket positions and contact sides, label texts, board colour | Footer: CC BY-SA 4.0 (F182). Credit: Arduino. |
| `battery-in-mkr.png` (789955 bytes, md5 44b3e2566bae1495596a56ac233143c0) | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/mkr/01.boards/mkr-wifi-1010/tutorials/mkr-battery-app-note/assets/battery-in-mkr.png (shown on https://docs.arduino.cc/tutorials/mkr-wifi-1010/mkr-battery-app-note/) | Which way the battery socket opens, the header sockets on top and their printed labels (F178), board and pad colour | docs-content, CC BY-SA 4.0 (`LICENSE.md`, F184). Credit: Arduino. |

The other sources cited in `board.json` were read by the research pass; their quotes and licences
are in `research.json`. Chip makers' data sheets (Microchip, u-blox, TI, Diodes, Bourns, JST,
Abracon) carry no open licence: facts and links only. Core code is LGPL 2.1 or later (F185). The
Altium zip carries no licence file (F186) and was not used.

## How positions were read

From the repository root, on the board file above:

```
python3 -I tools/positions/eagle.py MKRWiFi1010V2.0.brd --top left
```

`--top left` puts the CAD left edge, where the micro-USB socket sits, at the top of the flat
drawing (recipe Geometry). Warnings: none. The tool printed no silk text (the board file has no
pin labels on layers 21, 22, 25 or 26).

**What came from the tool's output, and what did not.** From `eagle.py`'s printed output: the
outline, the four holes, the pads of J3 and J5 (the two 14-way rows, so the `janalog` and
`jdigital` origins), and every part's centre, pad-area box and `asSocket` turn.

**Tool gap (reported to the coordinator, README rule 6).** `eagle.py` prints `pads` only for
parts with through-hole or edge pads (as `tools/positions/README.md` says), so the surface-mount
sockets J4 and J7 and the chips' pin-1 pads are not in its output: the tool gives only each
part's pad-area box. These values were not read with the site's tool. In the first build they
were printed with a scratch script (`scripts/pads.py` in the scratch folder) that imports the
repository's own `eagle.py` reader (`load`, `placer`, `package_geometry` helpers) and `frame.py`
conversion with the same `--top left`:

- the J4 and J7 contact positions, so the `j4` and `j7` origins and pitches;
- the pin-1 pad, or pin-1 mark, of U1, U3, U4, U5 and U6, used only to choose each chip's `rot`.

That is a workaround of the kind rule 6 says to report instead; it is reported here and in the
notes for the coordinator. No axis was converted by hand. The second reader of round 1 re-read
J4, J7, U1 to U6 straight from `MKRWiFi1010V2.0.brd` and every pad, outline and pin-1 corner
matched `board.json`; the second reader of round 2 recomputed the pads from the `.brd` again
(J4 pad 1 (−19.25, −7.275), pad 5 (−23.25, −7.275); J7 pad 1 (−16.35, 4.6); U1, U4, U5 and U6
pin 1) and every one matches, so no value changed. In fix rounds 1 and 2 the tool was run again
on the same file and its output is byte-identical to the first run. A scratch check placed all
35 pins from each header's `origin`, `pitch` and `step` and compared them with the pad of the
same number: all 35 land on their pads to 0.0001 mm, in pad-number order.

### Check values against tool output

| Recipe or research check value | Tool output | Agrees |
|---|---|---|
| Outline 61.5 × 25.0 mm | 61.501 × 25.0 (the far-end corner arcs bulge 0.001 mm past x = 61.5; F20) | yes |
| Holes 2.25 mm at x ±28.50, z ±10.25 | (−28.501, ±10.25) and (28.499, ±10.25), d 2.25 | yes |
| U1 at (−4.55, 0) | U1 box centre (−4.551, 0.0) | yes |
| J3 pad 1 AREF (−8.615, 10.16), pad 14 D5 (24.405, 10.16) | (−8.616, 10.16), (24.404, 10.16) | yes |
| J5 pad 14 +5V (−8.615, −10.16), pad 1 D6 (24.405, −10.16) | (−8.616, −10.16), (24.404, −10.16) | yes |
| J4 pad 5 GND (−23.25, −7.275), pad 1 +5V (−19.25, −7.275) | (−23.251, −7.275), (−19.251, −7.275) | yes |
| J7 pad 1 + (−16.35, 4.6), pad 2 (−14.35, 4.6) | (−16.351, 4.6), (−14.351, 4.6) | yes |
| J1 origin (−29.65, 0), footprint reaching x −32.05 | origin (−29.651, 0); drawn body to x −32.051 | yes |
| J3 and J5 13 pitches apart (recipe Trips) | element origins 33.02 mm apart along x | yes |

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 61.501 × 25.0 mm | `eagle.py`, layer 20 outline | Exact |
| Thickness | 1.6 mm | No source states it (research leftOut). README settled rule | Estimate |
| Outline | 30-point polygon | `eagle.py` (2.25 mm corner arcs at the USB end, 2.1 × 2.25 mm arcs at the far end, as 15 degree chords) | Exact |
| Holes | four at (±28.5, ±10.25), 2.25 mm | `eagle.py` `<plain><hole>`; F174. The drawing says 2.31 mm from the edges (conflict shown) | Exact |
| Mask | `#0E7C86` teal | Nearest listed colour to the board in Arduino's pinout artwork and photo | Estimate |
| Pads | `#D4AF37` gold | Arduino's photo shows gold pads; no document names the finish | Estimate |

## Headers

| Header | Label | Pin 1 | Origin (x, z) | Axis, step | Pitch | Style |
|---|---|---|---|---|---|---|
| `janalog` | JANALOG (J3) | AREF (pad 1), USB end | (−8.616, 10.16) | x, +1 | 2.54 | `holes` |
| `jdigital` | JDIGITAL (J5) | D6 (pad 1), far end | (24.404, −10.16) | x, −1 | 2.54 | `holes` |
| `j4` | J4 | +5V (pad 1) | (−19.251, −7.275) | x, −1 | 1.0 | `socket` |
| `j7` | J7 | Battery + (pad 1), nearer the USB end | (−16.351, 4.6) | x, +1 | 2.0 | `socket` |

**Numbering.** Each row is numbered as the board file numbers its pads (README settled rule):
J3 from AREF at the USB end, J5 from D6 at the far end, so along the board from the USB end the
digital row reads +5V, VIN, +3V3, GND, RESET, D14 ... D6 (F31, F35). The datasheet's one 28-pin
table is shown as a conflict. The labels JANALOG and JDIGITAL are Arduino's connector drawing's
names (F36); the titles carry the designators.

**Socket pins** sit on the solder-pad row of each socket (as on the Feather RP2040), and each
socket's body is a `jst` part at the body's own place (Parts). Pin order and nets: J4 1 +5V,
2 WK (PA21, D7), 3 SCL (PA09, D12), 4 SDA (PA08, D11), 5 GND, GND nearest the USB end (F65, F66,
F67); J7 1 battery + (through F2 to the charger), 2 GND, + nearer the USB end (F68, F69, F70,
F71).

**Header style: `holes`, by recipe Answer 4 (back from `female-up` in fix round 2; the
coordinator still has to rule).** Answer 4 reads: "The MKR rows are `male-down` if Arduino's own
drawing or product photo shows pins pointing down; otherwise `holes`. Quote the source either
way." No Arduino drawing or photo found shows pins pointing down (research leftOut), so the rows
are `holes`, which is also what the research file told the builder to use (notesForBuilder,
"Header style").

History: the first build used `holes`. The round-1 reader said that contradicted the page's
text (the headers are fitted), so round 1 changed both rows to `female-up` from Arduino's photo.
The round-2 reader marked `female-up` wrong because it goes against Answer 4, and pointed out
that it does not fit the evidence either: `female-up` draws short pin ends under the board, while
F25 and F33 point to a stacking header with long pins below, which no header style can draw.
Round 2 follows the settled Answer and makes the page's text agree with a drawing of holes:

- the `modelNote` says the headers are fitted and Arduino's photo shows sockets on top, and that
  the page draws the rows as plated holes, without their headers, because no Arduino picture
  shows the pins under the board;
- the summary says the rows are "spaced to fit a breadboard" (F24, the datasheet's own words
  about the 100 mil grid), which is true of the board as sold;
- the foam watch-out and A0's `printed` "DAC0/A0" stay: both are sourced facts about the board
  as sold, and the `modelNote` says why the headers themselves are not drawn;
- `filters.shape` stays `breadboard`, as the recipe's MKR decision says.

The sources, quoted as the Answer asks:

- F178, Arduino's photo `battery-in-mkr.png`: black female header sockets on the top face, with
  "AREF", "DAC0/A0" and "A1" printed on the socket body. It shows no pins below the board.
- F26, datasheet: "Board exposes two 28 pin connectors assembled with pin headers."
- F33, schematic: both rows are `PINHD-1X14-SM`, technology `-MALE/FEMALE`.
- F25, Tech Specs notes: "You should remove the black conductive foam from the board pins before
  usage."
- F195, board file: the strips are ELDECO FH254114DF08500T; no maker document was opened.

What the drawing does not show: the sockets on top (F178) and the long pins below that F25 and
F33 suggest. If the coordinator rules for `female-up`, change the two `style` values and the
`modelNote` sentence; the rest of the text already fits either drawing. A stacking header
(sockets on top, long pins below) needs a header style the format does not have (`male-both` is
pins both ways; `female-up` draws short pin ends below). See the notes for the coordinator.

**Mirror check** (in data, against pinout page 1 rendered at 80 dpi; the coordinator's rendered
check is still to do): with the USB end at the top and +z on the left, the AREF ... D5 row is on
the left with AREF at the top; the +5V ... D6 row is on the right with +5V at the top and D6 at
the bottom; the battery socket (J7, z +7.55 to +11.85) is on the left near the top with its +
contact the upper one; the 5-pin socket (J4, z −7.6 to −11.85) is on the right near the top
with GND the upper contact; the orange charge LED (DL2, z +6.45) top left and the green power LED
(DL3, z −6.4) top right; `LED_BUILTIN` (DL1) on the right just above +5V; the radio module at
the bottom. All match the pinout picture.

### Pin names and printed labels

`name` is the datasheet pin-table name with the bus role dropped (`D8/MOSI` is `D8`, `A0/DAC0` is
`A0`; the role is in `buses`), except RESET (datasheet `RESETN`; pinout, schematic and the
connector drawing say RESET, F60, F32) and the battery socket's pins, which no table names:
`Battery +` and `GND` from the schematic's nets (F68) and the pinout's + and − marks (F70).

The board file has no pin text on its silk layers, so `printed` follows recipe Answer 9 (the
full pinout) and README ("printed comes only from a picture or silk layer of this board"). The
pinout's labels equal the names apart from its `~` marks (in no field, classic Answer 3) and the
separate D15 to D21 boxes beside A0 to A6 (each analog pin's note gives its number). The one
`printed` is A0's "DAC0/A0", read from Arduino's photo of this board (F178), where the label is
printed on the header socket.

**Twin positions.** WK, SCL and SDA on J4 are the same chip pins as D7, D12 and D11 (F66, F108,
F109). Each twin carries the same `code`, `tags`, `functions` and the note "Same pin as X.". The
socket's SCL and SDA keep D12's and D11's Careful warning, because the reason (the bus is shared
with three chips and has pull-ups) applies to the twin too; WK has no warning, as D7 has none.

**Functions** are the pinout page 2 rows (F37 to F59), split at each "/" between two SERCOM pads
("SC3 P0/SC5 P0A" is "SC3 P0" and "SC5 P0A"). D5's row prints "TC5/WO[1]" twice (research
conflicts); it is listed once. D12's "TCC0/WO[0] TCC1/WO[3]" is listed as printed. Chip INT[n] and
NMI lines are listed on every pin the pinout gives them; the `interrupt` tag follows the core.

## Parts

Centres are (x, z); `w` along x and `d` along z before turning, `h` up from the top face.
Every centre is from `eagle.py`'s output (the part's box, or the body outline the tool's box
matches). The pin-1 pads and marks named in the "How obtained" column, which set the chips'
`rot`, are from the scratch wrapper described under "Tool gap" above, not from the tool's output.

| Part id | Designator | Shape | Centre | w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `mcu` | U1 | `chip` | −4.551, 0 | 7.0 × 7.0 × 0.9 | 270 | Body outline on the board file's documentation layer (51), 7.0 × 7.0, centred on the element. Size and height from the IPC package name QFN50P700X700X90 (F138, recipe Geometry). Pad 1 at (−1.026, 2.75) and the pin-1 dot at (−2.051, 2.5): the +x, +z corner, which `rot` 270 gives. | ±0.05 mm |
| `radio` | U2 | `module` | 21.449, 0 | 14.0 × 10.0 × 0.8 | 0 | Module outline on the silk layer (21): x 14.449 to 28.449, z ±5.0, the same 10.0 × 14.0 mm as u-blox gives (F141). The board file's silk separates an end with no pads (x 25.049 to 28.449; U2's pads are at x 14.749 to 24.749), and the drawing puts the `module` shape's antenna end there with `rot` 0. That is a reading of the drawing only: no research fact says where the antenna is, so the page's text does not say it (fix round 1, finding 3; Left out). The `module` box `h` is the module's own board, not given by any source. | Position ±0.05 mm; antenna end from the silk, estimate; `h` estimate |
| `radio` | U2 | `can` | 19.749, 0 | 10.6 × 10.0 × 3.8 | 0 | Over the part of the module the silk separates from its pad-free end (x 14.449 to 25.049), which the drawing takes as the antenna end (Estimates). Height 3.8 mm is the module's height from u-blox (F141). The can's own outline is in no source. | Footprint estimate; height from the data sheet |
| `crypto` | U4 | `chip` | 1.712, −1.925 | 2.0 × 3.0 × 0.6 | 0 | Documentation-layer outline 2.0 along x, 3.0 along z. Size and height from the IPC name SON50P300X200X60 (F146). Pad 1 and the pin-1 dot at the −x, +z corner, the shape's own pin-1 corner. | ±0.05 mm |
| `charger` | U5 | `chip` | −22.851, 7.85 | 4.0 × 4.0 × 0.9 | 180 | Centre from the element and its thermal pad. Size 4.00 × 4.00 mm from TI (F148); the documentation layer draws 3.5 × 3.5 and the pad ring is 4.31 mm, so TI's size is used. Pad 1 at (−21.601, 5.695) and the silk mark at the +x, −z corner: `rot` 180. Height not read from TI (leftOut). | Position ±0.05 mm; height estimate |
| `regulator-3v3` | U6 | `chip-soic` | −9.451, 5.9 | 3.0 × 2.8 × 1.1 | 180 | SOT25 pads. `w` 3.00 mm (body length) and `h` 1.10 mm (body height) typical from Diodes; `d` 2.80 mm is the width across the leads, Diodes' dimension C (F150), because `chip-soic` takes `d` as the whole lead span and draws five legs only when `d` is at least 0.9 × `w` (fix round 1, finding 2; the first build's `d` 1.6 drew three legs). Unturned, the shape has three legs on +z with pin 1 at the −x end; pins 1 to 3 of U6 are on the −z side with pin 1 at the +x end (pin 1 at (−8.5, 4.7), relative (+0.95, −1.2)), so `rot` 180. | ±0.05 mm |
| `regulator-radio` | U3 | `chip-soic` | 4.849, 5.9 | 3.0 × 2.8 × 1.1 | 180 | As U6 (pin 1 at relative (+0.95, −1.2)). | ±0.05 mm |
| `usb` | J1 | `usb-micro` | −29.251, 0 | 5.6 × 7.5 × 2.6 | 180 | Body outline on the documentation layer: x −32.051 to −26.451 (1.3 mm past the −x edge: `overhang`), z ±3.75 (mounting ears to ±4.4 not counted). Opening toward −x. Hirose's drawing was not opened (leftOut). | Footprint from the board file's drawing, estimate; height estimate |
| `fuse-5v` | F1 | `fuse` | −9.401, −7.85 | 1.6 × 0.8 × 0.9 | 0 | Pads at x −8.601 and −10.201; size and height from the IPC name 0603-1608X90N in the board file (F190). | ±0.05 mm |
| `socket-5pin` | J4 | `jst` | −21.251, −9.725 | 4.25 × 7.0 × 2.9 | 270 | Body outline on the documentation layer: x −24.751 to −17.751, z −11.85 to −7.6, the 7.0 × 4.25 mm of JST's table (F154); height 2.9 mm (F154). The five contact leads leave the body on its +z side, toward the board centre, and its mounting pads SH1 and SH2 are toward the −z edge, so the opening faces −z: `rot` 270. The pinout artwork draws the same (contacts toward the centre). | ±0.1 mm |
| `battery-socket` | J7 | `jst` | −15.351, 8.85 | 6.0 × 7.9 × 5.5 | 90 | Body outline on the documentation layer: x −19.301 to −11.401, z 5.85 to 11.85, the 7.9 × 6 mm of JST's table (F156); height 5.5 mm (F156). Contact leads on the −z side; opening toward the +z edge: `rot` 90. Arduino's photo shows the plug entering from the analog-row edge, and F71's "red wire on your left with the notch facing you" agrees only with this direction. | ±0.1 mm |
| `reset-button` | PB1 | `button` | −12.651, 0 | 4.2 × 5.4 × 2.5 | 0 | Silk outline of the footprint, x −14.751 to −10.551, z ±2.7, with the actuator circle at the centre. C&K's data sheet could not be opened (leftOut). | Footprint from the board file's drawing, estimate; height estimate |
| `led-builtin` | DL1 | `led` | −11.951, −10.55 | 0.8 × 1.6 × 0.8 | 0 | Pads A and C along z; size and height from the IPC name LEDC1608X80N (F159). | ±0.05 mm |
| `led-charge` | DL2 | `led` | −28.601, 6.45 | 1.6 × 0.8 × 0.8 | 0 | As DL1, pads along x. | ±0.05 mm |
| `led-power` | DL3 | `led` | −28.601, −6.4 | 1.6 × 0.8 × 0.8 | 0 | As DL1, pads along x. | ±0.05 mm |
| `led-rgb` | DL4 | `led-rgb` | 9.649, 0 | 4.0 × 4.0 × 1.0 | 0 | Silk outline 4.0 × 4.0 mm (F164), centred on the element. OSRAM's data sheet was not opened (F193, leftOut). | Position ±0.05 mm; size and height estimate |
| `crystal` | Y1 | `crystal-smd` | 0.474, 5.862 | 1.5 × 3.2 × 0.9 | 0 | Documentation-layer outline 1.5 along x, 3.2 along z; 3.2 × 1.5 × 0.9 mm from Abracon (F168). | ±0.05 mm |

**Shapes.** Every kind comes from the shape library and the recipe's shape table: `chip` for the
leadless SAMD21, ATECC508A and BQ24195L, `module` with a `can` for the NINA-W102 (as in the worked
example), `chip-soic` for the two SOT25 regulators, `usb-micro`, `jst` for both sockets, `button`,
`led`, `led-rgb`, `crystal-smd`, and `fuse` for F1. No `box` shape is used. The NINA-W102's
antenna is a PIFA (F141), not a printed trace; the `module` shape's antenna end stands for it, as
the recipe's shape table says for this module. No separate `antenna` shape is drawn.

**Why F1 is drawn.** README "Parts" leaves small parts out unless a watch-out mentions them. The
power watch-out says the +5V pin gives the USB 5 V through a resettable fuse, and the +5V current
row cites its rating, so F1 is a part. The battery fuse F2 is named only in the battery socket's
text and is not drawn.

**Not drawn:** L2 (2.2 µH inductor, a passive no watch-out mentions), F2, the MOSFETs Q1, Q2, Q3
and Q5, the diodes D1 to D3, every resistor and capacitor, the unfitted debug pads J2 (DNP,
bottom), the DNP fiducials FD1 to FD3, and every DNP test point (VSUB, D−, D+, GND, EWK, ESCL,
ESDA, BATT+, BATT−, JCLK, JTMS, JTDO, JGND, GPIO0, RST, TXD, RXD, PGND, LPO_IN).

## Estimates

| Value | Data | Why it is an estimate |
|---|---|---|
| Board thickness | 1.6 mm | No source states it (README settled rule). |
| Mask colour | `#0E7C86` (teal) | Nearest listed colour to Arduino's pinout artwork and photo; no document names it. |
| Pad colour | `#D4AF37` (gold) | Read from Arduino's photo; no document names the finish. |
| Radio module board height | 0.8 mm | No source gives the module's board thickness; the can's 3.8 mm is u-blox's whole-module height. |
| Radio can footprint | 10.6 × 10.0 mm | The silk line that separates the antenna area; no source draws the can. |
| BQ24195L height | 0.9 mm | TI's height is on its drawing pages, which were not read (research leftOut). |
| Micro-USB body | 5.6 × 7.5 × 2.6 mm | Footprint from the board file's documentation layer, not a maker drawing (Hirose refused the request); height guessed. |
| Reset button body | 4.2 × 5.4 × 2.5 mm | Footprint from the board file's silk outline (C&K's PDF could not be opened); height guessed. |
| RGB LED body | 4.0 × 4.0 × 1.0 mm | Footprint from the board file's silk outline (F164); OSRAM's data sheet not opened; height guessed. The schematic device is named "5050" (F163), which suggests a larger part than the 4 mm footprint; not used. |
| Radio antenna end | +x end of U2 | Read from the board file's silk (the pad-free end of the module outline); no research fact places the antenna. Drawn only, not stated in the text. |

No pin position is estimated: every pin is a board-file pad. J3's and J5's pads are from
`eagle.py`'s output; J4's and J7's are from the scratch wrapper around the same reader (Tool
gap, above).

## Choices made where the research left a question open

1. **Header style.** `holes`, by recipe Answer 4 (Headers, above): changed to `female-up` in fix
   round 1 and back to `holes` in fix round 2. For the coordinator to rule.
2. **Current per pin.** README rule 3 (limits: the lower current wins) and the recipe's authority
   table (I/O drive from the chip maker): the drive rows and the watch-out give Microchip's 2 mA
   out and 2.5 mA in at normal drive (F126), because the core's `pinMode(OUTPUT)` does not set the
   strong-drive bit (F104). Arduino's 7 mA (F122, F123) is in the notes and a conflict. The
   recipe's per-board note asks for a "7 mA per pin" watch-out; the research's conflicts entry
   explains why the page uses the lower figure, as the pilot did with Renesas's 4 mA. The page
   says only that Arduino's 7 mA is the same number as Microchip's strong-drive figure, never
   that Arduino took it from there: no source says where Arduino's figure comes from (fix round
   1, finding 4). The per-pin row cites the Tech Specs and the pinout, as recipe step 10 asks.
3. **VIN 5.5 V** sits in the recommended table, with an absolute-maximum row that says "Not
   specified by Arduino as an absolute maximum", because recipe step 11 allows no absolute-maximum
   row from an Arduino page. The typical 5 V comes from the battery guide (F121).
4. **Temperature.** The narrower −20 to 80 °C (F119) against −40 to 85 °C (F118), README rule 3.
5. **Voltage on D11 to D14.** An absolute-maximum row joins two sourced facts: these pins (and
   J4's SDA and SCL) are wired to the NINA module (F109, F111), and u-blox allows −0.3 to 3.6 V on
   its digital pins (F132). It is lower than the SAMD21's VDD + 0.6 V.
6. **SPI SS on D4** has the bus role without `default`, and its note quotes the core's own
   comment that SS is not used (F81).
7. **Chip analog channels on D2, D3, D11 and D12** are in `functions` only; D2 and D3 carry a note
   that `analogRead(2)` and `analogRead(3)` read A2 and A3 (F96, F98). No `analog-in` tag.
8. **Pin groups.** The drive note lists which header pins share a current group, from the SAMD21's
   48-pin cluster table (F127) and each pin's port (F73, F74, F76, F77).
9. **Careful pins.** AREF (two capacitors to ground, F188), D6 (LED transistor and pull-down,
   F107), D11 and D12 and their socket twins (shared I2C bus with pull-ups, used at start-up,
   F109, F101), D13 and D14 (wired to the NINA UART, F111), VIN (5.5 V maximum, F117). RESET and
   D7 have notes only, as the research suggested.
10. **No `tryIt` for the RGB LED.** The research quotes only `WiFiDrv::pinMode(25, OUTPUT);`
    (F165), which sets the pin up but lights nothing, and not the tutorial's lines that light the
    LED. The first build's `tryIt` with that one line was removed in fix round 1 (finding 8); the
    part's text still says the LED is driven through the WiFiNINA library on the module's pins 25,
    26 and 27.
11. **No `tryIt` for `LED_BUILTIN`.** The research shows D6 drives a transistor that switches the
    LED (F107) but quotes nothing that says HIGH lights it.
12. **Battery charger and power LED texts** say only what the schematic wires (F160) and what the
    battery guide says about the charge LED (F162).
13. **Battery socket pins have no `functions`.** No maker pin table names J7's two contacts, so
    the entries carry only `name` and the polarity in the note (fix round 1, finding 11).
14. **The foam watch-out** has the badge label "Every header pin", as the other all-pin
    watch-outs use "Every signal pin" (fix round 1, finding 9). Fix round 2 states Arduino's
    warning as a fact ("Arduino warns of erratic behaviour if you leave it on") instead of
    "the board may behave erratically" (voice: say what happens).
15. **Highest signal voltage** (fix round 2, finding 2). Arduino's rule, never more than 3.3 V on
    the digital and analog pins (F15), is the recommended row's maximum and leads the first
    watch-out. Microchip's VDD + 0.6 V (F124) and u-blox's 3.6 V (F132) are absolute maximum
    ratings: they stay in the absolute-maximum table only, each row's note repeats Arduino's
    3.3 V rule, and a conflict "Highest voltage on a signal pin" shows the difference (README
    rule 3: the safer limit wins). The first watch-out no longer gives the chip makers' figures.
16. **Charge current wording** (fix round 2, finding 3). The watch-out, the charge-current row's
    note and the charger's text now say what F128 says, a minimum charge current of 512 mA that
    the battery has to accept, and no longer say the charger "never" charges below it. F131's
    512 to 2496 mA is the BQ24195L's fast-charge register range and is not on the page.
17. **The SAMD21's link to the radio** (fix round 2, finding 6). SPI on chip pins that reach no
    header (F142, F99, F187) and `Serial1` on D13 and D14 (F143, F111, F85). The microcontroller's
    and the radio's texts both say so; the radio's text no longer suggests D13 and D14 are a
    separate connection.

## Left out

From the research file's `leftOut`, each kept out of the page:

- Board thickness (estimated, 1.6 mm).
- A recommended VIN range: the datasheet gives only maximums; the VIN row has a typical 5 V from
  the battery guide and the 5.5 V maximum.
- Total current for all pins: the row says "Not specified by Arduino beyond the pin groups" and
  gives Microchip's per-supply-pin figures in its note.
- Current from the +3V3 pin: no Arduino figure for the pin; the row's note gives the power tree's
  600 mA and says the regulator is shared.
- Current from the +5V pin: no Arduino figure; the row's note gives Bourns's fuse rating.
- An absolute-maximum table for the board: rows come from Microchip and u-blox only.
- The name "ESLOV" for J4: no source opened uses it. The page calls it the 5-pin I2C socket.
- The ATECC508A's I2C address and Microchip's body height (the IPC package name gives the size).
- Hirose's and C&K's body sizes (estimated from the board file's outlines).
- The BQ24195L's height and the RGB LED's height (estimated).
- L2's size (not drawn).
- Which NINA-W102 hardware version (-00B or -01B) is fitted.
- A side view or photo showing pins under the board: none found, so by recipe Answer 4 the rows
  are drawn as `holes` (Headers).

Also left out while building the page:

- The BQ24195L's own 22 V absolute maximum (F130) and the AP2112's 6.5 V (F133): chip ratings
  that are not board limits and would invite a supply above Arduino's 5.5 V.
- The battery-sense divider and `ADC_BATTERY`: not on the page, so the divider conflict (F171
  against F204) stays in the research file.
- What happens when RESET is pulled low: the research quotes only the wiring (F113, F189), so the
  RESET note states only the wiring.
- That `digitalWrite(LED_BUILTIN, HIGH)` lights the LED (no quote; see Choices 11).
- The schematic's "5050" device name for DL4 (see Estimates).
- The "CHRG" silk beside the charge LED seen in Arduino's photo: not a pin label.
- Every `alsoWorthKnowing` item: custom NINA firmware and radio certification, the NINA SWD links,
  battery sense and the start-up battery check, the inverted NINA reset logic, the charger's boost
  mode, the power tree's per-chip currents, injection current, pull-up resistance, the list of MKR
  shields and carriers, the DNP test points, and the Tech Specs weight of 32 g.
- The USB host jumper sentence (F136) as an instruction: no jumper exists in the V2.0 board file
  (research conflict "USB host note"), so the USB part gives the pinout's OTG note (F137). Since
  fix round 2 the disagreement itself is shown under "Where sources disagree".
- The older datasheet revision 1 under Downloads with its "2MByte SPI Flash" (F179): the page
  cites revision 6 only.

Taken out in fix round 1:

- Where the radio module's antenna is ("at the end nearest the board's far edge"): no research
  fact places it (F141 says only that the antenna is built in; F140 gives only U2's position and
  turn). The drawing still puts the `module` shape's antenna end at the pad-free end of U2's silk
  outline (Parts, Estimates).
- The RGB LED `tryIt` (`WiFiDrv::pinMode(25, OUTPUT);`): it lights nothing on its own, and the
  tutorial's lines that light the LED are not quoted in the research (Choices 10).
- The battery socket pins' `functions` "Battery +" and "Battery −": no maker pin table gives
  them (Choices 13).
- Any statement that Arduino's 7 mA per pin is the strong-drive figure: the sources show only
  that the two numbers are equal (Choices 2).

Taken out in fix round 2:

- "The charger never charges at less than 512 mA" and "never charges at less than this": no
  source says "never"; F128 gives a minimum charge current (Choices 16).
- The chip makers' absolute maximum figures in the first watch-out ("allows at most 0.6 V above
  the chip's 3.3 V supply", "allows 3.6 V"): they read as safe levels. They remain in the
  absolute-maximum table and the new conflict (Choices 15).
- "With the site's position tool" in the `modelNote`: the J4 and J7 contacts and the chips'
  pin-1 marks were not read from the tool's output (Tool gap).
- The `female-up` style on J3 and J5, and the `modelNote` sentence that the rows are drawn as
  sockets (Headers).

## Conflicts

Shown on the page: highest voltage at VIN; highest voltage on a signal pin (new in fix round 2);
current per pin; operating temperature; the +5V pin; USB host mode (new in fix round 2: the
research's "USB host note", F136 against F137, because the USB part states the pinout's OTG
note); I2C pins; PWM pins; interrupt pins; number of digital pins; header numbering; the Serial1
transmit pin; the radio module's serial lines (new in fix round 2: F111 against F112 and F143);
RGB LED colours; the 3.3 V supply (power tree against schematic); the charger part number;
mounting holes and the digital row.

The radio module's serial lines: the pinout (F112) and the datasheet's table (F143) put the
module's UART_RXD with PB23 (D13, Serial1 RX) and UART_TXD with Serial1 TX, while the schematic
(F111) joins D13 to the module's UART_TXD/GPIO1 and D14 to its UART_RXD/GPIO3. The page follows
the schematic, the recipe's authority for which chip pin reaches each part on the board. The
round-2 reader opened u-blox's NINA-W10 data sheet R17 (pin table, p18), which agrees with the
schematic; that reading is not in the research file, so the page does not cite it.

Kept in the research file only: the datasheet versions, the USB socket type ("Micro USB (USB-B)"
against the ZX62-AB footprint), the pinout's function typos, the inductor marking, the
battery-sense divider, and the header body (the subject of note 1 for the coordinator).

## Sources

Ordered as README section 4 asks (reordered in fix round 2): the maker's page and guides (hardware
page, its Tech Specs tab and the notes above it, then Arduino's battery guide, battery
application note and RGB LED tutorial), data sheets (Arduino's datasheet, its power-tree section
and Arduino's full pinout, then the chip and part makers'), the schematic (PDF, then the Eagle
`.sch`), the drawing sections of the datasheet and the Eagle board file, code, and anything else
(the language reference pages).

`hardware-page` is cited in the `modelNote` for the board's one part number, ABX00023 (F2, read
from the hardware page's page data). Fix round 1 also added citations where the cited sources did
not carry the claim: `{tech-specs}` for "32-bit" (F8) in the first feature and the
microcontroller's summary, `{eagle-sch}` and `{jst-sh-catalogue}` for the JST SH socket (F153,
F154) in the features, and `tech-specs` (and `pinout` on the per-pin row) in the `src` of the VIN
and per-pin current rows whose notes cite them. Fix round 2 added `{eagle-brd}` after "Orange." and
"Green." in the charge and power LEDs' summaries (the colours are the board file's element values,
F159; the round-2 reader flagged the charge LED, and the power LED had the same gap),
`{jst-sh-catalogue}` to the 5-pin socket's summary and part-number fact (only F154 names JST SH),
`{tech-specs-notes}` to the signal-level row and the two pin-voltage absolute-maximum rows, and
`variant-h` to the radio part's `src`.

Links are the pages a person can read:

- `tech-specs` and `tech-specs-notes` link the hardware page, whose Tech Specs tab shows the text
  of `tech-specs.yml` and `tech-specs.md` (research linkNotes: the same text as the page data).
- `power-tree`, `outline-drawing`, `holes-drawing` and `connectors-drawing` link the datasheet PDF,
  whose sections 3.5, 6.1, 6.2 and 6.3 hold the images the research read (research locators);
  their labels name the section.
- `eagle-brd` and `eagle-sch` link the hardware page, whose Downloads list holds the CAD zip; the
  `/static/<hash>/` URL changes on re-upload.
- `datasheet` is the `/resources/` PDF, revision 6, never the older Downloads copy.
- The tutorials and language reference link docs.arduino.cc pages, not their Markdown or `.adoc`
  sources.

## Notes for the coordinator

1. **Header style needs your ruling before publishing.** Both 14-way rows are `holes` again, as
   recipe Answer 4 says when no Arduino picture shows pins pointing down (Headers). The board is
   sold with headers fitted (F26), the only Arduino picture of its top (F178) shows black female
   sockets, and the foam on the "board pins" (F25) and the schematic's `-MALE/FEMALE` part (F33)
   suggest a stacking header, sockets on top with long pins below. Your choice is between:
   `holes` (now: follows Answer 4, draws no header, and the `modelNote` says why); `female-up`
   (draws the sockets the photo shows, but short pin ends below, so the long pins F25 and F33
   suggest are missing: change the two `style` values and one `modelNote` sentence); or a new
   stacking style, which the format does not have (a schema change). Builder's view: `holes`
   until a picture of the underside settles it, because it claims nothing the sources do not show.
2. **Tool gap: `eagle.py` prints no surface-mount pads.** It lists `pads` only for through-hole
   and edge pads, so the pins of the SMT sockets J4 and J7 (and the chips' pin-1 pads) could not
   be read from its output. The first build read them with a scratch wrapper around the
   repository's own reader (How positions were read), which README rule 6 says to report rather
   than do. Both second readers checked them against the board file and found no error. A
   `--pads` option (all pads of named parts) would close the gap for every Eagle board with SMT
   sockets; until then J4's and J7's positions rest on that wrapper, not on the tool's output.
3. **7 mA watch-out needs your agreement.** The recipe's per-board note asks for a "7 mA per pin"
   watch-out (pinout, Tech Specs). The page's headline is Microchip's 2 mA out and 2.5 mA in at
   the core's normal drive strength (F126, F104), with Arduino's 7 mA in the watch-out's text, the
   drive rows' notes and a conflict (Choices 2; research conflict "Current per pin"). That is a
   deliberate change from the recipe under README rule 3 (the lower current wins). Say if you
   want 7 mA as the headline figure instead.
