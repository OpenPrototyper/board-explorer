# NUCLEO-F446RE: build notes

`board.json` in this folder is the board's page data, and `research.json` holds every source and
fact with its quote (written by the research pass and not changed here). These notes record how
the geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: NUCLEO-F446RE as sold, board revision MB1136-F446RE-C04 (UM1724 Rev 17, Tables 34 and 35;
coordinator ruling 1), with the solder bridges as shipped (F446RE C-04 bill of materials, ruling 4).
There was never an F446RE C-01 or C-02 (research F5). All fitted headers are drawn: the four ARDUINO
strips CN5, CN6, CN8, CN9 (female), the two 2 × 19 ST morpho headers CN7, CN10 (male, pins on both
faces) and the 6-way SWD connector CN4 (female, per the BOM; ruling 6). The board is one outline
that includes the ST-LINK part (recipe answer 4); the snap-off line is the row of four slots across
the board between the ST-LINK part and the target part (research F175, UM1724 Section 7.3). The page
says the ST-LINK part can be cut off; the slots are not drawn, because the outline format has no
way to show them.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (ST-LINK and USB end negative, bottom tab positive), `z` across it (CN7 side
positive, CN10 side negative). Shapes stand on the top face; `h` is height above it.

The F446RE is the same MB1136 PCB revision C as the NUCLEO-F401RE pilot (`wip/boards/nucleo-f401re/`),
and the C-04 BOMs differ only in U5 (research `bom` linkNote). Geometry was re-run here from ST's
file, not copied; no pin fact was taken from the pilot.

## Vendor files used

Nothing below is copied into the repository. The owner downloaded ST's files by hand to
`~/.cache/board-explorer-scratch/nucleo/` (st.com refuses scripted requests, recipe
Pitfall 5). This build copied only the pick-and-place table into its scratch folder
(`~/.cache/board-explorer-scratch/build/nucleo-f446re/downloads/1/`) and read numbers
from it there. No file was fetched from the internet by this build.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Pick_Place_for_MB1136.csv` (sha256 4d3aa876c08e7a3a53e6fce92e1495cbc9b77fcdb299050b8ff0c9bbbcabccbd), in `mb1136_manufacturing.zip` > `MB1136C/Gerber/` | https://www.st.com/en/evaluation-tools/nucleo-f446re.html (CAD Resources tab, board manufacturing specifications) | Part centres (Mid X/Y), pad-1 points (Ref X/Y for headers, Pad X/Y for chips and LEDs), layer | ST Open Platform License Agreement, https://www.st.com/opla (readme.txt in the zip; ruling 9). Numbers only. |
| UM1724 Rev 17 (user manual), Figures 1, 5 and 24 | https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf | Read by the research pass (outline size, holes, silkscreen, pin tables); this build used its facts only | UM1724 grants no licence and points to the Evaluation Product License Agreement, https://www.st.com/epla (research F170; ruling 9). Linked, not copied. |
| STM32F446xC/E datasheet DS10693 Rev 11, Table 108 | https://www.st.com/en/microcontrollers-microprocessors/stm32f446re.html | LQFP64 body 10 × 10 mm, 12 mm over the leads, 1.60 mm tall at most (research F160) | ST copyright, no open licence. Production data, so ruling 10 (preliminary data) does not apply. |
| MB1136 F446RE C-04 bill of materials | https://www.st.com/en/evaluation-tools/nucleo-f446re.html (CAD Resources tab) | Package and size words used for shapes: 6*6 buttons, 3.2 mm x 2.8 mm LD1, 0603 LEDs, QFP48 7X7, DFN6(3X3), SOT-223, SOT-23-5L, pin lengths 11.6 and 18.5 mm (research F143 to F159, F210) | OPLA (ruling 9). |

The drill drawing and Gerber edge strokes were read by the research pass only (facts F164 to F166,
F175 to F180); this build did not reopen them. It typed their published numbers (F176 and F179)
into small CSV files and ran them through the same tool, as below. The GitHub sources (stm32duino,
STM32_open_pin_data, the Nucleo BSP) are BSD-3-Clause or BSD-style (research F171 to F173).

## How positions were read

All commands were run from the repository root on 2026-11-25. `S` is
`~/.cache/board-explorer-scratch/build/nucleo-f446re`.

```
python3 -I tools/positions/table.py $S/downloads/1/Pick_Place_for_MB1136.csv --unit mil --board 2754 3247 --origin -427 -198 --top up
python3 -I tools/positions/table.py $S/out/ref.csv     --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
python3 -I tools/positions/table.py $S/out/pad.csv     --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
python3 -I tools/positions/table.py $S/out/outline.csv --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
python3 -I tools/positions/table.py $S/out/holes.csv   --unit mil --board 2754 3247 --origin -427 -198 --top up --face top
```

- The first run gives part centres (Mid X/Y), per coordinator ruling 2.
- `ref.csv` and `pad.csv` are copies of the table that keep Designator, one pair of position
  columns (Ref X/Y or Pad X/Y), Layer and Footprint, so the tool reads pad 1 as the position
  (ruling 11). Made by `$S/scripts/subcsv.py`. Ref X/Y gives the headers' pad 1. Pad X/Y gives the
  pad-1 point of every part; it was used only to find which corner or side of each part carries
  pin 1, for `rot` and for which way small parts lie.
- `outline.csv` holds the eight edge corners of research F176 (mil, file frame) and `holes.csv` the
  three drill centres of research F179.

`--top up` puts the ST-LINK end, where the USB socket is, at the top of the flat drawing (recipe
answer 2). Warnings: the Mid X/Y and Pad X/Y runs print "4 of 176 parts have their centre outside
the --board box (Designator4, Designator2, Designator1, Designator22)". Those four rows are logos,
not parts, and none is used (research notes). The other runs print no warnings. Every centre,
pad-1 point, outline corner and hole equals research facts F176 and F179 to F209 to the last digit.

**Mirror check** (from the tool output). CN1 is at x −37.09 (top) and z −12.06 (right of centre),
CN7 at z +31.75/+29.21 (left), CN10 at z −29.21/−31.75 (right), B1 on the left and B2 on the
right, the bottom tab at +x. CN7 pin 1 is at the top of its outer column, CN10 pin 1 at the top of
its inner column, CN6 and CN8 pin 1 at their top ends, and CN5 pin 1 (D8) and CN9 pin 1 (D0) at
their bottom ends. Research F32 and the notes for the builder say this matches UM1724 Figure 5
(square pin-1 pads) and Figure 24. The coordinator's rendered check is still to do.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 82.50 × 70.00 mm | UM1724 Figure 5 (ruling 2) | Printed dimension |
| Outline | 8-point polygon, sharp corners, bottom tab 2.007 mm deep | Research F176 through `table.py` (ruling 11) | Exact to the file; the 2 mm corner rounding of the Gerber edge is not drawn |
| Outline box | 82.474 × 69.952 mm | The Gerber edge, so the polygon sits about 0.02 mm inside the 82.50 × 70.00 size | See "Board size" conflict |
| Thickness | 1.6 mm | No ST document read states it (research leftOut) | **Estimate** (README rule) |
| Mounting holes | (−13.322, 24.130), (−12.052, −24.130), (38.748, −8.890), 3.2 mm | Drill drawing through `table.py` (F177, F179); Figure 5 dimensions agree (F178) | Exact |
| Colour | White mask `#E6E8EC`, silk `#14213D` | Same as the pilot: UM1724 Figure 1 photo of the MB1136 | Not a pin fact; the research file has no colour fact of its own (see Left out) |

## Headers

Each header is placed from its pad 1 (Ref X/Y through `table.py`) at 2.54 mm pitch; the centre
(Mid X/Y) is the check: centre = pad 1 + (pins/2 − 0.5) × 2.54 for one row, and pad 1 + 9 × 2.54
along x and half a row across for the morpho headers. All seven agree to 0.001 mm.

| Header | Pad 1 | Centre (tool) | Direction | Style | Pins |
|---|---|---|---|---|---|
| CN6 | (0.648, 24.130) | (9.538, 24.130) | step +1 | `female-up` | 8 |
| CN8 | (23.508, 24.130) | (29.858, 24.130) | step +1 | `female-up` | 6 |
| CN5 | (14.364, −24.130) | (2.934, −24.130) | step −1 | `female-up` | 10 |
| CN9 | (36.208, −24.130) | (27.318, −24.130) | step −1 | `female-up` | 8 |
| CN7 | (−9.512, 31.750) | (13.348, 30.480) | step +1, rowStep −1, zigzag | `male-both` | 38 |
| CN10 | (−9.512, −29.210) | (13.348, −30.480) | step +1, rowStep −1, zigzag | `male-both` | 38 |
| CN4 | (−32.372, 26.670) | (−26.022, 26.670) | step +1 | `female-up` | 6 |

Zigzag order (pin 2 across from pin 1) is from UM1724 Table 29's odd and even columns and Figure 24
(research F32). Header heights are drawn by the viewer's header builders; the BOM gives 8.5 mm
female headers and 18.5 mm morpho pins (6 + 2.5 + 10 mm, direction not stated).

## Parts

Centres are (x, z), the centre of each part's footprint as the pick-and-place gives it (Mid X/Y),
not a placement origin. Sizes are w along x, d along z, h up, before `rot`.

| Part | Designator | Centre | Shape, size w × d × h, rot | How the size was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` | U5 STM32F446RET6 | 17.158, 2.540 | `chip-leaded` 10 × 10 × 1.6, rot 270 | Body 10 × 10 mm and 1.60 mm max from DS10693 Table 108. Pad 1 is at (+5.90, +3.75) from the centre, so the pin-1 corner is +x, +z, which `rot` 270 gives | Position exact; size from datasheet |
| `st-link` | U2 STM32F103CBT6 | −26.022, 0.000 | `chip-leaded` 7 × 7 × 1.6, rot 0 | 7 × 7 from the BOM footprint "QFP48 7X7". Pad 1 at (−2.75, +4.25): pin-1 corner −x, +z. **Height 1.6 mm is an estimate** | Position exact |
| `usb` | CN1 | −37.092, −12.062 | `usb-mini` 9.0 × 7.7 × 4.0, rot 180, overhang | Opening toward −x (the top edge; pad 1 is 3.0 mm toward +x, at the back). **Size and height are estimates** (the BOM gives the part number only). With 9.0 mm depth the front reaches 0.35 mm past the edge, so `overhang` is set | Position exact; size estimate |
| `user-button` | B1 | −12.052, 8.255 | `button` 6 × 6 × 5.0 | 6 × 6 from the BOM ("6*6"). **Height 5.0 mm is an estimate** | Position exact |
| `reset-button` | B2 | −12.052, −8.255 | `button` 6 × 6 × 5.0 | Same as B1. **Height estimate** | Position exact |
| `ld2` | LD2 | 1.918, −9.525 | `led` 0.8 × 1.6 × 0.6 | 0603 from the BOM. Pad 1 is 0.70 mm from the centre in z, so the 1.6 mm side runs along z. **Height 0.6 mm is an estimate** | Position exact |
| `ld3` | LD3 | 3.188, 12.256 | `led` 0.8 × 1.6 × 0.6 | As LD2 (pad 1 0.70 mm away in z). **Height estimate** | Position exact |
| `ld1` | LD1 | −34.912, −25.400 | `led` 3.2 × 2.8 × 1.1 | 3.2 × 2.8 mm from the BOM. Pad 1 at (−1.50, −0.75) does not settle which way the 3.2 mm side runs. **That orientation and the 1.1 mm height are estimates** | Position exact |
| `lse-crystal` | X2 | 32.398, 14.605 | `crystal-smd` 3.8 × 8.0 × 2.5 | **Size estimated** from the footprint name XTAL_4SM_8X3R8 (8 × 3.8); long side along z because pad 1 is 2.75 mm from the centre in z and 1.60 mm in x. **Height 2.5 mm is an estimate** | Position exact |
| `st-link-crystal` | X1 | −24.743, 9.520 | `crystal` 10.0 × 4.65 × 3.5 | Through-hole; pad 1 is 2.53 mm from the centre in x, so the can lies along x. **Size and height are estimates** (the BOM gives the part number only); 10.0 mm long so it stays clear of the second CN2 jumper | Position exact |
| `reg-5v` | U3 LD1117S50TR | −4.432, 5.715 | `regulator` 7.0 × 6.2 × 1.8, rot 90 | SOT-223 (BOM). Pad 1 at (−2.36, +3.18): the three leads are on the +z side, spread along x, and the tab on −z. The `regulator` builder puts the legs at its +x front, so `rot` 90 turns them to +z; w is the 7.0 mm depth over leads and tab, d the 6.2 mm along the lead row. **Size and height are estimates** (6.2 rather than the usual 6.5 so the shape stays clear of JP6) | Position exact |
| `reg-3v3` | U4 LD39050PU33R | −1.892, −10.795 | `chip` 3 × 3 × 0.9, rot 180 | DFN6 3 × 3 from the BOM; `chip` per ruling 7. Pad 1 at (+0.95, −1.30): pin-1 corner +x, −z. **Height 0.9 mm is an estimate** | Position exact |
| `reg-st-link` | U1 LD3985M33R | −24.752, −16.510 | `regulator` 2.8 × 2.9 × 1.1, rot 180 | SOT-23-5 (BOM), drawn as `regulator` per ruling 7. Pad 1 at (−1.35, −0.95): the three-lead row is on the −x side, spread along z, so `rot` 180 turns the builder's leg side to −x. **Size and height are estimates** | Position exact |
| `cn2` | CN2 | −34.912, 12.700 | two `jumper` 5.08 × 2.54 × 11.6, at x −37.452 and −32.372 | Pins along x from pad 1 at −38.722 (Ref X/Y). UM1724 says "Both CN2 jumpers ON"; **pairing the caps on pins 1-2 and 3-4 is an assumption**. h 11.6 mm is the BOM pin length (ruling 7) | Position exact |
| `jp5` | JP5 | −6.337, −10.795 | `box` 2.54 × 7.62 × 11.6 | Three pins along z from pad 1 at z −13.335. h from the BOM pin length (ruling 7) | Position exact |
| `jp6` | JP6 | 0.013, 0.635 | `jumper` 2.54 × 5.08 × 11.6 | Two pins along z (pad 1 at z −0.635), cap on (UM1724, default). h from the BOM (ruling 7) | Position exact |
| `jp1` | JP1 | −38.722, 0.635 | `box` 2.54 × 5.08 × 11.6 | Two pins along z (pad 1 at z 1.905), no cap as shipped. h from the BOM (ruling 7) | Position exact |
| `cn3` | CN3 | −20.307, 22.860 | `box` 5.08 × 2.54 × 11.6 | Two pins along x (pad 1 at x −19.037). h from the BOM (ruling 7) | Position exact |
| `spare-jumpers` | CN11, CN12 | −36.182, ∓31.750 | two `jumper` 5.08 × 2.54 × 12.5 | Two pins along x each (pad 1 at x −34.912), each holding a spare jumper (UM1724). The BOM gives 18.5 mm pins split 6 + 2.5 + 10 mm with no direction; **h 12.5 mm assumes the 10 mm end and the 2.5 mm body are above the board, an estimate** | Position exact |

Why `box` was used:

- `jp5`: a box because JP5 is a three-pin header with one cap, and the shape library's `jumper` is
  two pins with a cap (recipe Shapes table: "`box`: a three-pin header with a jumper cap").
- `jp1`: a box because JP1 is two bare pins with no cap as shipped, and `jumper` would draw a cap
  that is not there; the library has no bare pin-header shape.
- `cn3`: a box for the same reason as `jp1`: CN3 is two bare pins for flying wires, with no cap.

Not modelled: T2 (USB power switch), D4 (diode), T1, the resistors, capacitors and the solder
bridges on the bottom side. No watch-out mentions them (README section 4, Parts). JP4 and X3 are
empty footprints (ruling 6).

Rotations: the tool prints none, so `rot` was set from the pad-1 points above, the shape
conventions (README section 4) and the builders in `src/viewer/shapes/` (the `regulator` builder
draws its three legs at +x and the tab at −x). No part is fitted at an angle other than a right
angle.

## Choices made here

- **CN10 pin 18** (ruling 3): name `VCAP_1` (the chip's own pin name in DS10693 and the F446RE
  MCU XML, research F66, F67), category `control`, `do-not-use`. The schema has no category for a
  capacitor pin: `nc` would draw "Not connected", which is false, and `power` would colour this
  do-not-use pin like 3V3 and 5V, which supply or take supply voltage. `control` matches the
  F401RE pilot; fix round 1 changed it from `power` and leaves the final call to the coordinator.
  The warning puts its citations at the end. The note reads "Wired to the chip's VCAP_1 pin, the
  pin for its internal regulator's capacitor." rather than ruling 3's "which holds its core regulator's capacitor",
  because C26, the only capacitor drawn on that net, is not fitted on the F446RE C-04 BOM
  (research conflicts); the pilot's review made the same change. Fix round 2 dropped "Connect
  nothing here." from the note, since the warning already opens "Leave it unconnected". This
  departs from ruling 3's exact wording and needs the coordinator's confirmation.
- **5 V tolerant** (rulings 8 and 12): tagged on every connected GPIO position, FT or FTf in
  DS10693 Table 10 (research F121). Not on A2/PA4 (CN8 pin 3, CN7 pin 32) or D13/PA5 (CN5 pin 6,
  CN10 pin 11), which are TTa: those four carry a Careful warning that they are not 5 V tolerant,
  and a watch-out names them. Not on BOOT0 (type B) or the NRST positions. **No `limited` flag and
  no `tagFootnote`**: DS10693 has no "FT except in analog mode" footnote (research leftOut), unlike
  the F401RE datasheet, so the page cannot state that caveat for this chip.
- **DAC tags**: A2/PA4 and D13/PA5 (and their morpho twins) carry `dac` (DAC_OUT1, DAC_OUT2;
  research F81, F82, F122).
- **5 V tolerant row in Recommended** (ruling 8): max 3.3 V from UM1724; the datasheet's 5.5 V is in
  the row's note, the 3.3 V watch-out and the "5 V tolerance" conflict. A separate row gives the
  TTa pins' VDDA + 0.3 V (F128), and Absolute maximum has their 4.0 V row (F127) and the 240 mA
  total supply current (F130), both new against the F401RE.
- **Chip supply 1.8 to 3.6 V** (research conflict "VDD minimum"): the narrower LQFP64 range, with
  the 1.7 V headline shown under "Where sources disagree".
- **CN4**: every CN4 pin except GND carries a Careful warning that CN4 must stay unused while both
  CN2 jumpers are on (UM1724 7.4.4, research F40). ST's words are "could disturb communication";
  no research fact says how (for example that CN4 shares the SWD lines), so the page says the
  ST-LINK is then wired to this board's chip and attributes the warning to ST, here and in CN2's
  text.
- **CN4 pin 1** is named `VTARGET`: ST's `VDD_TARGET` (F38) is over 9 characters, and `VDD` is
  already CN7 pin 5 (the chip's supply beyond JP6, F219). The note gives ST's name. Fix round 2
  removed "Not the same pin as VDD on CN7 pin 5": no research fact says where CN4 pin 1 is wired
  (see Left out).
- **VBAT** (CN7 33) is Careful: SB45 ties it to VDD (F63), so a coin cell there would sit across
  the 3.3 V supply (research alsoWorthKnowing).
- **BOOT0** is Careful: the board holds it low and a CN7 5-7 jumper sets it high (UM1724, F59);
  the chip reads it together with PB2/BOOT1 at startup to choose between flash, bootloader and
  SRAM (datasheet, F217 "boot pins", F124). The "no code name" note cites the variant header
  (F36, "18 is NC - BOOT0").
  Which level picks which is not stated in the research (see Left out), so the warning does not
  say it.
- **D3 / PB3** (CN9 4, CN10 31) is Careful: wired to the ST-LINK's SWO through SB15 (F61), and it
  starts as the SWO output after reset until code sets it up (F125). Fix round 2 removed the claim
  that the ST-LINK then gets no SWO trace: no fact says it (see Left out).
- **VIN and E5V notes** (CN6 8, CN7 24, CN7 6) each give the UM1724 power-up order (F135): JP5 on
  2-3, JP1 off, supply on, then USB. The power watch-out and the USB part give VIN's current by
  voltage (F133): above 9 V it is 250 mA, less than USB's 300 mA.
- **Aliases** leave out `MB1136` and `Nucleo-64`: every Nucleo-64 shares that PCB (F1).
- **Clock feature** says the ST-LINK gives a fixed 8 MHz clock input on PH0 (F19), not the main
  clock: the Arduino core runs the chip from its own 16 MHz oscillator (F21).
- **CN7 pin 5 (VDD)**: the note says it carries 3.3 V only while JP6 is fitted (research F219), and
  JP6 lists it in its pins.
- **X1** lights no pin: the 8 MHz on PH0 is the ST-LINK chip's MCO output (F19), and CN7 29 is not
  connected as shipped (F52). X1's summary no longer suggests X1's clock is the one passed on: no
  fact ties the MCO to X1.
- **X2** lights no pin either (fix round 2): CN7 25 and 27 are cut off from PC14/PC15 as shipped
  (SB48/SB49 open, F51), the same reason that keeps X1 off CN7 29. Their notes still name X2.
- **CN3** summary (fix round 2) follows UM1724's words (F41): with SB13/SB14 off and SB62/SB63 on,
  another USART of this board's chip can be wired to CN3 from the morpho headers. It no longer
  says another board's serial port.
- **Current from VIN** (fix round 2) is three Recommended rows, 800 mA at 7 V, 450 mA above 7 V
  up to 9 V, and 250 mA above 9 V up to 12 V (F133), so no single row shows only the generous case.
- **Interrupts** in the pin intro (fix round 3): every I/O pin can raise an interrupt, so none is
  tagged (F76, README settled rule). The 16-line, 114-GPIO sentence (F216) is gone: 114 is the
  family figure, and this LQFP64 has 50 I/O (F10).
- **MCU body** cites the schematic for the U4, SB2, JP6, VDD chain (F219), not the BOM.
- **Sources not opened**: `product-page`, `st-opla` and `st-epla` (resolved false) are in the
  sources list so the page links them (ruling 9), but no text cites them (README rule 3). The model
  note's licence sentences cite the facts that say them: the manufacturing files' readme for the
  OPLA (F169) and UM1724 for the EPLA (F170). The sentence that ST publishes the files on the
  product page is gone: which product page the owner's copies came from is not recorded.
- **Unconnected positions** (answer 1): D0, D1 (CN9), CN10 35 and 37, CN7 25, 27 and 29 are `nc`
  with the port as `name` and the bridge that connects them in the note (F49, F51, F52). D0 and D1
  keep `printed` (RX/D0, TX/D1) and `code` (D0, D1), as do CN10 35 and 37 (`code` only). CN7 31
  (PH1) is connected (ruling 5, F53).
- **Positions with no signal** (CN6 1; CN7 9, 10, 11, 26; CN10 10, 36, 38) are `nc`, named `NC`
  (F64, F65).
- **Buses**: defaults from `pins_arduino.h` (D10 to D15, and the CN10 positions that are the same
  pins; F71, F72). Other I2C, SPI and USART/UART TX and RX roles from `PeripheralPins.c` go in
  without `default` (recipe step 12), named by instance (`SPI2 SCK`, `UART4 TX`); USART CTS/RTS,
  CAN, QUADSPI, USB and SDIO functions stay in `functions` only. PA13 and PA14 carry the `debug`
  bus as default (wired to the ST-LINK); CN4 too.
- **No default serial role** on any header position: `Serial` reaches the computer only (D0 and D1
  are not connected as shipped; F49, F68).
- **`code`**: Arduino names on the ARDUINO rows and on morpho positions that repeat them (answer 3);
  port names elsewhere (F36); never stm32duino's D16 to D51 numbers or its A6 to A15 aliases
  (Pitfall 4; on this board A8 = D13, A14 = D0, A15 = D1, research F37).
- **`functions`**: the port name first where `code` is an Arduino name, then every function the
  core's `PeripheralPins.c` lists for the port (F77 to F119). The USB OTG HS entries are the union
  of the default and `USE_USB_HS_IN_FS` builds (second pass on F102 to F105); no USB HS socket or
  ULPI chip is on the board. PA13 and PA14 take their SWD names from the datasheet (F125), PB2 its
  BOOT1 name (F124).
- **Wireless filter** is an empty list because the schema needs one; the page states nothing about
  wireless in its text (research leftOut).
- **Facts strip**: "Two 38-pin ST morpho headers" (UM1724), as in the pilot. Fix round 1 removed
  "114 pins": no source states it, it counted NC and CN4 positions, and it matched the datasheet's
  "up to 114 I/O ports" for larger packages (the LQFP64 has 50 I/O, F10).
- **`maker`** is `stmicroelectronics`, as in the pilot; no board in `boards/` uses an ST maker id
  yet.

## Fix round 1 notes

- Jumper heights: JP5, JP6, JP1, CN2 and CN3 use the BOM's full 11.6 mm pin length as the height
  above the board (ruling 7), while CN11 and CN12 take 12.5 mm out of an 18.5 mm pin. So the 2-pin
  jumpers stand about as tall as the spare-jumper headers. Unchanged; left for the coordinator to
  set one convention.
- The model note no longer says UM1724 agrees with every dimension: it agrees on the mounting
  holes, and the board size and two edge distances differ by 0.02 to 0.05 mm (research conflict
  "Board size"). The model note's estimates now include LD1's orientation and the CN2 cap pairing.

## Fix round 2 notes

- Applied findings 1 to 11 and 13 as described above (summary now reads "... a built-in ST-LINK
  debugger, and one Mini-USB cable powers and programs it", F17).
- Finding 12 (jumper heights) is unchanged: ruling 7 sets the jumpers at the BOM's 11.6 mm, and
  one convention for all boards is the coordinator's call.
- Finding 7 (CN10 pin 18 note) departs from ruling 3's text on purpose; see Choices.

## Fix round 3 notes

- CN7 pin 29 (PH0) note and the not-connected watch-out now say to remove SB50 as well as close
  SB55: UM1724 Table 10 says SB50 must not be fitted while SB55 is on (quoted in F52's note), and
  SB50 is fitted (F47). R35 and R37, also named there, are not fitted (F154), so the note does not
  ask to remove them.
- Removed LD2's factory-demo sentence and B1's "cap pulls off" sentence: each was backed only by
  an unquoted alsoWorthKnowing line (see Left out).
- CN4 pin 5 (NRST) note no longer says it reaches the chip's reset through SB12: no quoted fact
  says so. It now gives ST's table words (F38).
- CN8 A0 to A5 notes name the other position: "Same pin as PA0 on CN7 pin 28." and so on.
- Watch-outs: the do-not-use one (CN10 pin 18) is now first, as the most damaging.
- Not changed, for the coordinator: CN10 pin 18's `control` category and `P` type (the schema
  has no `S` type and no category for a capacitor pin; see Choices) and its note wording; the
  jumper heights (11.6 mm full pin length for JP1, JP5, JP6, CN2, CN3 against 12.5 mm for
  CN11/CN12). The BOM gives no above-board split for the 11.6 mm pins, so any single rule needs a
  new estimate.

## Estimates, all in one place

Board thickness 1.6 mm; heights of U2 (1.6), CN1 (4.0), B1 and B2 (5.0), LD1 (1.1), LD2 and LD3
(0.6), X1 (3.5), X2 (2.5), U1 (1.1), U3 (1.8), U4 (0.9), CN11/CN12 (12.5); sizes of CN1 (9.0 ×
7.7), X1 (10.0 × 4.65), X2 (3.8 × 8.0, from the footprint name), U1 (2.8 × 2.9), U3 (7.0 × 6.2);
the orientation of LD1's long side; the CN2 cap pairing. No pin position is estimated.

## Left out

- Where CN4 pin 1 (VDD_TARGET) is wired on the board, and whether it differs from CN7 pin 5 VDD:
  no research fact records it (a reviewer read the C-04 schematic as sending it to D1/R1; a
  research pass would need to quote that).
- Whether the ST-LINK still gets an SWO trace once code reconfigures PB3: not in the research.
- That CN4 pin 5 reaches the chip's NRST through SB12, and that SB12 must be off when CN4 pin 5
  is used by another board: alsoWorthKnowing only, no quoted fact (fix round 3).
- That the factory demo program blinks LD2 and B1 changes its rate (UM1724 Section 6.1): no
  quoted fact (fix round 3).
- That the B1 and B2 caps pull off so a shield does not press them (UM1724 Section 7.7 note): no
  quoted fact (fix round 3).

- Board thickness from ST: no ST document read states it (1.6 mm used, estimate).
- Heights of B1, B2, LD1 to LD3, CN1, U1 to U4, X1, X2, jumpers and caps: the BOM gives part
  numbers only; no ST document gives heights, and the part makers' datasheets were not opened.
- The board colour: `research.json` has no fact for it. White mask and dark silk follow the
  pilot's reading of the UM1724 Figure 1 photo of the same MB1136 board; it is appearance, not a
  page claim.
- Current a single 5 V or 3.3 V header pin can carry: ST gives source limits but no connector
  rating. The drive table has the row with "Not specified by ST".
- Whether PH1 (CN7 31) is free as a GPIO while PH0 takes the ST-LINK's clock: no allowed source
  says so. The pin is drawn as connected with no warning.
- Any statement that the board has no radio (no sentence says so).
- A "5 V tolerant except in analog mode" caveat: DS10693 has none, so no `limited` tags.
- A sentence that PC13 to PC15 must not drive an LED: absent from DS10693; the drive table gives
  only the 3 mA, 2 MHz and 30 pF limits.
- Which pins share an external interrupt line, and which BOOT0/BOOT1 levels pick the bootloader:
  RM0390 and AN2606 were not opened (research leftOut). The BOOT0 pin note says only that the chip
  reads it at startup to choose where to start from.
- LED and button pin-1 orientation; which way up the morpho and CN11/CN12 pins sit.
- Hole diameter and corner radius in UM1724 (Figure 5 prints neither; 3.2 mm from the drill file).
- JP4 and X3: empty footprints (ruling 6).
- The 2 mm rounding of the four board corners and the snap-off slots: the polygon has sharp
  corners (ruling 11) and the format cannot draw slots.
- The pins that start as JTAG pins after reset (PA15, PB4; datasheet F125) get no warning: the
  board's documents do not make it matter (README settled rule on pins read at reset). PB3 does,
  because the board wires it to the ST-LINK's SWO.
- How JP1 limits the current (USB enumeration): UM1724 gives only "JP1 ON 100 mA max" (F45).
- What a coin cell on VBAT does to the board, or how to free VBAT (an SB45 OFF state): UM1724's
  quoted row gives the ON state only (F63).
- CAN bus roles (CAN1 on PA11/PA12 and PB8/PB9, CAN2 on PB5/PB6 and PB12/PB13): listed in
  `functions` only, as recipe step 12 names I2C, SPI and UART roles for `buses`.

## Conflicts not shown on the page

The page shows twelve. These from `research.json` are not shown:

- C26 (VCAP_1 capacitor): UM1724 Table 35 says C-03 changed it to 4.7 µF and the datasheet asks for
  4.7 µF, while the C-04 BOM lists it as not fitted. Not drawn (a passive).
- Manufacturing files dated 2013 with C-01 era part comments against the C-04 variant: the BOM says
  PCB revision C, so positions carry over and part numbers come from the C-04 BOM.
- UM1724 revision: Rev 17 is the newest; Rev 23 is the data brief's own revision.
- Mounting holes: Figure 5 dimensions them only from header pins; the drill file fills the two
  undimensioned x positions and agrees with every dimension.
- Solder bridges with no bold default in UM1724 Table 10 take their state from the C-04 BOM.
- PH0 and PH1: the recipe expected both cut off; ST's documents show only PH0 cut off. A recipe
  note, not a disagreement between ST sources.
- CN4 style: the recipe expected male; the BOM says female (ruling 6).
- Pick-and-place comments (X2 "N/A", T2, CN1, LD1 footprint) against the C-04 BOM: part numbers
  follow the BOM.
- Analog aliases A8, A14, A15 in the core: code-only names the page does not use.

## Known but not shown on the page

From `research.json` alsoWorthKnowing: PB2 is also BOOT1 (in its functions); PA0 is also WKUP;
NRST has an internal pull-up and reaches CN4 pin 5 through SB12, and SB12 must be off if CN4 pin 5
is used by another board (no fact quotes this, so CN4 pin 5's note gives only ST's table words,
F38; see Left out); the factory demo program blinks LD2 and B1 changes the rate; the B1 and B2
caps pull off so a shield does not press them (both alsoWorthKnowing lines have no quoted fact,
so the page no longer says them); A4 and A5 can carry I2C1 for Uno V1 shields by moving
SB46, SB52, SB51 and SB56 (the A4 and A5 notes say bridges can switch them); ST's CubeMX board file
sets 84 MHz while the Arduino core runs 180 MHz; PA11 and PA12 are the chip's USB FS lines with no
socket on them; the datasheet's injection table is stricter than the absolute maximum table for
some pins; the C-03 BOM's shifted columns; ST's Altium project names parts differently and was
not used for positions.

## Coordinator rulings (2026-11-25)

- CN10 pin 18 notes on both Nucleo pages accepted as written (each keeps to its own facts).
- Jumper heights: the BOM full pin length is accepted as an estimate (labelled) on both pages.
- PH0 note no longer says the clock runs through SB50.
