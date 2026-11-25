# Adafruit Feather RP2040: build notes

`board.json` in this folder is the page, as data. `research.json` holds every source and fact with
its quote (264 facts, all confirmed by a second pass). These notes record where the geometry came
from, which numbers are estimates, how each choice was made, the licences of the files read, and
what was left out. Built on 2026-11-24 from `docs/recipes/README.md` and
`docs/recipes/adafruit-feather.md`.

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
pin rows (USB end negative, far end positive), `z` across them (JP1 side positive, JP3 side
negative). On the flat drawing the USB end is at the top, JP1 on the left and JP3 on the right, as
in Adafruit's pin diagram. Shapes stand on the top face; `h` is height above it.

## Files used for the model

None of these files is in the repository. Each was downloaded into its own folder in the build
scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Adafruit Feather RP2040.brd`, Eagle 9.6.2, revision D, commit ea88166 (2022-12-02 "Add new rev."), 2,402,611 bytes | https://github.com/adafruit/Adafruit-Feather-RP2040-PCB/blob/main/Adafruit%20Feather%20RP2040.brd | Outline, holes, header pads, part centres and turns, SMD pads of the two sockets and the chips, silkscreen outlines of SW3 and U1 | "Creative Commons Attribution, Share-Alike (version not stated)": the repository README says "Creative Commons Attribution, Share-Alike license, check license.txt for more information", and `license.txt` is not in the repository (recipe Answer 4). Credit: Adafruit Industries. |
| `4884 Feather RP2040.step`, AP214, the revision C board ("Feather RP2040 rev C v2", 2021-05-10), 2,443,088 bytes | https://github.com/adafruit/Adafruit_CAD_Parts/blob/main/4884%20Feather%20RP2040/4884%20Feather%20RP2040.step | Board thickness, body boxes and heights of the parts that did not change in revision D | MIT, "Copyright (c) 2016 Adafruit Industries" (Adafruit_CAD_Parts `LICENSE`). |
| `Adafruit Feather RP2040 pinout.pdf` (PrettyPins, 2021-12-10, revision C drawing) | https://github.com/adafruit/Adafruit-Feather-RP2040-PCB/blob/main/Adafruit%20Feather%20RP2040%20pinout.pdf | Rendered at 300 dpi for the mirror check and the socket pin names (GND, VBAT; SCL, SDA, 3.3V, GND) | Same repository and licence as the board file. Linked, not copied. |
| Learn photo `adafruit_products_FeatherRP_pinouts.jpg` (revision C board, top) | https://cdn-learn.adafruit.com/assets/assets/000/100/362/large1024/adafruit_products_FeatherRP_pinouts.jpg, on https://learn.adafruit.com/adafruit-feather-rp2040-pico/pinouts | Pad colour only (an estimate, below). It also agrees with the mirror check, the black mask and the socket directions, but none of those rests on it | No licence is printed on the Learn pages. Viewed only, never copied. |

The schematic, the code files and the datasheet were not opened for this build: every pin, part
and limit fact comes from `research.json`, where each is quoted.

**The Learn photo is outside the research record** (fix round 3, finding 12). It is an image on
the Learn Pinouts page, which is research source `learn-pinouts`, but research.json has no fact
from it and no source entry for the image itself. Only the pad colour rests on it, and that is
labelled an estimate (Board table, Estimates 4). Everything else the photo was once used for has
a research source: the black mask is the shop page's "The PCB is now back to black" (F3); which
way the sockets open comes from `eagle.py`'s `asSocket` and the 3D model's bodies; the mirror
check is against the PrettyPins drawing (`prettypins`). The PrettyPins drawing cannot settle the
pad colour: it draws every pad in flat light grey, as a diagram, not a finish. No research fact
gives the finish, so research would need a new fact for the pad colour to stop being an
estimate (Open for the coordinator, below).

## How positions were read

```
python3 -I tools/positions/eagle.py "<scratch>/downloads/1/Adafruit Feather RP2040.brd" --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "<scratch>/downloads/2/4884 Feather RP2040.step" --top left
```

`--top left` puts USB, which is at Eagle `-x`, at the top of the flat drawing (recipe decisions).

Warnings: `eagle.py` printed none. `step.py` printed one: "board: solid 'Board:1', 1.570 thick;
its box is taken as the outline's box".

In fix round 1, `eagle.py` was run again on the same download and its output was identical; the
wrapper described below was run again for U1 and SW3. Fix round 2 changed no geometry, so no tool
was run again. Fix round 3 ran no position tool again: it used the saved `eagle.py` and `step.py`
outputs, moved SW3's front edge onto the board edge (Parts table), and ran one check script on
the 3D model for the reset button and crystal heights (Parts table, finding 8).

**Anchor check (recipe Step 15).** Outline 50.80 × 22.86 mm. `JP3` strip centre at site
(5.08, −10.224), which is Eagle (+5.08, +10.2235) from the outline centre. `IC1` at site
(9.017, 0), Eagle (+9.017, 0), R270. Plated hole `U$31` at Eagle (2.54, 20.32) prints at site
(−22.86, −8.89). All four match the recipe's anchors, so site x is Eagle x and site z is minus
Eagle y, as expected.

**SMD pads.** `eagle.py` lists pads only for through-hole or edge pads, so it gives no pads for
the battery socket `X1`, the STEMMA QT socket `CONN1` or the chips. A small wrapper script in the
build scratch directory imported `eagle.py`'s own `load`, `package_geometry` and `placer` and
`frame.Frame`, and printed every pad through `Frame.point`: the same code path the tool uses, so
no axis was converted by hand. It reproduced every `JP1` and `JP3` pad of the tool's output
exactly. The same wrapper printed the silkscreen (tPlace, layer 21) and documentation (tDocu,
layer 51) outlines of the parts used below.

**Which tool gives a part's centre.** `eagle.py` centres a part on its pad area, which for a
socket is not its body. So for every part whose pads are in the same place in revision C (the 3D
model) and revision D (the board file), the body box comes from `step.py`: centre, size and
height. For the two parts that changed in revision D (the flash chip and the BOOT button), the
centre and outline come from the board file. Where both tools describe the same part, they agree
to within 0.06 mm (table below).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 50.80 × 22.86 mm | Board file outline, layer 20 (`eagle.py`) | Exact |
| Corner radius | 2.54 mm | Board file: 90 degree arcs on layer 20 (fact F235); the tool's outline runs from 22.86 to 25.40 in each corner | Exact |
| Thickness | 1.57 mm | 3D model board solid (`step.py`, fact F237). Revision C, but the board file's layer stack-up gives the same (research, `alsoWorthKnowing`) | From the model, not an estimate |
| Holes at the USB end | (−22.86, ±8.89), 2.5 mm, plated | `eagle.py` holes from `U$31`, `U$32` (`MOUNTINGHOLE_2.5_PLATED`) | Exact |
| Holes at the far end | (+22.86, ±8.89), 2.54 mm, plain | `eagle.py` holes from `<plain><hole>` | Exact |
| Mask, silk | `#1B2333`, `#E9EDF5` | Black board: shop page revision history, "The PCB is now back to black" (fact F3), and the photo | Sure |
| Pad colour | `#D4AF37` (gold) | Seen on Adafruit's Learn photo of the revision C board, an image on the `learn-pinouts` page with no fact in research.json; no document states the finish | **Estimate from a photo** of the earlier revision, outside the research record |

## Headers

| Header | Style | Origin (pin 1) | Pitch, step | From |
|---|---|---|---|---|
| `JP1`, 16 pins | `holes` | (19.05, 10.16), D4 | 2.54, −1 along x | `eagle.py` pads 1 to 16 |
| `JP3`, 12 pins | `holes` | (−8.89, −10.224), VBAT | 2.54, +1 along x | `eagle.py` pads 1 to 12 |
| `X1` battery socket, 2 pins | `socket` | (−15.478, −4.174), GND | 2.0, +1 along x | Wrapper, SMD pads 1 (GND) and 2 (VBAT) |
| `CONN1` STEMMA QT, 4 pins | `socket` | (20.346, 4.675), GND | 1.0, −1 along z | Wrapper, SMD pads 1 (GND), 2 (3.3V), 3 (SDA), 4 (SCL) |

- Pins are numbered as the board file numbers its pads (settled rule). `JP1` pad 1 is D4 at the
  end away from USB, `JP3` pad 1 is VBAT at the USB end, so the two rows count in opposite
  directions. PrettyPins prints no numbers, so there is no numbering conflict.
- `JP3` is 10.2235 mm from the centre line in the file; the tool prints −10.224 (3 decimals,
  0.0005 mm off). It is not rounded to 10.16 (recipe trip).
- Socket pins sit on the SMD solder tails at the back of each socket, where the board file puts
  the pads. The socket bodies are separate `jst` parts at the same place (recipe Answer 5).
- `printed` comes from the research file's reading of the revision D top silkscreen bitmap (facts
  F23, F24), which agrees with the Learn photo: Rst, 3.3V, GND, A0 to A3, 24, 25, SCK, MO, MI, RX,
  TX, D4; Bat, En, USB, 13, 12, 11, 10, 9, 6, 5, SCL, SDA. `printed` is set only where it differs
  from the pin name.
- Every pin's GPIO, `code`, chip functions and printed label was checked by script against the
  schematic, CircuitPython, datasheet Table 2 and silkscreen facts in `research.json`: all 28 header
  pins match.

## Parts

Centres are (x, z). Sizes are `w` along x and `d` along z before turning, then `h`.

| Part | Designator | Shape, rot | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| RP2040 (`rp2040`) | IC1, QFN56 | `chip`, 180 | 9.017, 0 | 7.0 × 7.0 × 1.0 | Centre: both tools agree. Size and height: 3D model. Pin 1 pad is at (11.617, −3.450), the +x, −z corner; the chip shape puts pin 1 at −x, +z, so rot 180 | ±0.05 mm |
| Flash (`flash`) | U1, USON8_4X4 | `chip`, 180 | 16.637, −2.604 | 4.0 × 4.0 × 0.6 | Centre: `eagle.py` (the pad area is centred on the package's centre pad). Size: the rev D silkscreen outline (tPlace, layer 21), four lines 2.0 mm either side of the package centre, x 14.637 to 18.637 and z −4.604 to −0.604; the wrapper's 4.2 mm extent includes the 0.2 mm pin-1 circle at the corner, which is not body. Pin 1 pad at (17.837, −4.454), the +x, −z corner, so rot 180. Not in the 3D model (it has the older SOIC-8 chip) | Position ±0.05 mm; **size and height estimates** |
| USB-C (`usb-c`) | X6, CUSB31-CFM2AX-01-X | `usb-c`, 180, overhang | −22.596, 0 | 7.9 × 8.94 × 3.3 | 3D model box. The footprint is in the same place in revision C and D (fact F247). Front at x −26.546, 1.15 mm past the board edge (rev D documentation outline: −26.607). Rear at −18.646, 0.03 mm past the outer end of the rev D signal pads (−18.676), so the box includes the solder leads; the documentation outline of the shell alone is 7.35 mm long. Opening toward −x: `eagle.py` `asSocket`, photo and pin diagram | ±0.1 mm |
| Battery socket (`battery-socket`) | X1, JST PH 2-pin | `jst`, 270 | −14.478, −7.174 | 7.6 × 7.9 × 4.8 | 3D model housing solid. Its two contacts sit at x −15.478 and −13.478, exactly on the rev D pads; the rev D silkscreen outline is centred at (−14.478, −7.124). The contacts' tails leave the housing on the +z side, where the SMD pads are, so the opening faces −z, toward the JP3 edge. `eagle.py` `asSocket` (rot 270), the photo and the pin diagram agree | ±0.1 mm |
| STEMMA QT (`stemma-qt`) | CONN1, JST SH 4-pin | `jst`, 0 | 22.86, 3.175 | 4.95 × 6.0 × 2.96 | 3D model box. Rev D documentation outline 4.25 × 6.10 centred at (22.821, 3.125). Signal pads on the −x side, mounting tabs on the +x side, so the opening faces +x, the board's end; the photo shows it lying flat, opening toward that end. Not vertical (research notesForBuilder 13) | ±0.1 mm |
| Reset button (`reset-button`) | SW1, KMR2 | `button` | −13.589, 5.016 | 4.6 × 2.8 × 1.94 | Both tools agree; size and height from the 3D model through `step.py` (height note below) | ±0.05 mm |
| BOOT button (`boot-button`) | SW3, `SPST_TACTILE_RA_2*4*3.5MM` | `button-side`, 0, no overhang | 24.015, −3.873 | 2.77 × 5.0 × 2.0 | The rev D silkscreen outline of SW3 runs x 22.63 to 26.23 and z −6.373 to −1.373, which is 0.83 mm past the far edge (x 25.40). Recipe Step 18 allows `overhang` only where the 3D model shows the body past the outline, and the model (rev C) has no SW3, so no overhang is marked (fix round 1, finding 4) and the box is cut at the edge: x 22.63 to 25.40. Until fix round 3 the box stopped at 25.39 to get past the validator; that was a workaround of a tool problem (README rule 6) and is undone. The validator now rejects this box (below, and Open for the coordinator). z is the outline's. `eagle.py`'s pad-area box is (23.521, −3.873), 2.927 × 5.5. Front toward +x: the shop page says it can be pressed with a Wing on top, and the outline runs to that edge | Position of the back and sides ±0.2 mm; **front edge, size and height estimates** |
| NeoPixel (`neopixel`) | LED1, WS2812B 3535 | `led-rgb` | −7.645, 5.448 | 3.5 × 3.5 × 1.2 | Both tools agree; height from the 3D model | ±0.05 mm |
| Red LED (`red-led`) | L, 0603 | `led` | −23.58, −5.992 | 1.6 × 0.79 × 0.71 | 3D model: terminals to terminals 1.6 mm, body 0.79 mm, top of lens 0.71 mm | ±0.05 mm |
| CHG LED (`charge-led`) | CHG, 0603 | `led` | −23.622, 6.032 | 1.6 × 0.79 × 0.71 | Same as the red LED | ±0.05 mm |
| Regulator (`regulator`) | U2, SOT23-5 | `chip-soic`, 0 | −8.89, 0.444 | 3.0 × 3.0 × 1.4 | Both tools agree; size and height from the 3D model. Pins 1 to 3 on the +z side with pin 1 at −x (−9.840, 1.745), so rot 0 puts the legs on ±z and pin 1 at −x, +z | ±0.05 mm |
| Charger (`charger`) | U3, MCP73831 SOT23-5 | `chip-soic`, 0 | −6.858, −4.102 | 3.0 × 3.0 × 1.4 | As the regulator; pin 1 at (−7.808, −2.802), −x, +z | ±0.05 mm |
| Crystal (`crystal`) | Y1, 2.5 × 2.0 | `crystal-smd` | 2.921, −4.762 | 2.0 × 2.5 × 0.7 | Both tools agree; size and height from the 3D model through `step.py` (height note below) | ±0.05 mm |

Turns: every part in the board file sits at a right angle, so no part was squared up.

**Heights of the reset button and crystal** (fix round 3, finding 8). Research fact F243 lists
the reset button at 1.95 mm and the crystal at 0.71 mm; the page has 1.94 and 0.7. The page takes
heights from `step.py` (recipe Step 13), which prints 1.94 and 0.7 (three decimals: 1.940 and
0.700). A check script in the build scratch directory measured the same two solids both ways
Open CASCADE can: the tight box `step.py` uses gives 1.9397 and 0.7000, and the loose box, which
adds the solids' tolerance, gives 1.9441 and 0.7027. Research's own second pass of F243 reads
"SW1 1.94 ... Y1 0.70" and says "Differences are bounding-box tolerance only". F243's 1.95 and
0.71 match the loose box rounded up, 0.01 mm higher than the tool; the page keeps the tool's
values. F243 itself
is not changed (the build does not change research facts).

**The BOOT button and the validator.** The box x 22.63 to 25.40 is centre 24.015, width 2.77. The
validator's edge test (`src/schema/validate.ts`, `inside`) compares `24.015 + 2.77 / 2`, which
floating-point arithmetic gives as 25.400000000000002, with `50.8 / 2` = 25.4, using `<=` with no
tolerance, so a shape flush with the edge fails: "parts[6].shapes[0]: shape lies outside the board
outline (part "boot-button")". Every other check passes. This is reported, not worked around.

No part uses `box`.

## Estimates

1. **Flash chip U1 body, 4.0 × 4.0 mm.** Taken from the revision D board file's silkscreen
   outline of U1 (tPlace, layer 21): four lines 2.0 mm either side of the package centre, x 14.637
   to 18.637 and z −4.604 to −0.604. It agrees with the package name `USON8_4X4`. A silkscreen
   outline is drawn around a part, not a dimensioned body drawing, so the size is an estimate.
2. **Flash chip U1 height, 0.6 mm.** README section 6.3 and recipe Answer 2, walked in order:
   (a) this board's 3D model is revision C and carries the older SOIC-8 flash (research conflict
   "3D model revision"), so it does not apply; (b) another Adafruit 3D file with the part number
   W25Q64JVSSIQ on the same footprint: research.json names none, and this build takes geometry only
   from the files research names, so none was searched for; (c) the part maker's (Winbond's)
   datasheet for the exact part number: research.json does not hold it, and its second pass warns
   that no source confirms which package the suffix of W25Q64JVSSIQ denotes (F207), so that
   datasheet could describe a different package from the one the board file places. Not opened
   in this build (Left out). The 0.6 mm is an estimate; (b) or (c) would replace it.
3. **BOOT button SW3 size and height, 2.77 × 5.0 × 2.0 mm.** Its value is only "Mini RA Switch",
   so no part number could be matched to another Adafruit 3D file or a part maker's datasheet
   (README section 6.3 steps 2 and 3). Its back and sides are the board file's silkscreen outline,
   which is not a body drawing; its front is cut at the board edge (Parts table). The 2.0 mm
   height is the smallest number in its footprint name `2*4*3.5MM`, which is a name, not a
   drawing.
4. **Pad colour gold**, from Adafruit's photo of the revision C board on the Learn Pinouts page.
   research.json holds no fact about the pad finish, so this estimate rests on a file outside the
   research record (Files used for the model).

No position of a pin is estimated. The board thickness is not an estimate (1.57 mm from the 3D
model).

## Choices made while writing the page

- **Names** follow PrettyPins (RESET, VBAT, VBUS, MOSI, MISO, D24), the maker's pin table; Learn's
  RST, BAT, USB, MO, MI appear only as `printed` where the silkscreen uses them. The two socket
  headers use PrettyPins' labels too.
- **`code`** is the GPIO number (recipe decisions), from the schematic nets and CircuitPython
  `pins.c`.
- **Default buses** come only from the pico-sdk header and CircuitPython (`mpconfigboard.h`):
  UART0 TX GPIO0 / RX GPIO1, I2C1 SDA GPIO2 / SCL GPIO3, SPI0 SCK GPIO18 / MOSI GPIO19 / MISO
  GPIO20 (recipe Answer 1). No pin has a default SPI chip-select: neither code file defines one.
  D24 and D25 carry no bus role, only their chip functions.
- **Tags.** `pwm` on all 21 GPIO pins (Adafruit: "The RP2040 supports PWM on all pins"), the same
  as the `rpi-pico` recipe does for the same chip. `limited: true` on the 16 pins that share a PWM
  output with another header pin (Adafruit's PWM table, fact F170), explained in `tagFootnote`;
  TX, RX, MISO, D4 and D5 have their output to themselves. `interrupt` on none, said once in the
  pin intro (settled rule). No `analog-in` tag on A0 to A3: their category is already Analog,
  as with VP and VN in the worked example.
- **Careful** on D4, D5 and D6 (printed number is not the GPIO number; recipe per-board notes)
  and on D13 (wired to the red LED). No pin is marked as read at reset: no source names one
  (research `leftOut`).
- **The STEMMA QT pins** repeat SDA and SCL with the same `code` and "Same pin as ..." (settled
  rule).
- **Arduino `Wire` and `Wire1`** are not on the page (fix round 3, finding 3). Two Adafruit pages
  disagree (F163, F164), the community Arduino core is not a source, and research.json asks for no
  Wire sentence until the coordinator rules (notesForBuilder 6; conflict "Arduino I2C port
  name"). The conflict entry that rounds 1 and 2 carried is removed, and with it the `learn-faq`
  source, which nothing else on the page cited. See Left out and Open for the coordinator.
- **Regulator** is named "RT9080 or AP2112-3.3" as the schematic does.
- **CHG LED** is one orange LED that lights while charging (schematic), not Learn's amber and green.
  Where the page calls it orange it cites the schematic, since only the schematic gives a colour.
- **CircuitPython names.** The pin intro says that for a GPIO pin you write `board.` and the pin
  name shown, because `pins.c` uses the pin-table names (`board.MOSI`, `board.MISO`), not the short
  top labels MO and MI (F23, F24, F44, F49). It says so for GPIO pins only: the `pins.c` facts in
  research.json name no power or control pin (RESET, 3.3V, GND, VBAT, EN, VBUS), so the page
  makes no claim about those (fix round 2, finding 9). Learn's "use the pin labels on
  the top of the board" (F27) is not repeated; the other half of F27, the bottom labels for the
  SDK, is in the D4, D5 and D6 notes (fix round 3).
- **Fix round 2 wording.** The charge-current row says "About 200 mA" (F197 "200mA+", F198, research
  leftOut 2). The GPIO watch-out title names Arduino and the C SDK, since CircuitPython's `board.D4`
  to `board.D6` match the printed names. The back-power watch-out title says "Avoid", as Adafruit
  lists both supplies as not recommended rather than banned (F203). The "Two of each bus" watch-out
  lights all 21 GPIO pins, since every one of them has I2C, SPI and UART functions in the
  datasheet's table. VBUS lists the CHG LED in `sharedWith` (F214: its anode is on VBUS).
- **Fix round 3 wording.**
  - The level-shifter sentence that round 2 added to the 3.3 V watch-out is removed: no fact in
    research.json supports it (finding 1; Left out).
  - The same watch-out now names VBUS (5 V from USB, F141, F260) beside VBAT and EN, and its last
    sentence gives the reason with its source: each of the three can be over the 3.8 V pin limit
    (F182), so none goes straight to a signal pin (finding 7).
  - `tagFootnote` says two pins sharing a PWM output "cannot run separate PWM signals at the same
    time", which is what Adafruit says (F169: no two PWM objects on one slice output), instead of
    "cannot both run PWM" (finding 6).
  - The "Pin diagram revision" conflict no longer says where the button sits: it was at the far
    end in revision C too (F246, SW2 at Eagle x 49.022) (finding 4).
  - `modelNote` says which positions come from where: pins from the revision D board file; parts
    from the revision C 3D model, checked against the board file; the three sockets centred on
    their bodies in the model, not on their pads; the BOOT button and flash chip from the board
    file (finding 5).
  - The charger text cites `learn-power` at the end of its first sentence (finding 9).
  - Terms in the RP2040 table are explained where they first appear: UART (serial ports), USB 1.1
    as a version of the USB standard with device and host explained, PIO state machines, and
    QFN-56 as a package with flat contacts instead of legs. The old "Peripherals" row is split
    into Peripherals, USB and Programmable I/O rows. USON-8 and "footprint" are explained in the
    flash chip's text, which the page shows above its table (finding 10). These are plain
    definitions; each sentence cites the source of the board fact it carries.
  - D4, D5 and D6: the warnings say the underside prints GP06, GP07 and GP08 (F25, F26), and each
    gets a note that Adafruit says to go by the bottom labels for the C SDK (F27). Their citations
    now sit at the end of the sentence each supports (finding 11).
- **Terms explained where they first appear:** the C SDK, PWM and interrupt in the pin intro, and
  pull-up resistor in the SDA and SCL notes, as the worked example explains its tag terms. These
  are plain definitions; each sentence cites the source of the board fact it carries.
- **EN's voltage.** R3 pulls EN up to VHI, the USB or battery voltage, not to 3.3 V (F140 second
  pass). The EN note says so, and the "Signals are 3.3 V" watch-out says not to wire EN straight
  to a signal pin, as it already did for VBAT.
- **The pink board** of February 2022 (F244) is in `modelNote`, with what follows from the shop's
  dated revision history (F3): it predates revision D, so its BOOT button is not on GPIO4.

## Mirror check

Done on the flat-drawing rules (poster x is −z, poster y is x) and against Adafruit's own
pictures: with USB at the top, JP1 is on the left with RESET at the top and D4 at the bottom; JP3
is on the right with VBAT at the top and SDA at the bottom; the battery socket is top right and
opens toward the right edge; the STEMMA QT socket is bottom, just left of centre, opening
downward, GND on its left; the reset button is upper left and the NeoPixel beside A0 and A1. All
of this matches the PrettyPins drawing and the Learn photo (turned so USB is at the top). The 3D
render and screenshots were not made here (this build runs no site build); the same check is due
on the first `board:check`.

## Left out

From `research.json` `leftOut`, kept off the page:

- A current limit per pin: Raspberry Pi gives drive settings only. The drive table has the row
  with "Not specified by Raspberry Pi".
- Maximum voltage on VBUS and VBAT and the regulator's input range: Adafruit gives none, and the
  RT9080, AP2112 and MCP73831 datasheets are not in the recipe's sources. The row says "Not
  specified by Adafruit".
- An exact charge current: Adafruit says "200mA+", so the page says about 200 mA.
- Which header pins are read at reset: no source names any.
- Which regulator, RT9080 or AP2112, a given board carries.
- Body size and height of SW3 and U1 from a document: estimated instead (above).

Also left out in fix round 1:

- **Whether the BOOT button reaches past the far edge.** The revision D silkscreen outline of SW3
  runs 0.83 mm past it (research notesForBuilder 14), but recipe Step 18 allows `overhang` only
  where the 3D model shows it, the model has no SW3, and research.json has no fact for it. The
  page draws the button exactly to the edge with no overhang. The fix round 2 and 3 reviews raised
  it again; it is still open, and the validator rejects the flush box (Parts). This is the one
  ruling the page waits on (Open for the coordinator).
- **Which package the flash part number denotes.** The schematic names U1 W25Q64JVSSIQ (F207) and
  the board file places a 4 × 4 mm USON-8 footprint (F208). Whether Winbond's ordering code for
  that suffix means another package is not in research.json (F207 second pass), so the page gives
  the part number as the schematic does, says so in the part's text, and draws the board file's
  footprint. If Winbond's datasheet says the suffix is another package, that is a conflict to add
  with a new research fact.
- **Whether a Grove cable fits the STEMMA QT socket directly.** No source in research.json says
  so either way; the page keeps Adafruit's word "connect" (F229) and does not say "plug in".
- Header pin height: the headers come loose and no Adafruit source gives their size.
- Whether GPIO4 needs a pull-up in code: no source says.
- A "no wireless" statement: no allowed source says it in words. `filters.wireless` is empty.

Also left out in fix round 3:

- **A level shifter** in the 3.3 V watch-out. No fact, conflict or `alsoWorthKnowing` entry in
  research.json names one, so the sentence is removed. A level shifter translates both ways (it
  also raises the board's 3.3 V outputs for a 5 V device), and a sourced sentence would need to
  say so; research would need a new fact from an allowed source.
- **Arduino `Wire` and `Wire1`.** Adafruit's Pinouts page (F163) and FAQ (F164) disagree on which
  name the STEMMA QT socket and SDA/SCL have in Arduino. research.json asks for no Wire sentence
  until the coordinator rules, so neither the sentence nor a conflict entry is on the page.
- **A source for the pad finish.** No research fact states it; the gold colour is an estimate from
  a Learn photo (Estimates 4).

Also left out by this build:

- Parts not drawn: resistors and capacitors; diode D1 (NSR0320, BOOT to flash select), the
  changeover diode D4 (MBR0540) and MOSFET Q3 (DMG3415) of the power path; the 2 × 5 SWD footprint
  X2, which is sold empty; the underside test pads TP1 to TP3, D+1 and D−1; fiducials. Passives and
  support parts are left out unless a watch-out names them, and none does.
- The other research conflicts: the 3D model is revision C (recorded here, under Files and Parts),
  and Learn calls the 3.3V pins "3V" on one page (a name, not a disagreement).
- `alsoWorthKnowing` items (USB-C CC resistors, the battery divider idea, ESD ratings, ADC ENOB,
  the SWD footprint's key, Arduino board menu names, and the rest) have no place in the approved
  page layout.

## Open for the coordinator

1. **BOOT button SW3 (blocks the validator).** Drawn flush with the far edge, x 22.63 to 25.40, as
   recipe Step 18 requires when the 3D model does not show the part. `board:validate` rejects it
   by floating-point rounding (Parts, "The BOOT button and the validator"). Either give the
   validator's `inside` test a small tolerance (a millionth of a millimetre is plenty), or rule that
   SW3 is drawn from the revision D silkscreen, x 22.63 to 26.23 with `overhang: true` (research
   notesForBuilder 14). With either, the page passes every other check today.
2. **Arduino `Wire` and `Wire1`.** Left off the page (Left out). If the coordinator rules, the
   conflict entry can come back quoting both Adafruit pages, and `learn-faq` with it.
3. **Pad colour.** The gold estimate rests on a Learn photo that research.json has no fact for.
   A research fact for the finish, or acceptance of the labelled estimate, would close it.
4. **Research F243** gives the reset button 1.95 mm and the crystal 0.71 mm; its own second pass
   and `step.py` give 1.94 and 0.70. The page follows the tool. The fact was not edited.

## Licences

- Board files (`.brd`, `.sch`, PrettyPins PDF): Adafruit Industries, "Creative Commons
  Attribution, Share-Alike (version not stated)". Positions and pin facts were read from them;
  nothing was copied.
- 3D model: MIT, "Copyright (c) 2016 Adafruit Industries".
- CircuitPython `pins.c` and `mpconfigboard.h`: MIT. pico-sdk board header: BSD-3-Clause.
- RP2040 datasheet: CC BY-ND 4.0 (Raspberry Pi Ltd). Facts and numbers only.
- Learn guide pages, the shop page and the Learn photos: no licence printed. Linked and quoted
  only; the photos were viewed in the scratch directory and not copied.
