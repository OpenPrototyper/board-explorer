# Arduino UNO R4 Minima: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass, not changed here). These notes record how the
geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: SKU ABX00080 as sold, with its four female shield strips, the 2 × 3 ICSP header J1 and the
2 × 5 1.27 mm SWD/JTAG header J2 fitted (BOM lists both with no "not fitted" mark; the 3D model has
both). Schematic V1.2 (23/08/2023), board files exported 30/08/2023, datasheet change-log
revision 6 (20/10/2026), full pinout "Last update: 27 Nov, 2023".

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB and barrel-jack end negative), `z` across it (power and analog header
side positive, digital header side negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded to a scratch folder outside
it, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00080-cad-files.zip` (4278318 bytes, md5 ae97aad5c05de6a565c7f93a28c04717, same file as the research pass) | https://docs.arduino.cc/static/ae97aad5c05de6a565c7f93a28c04717/ABX00080-cad-files.zip (changes when Arduino re-uploads; stable parents: https://docs.arduino.cc/hardware/uno-r4-minima/ and https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/uno/boards/uno-r4-minima/downloads/ABX00080-cad-files.zip) | `Manufacturing files/Gerber/PCB.GM4` (outline), `Manufacturing files/NC Drill/PCB-RoundHoles.TXT` (holes), `Additional files/PCB(ABX00080).step` (bodies, heights, board thickness), `Altium files/PCB.PcbDoc` (pad numbers, pin-1 corners of U1 and U2), `PCB.EXTREP` (layer list) | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. Positions are facts read from these files. |
| `ABX00080-full-pinout.pdf` (315055 bytes, md5 0d88a4e30d9a2015831b2f5ace3ee78d) | https://docs.arduino.cc/resources/pinouts/ABX00080-full-pinout.pdf | Pages 1 and 2 rendered at 80 dpi: printed labels, mirror check, ICSP and SWD pin layout | Footer: CC BY-SA 4.0. Credit: Arduino. |
| `ABX00080-datasheet.pdf` (1170352 bytes, md5 c5752a6b47ed4b330860b53ffa2e0d7e), fix round 1 | https://docs.arduino.cc/resources/datasheets/ABX00080-datasheet.pdf | Pages 11 and 15 rendered at 60 dpi and the contents page: section 9.1 "Power Tree" holds the power tree and section 11 "Mounting Holes And Board Outline" the mechanical drawing, so the page links those sections instead of the image files | docs-content, CC BY-SA 4.0 (research F130). Credit: Arduino. |
| `en-datasheet.md` (21627 bytes, md5 55b99b76070b1cb73e0e7427364508d6), fix round 1 | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/uno/boards/uno-r4-minima/datasheet/en-datasheet.md | Lines 166 to 168 and 256 to 258: the two sections embed `assets/UNO_R4_Minima_Power_Tree.png` and `assets/mechanicalDrawingwMinima.png`, the files the research read | CC BY-SA 4.0 (F130). |
| Hardware page HTML (436203 bytes), fix round 1 | https://docs.arduino.cc/hardware/uno-r4-minima/ | Has a "Tech Specs" tab (a button, no anchor in the URL), so the `tech-specs` source links this page | Link only. |

The other sources cited in `board.json` (schematic, core code, language reference, Renesas
documents) were read by the research pass; their quotes and licences are in `research.json` (facts
F127 to F133 and the source notes). Renesas documents carry no open licence: facts and links only.
Core code is MIT, the language reference CC BY-SA 3.0, the docs-content files CC BY-SA 4.0.

## How positions were read

All commands run from the repository root, on the files above:

```
python3 -I tools/positions/gerber.py --outline PCB.GM4 --drill PCB-RoundHoles.TXT --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "PCB(ABX00080).step" --top left
uv run --with olefile python3 -I tools/positions/altium.py PCB.PcbDoc --top left
```

`--top left` puts the CAD left edge, where the USB-C socket and barrel jack sit, at the top of the
flat drawing (recipe Geometry). Warnings: `gerber.py` none; `altium.py` none; `step.py` one,
"board: solid '2219', 1.686 thick; its box is taken as the outline's box", which is expected.

All three tools were run again on 2026-11-25 on the same files (zip md5 checked again) and printed
byte-identical JSON. A scratch check then placed every one of the 48 pins from its header's
`origin`, `pitch`, `step`, `rows`, `rowPitch` and `rowStep` with the formula in design 18.4 and
compared it with the `altium.py` pad of the same number and the nearest `gerber.py` drill hole:
all 48 land on both to within 0.01 mm, in pad-number order. Fix round 1 changed no position.

`altium.py` prints pads only for through-hole and edge pads, so the pin-1 pads of the surface chips
U1 and U2 (needed to set their `rot`) are not in its output. They were printed with a scratch
script that imports the repository's own `altium.py` reader and `frame.py` conversion and lists
every pad of the named parts. No axis was converted by hand.

### Check values against tool output

| Recipe check value | Tool output | Agrees |
|---|---|---|
| Outline 68.58 × 53.34 mm | `gerber.py` size 68.58 × 53.34; `altium.py` and `step.py` the same | yes |
| Mounting hole (−20.32, 24.13), 3.2 mm | `gerber.py` (−20.32, 24.13) d 3.2 | yes |
| First digital hole, SCL, (−15.49, −24.13) | `gerber.py` (−15.494, −24.13); `altium.py` JDIGITAL pad 18 at the same place | yes |
| Research check: holes (31.75, 19.05), (31.75, −8.89), (−19.05, −24.13) | `gerber.py` and `altium.py`, all 3.2 mm | yes |
| Research check: U1 centre (9.21, −4.83) | `step.py` LQFP body (9.21, −4.83); `altium.py` U1 (9.21, −4.83) | yes |
| Research check: USB-C body (−31.75, −11.20) | `step.py` CX90B-16P_3D (−31.752, −11.196) | yes |
| Research check: ICSP pad 1 (29.34, −3.81), SWD pad 1 (27.98, −11.49) | `altium.py` J1 pad 1 (29.337, −3.81), J2 pad 1 (27.975, −11.49); `gerber.py` holes at both | yes |
| Header holes 2.54 mm apart (drill file in inches) | `gerber.py` rows, pitch 2.54 | yes |

Pitfall 8 (STEP placements at the file origin) did not happen: `step.py` boxes each solid where
the model places it, and the boxes match the Altium positions above.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 68.58 × 53.34 mm | `gerber.py` on PCB.GM4 | Exact |
| Thickness | 1.69 mm | `step.py`: board solid 1.686 mm thick. Arduino states no thickness in words; the Altium layer stack adds to about 1.64 mm (research F17) and the drawing has an unlabelled "1 mm" (F124). Not an estimate: read from the maker's 3D file. | ±0.05 mm |
| Outline | 27-point polygon | `gerber.py` (1 mm arcs as chords at the three round corners; 1.524 mm chamfer at (31.75, −26.67); the shield-style step at the far end) | Exact |
| Holes (`holes`) | (−20.32, 24.13), (31.75, 19.05), (31.75, −8.89), (−19.05, −24.13), all 3.2 mm | `gerber.py` tool T08; `altium.py` agrees; the mechanical drawing gives "4x R1.6 mm" | Exact |

## Headers

Header pins are placed from the drill holes (`gerber.py`) and numbered from the Altium pads
(`altium.py`, pad names). Both tools give the same coordinates to 0.001 mm.

| Header | Label | Pin 1 | `firstNumber` | Origin (x, z) | Axis, step | Pitch | Style |
|---|---|---|---|---|---|---|---|
| `power` | JANALOG pads 1 to 8 | BOOT (pad 1), USB end | 1 (default) | (−6.35, 24.13) | x, +1 | 2.54 | `female-up` |
| `analog` | JANALOG pads 9 to 14 | A0 (pad 9) | 9 | (16.51, 24.13) | x, +1 | 2.54 | `female-up` |
| `digital-low` | JDIGITAL pads 1 to 8 | D0 (pad 1), far end | 1 (default) | (29.21, −24.13) | x, −1 | 2.54 | `female-up` |
| `digital-high` | JDIGITAL pads 9 to 18 | D8 (pad 9) | 9 | (7.366, −24.13) | x, −1 | 2.54 | `female-up` |
| `icsp` | J1 | CIPO (pad 1) | 1 (default) | (29.337, −3.81) | z, +1; second row x +2.54, zigzag | 2.54 | `male-up`, 2 rows |
| `swd` | J2 | +5V (pad 1) | 1 (default) | (27.975, −11.49) | z, −1; second row x −1.27, zigzag | 1.27 | `male-up`, 2 rows |

**Numbering.** The pins follow the board file's pad numbers, as the README's settled rule says,
not the datasheet's tables. This matters for JDIGITAL: the datasheet numbers it from SCL (pin 1)
to D0 (pin 18), the schematic and the board file from D0 (pad 1) to SCL (pad 18). The research
file's notes suggested the datasheet order (recipe step 7); the settled rule, which applies to
every recipe, overrides that, and the page shows the disagreement. JANALOG is numbered the same
way in all sources. The BOM lists JANALOG as one 14-way and JDIGITAL as one 18-way part; each is
split into its two physical strips (Pitfall 9), so the second strip of each starts at
`firstNumber: 9` and the page prints A0 as JANALOG pin 9, D8 as JDIGITAL pin 9 and SCL as
JDIGITAL pin 18, the same numbers as the pads (design 18.4, as on the Pico's two rows).

**Gap filler in the header bodies.** The 3D model draws each of JANALOG and JDIGITAL as one
continuous body: a small solid fills the gap between the strips (`step.py` solids "2", 2.04 mm
wide at x 13.96 on the analog side, and "3", 0.99 mm wide at x 9.38 on the digital side, both
8.5 mm tall). The page draws four separate strips, as the recipe's shape table says, so the filler
is not drawn. See the notes for the coordinator.

**Heights** (no field in the format; for the 3D builders): shield strips 8.5 mm (STEP header
bodies, base −3.2, top 8.5; the mechanical drawing also says 8.5 mm); ICSP pins top 8.5 mm (STEP
solid 2424); SWD pins top 4.02 mm above the board (STEP solids 2292 to 2294, from −2.28 to 4.02).
The recipe gives 6.3 mm for the SWD header from the BOM's "H6,3"; in the 3D model 6.3 mm is the
whole pin length, of which about 4.0 mm stands above the board.

**Mirror check** against page 1 and 2 of the full pinout, with the data drawn in the flat-drawing
frame (USB end at the top, +z on the left): barrel jack top left, USB-C top right of centre, reset
button top right. Mounting holes: one top left, past the USB end of the power header (whose pin 1,
BOOT, is the strip's top pin); one top right, beside SCL, the last pin of JDIGITAL (pin 18), not
beside a first pin, because JDIGITAL's pin 1, D0, is at the far end; two at the far end. Power
header on the left with BOOT (JANALOG pin 1) at the top and A5 (JANALOG pin 14) at the bottom;
digital header on the right with D19/SCL (JDIGITAL pin 18) at the top and D0/RX (JDIGITAL pin 1)
at the bottom; ICSP drawn "5 3 1" over "6 4 2" with pin 1 top right; SWD drawn "2 4 6 8 10" over
"1 3 5 7 9" with pin 1 bottom left. All match. The coordinator's rendered check is still to do.

### Pin names and printed labels

`name` is the datasheet pin-table name, with the bus role dropped where the datasheet appends one
(`D13/SCK` is `D13`, `D5/CANRX0` is `D5`; the role is in `buses`). One exception: the datasheet's
power table writes pin 3 "Reset" (F22), while its own ICSP table (F40), the pinout (F23, F44) and
the board file's net name (F24, F42, F45) write RESET. The three positions are one net, so the page
names all three RESET, one name for one thing, and sets no `printed`.

The Gerber set has no silkscreen layer (`PCB.EXTREP` lists Top Paste, Top Solder, TOP, BOTTOM,
Bottom Solder, Bottom Paste, mechanical layers, Top Designator, Board, courtyard and assembly
layers, drill drawing and guide), so `printed` comes from page 1 of the full pinout (coordinator
Answer 9). It is set only where that label differs from `name`: SCL "D19/SCL", SDA "D18/SDA", D1
"D1/TX", D0 "D0/RX". The `~` marks are in no field (classic Answer 3). The "OUT" and "IN" tags
beside +3V3, +5V and VIN on the pinout are its power-direction legend, not labels. The A0 to A5
boxes sit beside separate "D14" to "D19" boxes, so no `printed` there; each analog pin's note gives
its digital number.

The power pins are named `+3V3` and `+5V` everywhere on the page: the pin entries, the ICSP and SWD
notes, the limits rows ("Current from the +3V3 pin", "Current from the +5V pin") and the first
watch-out. "3.3 V" and "5 V" appear only as voltages and in "the 5 V rail", the board's supply net.

**Twin positions.** SDA and SCL are the same chip pins as A4 and A5, and the ICSP's CIPO, SCK and
COPI the same as D12, D13 and D11 (settled rule). Each twin carries the same `code`, the note
"Same pin as <other name>.", the same `tags` (so a PWM or Interrupt filter lights both positions)
and the same `functions`. For `functions` the page takes the union of the pinout's two rows for the
chip pin: the pinout's A4 row lists CMPREF0 but not SCI_COPI0 or GTIOC5A, its D18/SDA row the
reverse, so both A4 and SDA list all eight (F27, F32); A5 and SCL likewise; the ICSP pins take
their D-pin row (F32). The SWD pins have core numbers 23 to 26 (research F46) but no `Serial`
object or default uses them, so they have no `code`.

**No Careful warning for "on two headers".** D11, D12 and the ICSP's CIPO and COPI carry only the
"Same pin as" note. Sharing a pin with another header is not on README's Careful list, and the
warning repeated the note. The ICSP's SCK keeps a Careful warning for the same reason D13 has one:
it drives the built-in LED and the core drives it low before the sketch starts.

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning, `h` up from the top face.
Every body is the box `step.py` prints for that solid (the centre of the body, not a placement
origin); designators come from matching each box to the `altium.py` component at the same place.

| Part id | Designator | Shape | Centre | w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `mcu` | U1 | `chip-leaded` | 9.21, −4.83 | 10.0 × 10.0 × 1.65 | 180 | STEP body (LQFP64 without its leads; leads reach 3.66 to 14.76 in x). Altium pad 1 at (12.96, −10.65), the +x, −z corner, so `rot` 180 puts the shape's pin-1 mark there. | ±0.05 mm |
| `usb-c` | J3 | `usb-c` | −31.752, −11.196 | 6.80 × 9.54 × 3.17 | 180 | STEP body CX90B-16P_3D, x −35.15 to −28.35, 0.86 mm past the −x edge: `overhang`. Opening toward −x. | ±0.05 mm |
| `barrel-jack` | J4 | `barrel-jack` | −29.05, 18.514 | 14.40 × 9.40 × 9.81 | 180 | STEP solid 2420, x −36.25 to −21.85, 1.96 mm past the −x edge: `overhang`. Opening toward −x. The box runs from 4.69 mm below the top face (its pins) to 9.81 mm above it; `h` is the part above. The Altium footprint box (−25.50, 20.36) is the pads only; `altium.py`'s `asSocket` points it at +z, which is wrong, as its README warns. The research's mesh read 9.00 mm across; `step.py` gives 9.40. | ±0.1 mm |
| `buck-converter` | U2 | `chip` | −24.552, 6.888 | 4.0 × 3.0 × 1.0 | 90 | STEP solid 617, 3.0 along x and 4.0 along z, so `w` 4.0 and `d` 3.0 before the 90 turn. Altium pad 1 at (−25.95, 5.64), the −x, −z corner, which `rot` 90 gives. | ±0.05 mm |
| `buck-converter` | L3 | `inductor` | −29.454, 9.571 | 4.8 × 4.8 × 2.05 | 0 | STEP solid "4" (base 0.05, top 2.05). The BOM says 4.5 × 4.5 × 1.8 mm; the recipe ranks the maker's 3D file first. | ±0.05 mm |
| `diode-vin` | D2 | `diode` | −24.552, 0.723 | 3.0 × 2.0 × 1.21 | 0 | STEP body (top 1.205). Altium cathode pad C at x −22.92, the +x side, where a `diode`'s band goes. | ±0.05 mm |
| `diode-usb` | D3 | `diode` | −24.552, −1.977 | 3.0 × 2.0 × 1.21 | 0 | As D2. | ±0.05 mm |
| `reset-button` | PB1 | `button` | −27.94, −22.733 | 8.2 × 6.5 × 2.6 | 0 | STEP solid 2426#1, 8.2 × 6.5 with its legs, top 2.0; the actuator (2426#2, 3 × 3) reaches 2.6, used as `h`. | ±0.05 mm |
| `led-power` | DL3 | `led` | 24.13, −9.906 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2404 (top 0.795). | ±0.05 mm |
| `led-tx` | DL1 | `led` | −6.35, −9.906 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2412. | ±0.05 mm |
| `led-rx` | DL2 | `led` | −6.35, −7.62 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2410. | ±0.05 mm |
| `led-builtin` | DL4 | `led` | −6.35, −15.494 | 1.6 × 0.8 × 0.8 | 0 | STEP solid 2414. | ±0.05 mm |

**Shapes.** Every kind comes from the shape library and the recipe's shape table: `chip-leaded`
for the LQFP64, `chip` for the leadless 12-pin DFN of U2, `inductor` for L3, `usb-c`,
`barrel-jack`, `button`, `led`, and `diode` for the two SOD123FL Schottky diodes (the classic
recipe uses `diode` for its rectifier). No `box` shape is used.

**Why D2 and D3 are drawn.** README "Parts" leaves small parts out unless a watch-out mentions
them. The power watch-out names both diodes (the reverse-polarity block at the jack and VIN, and
the drop to about 4.7 V on USB), so they are parts. The ESD array D4, the passives and the test
pads are not drawn.

**Not drawn:** Y1 (16 MHz crystal, crossed out on the schematic, absent from the BOM; its
footprint is at (8.35, −14.88)), C2 (DNP), R1 and R2 (I2C pull-ups, not mounted), D4
(PRTR5V0U2X ESD array), the two fiducials, the bottom test pads (LOVE, SWDIO1, SWCLK1, VCC1, GND1,
MD, VBUS_CONN, D+, D−, GND2) and the top test pads (VIN_TOP1, BUCK_IN_TOP1, "1").

## Estimates

| Value | Data | Why it is an estimate |
|---|---|---|
| Pad colour | `#C3CBD8` (tinned) | No source states the pad finish. |
| Mask colour | `#0E7C86` (teal) | Nearest colour on the recipe's list to the board in Arduino's own pinout artwork; no document names the colour. |

Every size and height above is read from Arduino's 3D model; no body or position is estimated.

## Choices made where the research left a question open

The research file's conflict entries for PWM pins, interrupt pins, current per pin and board
thickness each point to "(recipeGaps)", but `research.json` has no `recipeGaps` list: these
notes and the notes for the coordinator carry the open questions instead.

1. **PWM and interrupt tags, one rule for both.** Both follow README rule 3 (for PWM and interrupt
   pins the maker's code beats any PDF) and the README's settled `interrupt` rule (tag when the
   maker's code or documents single out some pins). `pinmux.inc` gives a PWM timer to 16 chip
   pins (D0 to D13, A4, A5) and an IRQ channel to 12 (D0, D1, D2, D3, D8, D12, D13, A1 to A5);
   `analogWrite()` and `attachInterrupt()` use those tables (F61 to F65, F70, F71). Every header
   position of those chip pins is tagged, twins included. Positions outside Arduino's own lists
   (analogWrite(): 3, 5, 6, 9, 10, 11; attachInterrupt(): 2, 3) are `limited`, explained once in
   `tagFootnote` in the analogWrite() reference's own words.

   Classic Answers 3 and 7 have the same scope ("on all five boards", the classic boards), and the
   modern recipe says the classic recipe's decisions "apply unless this file says otherwise". The
   page does not lean on one Answer and set the other aside. If both carry over: Answer 3 agrees
   with the PWM tags (`digitalPinHasPWM` is true for the same 16 pins, F65), and Answer 7 makes
   the attachInterrupt() reference the source for `interrupt`, which would keep the tag on D2 and
   D3 only and take it off D0, D1, D8, D12, D13, A1 to A5, SDA, SCL and the ICSP's CIPO and SCK
   (the conflict entry would stay, saying the core has more). That is for the coordinator to rule.
2. **Current per pin.** README rule 3 (limits: the safer value wins): the drive row and the
   watch-out give Renesas's 4 mA (Table 2.6: 4 mA out of a pin driven high in low drive on every
   pin, and in middle drive too on P100 to P115 and P300 to P307, which are D0 to D13, A4 and A5).
   Arduino's 8 mA is in the row's note, the drive note and the conflicts. The recipe's per-board
   note says "8 mA per pin" for the watch-out; it was written before the Renesas table was read.
3. **Group limit on A0 to A3.** Table 2.6 also limits ports P000 to P008 and P010 to P015 to 30 mA
   together (F97). A0 to A3 are P014, P000, P001 and P002 (F29), and the TX and RX LEDs sit on P012
   and P013 (F79), so the drive table has a row for it.

Also: the USB row uses 4.8 to 5 V (the datasheet's USB note, the safer maximum) and shows the
table's 5.5 V as a disagreement, as the research proposed.

## Left out

From the research file's `leftOut`, each kept out of the page:

- Absolute maximum at VIN or the barrel jack: Arduino publishes none. The limits row says "Not
  specified by Arduino"; the buck chip's 40 V and the input capacitors' 25 V are not board limits.
- Current available from the +5V pin and from the +3V3 pin: no Arduino figure. Rows say "Not
  specified by Arduino"; the +3V3 row's note gives Renesas's 100 mA rating of the chip's USB
  regulator.
- Whether the +5V or +3V3 pins may take power in: no Arduino document says. No note either way.
- Barrel jack polarity: no document read states it. The barrel-jack part says so.
- A fuse or current limit on USB: no document says.
- Clock source (Y1 is not fitted; no document read names the oscillator the core uses).
- Board weight.
- Board thickness in words (the page uses the 3D model's 1.69 mm).
- An absolute-maximum current per pin (Renesas gives permissible output current only).
- Any claim that the Minima had only one hardware revision.

Also left out while building the page:

- **That the reset button is wired to the RESET pins** (fix round 1). The research has it only in
  an `alsoWorthKnowing` line with no quote; F24, F42 and F45 quote the header pads' RESET net, and
  F81 only names PB1 the "RESET Button". So the three RESET pins carry no warning and no
  `sharedWith`, the reset-button part lists no pins and has no body, and the RESET pins say only
  that they are one net ("Same pin as RESET on ..."), which F24, F42 and F45 support. A scratch
  read of the board file's Pads6 nets (the same reader reproduces the research's JANALOG, J1 and
  J2 nets) puts PB1 pads 3 and 4 on net `R\E\S\E\T\_1` and pads 1, 2 and 5 on GND: if the research
  adds that as a quoted fact, the wording can come back.
- **That the regulator feeding the +3V3 pin also powers the chip's own USB circuit** (fix round 1).
  F103 quotes only the regulator's current and voltage rows; the rest is an unquoted
  `alsoWorthKnowing` inference. The +3V3 row's note now gives only the regulator's rating and says
  it is the regulator's, not the pin's.
- What makes the TX and RX LEDs light in normal use: the sources give only their pins and that a
  low pin lights them.
- That pressing the reset button restarts the sketch, beyond Arduino's name for it ("RESET
  Button") and the double-tap bootloader entry.
- Which header pins the chip's capacitive touch unit (CTSU) can use: not in the research, so no
  `touch` tags.
- That the BOOT position is not connected on the UNO R3 (the recipe's per-board note asks the
  BOOT watch-out to say so): `research.json` has no source for the R3's pin, so the watch-out
  says only what BOOT does on this board. The UNO R3 page shows its own pin.
- What happens when RESET is pulled low: the research has the pinout's overline (active low) only
  as `alsoWorthKnowing`, with no sentence from Arduino, so the RESET pins carry no note on it.
- The USB D+ and D− port pins (P915 and P914 on pinout page 2): not in the research facts.
- The research's `alsoWorthKnowing` items with no place on the page (USB VID/PID, the internal
  5 V measuring pin 20, `INPUT_PULLDOWN` behaving as `INPUT`, D11/D12 as alternate CAN pins, the
  shields-compatibility sentence, shared timer and IRQ channels beyond the tag footnote).
- The bottom-face test pads (not header pins: README "What counts as a header pin").

## Conflicts

Shown on the page: board length; the mechanical drawing being the UNO R4 WiFi's file (recipe
per-board note; F125: the two PNG files are byte-identical, md5 6b467a67e9945e5c75c0eeb412dc47d2,
so a reader who opens the `mechanical-drawing` source is told what it is); numbering of the digital header;
pin 1 of the power header; SWD pin 10; the name of D0; CAN pins; PWM pins; interrupt pins; current
per pin; highest USB voltage; USB power path (with the D1/D3 designator); power LED designator;
flash size ("254KB" in the BOM description against 256 kB in the datasheet and the Renesas
datasheet).

Kept in the research file only: board thickness (STEP 1.69, layer stack 1.64, unlabelled "1 mm"
on the drawing; the site prints no thickness, so there is nothing on the page for it to
contradict).

## Sources

Ordered as README section 4 asks: the maker's page (hardware page, then its Tech Specs tab),
datasheets (Arduino's datasheet and its power-tree section, then Renesas's datasheet and hardware
manual, then Arduino's full pinout), schematic, drawings and board files (the drawing section of
the datasheet, the WiFi drawing for comparison, Gerber and drill, Altium board file, 3D model,
BOM), code, then the language reference pages.

Links are the pages a person can read:

- `tech-specs` links the hardware page, whose Tech Specs tab shows the same text as
  `tech-specs.yml` (the research compared the page data's Tech Specs with the YAML: identical).
- `power-tree` and `mechanical-drawing` link the datasheet PDF, whose sections 9.1 and 11 embed the
  two image files the research read (checked in the Markdown and on the rendered pages). Their
  labels name the section.
- `ref-analogwrite` and `ref-attachinterrupt` link the docs.arduino.cc language reference pages
  named in the research's link notes, not the `.adoc` source files.
- `wifi-drawing` stays the UNO R4 WiFi's image file: the fact it supports (F125) is that the two
  image files are the same file, so the file itself is the thing to open.
- The CAD-zip sources (`gerber-drill`, `pcb-layout`, `step-model`, `bom`) link the hardware page,
  whose Downloads list holds the zip; the `/static/<hash>/` URL changes on re-upload.

## Wording choices worth a second look

- AREF's Careful warning says why it is careful: it is tied to 5 V through R4 (5.1 kΩ), so a
  reference voltage connected to AREF also meets that resistor (schematic, research F78). The
  ferrite bead to VREFH0 moved to the pin's note.
- The +3V3 current row's note gives Renesas's 100 mA for the chip's USB regulator only with its
  condition (input 4.5 V or more) and says it is a rating for the regulator, not a figure Arduino
  gives for the pin (research F103).
- The A0 to A3 group row adds that the TX and RX LEDs share the 30 mA group, from F97 (ports P010
  to P015 are in the group) and F79 (the LEDs light when P012 and P013 are pulled low).
- `aliases` leaves out the product name itself; it lists UNO R4 Minima, Uno R4 Minima, R4 Minima
  and the SKUs ABX00080, ABX00080_CN and ABX00080_IN (research F2).

## Fix round 1 (2026-11-25)

Changes from the reviewer's findings, nothing else:

1. `firstNumber: 9` on the `analog` and `digital-high` headers.
2. Reset-button wiring removed from the three RESET pins and the reset-button part (Left out).
3. The +3V3 row no longer says the regulator feeds the chip's USB circuit (Left out).
4. SDA, SCL and the ICSP's CIPO, SCK and COPI carry their twins' `pwm` and `interrupt` tags;
   twins share one `functions` list (Twin positions).
5. Choices 1 and 2 merged into one rule for both tags, the Answer 3 and 7 question left to the
   coordinator; the missing `recipeGaps` key noted.
6. RESET naming explained under Pin names; the power pins named +3V3 and +5V everywhere.
7. Careful warnings removed from D11, D12 and the ICSP's CIPO and COPI (the same redundancy on
   both headers); the ICSP's SCK now carries D13's warning instead of "Wired to D13".
8. Drive row "Current through A0 to A3 together", 30 mA.
9. Sources reordered; tech-specs, power-tree, mechanical-drawing and the two reference sources
   link readable pages; `wifi-drawing` added.
10. Conflict "Mechanical drawing" added.
11. Mirror check corrected: the top-right hole is beside SCL, JDIGITAL pin 18.

Validator after the fixes: `arduino-uno-r4-minima: OK. pins 48, headers 6, parts 11, shapes 12,
sources 25, watch-outs 6, limit rows 12`.
