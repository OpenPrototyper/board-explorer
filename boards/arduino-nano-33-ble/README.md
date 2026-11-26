# Arduino Nano 33 BLE Rev2: build notes

`board.json` in this folder is the board's page data and `research.json` holds every source and
fact with its quote (written by the research pass, not changed here). These notes record how the
geometry was read, which values are estimates, the choices made where the research left a
question open, what was left out, and the licence of every file used.

Model: SKU ABX00071, the board without headers, as sold: two rows of 15 castellated pads (JP2 and
JP3), no header strips fitted (BOM rows 19 and 20 "Not Fitted", research F43). Schematic V6.3
(29 November 2023; the copy in the CAD zip is dated 28 February 2024), board files exported 28
February 2024, datasheet revision 3 (20/10/2026, research F23), full pinout "Last update: 23 Nov,
2023". The end-of-life first version (ABX00030, ABX00034) appears only as aliases and in the
conflicts.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative), `z` across it (JP2 side positive, JP3 side negative).
Shapes stand on the top face; `h` is height above it.

## Vendor files used

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 into its own
new folder under `~/.cache/board-explorer-scratch/build/arduino-nano-33-ble/downloads/`,
read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `ABX00071-cad-files.zip` (3880382 bytes, md5 a6f262bc4e1cf01f704513b233faf5b3, the same file the research pass read) | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-33-ble-rev2/downloads/ABX00071-cad-files.zip (byte-identical to the hardware page's download https://docs.arduino.cc/static/a6f262bc4e1cf01f704513b233faf5b3/ABX00071-cad-files.zip, whose `/static/<hash>/` part changes when Arduino re-uploads; stable parent https://docs.arduino.cc/hardware/nano-33-ble-rev2/) | `Manufacturing files/Gerber/NANO33BLE.GKO` (outline), `Manufacturing files/NC Drill/NANO33BLE.TXT` (holes), `Additional files/NANO33BLE.step` (bodies, heights, board thickness), `Altium files/NANO33BLE.PcbDoc` (pad numbers, pin-1 pads, solder-jumper pads) | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. Positions are facts read from these files. |
| `ABX00071-full-pinout.pdf` (2084148 bytes, md5 3ac9a618764e895dc11ff110b1f58662, same as the research pass) | https://docs.arduino.cc/resources/pinouts/ABX00071-full-pinout.pdf | Page 1 rendered at 70 dpi: mirror check, board colour. Fix round 1: text layer searched for "VDD" (see notes for the coordinator) | Footer: "This work is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Credit: Arduino. |
| `ble-cheat-sheet.md` (11451 bytes, the size the research pass recorded; md5 12771f2564e87075e12da85dbed19594), downloaded 2026-11-25 in fix round 1 | https://raw.githubusercontent.com/arduino/docs-content/main/content/hardware/nano/boards/nano-33-ble-rev2/tutorials/cheat-sheet/ble-cheat-sheet.md (readable page https://docs.arduino.cc/tutorials/nano-33-ble-rev2/cheat-sheet/) | Line 99 "Pins **D2-D12** and **A0-A7** support PWM" and line 101 "***Pins A4, A5 and D11, D12 are not recommended for PWM as they have I2C & SPI buses attached.***", the line the research's PWM conflict entry records, for the PWM conflict on the page | docs-content, CC BY-SA 4.0 (research F144, docs-content's LICENSE.md). |

The other sources cited in `board.json` were read by the research pass; their quotes and licences
are in `research.json`: the schematic and docs-content files (datasheet, Tech Specs, drawings,
user manual, tutorials) are CC BY-SA 4.0 (F143, F144; docs-content's LICENSE.md says "Attribution
4.0" in its first line but links and prints BY-SA 4.0); the mbed core is LGPL 2.1 in its file
headers, and its variant files carry no licence text (F145); the language reference is CC BY-SA
3.0 (F146); the separate `ABX00071-altium.zip` and the first version's CAD zip carry no licence
file (F147); the u-blox NINA-B3 data sheet carries no open licence (F148): facts and links only.

## How positions were read

All commands run from the repository root, on the files above (`$D` is the extract folder):

```
python3 -I tools/positions/gerber.py --outline $D/NANO33BLE.GKO --drill $D/NANO33BLE.TXT --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py $D/NANO33BLE.step --top left
uv run --with olefile python3 -I tools/positions/altium.py $D/NANO33BLE.PcbDoc --top left
```

`--top left` puts the CAD left edge, where the micro-USB socket sits, at the top of the flat
drawing (recipe Geometry). Warnings: `gerber.py` none; `altium.py` none; `step.py` one, "board:
solid '172', 1.606 thick; its box is taken as the outline's box", which is expected.

Two things the tools do not print were read with scratch scripts that import the repository's own
readers and `frame.py` conversion, so no axis was converted by hand (the pilot did the same):

- **Pads of surface parts.** `altium.py` prints pads only for through-hole and edge pads. A script
  calling `altium.pads6` and `frame.Frame('left', ...)` listed every pad of U1, U2, U7, U6, D2,
  Q1, L2, DL1 to DL3, J1, PB1 and SJ1 to SJ5. These set each chip's `rot` (pin-1 pad) and give the
  solder-jumper pads.
- **The module's can.** `step.py` prints the NINA-B306 as one solid, 15.0 × 10.0 mm, 2.27 mm
  tall. A script using the same OCP reader listed that solid's horizontal faces by height (re-run
  in fix round 2): the module's own board top at 0.87 mm (15.0 × 10.0 mm, centre (13.962, 0)), a
  ledge at 1.12 mm whose faces span the can's footprint (10.6 × 9.7 mm, centre (12.162, 0)), a
  separate 1.20 mm level near the antenna end, and the lid at 2.27 mm (10.0 × 9.1 mm). The can
  stands on the module's board, so it runs from 0.87 mm to 2.27 mm, as the research's mesh read
  gives (F124: can z 0.87 to 2.27); the 1.12 mm faces are a step on the can, not its base. The
  can shape uses the 10.6 × 9.7 mm footprint and `h` 2.27 mm, its lid height above the board's
  top face; the research's box is the same.

A scratch check then placed all 30 pins from their header's `origin`, `pitch` and `step` with the
formula in design 18.4 and compared each with the `altium.py` pad of the same number and the
nearest `gerber.py` drill hole: every pin lands on its pad, in pad-number order, exactly on the
edge half-hole and within 0.015 mm of the inner hole.

The inner holes are 0.015 mm off the 2.54 mm grid from JP2 pad 3 to pad 15 and from JP3 pad 1 to
pad 13 (drill file `X0034941` and so on, research F132); the edge half-holes are on the grid. The
pins are placed on the grid.

### Check values against tool output

| Recipe or research check value | Tool output | Agrees |
|---|---|---|
| Outline 43.18 × 17.78 mm | `gerber.py`, `altium.py` and `step.py` all 43.18 × 17.78, a plain rectangle | yes |
| Four holes R0.83, 40.64 mm apart along x and 15.24 mm across | `gerber.py` holes at (±20.32, ±7.62), d 1.651 | yes |
| Module U1 at (13.96, 0) | `step.py` solid at (13.962, 0), 15.0 × 10.0; `altium.py` U1 origin (13.962, 0) | yes |
| Micro-USB J1 at CAD x 1.28 | `altium.py` J1 origin x −20.31, which is CAD 1.28 | yes |
| JP2 pad 1 (D13) at (−17.78, 7.62), pad 15 (VIN) at (17.78, 7.62) | `altium.py` JP2 pad 1 (−17.78, 7.62), pad 15 (17.765, 7.62) and edge (17.78, 8.89) | yes |
| JP3 pad 1 (TX) at (17.78, −7.62), pad 15 (MISO) at (−17.78, −7.62) | `altium.py` JP3 pad 1 (17.765, −7.62) and edge (17.78, −8.89), pad 15 (−17.78, −7.62) | yes |
| Header holes 2.54 mm apart (drill file in inches) | `gerber.py` edge rows pitch 2.54, inner rows 2.539 (the 0.015 mm offset above) | yes |

Pitfall 8 (STEP placements at the file origin) did not happen: `step.py` boxes each solid where the
model places it, and the boxes match the Altium positions.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 43.18 × 17.78 mm | `gerber.py` on NANO33BLE.GKO; the drawing gives the same (F19) | Exact |
| Thickness | 1.61 mm | `step.py`: board solid 1.606 mm thick (F21). Not an estimate: read from the maker's 3D file. | ±0.01 mm |
| Outline | Rectangle, no rounded corners (`radius` 0) | `gerber.py`: four corners, no arcs (F127) | Exact |
| Holes | (±20.32, ±7.62), 1.651 mm | `gerber.py`, drill tool T3 (F129, F131). The drawing's R0.83 is the same size rounded. | Exact |

## Headers

| Header | Pin 1 | Origin (x, z) | Axis, step | Pitch | Style |
|---|---|---|---|---|---|
| `jp2` (label JP2) | D13 (pad 1), USB end | (−17.78, 7.62) | x, +1 | 2.54 | `castellated`, face top |
| `jp3` (label JP3) | D0 (pad 1), far end | (17.78, −7.62) | x, −1 | 2.54 | `castellated`, face top |

`z` is the inner hole row (1.27 mm in from the edge); the half-holes on the edge at z ±8.89 are
the castellations of the same pins (F34). Castellated rows are face top (recipe Answer 3).

**Numbering.** The pins follow the board file's pad numbers, as README's settled rule says: JP2
pads 1 to 15 and JP3 pads 1 to 15 (F31 to F33). The datasheet numbers the same 30 positions 1 to 30
(F35, JP3 pad n is its pin n + 15); the page shows that in "Where sources disagree".

**Mirror check** against page 1 of the full pinout, with the data in the flat-drawing frame (USB
end at the top, +z on the left): JP2 on the left, D13 at the top and VIN at the bottom; JP3 on the
right, D12 at the top and D0/TX at the bottom; the module and its can at the far end; LED L (DL1)
top left of the USB socket and the power LED (DL2) top right, where the pinout's LED_BUILTIN and
Power callouts point; the RGB LED right of centre just above the module. All match. The
coordinator's rendered check is still to do.

### Pin names, printed labels and categories

`name` is the datasheet pin-table name (F35), with the bus role dropped where the datasheet
appends one, as on the pilot: `A4/SDA` is `A4`, `D11/MOSI` is `D11`, `D3/PWM` is `D3`, and the
role is in `buses` or `tags`. `A0/DAC0` is `A0` (no DAC: see conflicts). The datasheet names
JP3 pads 1 and 2 only `TX` and `RX`, a bus role and nothing else, so dropping the role leaves no
name; there the name is the full pinout's label with the role dropped, `~D0/TX` giving `D0` and
`~D1/RX` giving `D1` (fix round 2, reviewer finding 4). This is what the Minima pilot does
(name `D0`, printed `D0/RX`).

The Gerber overlay layers hold no text (research leftOut), so `printed` comes from page 1 of the
full pinout (recipe Answer 9). It is set only where that label differs from `name`: `+3V3`
printed 3V3, `VUSB` printed 5V, both `RST` printed RESET, `D0` printed D0/TX, `D1` printed D1/RX.
In sentences the page calls position 12 "the 5V pin", its printed label, everywhere (fix round
2, reviewer finding 3); `VUSB` stays only as that pin's `name` (the datasheet's) and in "the
pads marked as VUSB" (F50, F51) that connect it, and the "Name of the 5V pin" conflict says so.
The `~` marks are in no field (classic Answer 3). The A0 to A7 boxes sit beside separate "~D14"
to "~D21" boxes, so no `printed` there; each analog pin's note gives its number in code.

Categories: A0 to A7 are `analog` (analog names). D0 and D1 are `digital` (fix round 1, as the
research recommended; renamed from `TX` and `RX` in fix round 2 so the name and the category
agree): README's `bus` is for a pin whose name is a bus role "and nothing else", and the
datasheet's own rows say "USART TX; can be used as GPIO" and "USART RX; can be used as GPIO"
(F35); the core numbers them 0 and 1, they carry PWM tags, and the classic Nano and the Minima
make their D0 and D1 `digital`. Their UART roles stay in `buses` (`serial`, default). Their ids
are now `d0` and `d1` (the serial watch-out lists them). AREF is `nc`, not the `control` that
README's category table names for AREF and that the Nano and Minima pages use: on this board the
power tree says "AREF pin not connected" and the board file and schematic put nothing else on its
net (F44 to F46), which is README's `nc` row, "A position that is not connected". This deviation
is raised with the coordinator (choice 4). RST is `control`.

**Twin positions.** The two RST pins are one net (F55, F56). The JP2 one carries "Same pin as RST
on JP3." and the JP3 one "Same pin as RST on JP2." (the settled rule's "Same pin as <other
name>."); both have `sharedWith` the reset button, and neither has a Careful warning for being a
twin.

**Tags.** `pwm` with `limited: true` on D0 to D13 and A0 to A7: the core's
`analogWrite()` accepts any pin (F90; README rule 3, the maker's code beats documents), and only
four can run at once (F89), which `tagFootnote` explains. No `interrupt` tags: every pin can
interrupt (F92, F93), so `pinIntro` says so (README settled rule). No `analog-in`, `dac`, `touch`,
`input-only` or `5v-tolerant` tags.

## Parts

Centres are (x, z); sizes are `w` along x and `d` along z before turning, `h` up from the top face.
Every body is the box `step.py` prints for that solid (the body's centre, not a placement origin),
matched to the `altium.py` component at the same place. Pin-1 corners come from the pad script.

| Part id | Designator | Shape | Centre | w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `module` | U1 | `module` | 13.962, 0 | 15.0 × 10.0 × 0.87 | 0 | `step.py` solid box; 0.87 is the module board's top face (face script). Antenna end is +x: the module board runs 4.0 mm past the can at that end, 0.13 mm short of the board edge. | ±0.05 mm |
| `module` | U1 can | `can` | 12.162, 0 | 10.6 × 9.7 × 2.27 | 0 | Face script: can footprint 10.6 × 9.7 mm (faces of a ledge at 1.12 mm), standing on the module board at 0.87 mm, lid at 2.27 mm. Same as research F124 (z 0.87 to 2.27). | ±0.05 mm |
| `usb` | J1 | `usb-micro` | −20.26, 0 | 5.6 × 8.8 × 2.75 | 180 | `step.py` solid "291", x −23.06 to −17.46, 1.47 mm past the −x edge: `overhang`. Opening toward −x. | ±0.05 mm |
| `buck-converter` | U6 | `chip` | −7.6, 3.995 | 2.1 × 1.6 × 0.9 | 90 | `step.py` solid "295" (1.6 along x, 2.1 along z, so `w` 2.1 before the turn). Pad 1 at (−8.30, 3.245), the −x, −z corner, which `rot` 90 gives. | ±0.05 mm |
| `buck-converter` | L2 | `inductor` | −4.47, 3.12 | 2.0 × 1.6 × 1.0 | 90 | `step.py` solid "1". Its pads are at z 2.37 and 3.87, so its ends face ±z: `rot` 90. | ±0.05 mm |
| `diode-usb` | D2 | `diode` | −13.875, 5.09 | 3.0 × 2.0 × 1.205 | 0 | `step.py` body solid (leads are separate solids). Cathode pad C at x −12.24, the +x side, where a `diode`'s band goes. The STEP's own placement point for D2 is elsewhere (F125); the body box is used. | ±0.05 mm |
| `imu` | U2 | `chip` | −3.413, 0 | 2.6 × 3.1 × 0.86 | 90 | `step.py` solid "697" (3.1 along x, 2.6 along z). Pad 1 at (−4.788, −0.75), the −x, −z corner. | ±0.05 mm |
| `magnetometer` | U7 | `chip` | 0.664, −2.61 | 1.56 × 1.56 × 0.595 | 90 | `step.py` solid "body" (base 0.195, top 0.595). Ball A1 at (0.098, −3.211), the −x, −z corner. The Altium origin is (0.699, −2.61), 0.035 mm off the body centre. | ±0.05 mm |
| `reset-button` | PB1 | `button` | −10.49, 0 | 4.5 × 2.9 × 2.005 | 90 | `step.py` solid "260" (2.9 along x, 4.5 along z, legs included). Its pads are at z ±2.1, so `rot` 90 puts the shape's legs on them. | ±0.05 mm |
| `led-builtin` | DL1 | `led` | −19.515, 5.515 | 1.6 × 0.8 × 0.795 | 0 | `step.py` solid "229". | ±0.05 mm |
| `led-power` | DL2 | `led` | −19.515, −5.55 | 1.6 × 0.8 × 0.795 | 0 | `step.py` solid "176". | ±0.05 mm |
| `led-rgb` | DL3 | `led-rgb` | 5.06, −3.61 | 1.0 × 1.0 × 0.2 | 0 | `step.py` solid "250". | ±0.05 mm |
| `vusb-jumpers` | SJ5 (top) | 2 × `pad` | 1.72, 5.451 and 3.33, 5.451 | 1.25 × 1.47 each | 0 | Pad script (Altium pads 1 and 2). | ±0.01 mm |
| `vusb-jumpers` | SJ1 (bottom) | 2 × `pad`, face bottom | 10.172, 3.885 and 10.172, 5.495 | 1.47 × 1.25 each | 0 | Pad script. | ±0.01 mm |
| `jumper-3v3` | SJ4 (bottom) | 2 × `pad`, face bottom | −6.12, 2.07 and −4.42, 2.07 | 1.11 × 1.47 each | 0 | Pad script. Matches the bottom topology drawing (F109). | ±0.01 mm |
| `nfc-jumpers` | SJ2, SJ3 (bottom) | 4 × `pad`, face bottom | SJ2 −5.09, −5.465 and −5.09, −3.855; SJ3 −7.615, −5.465 and −7.615, −3.855 | 1.47 × 1.25 each | 0 | Pad script. | ±0.01 mm |

`pad` shapes are flat (`h` 0). Pads on the bottom are given in the same top-down frame as
everything else; the Altium reader does that, and SJ4 lands where the bottom topology drawing
puts it (F109).

**Shapes.** Every kind comes from the shape library and the recipe's shape table: `module` with a
`can` for the NINA-B306 (the `module` shape draws its own printed antenna at its +x end), `chip`
for the leadless MP2322 (QFN), BMI270 (LGA) and BMM150, `usb-micro`, `button`, `led`, `led-rgb`,
`inductor` for L2, `diode` for D2, and `pad` for the solder jumpers, which are bare pairs of pads
(BOM: "Solder Jumper ... This is not a component", F73). No `box` shape is used.

**Why these small parts are drawn.** D2 is named in the power watch-out (the Schottky diode on the
USB path), so it is a part, as on the pilot. L2 is drawn with the converter, as the pilot drew its
converter's inductor. The solder jumpers are drawn because the datasheet's own topology lists them
(SJ5 on the top, F107; SJ1 to SJ4 on the bottom, F109) and because the page tells a reader to
bridge or cut them: SJ5 and SJ1 for the 5V pin (watch-out and pin warning), SJ4 for the 3.3 V
rail, SJ2 and SJ3 for D7 and D8.

**Not drawn:** Q1 (2N7002T, SOT-523): it is named in the LED L text, but a `chip-soic` with the
STEP's square 1.6 × 1.6 mm box draws five legs (the shape gives three legs only when `d` is under
0.9 of `w`), the part has three, and it is a small support part. Also not drawn: D1 (PRTR5V0U2X
USB protection array), L1, the resistors and capacitors, the fiducials, the test points D+ and D−
under the socket, the bottom SWD test pads (recipe Answer 5), the empty footprints U3, U4, U5, U8
and U9 and the unfitted R4, R5 and other "Not Fitted" BOM rows, the unfitted header strips JP2 and
JP3 (only their castellated pads exist), and two small STEP solids at (6.175, ±4.18) that match no
designator (research notesForBuilder).

## Estimates

| Value | Data | Why it is an estimate |
|---|---|---|
| Mask colour | `#0E7C86` (teal) | Nearest colour on the recipe's list to the board in Arduino's own pinout artwork (page 1); no document names the colour. |
| Pad colour | `#C3CBD8` (tinned) | No source states the pad finish. |

Every position, size and height above is read from Arduino's board files and 3D model; no body,
height or position is estimated.

## Choices made where the research left a question open

1. **Limits, safer value.** README rule 3: current out of a pin is 10 mA (Tech Specs, lower than
   the pinout's 15 mA), current into a pin 5 mA (pinout, lower than the Tech Specs' 10 mA), 25 mA
   in total (pinout only). The research's conflict entry put 10 mA as one per-pin row; splitting
   it by direction keeps the lower figure each way. u-blox's NINA-B3 drive figures (1/2/4 mA at
   standard drive, 6/9/14 mA at high drive, F105) are their own drive rows, as the research
   proposed, with a drive note saying the sources do not say which setting a sketch's pins use.
2. **USB minimum.** The datasheet gives 4.8 to 4.96 V depending on load (F96). The recommended
   row's minimum is 4.96 V, the safer end, with the range in its note.
3. **VIN.** 5 to 18 V nominal (Tech Specs), the narrowest range; no absolute maximum exists in an
   allowed source, so that row says "Not specified by Arduino".
4. **AREF.** Category `nc` with a note, as the research recommended (research notesForBuilder, JP2 pin 3); the
   datasheet's "Analog Reference" description is a conflict. This departs from README's category
   table, which lists AREF under `control`, and from the Nano and Minima pages, whose AREF is
   `control`. On those boards AREF is wired to the chip; here nothing is on its net but the pad
   (F44 to F46), so README's `nc` row fits the facts. Raised with the coordinator (fix round 2):
   if the ruling is that AREF is always `control`, change `category` on `aref` and nothing else.
5. **A4 and A5.** Careful, with the datasheet's and user manual's advice (keep them for I2C, not
   analog input). The page does not say the board pulls them up: the schematic and board file show
   no resistor on them (F153, F154), and that disagreement is on the page.
6. **D0 and D1.** Careful, because Arduino's user manual has them the other way round. The
   recipe's per-board note asks for "the reverse of the Uno"; `research.json` has no source for
   the Uno's pins, so the warning names the user manual instead.
7. **D10.** No SPI default: the core sets `SS` to 10 "for reference only" (F79), so the pin note
   says that and that any pin can be chip select (F81).
8. **Watch-out order** (fix round 1, README section 4, most damaging first): 3.3 V signals (5 V
   damages the board), pin current (going over damages a pin), power in, four PWM outputs (a fifth
   stops the sketch until reset), serial on USB and pin 0 as TX, then the 5V pin (nothing comes
   out of it as shipped, so it harms nothing). The research's suggested order put the 5V pin
   second and pin current last.
9. **How the board is powered** (`limits.note`, fix round 1). The datasheet's sentence "The board
   can be powered via USB connector, VIN or VUSB pins on headers" (F27) is true only after SJ5 or
   SJ1 is bridged (F35 row 12 "Normally NC", F50, F52, F54), so the note names USB and VIN and
   gives the 5V pin with that condition, under the page's one name for it, "the 5V pin".
10. **The pinout's 25 mA total** (rewritten in fix round 2, reviewer finding 1). Its words are
    "MAXIMUM current overall is 25 mA for the sum of all GPIOs and VDDs" (F101). The page now
    keeps those words: the watch-out says 25 mA at most overall, "for the sum of all GPIOs and
    VDDs" in the pinout's own words, and the limits row is "Current overall, all GPIOs and VDDs"
    with the same quote. The only gloss is "GPIOs are the signal pins". The page no longer
    explains VDDs as "the pins that supply power": no source says which pins they are, and that
    wording would make a reader count the 3V3 and 5V pins. In the Rev2 pinout's text layer "VDD"
    appears only beside the motion sensors' supply on page 3 (P0.22 VDD and VDDIO, F86), never on
    the 3V3 or 5V pin. The first version's pinout counts "the current being drawn from VDD"
    (F140), but that source is for aliases and conflicts only. The 3V3 row keeps "Not specified by
    Arduino" and says plainly that the converter's 1 A is a rating for the converter, not a
    figure Arduino gives for the pin, as the pilot's +3V3 row does.
11. **What else uses the 3.3 V rail** (fix round 2, reviewer finding 9). The 3V3 row's note says
    only what the power tree shows (F121): the yellow LED L and the RGB LED are lit from the rail,
    while the power LED and the motion sensors are fed from the module's own pins. That the module
    itself runs from the rail is not said: no fact in the research quotes it (see Left out).

## Left out

From the research file's `leftOut`, each kept out of the page:

- Absolute maximum at VIN: Arduino publishes none and the MP2322 maker's datasheet could not be
  read. The limits row says "Not specified by Arduino".
- Current available from the 3V3 pin: no Arduino number. The row says "Not specified by Arduino"
  and gives the converter's 1 A as the converter's rating.
- Current available from the 5V (VUSB) pin: not stated anywhere. The row says so.
- A total GPIO current from the module maker: NINA-B3 gives none; only the pinout's 25 mA is used.
- Which drive strength `pinMode(OUTPUT)` selects: not opened, so the drive note says the sources
  do not say.
- nRF52840-only limits from Nordic's product specification (recipe decision).
- Board power consumption: "TBC" in the datasheet.
- Silk-screen pin labels: the Gerber overlays hold no text; `printed` is from the pinout.
- **Direction of the pins on ABX00072.** The recipe decision asks `modelNote` to say the version
  with pins has them pointing down, but no source opened states the direction (research leftOut).
  `modelNote` says what the datasheet and schematic say: the same circuit board with pin headers
  fitted, so it can be mounted like a DIP chip (F3, F4, F7).
- Which NINA-B306 ordering code is fitted (-00B with a 32.768 kHz crystal or -01B without).
- Header heights: no header strips are fitted on ABX00071.

Also left out while building the page:

- Which level lights LED L. The schematic shows an n-channel transistor switching it (F66), but no
  quoted sentence says what level lights it, so the part has no `tryIt` and no pin note on it.
- That the header pins and ports are the same on the first version and Rev2: the research's
  conflict text says so, but no fact quotes it.
- The BMI270's interrupt lines (P0.11, P0.20): they have no Arduino number (alsoWorthKnowing).
- The research's other `alsoWorthKnowing` items with no place on the page: the 1200 bps touch
  for uploads, the "Errata" comment on the pull-up control pin, internal pins 26 to 29 that belong
  to the Sense board's parts, the NFC pins' leakage current, the datasheet's copy errors and the
  user manual's "Wi-Fi" mention, the Nordic product specification link.
- The bottom SWD test pads (recipe Answer 5).
- That the 3V3 pin counts toward the pinout's 25 mA total, and any explanation of the pinout's
  "VDDs": no Rev2 source says which pins they are (choice 10 above). The page keeps the pinout's
  own words (fix round 2).
- That the module itself is supplied from the 3.3 V rail, and how much of the rail it and the
  sensors use: no fact in the research quotes either (choice 11 above, fix round 2).
- Which regulator the first version's datasheet lists (fix round 2, reviewer finding 10). The
  "First version" conflict used to say that datasheet "already lists an MP2322". F138's value says
  U6 MP2322GQH, but its quote holds only the U2, SJ3 and SJ4 rows, and the reviewer found that the
  same datasheet also names the MPM3610 elsewhere. The clause is removed; the conflict keeps the
  MPM3610 on the first version's board file (F139), which is quoted.
- The first version's motion-sensor library in the BMI270 part's text (fix round 1): the
  first-version tutorial is for aliases and conflicts only (recipe, research source note), so the
  LSM9DS1 sentence stays only in the "First version" conflict.

## Conflicts

All 21 entries of the research's `conflictsBetweenSources` that disagree are on the page (pin
numbering, AREF, A0 as a DAC, PWM pins, serial pins, D13, current per pin, VIN range, SJ3 and SJ4,
crypto chip, board size, pull-up resistor, A4 and A5 pull-ups, D7 and D8 jumpers, reset port, the
5V pin's name, USB ID pin, power LED part number, reset button, processor name, first version).
Kept in the research file only: the mounting-hole size (R0.83 mm on the drawing against a
1.651 mm drill), which is the same value rounded.

## Sources

Ordered as README section 4 asks: the maker's pages (hardware page, Tech Specs and its note, user
manual, RGB LED tutorial), datasheets (Arduino's datasheet, its power tree, u-blox's NINA-B3 data
sheet, Arduino's full pinout), schematic, drawings and board files (outline drawing, bottom
topology, Gerber and drill, Altium board file, 3D model, BOM), code, then the language reference
and the first version's pages.

Links are the pages a person can read: `tech-specs` links the hardware page (its Tech Specs tab
shows the YAML's text, as on the pilot); `user-manual`, `tutorial-bluetooth`,
`rev1-tutorial-imu`, the three `ref-*` sources and `rev1-page-data` link their docs.arduino.cc
pages, which the research's link notes found; the four CAD-zip sources (`gerber-drill`,
`pcb-layout`, `step-model`, `bom`) link the hardware page, whose Downloads list holds the zip.
`datasheet` is cited for facts the research read in `datasheet.md`, the Markdown the PDF is built
from (recipe: "Read the Markdown; link the PDF"). Its label is "Nano 33 BLE Rev2 datasheet,
ABX00071, revision 3" (fix round 1; the PDF calls itself a user manual), so that "user manual" on
the page means only the cheat sheet, `user-manual`. `tech-specs-note`, `power-tree`,
`mechanical-drawing`, `topology-bottom` and `rev1-datasheet-md` keep their docs-content raw URLs
(a readable text, image or SVG file; no readable page that shows them was confirmed).
`rev1-cad-files` keeps its `/static/<hash>/` download URL, which changes when Arduino re-uploads.

## Fix round 2

Every finding was applied; nothing outside them was rewritten.

1. Pinout's 25 mA total: the watch-out and the limits row keep the pinout's words, "the sum of
   all GPIOs and VDDs"; the "pins that supply power" gloss is gone (choice 10).
2. "First version" conflict: "Arduino's first-version accelerometer tutorial uses the LSM9DS1
   library", as F152 says.
3. The 5V pin: one name in text; the conflict now says the page uses the printed label.
4. JP3 pads 1 and 2 renamed `D0` and `D1` (ids `d0`, `d1`), still `digital`; `pinIntro` and the
   numbering conflict say D0 too.
5. AREF stays `nc`; the deviation is now raised in choice 4 and in the notes below.
6. `modelNote` unchanged: the pin direction of ABX00072 still needs a ruling (notes below).
7. Summary: the 9-axis motion sensor is no longer inside the module.
8. D13's warning cites `{datasheet}` for the name "LED L" (F107).
9. 3V3 row: names the yellow LED L and the RGB LED on the rail and the power LED and sensors on
   module pins (choice 11).
10. "First version" conflict: the "datasheet already lists an MP2322" clause is removed (Left
    out).
11. Cheat-sheet licence cell cites F144 only.
12. The can: README now agrees with F124 (0.87 mm to 2.27 mm); the page data was already the same.

## Notes for the coordinator

- **Ruling needed before publishing: ABX00072's pin direction.** `modelNote` does not say the
  with-headers ABX00072 has its pins pointing down, although the recipe decision asks for it: no
  source opened states the direction (research leftOut; README rule 2). Please confirm this
  deviation, or name a source that states it; then one sentence in `modelNote` changes.
- **Ruling asked: AREF is `nc`, not `control`** (fix round 2, reviewer finding 5). README's
  category table names AREF under `control`, and the Nano and Minima pages use `control`. Here
  the power tree says "AREF pin not connected" and the board file and schematic put nothing else
  on its net (F44 to F46), which is README's `nc` row. If AREF should always be `control`, change
  only `category` on `aref`; its note and the AREF conflict stay true.
- JP3 pads 1 and 2 are now named `D0` and `D1` (ids `d0`, `d1`), printed `D0/TX` and `D1/RX`,
  category `digital` (fix round 2, reviewer finding 4), as on the Minima. The datasheet's own
  names are `TX` and `RX`, which are README's examples for `bus`; the research's notesForBuilder
  suggested `TX`/`RX` names with `digital`, and that pairing broke the category rule. The Sense
  page, derived from this one, should copy `D0`/`D1` and `digital`.
- The research's "Revisions" conflict entry and F138's `value` say the first version's datasheet
  lists "U6 MP2322GQH", but F138's quote has no U6 row, and the reviewer found the same datasheet
  also names the MPM3610. The research file was not changed (task rule); the page no longer
  makes the claim. A research fix would add the U6 row and the MPM3610 line to the quotes.
- Fixed in round 1 beyond the findings' exact locations, because they were the same kind of slip:
  `tagFootnote` had the same citation split as the PWM watch-out (the four-pin limit is now cited
  to the analogWrite() reference), and the reset button's summary explains "bootloader" as the
  watch-out does. Not changed, though a beginner may not know it: "UART" in the serial watch-out
  and features (not in the findings).
- The PWM conflict now gives the user manual's advice against PWM on A4, A5, D11 and D12. No pin
  note was added for it on D11 and D12; A4 and A5 already carry their I2C Careful warning.
- Pin names drop the bus role as the pilot did (`A4`, not the research's suggested `A4/SDA`).
- The solder jumpers are drawn with `pad` shapes; the recipe's shape table names no shape for
  them. If they should not be drawn, remove the three jumper parts and the `sharedWith` on
  `vusb`, `d7` and `d8`; the text stays true.
- `step.py` prints a module and its can as one solid; the can was read from the solid's faces
  with a scratch script. A per-face or per-height option in `step.py` would save the next builder
  that script (the Sense board shares this module).
- A `chip-soic` with a square overall box draws a SOT-23-5, so a three-legged SOT-523 such as Q1
  cannot be drawn truthfully from the STEP box. Not a blocker here: Q1 is left out.
