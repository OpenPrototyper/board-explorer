# Seeed Studio XIAO ESP32-S3: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote (fact ids F1 to F173 below are that file's). These notes record where the
geometry came from, how sure each number is, which values are estimates, the licence of every
vendor file read, and what was left out. Built on 2026-11-25 from the research checked that day,
then corrected in two fix rounds the same day (tables at the end).

**Status: blocked on one coordinator ruling.** The edge pins sit on the header-hole rows
(z ±7.620), following a "coordinator ruling" that is written only in `research.json` and not in
the recipe, whose anchor for this case fails. Do not publish until the coordinator confirms it
(first item under "For the coordinator").

The page models the Standard board (not Sense, not Plus), board V1.5, SKU 113991114, sold without
pins and without the board-to-board connector (recipe decisions).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the long side (USB end negative, antenna end positive), `z` across it (the D0 to D6 row
positive, the D7 to 5V row negative). Shapes stand on the top face; `h` is height above it.
Underside pads use the same frame, still seen from above.

## Credit and licence

Positions, sizes and pin order are read from Seeed Studio's XIAO ESP32-S3 KiCad project (board
file `XIAO ESP32S3_V1.5.kicad_pcb`). Seeed's KiCad schematic sheets and the schematic PDF carry
the mark "CC BY-SA 4.0" (Creative Commons Attribution-ShareAlike 4.0) (F154, F155); the
`.kicad_pcb` file has no licence text of its own and ships in the same zip. Heights are read from
Seeed's 3D model, which carries no licence text. Thanks to Seeed Studio for publishing the design.
No Seeed or Espressif file is copied into this repository: everything was downloaded to a scratch
folder outside it, and only numbers were written down.

## Vendor files used for the model

| File | Link | What was read | Licence |
|---|---|---|---|
| `202003751_XIAO ESP32S3_v1.4_SCH&PCB_260226.zip` (836,170 bytes, md5 4ead91789843457802a8e995c2209457, the same file the research read), member `202003753_XIAO ESP32S3 Sense_v1.5_SCH&PCB_260226/XIAO ESP32S3_V1.5.kicad_pcb` (1,281,214 bytes, KiCad 9) | https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/202003751_XIAO%20ESP32S3_v1.4_SCH&PCB_260226.zip | Outline, edge pads (footprint U9), underside pads, every footprint position; silkscreen and courtyard extents of the visible parts; the shield's solder-mask frame | CC BY-SA 4.0 on the schematic sheets in the zip; none printed in the `.kicad_pcb`. Credited above. |
| `seeed-studio-xiao-esp32s3-3d_model.zip` (4,382,912 bytes, md5 f18489e02c243a3e452948785d9ef122, the same file the research read), member `XIAO-ESP32S3 v2.step` | https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/res/seeed-studio-xiao-esp32s3-3d_model.zip | The shield's box and height (solid `Shield`); heights of the USB-C socket (`CHAMFER9` in `USB TYPE C PORT`), the buttons (`SKTAAAE010 v1`, solid `Body`) and the U.FL antenna socket (`U.FL-R-SMT-1_10_ v1`) | No licence text in the zip or the STEP. |

Files the research read for facts, with their licences (from `research.json`):

| File | Licence |
|---|---|
| Wiki page (`xiao-s3-wiki`) | "Copyright © 2026 Seeed Studio, Inc." (F159) |
| Seeed datasheet (`xiao-s3-datasheet`) | Copyrighted; no copying without written consent (F156) |
| Schematic PDFs (`xiao-s3-schematic`, `xiao-s3-sense-schematic`) | CC BY-SA 4.0 on every sheet (F154) |
| ESP32-S3 datasheet v2.2 (`s3-datasheet`) and Seeed's copy of v1.6 | "All rights reserved" (Espressif) (F157) |
| `pins_arduino.h`, `boards.txt` (`arduino-pins`, `arduino-boards`) | LGPL 2.1 (arduino-esp32 repository, F158) |
| Pinout `.xlsx`, v1.1 DXF, 3D model, XIAO symbol and footprint libraries | None printed in the files |

## How positions were obtained

Every position on the page went through a position tool. Nothing was converted by hand.

1. Board file, with the `--top` the recipe gives (`up`: the USB end, KiCad's upper edge, becomes
   the top of the flat drawing):

   ```
   python3 -I tools/positions/kicad.py "<scratch>/XIAO ESP32S3_V1.5.kicad_pcb" --top up
   ```

   Output checked against the recipe's anchors: outline 21.135 x 17.780 (exact); U1 ESP32-S3R8
   at x +1.624, z -1.524 (recipe +1.62, -1.52); USB0 at the -x end; `holes` empty. The recipe's
   third anchor, "pad rows 15.20 mm apart (Table 7-3)", does not hold in the file: no two U9 pads
   are exactly 15.20 mm apart (see Headers). The recipe says to stop and report when an anchor
   differs. I went on because `research.json` (notesForBuilder, first entry) records a
   "coordinator ruling, 2026-11-25" for this case. That ruling exists only as text the
   researcher wrote there: the recipe's anchor and its answer 3 ("a castellated pin sits at its
   pad centre") have not been updated. Until the coordinator confirms it, this is the one place
   where pin positions depart from the recipe as written (see Headers and "For the
   coordinator"), and the board is reported as blocked. In fix round 2 I ran the tool again on
   the same file (zip md5 4ead91789843457802a8e995c2209457): its output is byte-for-byte the
   same as the first run's.
   The tool's one warning, "outline: 2 inner closed shapes (cutouts or slots) left out of the
   outline", is the two slots beside the shield (see Left out). No part or pad lies outside the
   board. The tool's outline also carries a stray vertex at (-10.562, -7.120), a 0.14 mm duplicate
   segment in `Edge.Cuts` near the USB-end corner (research notesForBuilder 20); the page draws
   the outline as a rounded rectangle, radius 1.905 mm, as the corner arcs give (F20).

2. Body extents. The tool's part box is the pad area. For the parts whose body differs from it
   (USB-C socket, U.FL antenna socket, buttons, LEDs) I read the silkscreen and courtyard
   extents from the same file with a scratch script that uses `kicad.py`'s own parser and
   footprint transform, wrote them to a CSV in KiCad's frame (mm from the outline box's
   lower-left corner, y up), and converted them with:

   ```
   python3 -I tools/positions/table.py bodies.csv --board 17.78 21.135 --top up
   ```

   Where a part is in both outputs, the centres agree: K1 and K2 -8.917 against -8.916, CHG0
   and D3 exact.

3. Shield. It has no footprint. The recipe takes its box and height from the STEP:

   ```
   uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "<scratch>/XIAO-ESP32S3 v2.step" --top right --up y
   ```

   `--up y` because the file's height axis is y; with it, `--top right` puts the USB shell at -x
   (research notesForBuilder 3). Solid `Shield`: x 1.533, z 0.000, 10.6 x 12.6, base -0.7 (its
   legs), top 2.0 above the board's top face. The tool's one warning: the model's board solid
   is 1.250 thick and 20.955 long (a conflict; the board file is 1.6 and 21.135). Cross-check: the
   board file's four board-level `F.Mask` lines that frame the shield (0.381 wide), read with the
   same scratch-script method and converted by `table.py`, give a centre-line box at x 1.582,
   z 0.033, 10.6 x 12.668. The two agree within 0.05 mm, the size of the STEP board's shorter
   length spread over its two ends.

Mirror check, from the data, against Seeed's front pin picture (USB at the top): D0 top left and
D6 bottom left; VBUS (the 5V pin) top right and D7 bottom right; RESET (R) top left, BOOT (B) top
right; charge LED top left beside RESET, user LED top right beside BOOT; U.FL antenna socket
bottom left (F32, F132). The data puts `u9-left` pin 1 (D0) at -x, +z; `u9-right` pin 1 (D7) at
+x, -z and its last pin (5V) at -x, -z; K1 (RESET) at -x, +z; K2 (BOOT) at -x, -z; CHG0 at -x, +z;
D3 at -x, -z; ANT1 at +x, +z. The board file's own top silkscreen "R" at (-9.308, +7.610) and "B"
at (-9.308, -7.630) agree. Underside: the BAT- pad (GND0) is the one nearer the USB end, as the
wiki says (F107), and the underside print "MTDI" (x -7.601) sits by TP3 and "MTMS" (x -3.537) by
TP2. Note that the S3 has RESET on the left and BOOT on the right, the opposite of the C3. The
coordinator's render is still the check that counts.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length x width | 21.135 x 17.780 mm | `Edge.Cuts` bounding box, `kicad.py` | Exact (board file) |
| Thickness | 1.6 mm | `(general (thickness 1.6))` (F21) | Exact (board file) |
| Corner radius | 1.905 mm | `Edge.Cuts` corner arcs (F20) | Exact (board file) |
| Mounting holes | none | `kicad.py` `holes: []`; the only unplated holes are the USB socket's two 0.58 mm pegs (F150) | Exact |
| Mask colour | black `#1B2333` | Seeed's pictures only; no document states it | From pictures |
| Pad colour | gold `#D4AF37` | Seeed's pictures only | From pictures |

## Headers

Pin 1 of each edge header is the lowest-numbered pad of its row in footprint U9, which holds both
rows (README, Settled: numbering; recipe step 15). Seeed's KiCad symbol numbers the 14 edge pins
the same way (F33). The second row keeps the board file's numbers with `firstNumber: 8`.

Each U9 pad number has four copper features (F26): a half-hole on the board edge (z ±8.890), a
castellated surface pad on each face (anchors z ±8.278, or ±8.337 at pads 2, 6, 9 and 13) and a
header hole further in. Following the ruling recorded in research notesForBuilder, first entry
(dated 2026-11-25 and not yet in the recipe), every pin sits on its header-hole row at
z ±7.620, 15.24 mm apart, as on the XIAO ESP32C3. In the board file the four end holes (pins 1
and 7 of each row: D0, D6, D7, 5V) sit 0.10 mm further out, at z ±7.720 (15.44 mm apart; F160,
F161, F162), so on the page those four pins are 0.10 mm inward of their holes. The schema puts a
row on one line, so that stagger is recorded here and not in `board.json`. This differs from
recipe answer 3 as written, which puts a castellated pin at its pad centre: the surface-pad
anchors are at z ±8.278 (±8.337 at pads 2, 6, 9 and 13), not evenly spaced, and the half-holes
at z ±8.890. Seeed's datasheet figure of 15.20 mm "between standard pad rows" matches no pad pair
in the file exactly; it is on the page under "Where sources disagree".

What limits the harm while the ruling is open (read from the board file in fix round 2, U9's
`smd custom` pads): each castellated surface pad is a rectangle with a 0.813 mm radius circle
added toward the board centre, so its copper runs across the row from |z| 8.94 at the edge to
|z| 6.80 on the 1.626 x 1.325 pads or 6.92 on the 1.626 x 1.208 pads (2, 6, 9 and 13; F26). I
read the primitives of pads 1, 2, 8 and 9; the rest follow F26's two sizes. z ±7.620 therefore lies on real pad copper and on the header hole for every pin;
the four end pins are 0.10 mm from their hole centres. Neither the pad anchors nor the middle of
the copper (|z| 7.87 or 7.93) gives one straight row, which is why recipe answer 3 cannot be
applied as written and a ruling is needed.

| Header | Origin (pin 1) | Step | Pitch | Last pin | Nets, pin 1 first (board file) |
|---|---|---|---|---|---|
| `u9-left`, castellated, left side | x -7.647, z +7.620 (USB end) | +1 | 2.54 | x +7.593 | D0, D1, D2, D3, D4, D5, D6 (U9 pads 1 to 7; F27) |
| `u9-right`, castellated, right side, `firstNumber` 8 | x +7.593, z -7.620 (antenna end) | -1 | 2.54 | x -7.647 | D7, D8, D9, D10, VCC_3V3, GND, VBUS (U9 pads 8 to 14; F28) |
| `battery`, `smt-pad`, underside | x -0.407, z +4.445 (BAT0) | -1 | 1.905 | x -2.312 (GND0) | VBAT, GND (F110) |
| `d11-d12`, `smt-pad`, underside | x -8.663, z +1.270 (TP3) | +1 | 5.08 | x -3.583 (TP2) | MTDI/IO41, MTMS/IO42 (F61) |

All four origins are pad centres printed by `kicad.py` (U9 pads 1 and 8, BAT0, GND0, TP3, TP2).
The pad rows' middle is 0.027 mm off the outline centre toward the USB end; it is in the file,
not an error.

The battery pads are two one-pad footprints, BAT0 and GND0, so the board file gives them no
order. The order (BAT+ first) follows Seeed's KiCad symbol, which numbers them 23 (VBAT) and 24
(GND) (F33), as the C3 pilot did. Their names BAT+ and BAT- are the datasheet's (F111). Each pad
is 1.016 along x by 2.032 along z.

The D11 and D12 pads follow recipe answer 5: an `smt-pad` header on the bottom holding the two
pads Seeed's pin map names D11 and D12. They are test pads TP2 and TP3, 1.143 mm round. The board
file gives them no order; Seeed's symbol numbers MTDI (D12) 15 and MTMS (D11) 19 (F33), so D12 is
pin 1 (research conflict entry "Order of the D11/D12 underside header"; on the page as a
conflict). TP6 (EN) lies between them at x -6.123 and is not part of the header.

**How the viewer will draw this header (reported, not worked around).** The schema has no pad
size, and the viewer sizes `smt-pad` discs and markers from the pitch (`padRadius = 0.34 x
pitch` and marker radius `0.45 x pitch`, `src/viewer/headers.ts` line 47 and below). With the
true 5.08 mm pitch the two pads draw about 3.45 mm across (they are 1.143 mm, F61, F148), larger
than the battery pads beside them, and their markers reach about 2.29 mm from each centre: the
D12 marker runs from x -10.95, past the board's -x edge at -10.5675, and both markers overlap
the spot where TP6 (EN, x -6.123, not drawn) sits. The positions are right; only the drawn size is wrong. Changing the pitch
or splitting the header to shrink the discs would put a false number in `board.json`, so I left
the data true and list it under "For the coordinator" (README rule 6).

Pin names follow recipe answer 4: `name` is the Pin Map's Chip Pin (`GPIO1`), and `printed` is
what the underside silkscreen prints (`D0`; F30). The three power pads have no Chip Pin, so
`name` is the Pin Map's XIAO Pin (5V, GND, 3V3); the underside prints the 5V pad as VUSB, so that
pin has `printed: "VUSB"`. The D11 and D12 pads are printed MTMS and MTDI, never D11 or D12, so
those are their `printed` values.

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up.

| Part | Designator | Centre | Size w x d x h | How it was obtained | How sure |
|---|---|---|---|---|---|
| Shield over the chip (`esp32-s3`, `can`) | none (no footprint); U1 ESP32-S3R8 under it | +1.533, 0.000 | 10.6 x 12.6 x 2.0 | Seeed 3D model, solid `Shield`, `step.py` (recipe). Board-file mask frame agrees within 0.05 mm (above). | Position ±0.1 mm; size and height from Seeed's 3D model |
| USB-C socket (`usb`, `usb-c`, rot 180) | USB0, UBF31-0171 | -8.400, 0.000 | 7.35 x 9.00 x 3.21 | F.SilkS rectangle of the footprint, converted by `table.py` (the anchor at x -4.726 is the back edge, not the centre). The front reaches x -12.075, 1.51 mm past the board's -x edge, so `overhang: true`; the opening faces -x. Height: top of the shell (`CHAMFER9`) in Seeed's 3D model, 3.21 above the board's top face. | Outline ±0.05 mm; height from Seeed's 3D model |
| U.FL antenna socket (`antenna-socket`, `ufl`) | ANT1, U.FL-R-SMT-1 | +8.838, +4.788 | 2.6 x 2.667 x 1.25 | The four F.SilkS outline lines of the footprint, converted by `table.py`. Not the whole silkscreen box: two filled marks outside the outline widen it to 3.429 along z (see Decisions). The courtyard (4.064 x 2.794) is centred on the anchor at z +4.851; Seeed's datasheet puts the footprint origin at the same point (F149). Height: Seeed's 3D model, 1.25. | Position ±0.1 mm; height from Seeed's 3D model |
| BOOT button (`boot`, `button`) | K2, SKTAAAE010 | -8.917, -5.842 | 2.6 x 1.6 x 0.73 | F.SilkS rectangle, converted by `table.py`. Seeed's datasheet gives the same centre and body 1.60 x 2.60 (F72). Height: top of the solid `Body` in Seeed's 3D model. | Position ±0.1 mm; height from Seeed's 3D model |
| RESET button (`reset`, `button`) | K1, SKTAAAE010 | -8.917, +5.842 | 2.6 x 1.6 x 0.73 | Same as K2. | Position ±0.1 mm; height from Seeed's 3D model |
| User LED (`user-led`, `led`) | D3, yellow, LED-0402 | -6.707, -5.893 | 0.508 x 1.016 x 0.4 | F.CrtYd extents, converted by `table.py`. Height: estimate. | Position ±0.05 mm; height estimate |
| Charge LED (`charge-led`, `led`) | CHG0, red, LED-0402 | -6.707, +5.842 | 0.508 x 1.016 x 0.4 | F.CrtYd extents, converted by `table.py`. Height: estimate. | Position ±0.05 mm; height estimate |

All parts sit square to the board; none is turned at another angle.

Height check (recipe Geometry): 1.6 mm board plus the tallest part, the USB-C socket at 3.21 mm,
is 4.81 mm, within Seeed's 5.0 mm (±0.20) overall height (F19).

## Estimates

Every value below is an estimate. No source gives it.

| Value | Estimate | Why this number |
|---|---|---|
| Height of the user LED (D3) | 0.4 mm | Seeed's 3D model has no solid for it and no source names its part number. The footprint is named LED-0402 and its courtyard is 0.508 x 1.016. Same value as the C3 pilot's 0402 charge LED. |
| Height of the charge LED (CHG0) | 0.4 mm | Same as D3. |

Not estimates: the board's thickness (1.6 mm, board file), every position and footprint size
above, and the heights of the shield, the USB-C socket, the buttons and the U.FL antenna socket
(Seeed's 3D model, recipe decision).

## Box shapes

None. Every part uses a library shape: `can`, `usb-c`, `ufl`, `button` (twice), `led` (twice).

## Decisions taken while building

- **Parts under the shield are not drawn.** The recipe's shapes table lists U5 (flash) and U3
  (regulator) as `chip` and X1 as `crystal-smd`, but all three sit under the shield (F138), as do
  U1, U4, Q1, D2, the inductors and most passives. Following the recipe's own "U1 under its
  shield: `can`" line, the C3 pilot, and research notesForBuilder 4, the chip part carries the
  `can` shape and its text and facts name the flash, regulator, charger and crystal. Nobody can
  see them, so drawing them would show nothing.
- **No pin is tagged `pwm`.** Research notesForBuilder 11 and 13 suggest a `pwm` tag on D0 to
  D10. I did not follow that: any GPIO can send PWM (idf-gpio F86; Seeed F88), so a tag on every
  edge GPIO marks nothing, and the reviewed XIAO ESP32C3 pilot (fix round 1) and the
  ESP32-S3-DevKitC-1 page tag no pin `pwm` for the same reason. `pinIntro` says once that PWM can
  go to any GPIO and that every GPIO can be an input that raises interrupts (F86, F87; research
  leftOut 9 asked for that wording), and Seeed's count of 11 PWM pins (F89) is in the features.
  Reported to the coordinator.
- **No pin is tagged `interrupt`** (settled rule: every ESP32-S3 GPIO can; said once in
  `pinIntro`).
- **No pin is tagged `input-only`** (F86: every GPIO can be an input or an output).
- **`analog-in` and `touch`** go on the nine pins the core defines `A` and `T` names for (D0 to
  D5, D8 to D10; F35, F36), with no `limited`: all nine are on ADC1 (F90), which Seeed recommends
  while the radio is on. D11 and D12 get neither tag (research conflicts: Seeed's own caution,
  ESP-IDF's GPIO and touch tables).
- **D2 is not Careful** (changed in fix round 1). The chip reads it only once an eFuse is
  burned, and that eFuse is not burned by default (F65, F66). The README's settled rule
  (2026-11-24, every recipe) makes a reset-sampled pin Careful only when the maker's documents
  show that it matters on this board, and the reviewed ESP32-S3-DevKitC-1 page leaves GPIO3
  unmarked. The recipe's per-board note asks for a D2 watch-out; I followed the README rule,
  because it is the later, all-recipe decision. Seeed's wiki lists D2 among the strapping pins
  (F64), so D2 keeps a note that says so and says the chip ignores it on a new board, and the
  "D2 at reset" conflict says why there is no Careful mark. The "second job" watch-out now
  names D6 and D7 only. Reported to the coordinator.
- **3V3 is Careful** ("output only"), because Seeed's datasheet says never to power the board
  through it (F97).
- **U.FL antenna socket size.** Research notesForBuilder 19 gives the whole F.SilkS box,
  2.6 x 3.429. That box includes two filled silkscreen marks that sit outside the four outline
  lines (local x -1.778 to -1.016 and +1.016 to +1.651). The outline lines alone give 2.6 x 2.667,
  close to the 2.6 x 2.6 in the footprint's name, so the page draws that; the centre is the same
  either way (x +8.838, z +4.788).
- **Charging current** (changed back in fix round 2) follows Seeed's guide, 50 mA fast and
  3.8 mA trickle (F105), as research notesForBuilder 24 and conflict entry "Charging current"
  chose, and as README rule 3 gives for limits ("the lower current"). Fix round 1 had used the
  datasheet's about 100 mA (F103) on my own argument that the higher figure is the safer one for
  a charge current; the reviewer found that argument unsourced and against rule 3 as written,
  and no coordinator ruling backs it, so it is gone from the page. The row's note and the
  conflict give the datasheet's about 100 mA and the schematic's 110 mA (F104) without comment.
  The row is labelled "fast charge" because that is the guide's word for the 50 mA (F105).
  Asked of the coordinator (see the end).
- **Deep-sleep current** follows the wiki, 14 µA, the newer document (notesForBuilder 24), now
  quoted with the wiki's 3.8 V supply condition (F113; research conflict entry on deep-sleep
  current); the datasheet's 18.39 µA on a 3.7 V battery (F114) is a conflict.
- **3V3 current** is 600 mA, the lowest figure (schematic, F100). The schematic marks it on the
  whole 3.3 V rail at the regulator's output, so the row is labelled "Current from the 3.3 V
  rail, the board's own use included", and its note says to subtract what the board uses (F99).
  650, 700 and 1000 mA are in the limit's note and in the conflicts.
- **The battery measurement tip** (wire the battery to two pins, F164) is on the page only
  together with Seeed's divider rule (F165). Fix round 1 corrected the reason: the divider must
  bring a full cell's 4.2 V (F117) below the 2.5 V the analog pins read at the core's default
  setting (F125, F172), which is the tighter of F165's two limits (the 3.6 V pin rating is the
  other).
- **Terms explained where they first appear** (fix round 1): PSRAM (summary), analog-to-digital
  converter (pinIntro), OPI and octal PSRAM (the chip part), Schottky diode (the 5V pin warning
  and the power watch-out), voltage divider and level shifter (the 3.3 V watch-out), JTAG (D2's
  note). These are plain-language glosses of the term, not new facts.
- **More terms explained** (fix round 2). The board page shows the pin list (with `pinIntro`)
  first, the generated datasheet shows `features` and `limits` first, so a term is explained in
  each place where it first appears:
  - *Deep sleep* and *low-power state*: `pinIntro` and `features` ("a low-power state the board
    stays in until something wakes it, such as a pin going high or low"; F93 for the wake-up
    pins, F114 for the very small current). The D6, D7, D11 and D12 notes now say "in deep
    sleep or another low-power state", which is Seeed's own wording (F166: "When the system
    enters a low-power state"), so the page no longer has a separate "low-power mode".
  - *USB Power Delivery*: the USB-C socket part and the USB supply row ("a USB-C feature that
    lets a charger and a device agree on a higher voltage"; F128 says the board "does not
    support USB Power Delivery negotiation and operates at the default 5V only").
  - *Touch pin*: "A touch pin senses a finger on, or close to, the pin or a metal pad wired to
    it". Not a research fact. I checked it against the cited ESP-IDF touch page (downloaded
    again today, md5 b10ca11af8baa85413ea83f6350a7d3e), section "Measurement Principle": "When
    the finger is approaching or touched on the touch pad, the capacitance of the touch channel
    increases". Listed under "For the coordinator" in case a fact should be added for it.
  - *3.3 V rail*: "the board's 3.3 V power line from its regulator" at its first use in the
    3.3 V watch-out and in the limits (F100 and F101: the regulator U3's output is net VCC_3V3).
  - *PWM*: also glossed in `features`, the first place it appears on the datasheet page.
  - *Trickle charge*: "a much smaller current" beside the 50 mA fast charge.
- **One name per thing.** "Metal shield" (Seeed's word) everywhere; "U.FL antenna socket";
  "USB-C socket" everywhere (fix round 2 replaced the last "USB socket" and "USB port"); "3.3 V
  rail" for net VCC_3V3 everywhere (fix round 2 replaced "3.3 V supply" and "the chip's
  supply"); "BOOT button" and "RESET button" as printed on Seeed's pictures; "battery charger"
  for U4; "Seeed's guide" for the wiki everywhere. Seeed's datasheet says a reversed
  battery damages "the PMIC" (F98, F116), but no source says which part that is, so the page
  says the reversed battery permanently damages the board and can damage the ESP32-S3, and
  names no chip for it (fix round 1).
- **Fact chip "14 edge pins".** The headers hold 18 pins (14 edge pins, two battery pads, the D11
  and D12 pads), so "18 pins" would pass the count check but mislead. "14 edge pins" is not of the
  checked form "N pins".
- **Filter `breadboard`.** The page models the board without pins, but Seeed calls it
  "Breadboard-friendly" (F141) and puts two 7-pin headers in the box (F3, F5).
- **Name** (changed in fix round 2). `name` is "Seeed Studio XIAO ESP32-S3", the maker's
  product name as Seeed's guide, datasheet and shop title it (F1, F2), which is what README
  section 4 asks for. "Seeed Studio XIAO ESP32S3", the recipe's and the build task's spelling,
  is now an alias, and so is "XIAO S3", a short form people type. The page id stays
  `xiao-esp32s3`. The coordinator's commit message would read "board: add Seeed Studio XIAO
  ESP32-S3".
- **3.3 V rail limit.** The absolute-maximum row is now "Voltage on the 3.3 V rail" (it was
  "The chip's supply, the 3.3 V rail"). Its note says the rail feeds the chip's power pins. That
  link was already on the page in the old label; it is not a research fact, so I checked it in
  the board file: net VCC_3V3 reaches U1 pads 20 (VDD3P3_RTC), 46 (VDD3P3_CPU), 55 and 56
  (VDDA), and pads 2 and 3 (VDD3P3) through net `Net-(U1-VDD3P3@1)`.
- **Signal-pin watch-out.** The divider sentence now says only what Espressif says: a voltage
  divider protects a pin from more than 3.6 V (F124). Fix round 1's limit "only from a signal
  coming into the board" had no source and is gone. Seeed's own rule now reads "a level shifter
  or another circuit that limits the voltage", closer to F119 ("a level shifter or other
  voltage-limiting circuit").

## Left out

- **The board-to-board connector J3** (30 pins, DF40C-30DP-0.4V(51)): in the board file, not
  fitted on this SKU (recipe decision; F3, F140). On the page as a conflict.
- **Six underside test pads**: TP4 (MTDO, GPIO40) and TP5 (MTCK, GPIO39), the JTAG pads the recipe
  leaves out, and TP1 (GND), TP6 (EN), TP7 (USB D-, GPIO19) and TP8 (USB D+, GPIO20), which are not
  JTAG pads. The recipe names only the JTAG pads; the C3 pilot left its GND and EN test pads out
  with them, and so does this page (research notesForBuilder 10). Apart from TP1, which is ground
  like the GND edge pin, none shares a net with an edge pin (F62, F70, F71, F79). The "D11 and D12
  are pads underneath" watch-out says so. The reviewer of fix round 1 points out (finding 4,
  polish, "the coordinator decides") that the board prints EN, GND, D+ and D- at these pads (F30)
  and that they can be soldered, so README section 4 would make them pins; the recipe leaves out
  only the JTAG pads. I have not changed the headers, because the choice is the coordinator's
  and the clean ways to do it need the recipe changed (see "For the coordinator"). The tool puts
  all eight test pads on a 2.54 mm grid (`kicad.py`, fix round 2): row z +1.270 holds TP3 MTDI
  (x -8.663), TP6 EN (-6.123), TP2 MTMS (-3.583) and TP7 D- (-1.043); row z -1.270 holds TP4
  MTDO (-8.663), TP1 GND (-6.123), TP5 MTCK (-3.583) and TP8 D+ (-1.043). Seeed's symbol numbers
  them 15 MTDI, 16 MTDO, 17 EN, 18 GND, 19 MTMS, 20 MTCK, 21 USB_DN, 22 USB_DP (F33), which is a
  two-row zigzag order starting at TP3.
- **The bare thermal pad under the chip** on the underside (mask opening 2.75 x 2.50 mm, "TH" in
  Seeed's Figure 7-2). Not a pin.
- **Two slots cut through the board** beside the shield (0.41 x 1.25 mm each, site x 4.688 to
  5.943, z about ±6.14 to ±6.56; F150). The schema's `holes` are round, and the tool left them out
  of the outline. They sit under the shield's walls. Not drawn.
- **Parts under the shield** (see Decisions) and the Seeed logo on the underside.
- **Internal pull-up and pull-down resistance** (45 kΩ). The `value` fields of F118 and F122
  give it, but neither quote contains it, so no limit row states it.
- **Heights of the LEDs**: no source (estimates above).
- **Part number of the shield**: no source names one (research leftOut 6).
- **Absolute maximum current from one pin; Seeed's total current for all pins; the voltage range
  and current of the 5V pin; battery protection figures**: not specified by Seeed (research
  leftOut 0 to 4). The limits tables carry "Not specified by Seeed" rows.
- **PWM on D11 and D12** on the Standard board: Seeed names only D0 to D10 for all versions
  (research leftOut 10). The pads carry no tag either way.
- **Solder-mask colour** stated in a document: none (black from pictures).
- **Licence** of the pinout sheet, the v1.1 DXF, the 3D model and the symbol and footprint
  libraries: none printed in the files.
- **Which part Seeed's "PMIC" is** (the chip a reversed battery damages, F98, F116): no source
  ties the name to U4 or any other designator, so the page names no chip for it (fix round 1).
- **The 3.8 mA trickle-charge figure as a limit**: only in the wiki's unlabelled cell (F105); it
  stays in the charge-current row's note and the conflict, not as a number of its own.

## Changes to `research.json` (fix round 2)

No fact was changed. To make the file the second reader checks against match the page, I edited
only builder-facing text, each edit marked "[Builder, fix round 2 ...]":

- Conflict entry "Strapping warning on D2": its last sentence said the page keeps a Careful
  warning on D2; it now says the page gives D2 a note and why.
- notesForBuilder 11, 12, 13, 15 and 16: a closing remark that the page tags no pin `pwm` and
  gives D2 no Careful mark or watch-out, pointing here.
- Conflict entry "Charging current" and notesForBuilder 24 needed no edit: the page follows
  the guide's 50 mA again.

One mismatch is left, because the build task forbids changing facts: **F113's quote leaves out
the 3.8 V condition** the page states for the 14 µA deep-sleep figure. Its `value` field and
conflict entry "Deep-sleep current" record the condition. I checked it in the guide downloaded
again today (md5 d0670f0dacabaac98b23f9b288f642cd, the same file the research read): the row
reads "Low Power Consumption Model(Typ.) | (Supply Power: 3.8V) | Modem-sleep Mode: 27mA |
Light-sleep Mode: 2mA | Deep Sleep Mode: 14μA". The fact's quote should start at "Low Power
Consumption Model(Typ.)" (see "For the coordinator").

Known, sourced in `research.json`, but not on the page: Seeed's ESD ratings (Table 6-1, F115);
the 60 µs power-up glitch on GPIO1 to GPIO9 (alsoWorthKnowing 3); GPIO33 to GPIO37 taken by the
octal PSRAM and unconnected here; Wi-Fi transmit peaks of 340 mA; the 85 °C option with PSRAM
ECC; Seeed's measured radio range; the board's weight; the four copper layers; the factory touch
demo; the DNP ESD footprints on the USB lines; Seeed's note on uneven rounded corners; the radio
approval numbers beyond the FCC ID; HS code and certifications; the "same position as XIAO-C3"
layout note; the Sense kit's use of GPIO21, 41 and 42.

## Conflicts between sources

The page shows twenty-two. Also in `research.json` but not on the page:

- **Button heights.** The footprint name says 0.53 mm; Seeed's 3D model 0.73 mm. The page uses the
  model (recipe decision: Seeed's 3D files first for heights).
- **U.FL antenna socket size and height.** Footprint name 2.6 x 2.6 x 1.0; 3D model envelope
  3.0 x 3.1, height 1.25. The page draws the silkscreen outline (2.6 x 2.667) and the model's
  height.
- **Reference documents.** Seeed's datasheet Appendix A lists a v1.2 schematic and v1.1 Eagle files
  for the Standard board; the wiki's resources link the V1.5 KiCad project. The page uses V1.5.
- **Wi-Fi and Bluetooth LE active current** (wiki 100 and 85 mA, shop 220 and 217 mA, datasheet
  167.72 mA measured during transmit). No current figure of this kind is on the page.
- **Datasheet version.** The wiki links Seeed's copy of Espressif's datasheet v1.6 (2023); the page
  cites v2.2, whose chip absolute maximum ratings are the same (alsoWorthKnowing 20).

## Fix round 1 (2026-11-25)

What changed after the first review, by finding number. Geometry is unchanged: no position,
size or height moved, so no tool was run again.

| # | Field | Change |
|---|---|---|
| 1 | `watchOuts` power | The divider must bring 4.2 V below 2.5 V, the analog range at the default setting (F165, F125, F117), not below 3.6 V. |
| 2 | `limits.note` | Names Seeed's guide for the air temperature it shares; the charge-current row is now from the datasheet (finding 5), so "from Seeed's datasheet, except the 600 mA" holds. |
| 3 | `limits.recommended` 3V3 row | Label "Current from the 3.3 V rail, the board's own use included" (F100, F99). |
| 4 | D2, `watchOuts` second-jobs, conflict "D2 at reset" | Careful warning replaced by a note; watch-out names D6 and D7 only (see Decisions). |
| 5 | `limits.recommended` charge current, conflict "Charging current" | About 100 mA from the datasheet (F103); 110 mA and 50 mA / 3.8 mA in the note and conflict. |
| 6 | `features` | Header holes 15.24 mm apart (15.44 mm at the four end pins); a separate line for the underside's two battery pads and eight test pads (F26, F162, F61, F62). |
| 7 | Conflict "Distance between the pin rows" | "No two pads are exactly 15.20 mm apart", with the 17.78 mm half-hole spacing. |
| 8 | `summary` | Shop citation removed; the board file supports the castellated edges. |
| 9 | BAT+ warning, battery watch-out | No chip named for Seeed's "PMIC"; the reversed battery "permanently damages the board". |
| 10 | D6, D7, D11, D12 notes | They lose their level in a low-power mode unless set to hold it (F166). |
| 11 | `features`, conflict "Deep-sleep current" | 14 µA with the wiki's 3.8 V supply condition (F113). |
| 12 | Conflict "Analog input range" | Seeed's datasheet cited for the ATTEN3 link (F172). |
| 13 | Conflicts "Flash memory", "Charging current", "Deep-sleep current" | The wiki is "Seeed's guide" everywhere. |
| 14 | Conflict "Board size" | "0.135 mm longer than 21.0 mm, outside the datasheet's ±0.10 mm". |
| 15 | `watchOuts` signals-3v3 | Says a higher voltage damages a pin (F124), Seeed's level shifter (F119), a divider only for incoming signals; drive current "in or out" (F118). |
| 16 | `summary`, `pinIntro`, chip part, 5V warning, power watch-out | Terms explained; "every GPIO" for interrupts. |
| 17 | `limits.absoluteMax` 3.3 V rail | Note adds that the 3V3 pin is an output only (F97). |
| 18 | `limits.recommended` 5V pin | Typ 5.0 V; only the range is "not specified by Seeed" (F97). |
| 19 | `limits.drive` first row | "Current into or out of one pin" (F118: sink or source). |
| 20 | README, Headers | Viewer pad sizing for the D11 and D12 header reported, not worked around. |
| 21 | `modelNote` | The shield's position and size come from the 3D model. |
| 22 | README, Decisions | Name left for the coordinator. |
| 23 | README, positions step 1, Headers | The pin-row ruling is described as recorded only in research.json, pending the coordinator. |

## Fix round 2 (2026-11-25)

What changed after the second review, by finding number. No position, size or height moved.

| # | Kind | Field | Change |
|---|---|---|---|
| 1 | unsupported | `headers` u9-left, u9-right (z ±7.620) | Not changed, and the board is reported blocked: only the coordinator can confirm the ruling. Tool run again (same output); pad copper extents added under Headers. |
| 2 | unsupported | `watchOuts` signals-3v3 | "but only from a signal coming into the board" removed; the divider sentence now says what F124 says; Seeed's rule as F119 words it. |
| 3 | unsupported | `limits.recommended` charge row, conflict "Charging current", `limits.note` | Back to the guide's 50 mA fast and 3.8 mA trickle (F105; rule 3; research). 100 mA (F103) and 110 mA (F104) in the note and conflict, with no argument. |
| 4 | polish | `headers` d11-d12, test pads | Not applied: the reviewer leaves it to the coordinator. Pad grid and symbol numbers recorded under Left out; options below. |
| 5 | polish | 3.3 V watch-out, three limit rows, 3V3 note, conflict "Current per pin", `pinIntro`, battery notes and watch-out, conflict "Order of the D11 and D12 pads" | "3.3 V rail" and "USB-C socket" everywhere (see Decisions). |
| 6 | polish | `pinIntro`, D6, D7, D11, D12 notes, `features`, USB-C socket part, USB supply row | Deep sleep, low-power state, USB Power Delivery and touch pin explained; PWM and trickle charge too (see Decisions). |
| 7 | polish | `research.json` | Conflict "Strapping warning on D2" and notesForBuilder 11, 12, 13, 15, 16 brought in line with the page; F113 left as it is (see "Changes to `research.json`"). |
| 8 | polish | conflict "Board revision" | "which sit under the shield {xiao-s3-kicad}" (F138). |
| 9 | polish | `name`, `aliases` | "Seeed Studio XIAO ESP32-S3"; "Seeed Studio XIAO ESP32S3" and "XIAO S3" added as aliases. |
| 10 | polish | `features` | "11 of the edge pins, D0 to D10, can each make PWM" (F88, F89), so the count matches the drawing's 13 GPIO positions. |

## For the coordinator

- **Blocking: confirm the pin-row ruling (finding 1).** The recipe's S3 Geometry anchor "Pad
  rows 15.20 mm apart (Table 7-3)" does not match the board file (no pad pair is exactly 15.20
  apart), and the recipe says to stop and report when an anchor differs. The pins sit on the
  header-hole rows at z ±7.620, following a "coordinator ruling, 2026-11-25" that exists only as
  text in `research.json` notesForBuilder[0] and conflict entry "Edge-pad row distance". Recipe
  answer 3 ("a castellated pin sits at its pad centre") cannot be applied as written: the pad
  anchors (±8.278, ±8.337 at four pads) and the middles of the pad copper (|z| 7.87 or 7.93) are
  not straight rows. Recommendation: confirm ±7.620 and change the anchor to "header-hole rows
  15.24 mm apart, 15.44 mm at the end holes (Table 7-3 note 14)" and answer 3 to say an S3 pin
  sits on its header-hole row. Why: that hole is where a pin header is soldered (F160), it lies
  on the pad copper of all 14 pins (Headers), and it matches Seeed's DIP carrier footprint (F163).
- **Charge current (finding 3).** The page now shows the guide's 50 mA by README rule 3. Two
  Seeed documents agree on about 100 mA: the datasheet's estimate from measured USB current
  (F103) and the schematic's 110 mA from the charger's set resistor (F104). Recommendation: rule
  that the page uses about 100 mA, since the guide's 50 mA sits in a cell with no label of its
  own (F105). A small battery would then not be chosen for a current half the real one. Without
  a ruling the page stays at 50 mA.
- **Test pads and the D11/D12 drawing (finding 4).** With the true 5.08 mm pitch the viewer draws
  the 1.143 mm pads about 3.45 mm across and the D12 marker past the -x edge
  (`src/viewer/headers.ts` sizes `smt-pad` discs from the pitch). The eight test pads form a
  2 x 4 grid at 2.54 mm (Left out). Options: (a) keep the data and size `smt-pad` discs from a
  pad size in the schema or viewer; (b) one row TP3 D12, TP6 EN, TP2 D11, TP7 D- at 2.54 mm, which
  fixes the drawing but shows D- without D+, and Seeed's numbers 15, 17, 19, 21 cannot be written
  (`firstNumber` counts up by one); (c) one 2 x 4 `smt-pad` header, `rows: 2`, `order: "zigzag"`,
  `firstNumber: 15`, origin TP3 (x -8.663, z +1.270), pitch and `rowPitch` 2.54, `rowStep: -1`,
  which is exactly Seeed's symbol numbering 15 to 22 (F33). Recommendation: (c), the only one
  that is complete, at the true pitch and numbered as Seeed numbers it. It needs recipe answer 5
  changed to let MTDO and MTCK in as `debug` pins, and D+ and D- would be Careful (USB data
  lines, F79, F80), EN a `control` pin (the RESET button's line, F71).
- **F113's quote** should be extended to "Low Power Consumption Model(Typ.) | (Supply Power:
  3.8V) | Modem-sleep Mode: 27mA ...", so it proves the 3.8 V condition the page states (checked
  today, see "Changes to `research.json`"). The build task forbade me to change facts.
- **Touch-pin gloss.** "A touch pin senses a finger on, or close to, the pin or a metal pad wired
  to it" rests on the ESP-IDF touch page's "Measurement Principle" (see Decisions), not on a
  research fact. Add a fact for it, or tell me to drop the sentence.
- **D2 is not Careful.** I followed the README settled rule on reset-sampled pins over the
  recipe's per-board D2 watch-out (see Decisions). Say if the recipe should win.
- **`pwm` tags.** I tagged no pin `pwm`, against research notesForBuilder 11 to 13, to match the
  reviewed C3 pilot and the ESP32-S3-DevKitC-1 page. Say if Seeed's "D0 to D10" list should win.
- **Name.** Now "Seeed Studio XIAO ESP32-S3" (finding 9). `research/board-queue.json` and the
  recipe table still write "Seeed Studio XIAO ESP32S3".
- **D11 and D12.** Recipe answer 5 is followed. Its premise rests on the wiki's pin map only;
  Seeed's datasheet, the board's print, Seeed's symbol and the wiki's own back picture call the
  pads MTDI and MTMS and give the D11 and D12 names to the Sense expansion board (research
  conflict entry). The page shows both names and the conflict.
- **Recipe shapes table** (`chip` for U5 and U3, `crystal-smd` for X1) is overridden by the shield,
  as on the C3.
