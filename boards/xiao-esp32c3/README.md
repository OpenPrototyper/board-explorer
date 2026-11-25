# Seeed Studio XIAO ESP32C3: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
which values are estimates, the licence of every vendor file read, and what was left out.
Checked on 2026-11-24. Review fix round 1 applied on 2026-11-25 (see "Fix round 1" below).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the long side (USB end negative, antenna end positive), `z` across it (the D0 to D6
row positive, the D7 to 5V row negative). Shapes stand on the top face; `h` is height above it.
Underside pads use the same frame, still seen from above.

## Credit and licence

Positions, sizes and pin order are read from Seeed Studio's XIAO ESP32-C3 KiCad project v1.3.
Seeed's KiCad schematic sheets and the schematic PDF carry the mark "CC BY-SA 4.0" (Creative
Commons Attribution-ShareAlike 4.0); the `.kicad_pcb` file has no licence text of its own and
ships in the same zip. Thanks to Seeed Studio for publishing the design. No Seeed or Espressif
file is copied into this repository: everything was downloaded to a scratch folder outside it,
and only numbers were written down.

## Vendor files used for the model

| File | Link | What was read | Licence |
|---|---|---|---|
| `XIAO_ESP32C3_v1.3_KiCad_260116.zip` (339,671 bytes, md5 3a583ff425fde3578a2f272c81e8cfbf, the same file the research recheck used), member `202003511_XIAO ESP32C3_v1.3_SCH&PCB_260116/XIAO ESP32C3_v1.3.kicad_pcb` (697,553 bytes, KiCad 9) | https://files.seeedstudio.com/wiki/XIAO_WiFi/Resources/XIAO_ESP32C3_v1.3_KiCad_260116.zip | Outline, thickness, edge pads and their nets, underside pads, every footprint position; silkscreen, courtyard and mask extents of the visible parts | CC BY-SA 4.0 on the schematic sheets in the zip; none printed in the `.kicad_pcb`. Credited above. |
| `seeed-studio-xiao-esp32s3-3d_model.zip` (4,382,912 bytes, md5 f18489e02c243a3e452948785d9ef122), member `XIAO-ESP32S3 v2.step` | https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/seeed-studio-xiao-esp32s3-3d_model.zip | Seeed's 3D model of the other XIAO board. The U.FL antenna socket's height comes from it: the solid `U.FL-R-SMT-1_10_ v1` is the same part number as this board's ANT0 (README section 6, recipe answer 1). It also guides the other height estimates, which stay estimates because those parts have no matching part number. | No licence text in the zip or the STEP. |

Files the research read for facts, with their licences (from `research.json`):

| File | Licence |
|---|---|
| Wiki page (`xiao-c3-wiki`) | "Copyright © 2026 Seeed Studio, Inc." |
| Schematic PDF v1.3 (`xiao-c3-schematic`) | CC BY-SA 4.0 on every sheet |
| ESP32-C3 datasheet v2.5 (`c3-datasheet`) and Seeed's copy of v1.2 | "All rights reserved" (Espressif) |
| `pins_arduino.h`, `boards.txt` (`arduino-pins`, `arduino-boards`) | LGPL 2.1 (arduino-esp32 repository) |
| Pinout `.xlsx`, both DXF zips, XIAO footprint and symbol libraries | None printed in the files |

## How positions were obtained

Every position on the page went through a position tool. Nothing was converted by hand.

1. Board file, as the recipe says (`--top right`: the USB end, KiCad's right edge, becomes the
   top of the flat drawing):

   ```
   python3 -I tools/positions/kicad.py "<scratch>/XIAO ESP32C3_v1.3.kicad_pcb" --top right
   ```

   Output checked against the recipe's anchors, all exact: outline 20.955 x 17.780; edge rows
   at z = ±7.62; U4 ESP32-C3FH4 at x +0.686, z -2.388. Its one warning, "outline: 2 inner
   closed shapes (cutouts or slots) left out of the outline", is the two slots under the cover
   (see Left out). No part or pad lies outside the board.

2. Body extents. The tool's part box is the pad area. For the parts whose body differs from it
   (USB-C socket, antenna socket, buttons, LED) and for the cover's mask frame, I read the
   silkscreen, courtyard and mask extents from the same file with a scratch script that uses
   `kicad.py`'s own parser and footprint transform, typed them into a CSV in KiCad's frame
   (mm from the outline's upper-left corner, y down), and converted them with:

   ```
   python3 -I tools/positions/table.py bodies.csv --board 20.955 17.78 --top right --y down
   ```

   Where a part is in both outputs, the centres agree to 0.001 mm (BOOT0 8.954 against 8.953,
   CHG0 and U4 exact).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length x width | 20.955 x 17.780 mm | `Edge.Cuts` bounding box | Exact (board file) |
| Thickness | 1.6 mm | `(general (thickness 1.6))` | Exact (board file) |
| Corner radius | 1.905 mm | `Edge.Cuts` arcs (the v1.2 drawing says 1.9063: conflict) | Exact (board file) |
| Mounting holes | none | No hole of 2 mm or more; the only unplated holes are the buttons' and the USB socket's locating pegs | Exact |
| Mask colour | black `#1B2333` | Seeed's photos only; no document states it | From photos |
| Pad colour | gold `#D4AF37` | Seeed's photos only | From photos |

## Headers

Pin 1 of each header is pad 1 of its footprint in the board file (README, Settled: numbering).
Pin positions are the centres of pads 1 to 7, the 1.5 mm through-hole pads 1.27 mm in from the
edge (recipe answer 3). Pads 13 to 19 are the half-holes on the edge line (z = ±8.89) and carry
the same nets; they are not separate pins.

| Header | Origin (pin 1) | Step | Pitch | Last pin | Nets, pin 1 first (board file) |
|---|---|---|---|---|---|
| J2, castellated, left side | x -7.556, z +7.620 (USB end) | +1 | 2.54 | x +7.684 | D0, D1, D2, D3, D4, D5, TX_D6 |
| J1, castellated, right side | x +7.684, z -7.620 (antenna end) | -1 | 2.54 | x -7.556 | RX_D7, D8, D9, D10, VCC_3V3, GND, VUSB |
| BAT, `smt-pad`, underside | x -0.317, z +4.445 (BAT0) | -1 | 1.905 | x -2.222 (GND0) | VBAT, GND |

The pad rows' middle is 0.064 mm off the outline centre toward the antenna end, as the research
expected; it is in the file, not an error.

The battery pads are two one-pad footprints, BAT0 and GND0, so the board file gives them no
order. The order (BAT+ first) follows Seeed's KiCad symbol for the board, which numbers them 21
(VBAT) and 22 (GND). Their names BAT+ and BAT- come from Seeed's underside pin picture; each pad
is 1.016 along x by 2.032 along z.

Pin names follow recipe answer 4: `name` is the Pin Map's Chip Pin (`GPIO2`) and `printed` is
the XIAO pin (`D0`), which the underside silkscreen prints. The three power pads have no Chip
Pin, so `name` is the Pin Map's XIAO Pin (5V, GND, 3V3); the underside prints the 5V pad as
VUSB, so that pin has `printed: "VUSB"`.

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up.

| Part | Designator | Centre | Size w x d x h | How it was obtained | How sure |
|---|---|---|---|---|---|
| Cover over the chip (`esp32-c3`, `can`) | none (no footprint); U4 ESP32-C3FH4 under it | +1.651, 0.000 | 10.414 x 12.573 x 2.0 | Footprint: the centre-lines of the 11 board-level F.Mask strips (0.381 mm wide) that frame the chip area; the frame's outer edge is 10.795 x 12.954 and matches the board-level F.SilkS rectangle. Seeed's straight-on photo measures about 10.1 x 12.6 (research F118). Height: estimate (below). | Footprint ±0.2 mm; height estimate |
| USB-C socket (`usb`, `usb-c`, rot 180) | USB0, UBF31-0171 | -8.311, 0.000 | 7.35 x 9.00 x 3.2 | F.SilkS extents of the footprint (the anchor at x -4.635 is the back edge, not the centre). The front reaches x -11.986, 1.51 mm past the board's -x edge, so `overhang: true`. The opening faces -x. Height: estimate. | Outline ±0.1 mm; height estimate |
| U.FL antenna socket (`antenna-socket`, `ufl`) | ANT0, U.FL-R-SMT-1 | +9.080, 0.000 | 2.6 x 2.6 x 1.25 | Size w x d: the footprint name `U-FL3P-SMD-2.6X2.6X1.0MM`; the base plate of the same part in Seeed's S3 3D model is also 2.600 x 2.600 (research conflict entry); the solid's whole envelope is 3.0 x 3.1. Height: 1.25 mm from Seeed's XIAO ESP32S3 3D model, solid `U.FL-R-SMT-1_10_ v1`, the same part number, read with `step.py --top right --up y` (base 0.0, height 1.25; run twice, the second time on 2026-11-25, same result). Recipe answer 1 and README section 6 put that file before the part maker's datasheet and estimates; the footprint name's 1.0 is not in that order. Centre is the footprint anchor: the courtyard (2.794 x 4.064) is centred on it, and the two ground tabs sit at its x. The pad box (centre +8.579) is off-centre because the signal pad sticks out on one side. | Position ±0.1 mm; height from a Seeed 3D file of the same part number |
| BOOT button (`boot`, `button`) | BOOT0, TD-1183SN-A3N-D1R | +8.953, +4.445 | 2.6 x 3.0 x 0.8 | F.SilkS outline, centred on the anchor and the locating peg. Pads run 4.1 along z, past the outline. Height: estimate. | Position ±0.1 mm; height estimate |
| RESET button (`reset`, `button`) | RST0, TD-1183SN-A3N-D1R | +8.953, -4.445 | 2.6 x 3.0 x 0.8 | Same as BOOT0. | Position ±0.1 mm; height estimate |
| Charge LED (`charge-led`, `led`) | CHG0, red, LED-0402 | -9.855, -5.715 | 0.508 x 1.016 x 0.4 | F.CrtYd extents (pads 0.508 x 1.151). Height: estimate. | Position ±0.05 mm; height estimate |

All parts sit square to the board; none is turned at another angle.

The mirror check to make on the first render, against Seeed's front pin picture (USB at the
top): D0 top left and D6 bottom left; D7 bottom right and 5V top right; B button bottom left,
R button bottom right, U.FL antenna socket bottom middle; charge LED top right beside the USB socket.
The data puts J2 pin 1 (D0) at -x, +z; J1 pin 1 (D7) at +x, -z; BOOT0 at +x, +z; RST0 at +x,
-z; CHG0 at -x, -z; the board file's own silkscreen "B" at (+9.345, +7.376), "R" at (+9.345,
-7.229) and "CH" at (-8.572, -5.842) agree.

## Estimates

Every value below is an estimate. No source gives it.

| Value | Estimate | Why this number |
|---|---|---|
| Height of the metal cover | 2.0 mm | No Seeed file of this board gives it (the only C3 3D model is on GrabCAD, which returned 403 and may not be opened by hand: recipe answer 1). Seeed's 3D model of the XIAO ESP32S3, read with `step.py --top right --up y`, has a solid `Shield` of nearly the same footprint (10.6 x 12.6, centre x +1.533) standing 2.0 mm above its board. That is a different part on a different board, so the value is an estimate, not a source. Seeed's angled photo shows the C3's wall taller than the 1.6 mm board edge (research leftOut). |
| Height of the USB-C socket | 3.2 mm | The same S3 model's USB-C shell (solid `CHAMFER9` in `USB TYPE C PORT`) is 3.21 mm above its board, but the model names no part number, so README section 6's "same part number" rule does not apply. |
| Height of the BOOT and RESET buttons | 0.8 mm | No source names TD-1183SN-A3N-D1R's height. For scale only: the S3's different SKTAAAE010 buttons are 0.73 mm in the S3 model. |
| Height of the charge LED | 0.4 mm | No source. The footprint is named LED-0402 and its courtyard is 0.508 x 1.016. |

Not estimates: the board's thickness (1.6 mm, from the board file), the U.FL antenna socket's
height (1.25 mm, from Seeed's XIAO ESP32S3 3D model, which uses the same part number
U.FL-R-SMT-1: README section 6 and recipe answer 1), every position and every footprint size
above.

## Box shapes

None. Every part uses a library shape: `can`, `usb-c`, `ufl`, `button` (twice), `led`.

## Decisions taken while building

- **The cover and the parts under it.** The recipe's shapes table draws U4 as `chip`, U2 as
  `chip-soic` and the crystals as `crystal-smd`, but it assumed no cover. Seeed's photos show a
  metal cover over all of them, and the coordinator's settled rule (README section 4) draws such
  a cover as a `can` over the area the board file outlines. Following the research notes and the
  S3 pattern in the same recipe ("U1 ESP32-S3R8 under its shield: `can`"), the chip part
  carries the `can` shape and its text names what is under the cover. U4, U1, U2, X4, X2, Q1,
  D1, F1 and the small resistors and capacitors are not drawn: they cannot be seen.
- **JTAG pads.** Left out, as the recipe decides (debug pads, no header fitted). The research
  read all six test pads: TP2 to TP5 are D2 to D5 (MTMS, MTDI, MTCK, MTDO), TP1 is GND and TP6
  is EN. TP1 and TP6 are not JTAG signals; they were left out with the others because they are
  part of the same 2 x 3 debug pad block. Reported to the coordinator, as the recipe asks. The
  "Six pins have a second job" watch-out names D2 to D5, and each of those pins' warnings says it
  reaches a test pad.
- **D3 is not tagged analog-in** (recipe step 8, README rule 3: the core defines no `A3`). Its
  warning and the analog watch-out say why; the conflict is on the page.
- **D4 is not tagged analog-in**, although the Pin Map's MTCK row says "JTAG, ADC" (the datasheet
  gives GPIO6 no ADC channel).
- **PWM and interrupt** are tagged on no pin. Every GPIO can do both (ESP-IDF: "peripheral output
  signals can be routed to any IO pins", F61; datasheet: input GPIOs can raise interrupts, F121),
  so `pinIntro` says so once, as the settled `interrupt` rule asks and as the ESP32-S3-DevKitC-1
  page does. Seeed's count ("11 digital I/O that can be used as PWM pins", F62) stays in the
  features list.
- **Pull resistors after reset** (F128) are one sentence in `pinIntro`: D4 (by default), D6, D7
  and D9 have the chip's weak pull-up on, the other D pins none. D9's board pull-up (10 kΩ) is in
  its note.
- **One name per thing.** The cover is "metal cover" everywhere; the antenna connector is "U.FL
  antenna socket" everywhere (part name, watch-out, features); the USB connector is "USB-C
  socket"; "box" is no longer used on the page.
- **Limits.** 3V3 current 500 mA, the lower of Seeed's two figures (README rule 3). Board
  temperature -40 to 85 °C, narrower than the chip's. Rows Seeed leaves blank say "Not
  specified by Seeed". Seeed's "Input voltage (VIN): 5V" is shown as Seeed's input voltage, not
  as a range for the 5V pin, because Seeed does not say which pad VIN is.
- **Charger.** No part number on the page (XC6802MR in the schematic symbol, ETA4054 in the
  revision table).
- **Fact chip "14 edge pins".** The headers hold 16 pins (14 edge pins and the two battery
  pads), so a chip saying "16 pins" would pass the count check but mislead; "14 edge pins" is
  what a reader means and is not of the checked form "N pins".
- **Filter `breadboard`.** The page models the board without pins, but Seeed calls it
  "Breadboard-friendly" and puts two 7-pin headers in the box (research F3, F120).

## Left out

- **Two slots cut through the board**, 1.270 x 0.508 mm, at x +5.397, z ±6.223, under the
  cover's sides near its antenna-end corners. The schema's `holes` are round, and the tool left
  them out of the outline. They are hidden under the cover's walls. Not drawn.
- **The six underside test pads** TP1 to TP6 (see Decisions).
- **The bare copper square under the chip on the underside** (a 2.794 mm mask opening). No
  document says what it is for; it is not a pin.
- **Parts under the cover** (see Decisions).
- **Height and part number of the metal cover**: no source (its height is an estimate).
- **Heights of the USB-C socket, the buttons and the LED**: no source (estimates above).
- **Maximum current per pin; current and voltage limits of the 5V pin and the battery pads;
  battery charge voltage and protection figures**: not specified by Seeed. The limits tables carry
  "Not specified by Seeed" rows. Fuse F1 is marked 6V_500mA in the schematic, but Seeed states no
  limit from it, and the 5V pin sits before it.
- **The number of UARTs** (1 or 2): Seeed's page says both; no tiebreaker.
- **Licence** of the pinout sheet, both DXF zips, the footprint and symbol libraries and the
  S3 3D model: none printed in the files.

Known, sourced in `research.json`, but not on the page: power-up glitches on D4, D5, D7 and D10
(datasheet Table 2-2); Wi-Fi transmit peaks of 335 mA; the 5.1 kΩ USB-C configuration resistors; that the board fits Seeed's Grove Shield and expansion board; the four
copper layers; Seeed's measured currents in each sleep mode; the radio approval numbers on the
cover; that USB and a battery may be connected together (Seeed: "built-in circuit protection
chip").

## Conflicts between sources

The page shows thirteen. Also in `research.json` but not on the page:

- **Corner radius.** The v1.2 drawing gives 1.9063 mm; the v1.3 board file draws 1.905 mm. The
  page uses the board file.
- **Deep-sleep current.** 44 µA in Seeed's specification table and low-power report, about
  43 µA in its feature list. The page uses 44 µA.
- **U.FL antenna socket height.** The footprint name gives 1.0 mm, which the recipe's C3 Geometry
  section mentions. The same part number (solid `U.FL-R-SMT-1_10_ v1`) in Seeed's XIAO ESP32S3 3D
  model stands 1.25 mm above its board (`step.py`: base 0.0, height 1.25). Recipe answer 1, which
  overrides the recipe text above it, sets the height order as README section 6's: another Seeed
  3D file with the same part number, then the part maker's datasheet, then a labelled estimate.
  Footprint names are not in that order, so the page uses 1.25 mm (changed in fix round 1). The
  last sentence of this entry in `research.json` ("The page follows the recipe (1.0 mm)") is now
  out of date; the research file was not edited.

## Fix round 1 (2026-11-25)

What the reviewer's thirteen findings changed in `board.json`:

1. U.FL antenna socket height 1.0 to 1.25 mm (Seeed S3 3D model, same part number; above).
2. D8 and D9 warnings and the "read at reset" watch-out now say D8 and D9 are the default SCK
   and MISO, so an SPI device on the default pins sits on two pins read at reset (F26).
3. No pin is tagged `pwm`; `pinIntro` says once that any GPIO can send PWM or raise an interrupt.
4. The 1000 mA all-pins row has a note: on this board the pins draw from the 3.3 V rail, rated
   500 mA by Seeed (F14, F68).
5. One name per thing: "metal cover", "U.FL antenna socket", "USB-C socket"; "box" removed.
6. The 700 mA note cites the wiki (Power Pins, F67) as well as the schematic (F73); the matching
   conflict entry got the same citation.
7. The D3 GPIO conflict cites the wiki pin map (F31) as well as the core (F22).
8. The BOOT half of the read-at-reset sentence is now its own sentence, cited to the board file
   (F85) and the wiki (F86); esptool is cited only for D8 and D9 (F50).
9. `pinIntro`, the page summary, the chip part's summary, the antenna part's summary and the
   analog watch-out's first sentence carry their citations sentence by sentence.
10. USB-C socket body: the data lines reach the chip's USB pins through two 22 Ω resistors (F59).
11. ADC2 is explained where it appears ("the chip's second analog-to-digital converter") in the
    D3 warning and the analog watch-out (F55).
12. The limits note names Espressif's hardware design FAQ as the source of the 3.6 V row.
13. F128 (pull resistors after reset) is now in `pinIntro`; F81 (no pin reads the battery
    voltage) is now the last sentence of the power watch-out.

## For the coordinator

- TP1 (GND) and TP6 (EN) are not JTAG pads; they are left out with TP2 to TP5 (recipe: report
  before leaving out). EN is printed on the underside and is the only place EN reaches besides
  the RESET button.
- The two slots in `Edge.Cuts` cannot be written in the schema (round holes only). They sit
  under the cover and are not drawn.
- U.FL antenna socket height is now 1.25 mm (S3 3D model, same part number), following recipe
  answer 1. The recipe's C3 Geometry line "footprint names give U.FL 1.0 mm" and the last
  sentence of the matching `research.json` conflict entry still say 1.0 mm. The recipe is outside
  this folder, and the research file was left as it is (builders do not change it); either may
  need a one-line update.
- The recipe's shapes table (`chip`, `chip-soic`, `crystal-smd` for U4, U2 and the crystals)
  is overridden by the cover; one `can` shape on the chip part replaces them.
