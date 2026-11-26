# Adafruit Feather M0 Basic Proto: build notes

`board.json` in this folder is the page, as data. `research.json` holds every source and fact with
its quote (316 facts: F1 to F312 confirmed by a second pass; F313 to F316 added in fix round 2 at
the reviewer's request and not yet second-read). These notes record where the geometry came from,
which numbers are estimates, how each choice was made, the licences of the files read, and what
was left out. Built on 2026-11-25 from `docs/recipes/README.md` and
`docs/recipes/adafruit-feather.md`. `research.json`'s facts F1 to F312 were not changed; what fix
round 2 added to it is listed under "Fix round 2".

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
pin rows (USB end negative, far end positive), `z` across them (JP1 side positive, JP3 side
negative). On the flat drawing the USB end is at the top, JP1 on the left and JP3 on the right, as
in Adafruit's pin diagram (research F45). Shapes stand on the top face; `h` is height above it.

## Files used for the model

None of these files is in the repository. Each was downloaded with a generic user agent into its
own new folder under `~/.cache/board-explorer-scratch/build/feather-m0-basic/downloads/`, read there,
and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Adafruit Feather M0 Basic rev C.brd`, Eagle 6.6.0, revision C, 386,618 bytes (sha256 `dcec880d…8452`), the size research records | https://github.com/adafruit/Adafruit-Feather-M0-Basic-Proto-PCB/blob/master/Adafruit%20Feather%20M0%20Basic%20rev%20C.brd | Outline, holes, header pads, part centres and turns, SMD pads of the battery socket and chips, silkscreen and documentation outlines, pad nets | Creative Commons Attribution-ShareAlike 3.0 Unported (repository `license.txt`, research F298; README "Creative Commons Attribution/Share-Alike", F297). Credit: Adafruit Industries, designed by Limor Fried. |
| `3403 Feather M0 Express.step`, AP214, "Adafruit Feather M0 Express v2", 2,673,373 bytes, the size research records | https://github.com/adafruit/Adafruit_CAD_Parts/blob/main/3403%20Feather%20M0%20Express/3403%20Feather%20M0%20Express.step | Body boxes and heights of the parts this board shares with the Feather M0 Express (recipe Answer 2; research F283), the regulator included (F315) | MIT, "Copyright (c) 2016 Adafruit Industries" (Adafruit_CAD_Parts `LICENSE`, F299). |
| `2772-13.jpg` at full size, 4092 × 3147, 12,309,987 bytes (sha256 `0e3cfb1b…53f9`), fix round 2 | https://cdn-shop.adafruit.com/original/2772-13.jpg | The regulator's marking, "G3P" after a logo, read from a 2x crop turned 180 degrees (F313) | No licence printed. |
| `AP2112.pdf`, Diodes Incorporated DS39724 Rev. 2-2, June 2017, 755,270 bytes (sha256 `ef8d376f…920f`), fix round 2 | https://www.diodes.com/assets/Datasheets/AP2112.pdf | Page 12 ordering table (AP2112K-3.3TRG1, marking ID G3P) and page 13 SOT25 marking layout (logo, then the marking ID) (F314) | Copyright Diodes Incorporated, no open licence. |
| `spx3819.pdf`, MaxLinear Rev. 2.0.5, 1,217,248 bytes, fix round 2 | https://www.maxlinear.com/ds/spx3819.pdf | Only checked that its ordering table (page 4) gives no marking code (research conflict 13) | Copyright MaxLinear. |

Adafruit has no 3D model of PID 2772 (F282). The schematic, the code files, the chip datasheet and
the other photos were not opened for this build: every pin, part and limit fact comes from
`research.json`, where each is quoted.

## How positions were read

```
python3 -I tools/positions/eagle.py "<scratch>/downloads/1/Adafruit Feather M0 Basic rev C.brd" --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "<scratch>/downloads/2/3403 Feather M0 Express.step" --top left
```

`--top left` puts USB, which is at Eagle `-x`, at the top of the flat drawing (recipe decisions;
research F281).

Warnings: `eagle.py` printed none. `step.py` printed one: "board: solid 'Board:1', 1.570 thick;
its box is taken as the outline's box".

In fix round 2 both tools were run again on the same files; their output was identical to the
first run. A script in the scratch folder (`scripts/rawboxes.py`) imported `step.py`'s own
`read_solids` and printed the model-frame boxes of `SOT23-5:U2` and the five `JSTPH2:X1` solids,
which research F315 and F316 now record.

**Anchor check (recipe Step 15).** Outline 50.80 × 22.86 mm. Plain holes, drill 2.54, at
(+22.86, ±8.89). `U$4` at site (−1.270, +1.778), which is Eagle (−1.27, −1.78) from the outline
centre. JP1 pad 1 at (+19.05, +10.16) and JP3 pad 1 at (−8.89, −10.16), both exactly 10.16 from the
centre line (research notesForBuilder 2). All match, so site x is Eagle x and site z is minus
Eagle y, as expected.

**Outline.** The tool prints the four 2.54 mm corner arcs as 15 degree chords and the 0.508 mm
notch on the USB edge (site x −24.892 between z −2.54 and +2.54, 45 degree ends), not a plain
rectangle. It does not add the two small layer-20 slots inside the micro-USB package (F260). The
page uses the tool's 32 points as a `polygon` outline, because a `rounded-rect` cannot show the
notch.

**SMD pads.** `eagle.py` lists pads only for through-hole or edge pads, so it gives none for the
battery socket `X1` or the chips. A wrapper script in the build scratch folder
(`scripts/pads.py`) imported `eagle.py`'s own `load`, `outline_geometry`, `package_geometry` and
`placer` and `frame.Frame`, and printed every pad through `Frame.point`: the same code path the
tool uses, so no axis was converted by hand. A second script (`scripts/nets.py`) read the signal of
each pad from the board file's `<signals>`. Both JP rows reproduce the research nets (F74, F75), and
`X1` pad 1 is GND and pad 2 is VBAT, as the schematic says (F261).

**Which tool gives a part's centre.** For chips, LEDs, the button and the crystal, the centre is
`eagle.py`'s footprint centre in this board's own file, and size and height come from the Express
model. For the two sockets the footprint is not the body (the micro-USB pad area includes its
shell legs; the battery socket's includes its mounting tabs), so centre, size and height come from
the Express model's body solid, which sits at the same element position in both boards (F283). The
two tools agree to within 0.002 mm for `U$4`, `SW1`, `U3` and `X2`, and within 0.015 mm for the two
LEDs.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 50.80 × 22.86 mm | Board file outline, layer 20 (`eagle.py`; F22) | Exact |
| Corners and notch | 2.54 mm arcs; 0.508 mm notch at the USB edge | `eagle.py` outline (F279, F280) | Exact |
| Thickness | 1.6 mm | No source states this board's thickness. Settled rule: 1.6 mm, labelled | **Estimate** (Estimates 1) |
| Holes at the USB end | (−22.86, ±8.89), 2.5 mm, plated | `eagle.py` holes from `U$31`, `U$32` (`MOUNTINGHOLE_2.5_PLATED`; F276) | Exact |
| Holes at the far end | (+22.86, ±8.89), 2.54 mm, plain | `eagle.py` holes from `<plain><hole>` (F277) | Exact |
| Mask, silk, pads | `#1B2333`, `#E9EDF5`, `#D4AF37` | Shop photo of the board sold now: black mask, white silk, gold pads (F296) | Sure |

## Headers

| Header | Style | Origin (pin 1) | Pitch, step | From |
|---|---|---|---|---|
| `JP1`, 16 pins | `holes` | (19.05, 10.16), GND | 2.54, −1 along x | `eagle.py` pads 1 to 16 |
| `JP3`, 12 pins | `holes` | (−8.89, −10.16), VBAT | 2.54, +1 along x | `eagle.py` pads 1 to 12 |
| `X1` battery socket, 2 pins | `socket` | (−15.605, −4.174), GND | 2.0, +1 along x | Wrapper, SMD pads 1 (GND) and 2 (VBAT) |

- Pins are numbered as the board file numbers its pads (settled rule). `JP1` pad 1 is GND at the
  end away from USB and pad 16 is RESET at the USB end; `JP3` pad 1 is VBAT at the USB end. The two
  rows count in opposite directions (research notesForBuilder 1). PrettyPins prints no numbers, so
  there is no numbering conflict.
- `X1`'s pins sit on its two SMD contact pads, at the back of the socket. The socket body is the
  separate `jst` part at the body's place (recipe Answer 5). The board has no STEMMA QT socket.
- A script in the scratch folder (`scripts/check_pins.py`) checked all 28 JP pins: each pin lies on
  the tool's pad, its name matches the board file's net on that pad, its port pin and Arduino
  number match the `variant.cpp` facts (F76 to F95), its PWM tag matches whether the code gives it a
  PWM channel, its analog category or tag matches whether the code gives it an ADC channel, its
  `EXTINT` matches the code's interrupt line, and its printed label matches the silk facts (F40,
  F41). All match. A second check found every listed function in the datasheet's Table 7-1 row for
  that port pin (F143 to F163).

## Parts

Centres are (x, z). Sizes are `w` along x and `d` along z before turning, then `h`.

| Part | Designator | Shape, rot | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| SAMD21 (`samd21`) | U$4, TQFN48_7MM | `chip`, 0 | −1.270, 1.778 | 7.0 × 7.0 × 1.0 | Centre: `eagle.py` (this board); the Express body is at (−1.272, 1.777). Size and height: Express model (6.999 printed, 7.0 here; F289). Pin 1 pad at (−4.020, 5.253), the −x, +z corner, where the `chip` shape puts its pin-1 mark, so rot 0 | ±0.05 mm |
| Micro-USB (`usb`) | X3, 4UCONN 20329 | `usb-micro`, 180, overhang | −23.155, 0 | 5.6 × 8.8 × 2.77 | Express model body box (F286). Front at x −25.955, 0.555 mm past the board edge and 1.063 mm past the notch; the body's bottom is 0.23 mm below the top face. This board's documentation outline runs x −25.855 to −19.905, within 0.1 mm of the front. Opening toward −x: `eagle.py` `asSocket` | ±0.1 mm |
| Battery socket (`battery-socket`) | X1, JST PH 2-pin | `jst`, 270 | −14.605, −7.274 | 7.6 × 7.9 × 4.8 | Express model housing solid (`JSTPH2:X1#3`, research F316): 7.9 along x, 7.6 along z, 4.8 tall, model box Eagle y 14.904 to 22.504, so its outer face is 0.356 mm inside the JP3 edge. Research F287's 8.60 mm (y 13.904 to 22.504) is the whole component: the two contacts reach 1.0 mm past the housing toward the board's middle (F316). The shape uses the housing, as the pilot did. This board's silkscreen outline is 8.0 × 7.5 centred at (−14.605, −7.124). Contacts leave the housing on +z, where the pads are, so the opening faces −z, toward the JP3 edge: `eagle.py` `asSocket` (rot 270) and the shop side photo agree (F263) | ±0.2 mm |
| Reset button (`reset-button`) | SW1, KMR2 | `button` | −16.002, 4.953 | 4.6 × 2.8 × 1.94 | Centre: `eagle.py`; Express body at the same point. Size and height: Express model (F288) | ±0.05 mm |
| Red LED (`red-led`) | L, 0805 | `led` | −22.755, −5.929 | 2.02 × 1.25 × 1.1 | Centre: `eagle.py`. Size and height: Express model (F292) | ±0.05 mm |
| CHG LED (`charge-led`) | CHG, 0805 | `led` | −22.987, 5.842 | 2.02 × 1.25 × 1.1 | As the red LED | ±0.05 mm |
| Regulator (`regulator`) | U2, SOT23-5: SPX3819-3.3 in the rev C files; marked G3P (AP2112K-3.3) in the photo of the board sold now | `chip-soic`, 180 | −7.239, −4.064 | 3.0 × 3.0 × 1.4 | Centre: `eagle.py`; the Express model's U2 is centred on the same point. Size with leads and height: Express model `SOT23-5:U2` (F315), Answer 2's second step, because the board sold now carries the AP2112K-3.3's marking (F313, F314) and the Express has an AP2112-3.3 there (F284). Same box as the charger. `chip-soic` takes `d` across the legs and draws five legs when `d` ≥ 0.9 `w`. Pads 1 to 3 are on the −z side with pin 1 at +x (−6.289, −5.364), so rot 180; the full-size photo also shows the three-lead side toward the JP3 edge | ±0.05 mm |
| Charger (`charger`) | U3, MCP73831T-2ACI/OT, SOT23-5 | `chip-soic`, 180 | −11.557, 3.683 | 3.0 × 3.0 × 1.4 | Centre: `eagle.py`. Size with leads and height: Express model (F290). Pin 1 at (−10.607, 2.383), +x on the −z side, so rot 180 | ±0.05 mm |
| Crystal (`crystal`) | X2, XTAL3215 | `crystal-smd` | −7.620, 6.604 | 3.5 × 1.5 × 0.8 | Centre: `eagle.py`. Size and height: Express model (F291) | ±0.05 mm |

Turns: every part in the board file sits at a right angle, so no part was squared up.

No part uses `box`. The prototyping grid gets no shape (recipe Answer 6): the shape library has no
grid of open plated holes, and `box` would draw a solid block over them. It is described instead in
the board summary, the features list and `modelNote`: 40 plated holes in 8 columns and 5 rows at
2.54 mm, 1.2 mm drill, each on its own net, between the rows at the far end (site x 6.35 to 24.13),
plus a four-hole 3.3 V rail on the JP3 side and a four-hole GND rail on the JP1 side, each joined by
an exposed copper strip and printed "3.3V" and "GND" (F273, F274).

## Estimates

1. **Board thickness, 1.6 mm.** No source states this board's thickness. The settled rule says
   1.6 mm, labelled as an estimate. The Feather M0 Express model's board is 1.57 mm (F285), but that
   is another board (research notesForBuilder 18 leaves the choice open; Open for the coordinator).
   Heights are measured from the top face, so they do not depend on it.

No position of a pin is estimated, and no part size or height is estimated: each comes from the
Express model. Two values are rounded, not estimated:
"Input reads high" is 0.55 × 3.3 V = 1.815 V, shown as 1.82 (rounded up, with the exact value in
the note), and the SAMD21 body 6.999 mm is shown as 7.0.

## Choices made while writing the page

- **Names** follow PrettyPins, the maker's pin table (notesForBuilder 5): RESET, 3.3V, AREF, D0,
  D1, VBAT, EN, VBUS, D5 to D13. The silk labels (RST, 3V, ARf, RX, TX, BAT, En, USB, 13, 11~ and so
  on) are `printed`, set only where they differ from the name. `printed` keeps the "~" PWM marks
  the board prints beside 5, 9, 10 and 11, since that is what a reader sees on the board (F41, F42).
  TX and RX also have a "1" and "0" printed below them; `printed` gives only TX and RX.
- **Categories.** D0 and D1 are `digital` with a default serial role, because their pin-table names
  are D0 and D1, not bus roles (notesForBuilder 10). MISO, MOSI, SCK, SDA and SCL are `bus`. A0 to A5
  are `analog`; pin 9 is `digital` with an `analog-in` tag. RESET, EN and AREF are `control`.
- **`code`** is the Arduino number from `variant.cpp` (recipe decisions): 0, 1, 5, 6, 9 to 13, 14 to
  19 for A0 to A5, 20 to 24 for SDA, SCL, MISO, MOSI, SCK. AREF has no `code`: the variant gives it
  no ADC channel or interrupt (F99), and it is used through `analogReference(AR_EXTERNAL)`, which
  its note says (notesForBuilder 4).
- **Default buses** come from `variant.h`, and CircuitPython's `mpconfigboard.h` agrees (F190,
  F193, F194, F198): Serial1 RX 0 / TX 1, Wire SDA 20 / SCL 21, SPI MISO 22 / MOSI 23 / SCK 24. No
  pin has a default SPI chip select: the variant sets SS to A2 "only for reference" (F195). The I2S
  pins `variant.h` defines are left out (Left out).
- **Tags.** `pwm` on exactly the pins `variant.cpp` gives a PWM channel: RX, TX, 5, 6, 9, 10, 11, 12,
  13, A1 to A4 (README rule 3: PWM pins come from the maker's code). `limited: true` on RX, TX, A1
  and A2, the four that Adafruit's conflict-free list leaves out (F185), explained in
  `tagFootnote`, which also says RX shares its PWM output with pin 9 (both TCC1 channel 1, F77,
  F91). No `analog-in` on RX and TX (code: `No_ADC_Channel`; conflict entry). No `analog-in` on A0 to
  A5, since their category is already Analog, as with VP and VN in the worked example; `dac` on A0
  only. `interrupt` on none: every GPIO has an interrupt line (F76 to F95) and Adafruit says all
  pins can interrupt (F183), so the pin intro says so once (settled rule) and names the pins that
  share a line (alsoWorthKnowing 1). No `touch`: the chip has touch lines (alsoWorthKnowing 3), but
  neither Adafruit's guide nor its code offers touch on this board.
- **Functions** are the chip's own names from Microchip's Table 7-1 for each port pin (F143 to
  F163): port pin, interrupt line, ADC input, DAC or reference role, SERCOM pads, timer outputs,
  I2S. Left out: TC6, TC7 and TCC3, which are not on this chip (F164); the analog comparator's
  inputs (the second AIN in some rows); the touch X and Y lines; GCLK_IO, AC/CMP and USB/SOF. AREF
  lists only its reference roles.
- **Careful** on D13 (wired to the red LED), D9 (wired to the battery divider; recipe per-board
  notes) and AREF (Microchip's 1.0 V to 2.7 V reference range, narrower than the 3.3 V a beginner
  would try from Adafruit's guide). No pin is marked as read at reset: no source names one
  (research leftOut 7).
- **Pin voltage limit 3.9 V.** Research conflict 1: Microchip's chapter for the −40 to 85 °C chips
  (VDD + 0.6 V) applies to the G18A-U chip in Adafruit's photo (F10, F11); the 105 °C chapter and
  Atmel's 2015 datasheet give VDD + 0.3 V (3.6 V). The recipe ranks DS40001882 over the old Atmel
  datasheet (Pitfalls 10), so the page uses 3.9 V and shows 3.6 V in the conflicts and the limit
  row's note. README rule 3's "safer value wins" would pick 3.6 V if the recipe ranked nothing
  (Open for the coordinator).
- **The SDA and SCL notes** say the board has no pull-ups and Adafruit's 2.2 kΩ to 10 kΩ, as notes,
  not Careful warnings, as the pilot does. Adafruit's sentence is "There's no pull up on this pin by
  default so when using with I2C, you may need a 2.2K-10K pullup" (F168, F169); the schematic shows
  no pull-up on either net (F200). Since fix round 2 the notes say: "I2C needs a 2.2 kΩ to 10 kΩ
  pull-up on each line, so it must be on the part you connect or added by you." This keeps
  Adafruit's "may": a part that already has pull-ups needs nothing more. The round 1 wording ("each
  line needs one ... to hold it at 3.3 V while nothing pulls it low") told a reader to add resistors
  in every case and gave a reason no research fact states.
- **Pin names in prose.** The page names pins only by their `name` (3.3V, VBUS, VBAT, RESET, EN),
  also where Adafruit's text says "3V", "USB", "BAT" or "RST". The silk labels appear only as
  `printed` and in the pin intro's sentence about printed labels.
- **The 20 GPIO chip** cites the shop page (F26) and the board file: the 20 header GPIO are 0, 1, 5,
  6, 9 to 13, A0 to A5 and 20 to 24 (F74 to F95). `variant.h`'s `NUM_DIGITAL_PINS (20u)` (F27) is
  not cited for it, because it counts Arduino pins 0 to 19, which include 2, 3, 4, 7 and 8 that reach
  no header (F215, F216) and leave out 20 to 24.
- **Header direction** in `modelNote`: "Solder them pointing down to plug the board into a
  solderless breadboard", the pilot's wording (fix round 2). The sources cited say the headers come
  loose and that plain male headers soldered in let the board plug into a solderless breadboard
  (F29, F30, F31). Round 1's "usually soldered pointing down" claimed what is usual, which neither
  quote says.
- **VBUS and EN.** The schematic puts the battery on the VBUS net through diode D1 (F245), and EN's
  100 kΩ pull-up goes to VBUS (F207). The VBUS note, the EN note and the 3.3 V watch-out say so.
- **The battery divider resistors and diode D1 are not drawn.** The shape library has no resistor
  shape, and the pilot leaves its power-path diode out; D9's warning and the battery socket's text
  describe the divider, and the VBUS note the diode.
- **CircuitPython.** The pin intro gives the `board.` names (recipe decisions) and, next to them,
  Adafruit's own caution that the M0 lacks room for CircuitPython programs (F303; research conflict
  11), so CircuitPython is not presented as recommended (notesForBuilder 6).
- **Conflicts on the page:** twelve of the research file's thirteen. Research conflict 12 (the
  Express model's regulator taken as a different part) is superseded by conflict 13 since fix round
  2 and is not on the page. Conflict 13 is the page's "Regulator part number" entry.
- **Regulator part number.** The page gives none (`partNumber` is left out). The revision C
  schematic and board file say SPX3819-3.3 (F252, F253); Adafruit's full-size photo of the board
  sold now shows the marking G3P (F313), which Diodes Incorporated's datasheet gives for the
  AP2112K-3.3 (F314), the regulator family the Feather M0 Express has in the same place (F284).
  README rule 3 ranks the schematic of the revision modelled first for part numbers, but no
  schematic of revision D is published, and a three-letter marking code identifies a part only
  indirectly. So the regulator's text, its facts, `modelNote` and the conflict name both, and the
  part's size comes from the Express model.
- **Limits.** Chip limits from DS40001882; board limits from Adafruit (500 mA peak regulator, 100 mA
  charge); "Not specified by Adafruit" for the USB and BAT maximum voltage (research leftOut 2).
  There is no per-pin absolute maximum current (leftOut 1): the drive rows give Table 37-15's output
  currents with strong drive, which Adafruit's core turns on for every OUTPUT (F230), and the normal
  drive values in the notes. The cluster totals and the four clusters of header pins are in the
  drive table and `driveNote` (F225, F226).

## Mirror check

Done on the flat-drawing rules (−x is the top, +z the left) against Adafruit's own pictures as the
research records them: with USB at the top, JP1 is on the left with RESET at the top and GND at the
bottom, and JP3 is on the right with VBAT at the top and SDA at the bottom, as in the PrettyPins
drawing (F45). The battery socket is upper right, opening toward the right edge (the JP3 edge,
F263). Adafruit's power-page photo caption, turned so USB is at the top, puts the JST jack at the
upper right, the regulator and changeover diode below it, and the charger below the reset button
on the left (F256); the board file places `X1`, `U2`, `D1`, `SW1` and `U3` exactly so, and the
full-size top photo shows the G3P regulator at `U2`'s place with D1 on its JP3 side (F313). The red
LED (JP3 side) and CHG LED (JP1 side) sit beside the USB socket (F173, F250). The 3D render and
screenshots were not made here (this build runs no site build); the same check is due on the first
`board:check`.

## Left out

From `research.json` `leftOut`, kept off the page:

- An absolute maximum current for one pin: Microchip gives output currents and cluster totals only.
  The drive table says so in its note.
- Maximum voltage on the USB and BAT pins and the regulator's input range: Adafruit gives none, and
  the recipe does not allow the regulator or MCP73831 datasheets for board limits. The row says "Not
  specified by Adafruit".
- Which regulator the revision D board carries, as a single part number: no Adafruit text names it.
  The revision C files say SPX3819-3.3, and the full-size photo shows the AP2112K-3.3's marking G3P
  (research leftOut 4, now annotated: the photo marking is legible after all). The page names both
  and leaves `partNumber` out (Choices).
- The AP2112 datasheet's own ratings (page 1: "a guaranteed 600mA (min.) continuous load
  current"; not recorded as a research fact): board limits come from Adafruit (recipe decisions),
  so the page keeps Adafruit's 500 mA peak.
- What changed in revision D besides the silkscreen: no Adafruit document says.
- Header pin height and length: the headers come loose and no source dimensions them.
- Which header pins the chip reads at reset: none.
- Licences of the Learn pages, the shop page, the photos and the PrettyPins PDF: none is printed.
- How much of the 3.3V pin's 500 mA is left for your parts after the chip's own draw: not given.
- Arduino's default `analogRead()` resolution on this core: not stated in the files read.
- Board thickness from a source (Estimates 1).

Also left out by this build:

- **I2S pins.** `variant.h` defines I2S SD 9, SCK 1 and FS 0 (F197). Whether they count as default
  bus roles is not settled (research notesForBuilder 7), so no pin carries an I2S bus role. The I2S
  functions stay in each pin's chip functions.
- **Touch.** The chip's touch lines on A0 to A5, AREF and 9 (alsoWorthKnowing 3): no Adafruit code or
  guide offers touch on this board.
- **I2C on other pins.** Pins 11 and 13 can form a second I2C bus, and MISO cannot, though it is on
  Microchip's list of I2C-capable pins (F311, F312). Not on the page: the page gives the default
  buses only.
- **`alsoWorthKnowing` items** with no place in the page layout: A3 as the second ADC reference
  VREFB (it is in A3's functions), the double-click bootloader HEX, the variant's extra entries for
  the same chip pins and its unused RX and TX LED pins, the chip marking's date code, the
  micro-USB ID pad, the schematic's deviceset name, Learn's 10-bit battery example, and the
  SPX3819's own ratings.
- **Parts not drawn:** resistors and capacitors (including the battery divider R3 and R6, and C14 on
  AREF), diode D1, the underside SWD test pads TP1 and TP2 (recipe decisions), the fiducials, logos
  and revision mark.
- **Limits not shown:** storage temperature (−60 to 150 °C, F228), current into a VDD pin and out of
  a GND pin (F224), and injection current (F233).
- **Sources not cited on the page:** `learn-downloads` and `fab-print`'s other dimensions; the fab
  print is cited only for the board size conflict.

## Fix round 1 (2026-11-25)

Changes made for the reviewer's findings; nothing else on the page was changed, and no position,
shape or size moved.

1. `facts` "20 GPIO": sources `shop-page` and `board-file` (was `variant-h`; see Choices).
2. One name per pin in prose: "the 3V pin" is now "the 3.3V pin", "the USB pin" VBUS, "BAT" VBAT
   and "RST" RESET, in watch-outs 1, 3 and 4, the absolute-maximum notes and rows, the recommended
   USB row, the 3.3V drive row, the EN note, and the micro-USB and regulator texts.
3. Terms explained where they first appear: "Wing" in the pin 9 watch-out (Adafruit's name for an
   add-on board, F189), "VDDANA" in the AREF row (the chip's analog supply, 3.3 V here, F18, F235),
   "strong drive" in the first drive row (a pin setting that raises the current a pin can give,
   F229, F230).
4. Hedges removed: the SDA and SCL notes (see Choices) and the charge LED summary ("can flicker",
   F250).
5. D9's warning is one sentence; the Wing sentence stays only in the pin 9 watch-out.
6. `variant`: "PID 2772 as sold now: revision D in Adafruit's photo, with the July 11, 2023
   silkscreen" (F3, F6; research conflict 9 and leftOut 5: no Adafruit text says what revision D
   changed).
7. `modelNote`: positions of the pins, chips, LEDs, reset button and crystal come from the board
   file; the two sockets are placed from the Express model's bodies, as Parts says. "Usually
   soldered pointing down" (see Choices).
8. `shop-page` label: "Adafruit Feather M0 Basic Proto (product 2772)", without the shop subtitle and
   its dash.

## Fix round 2 (2026-11-25)

Changes made for the reviewer's four findings; nothing else on the page was changed.

1. **Regulator** (finding 1, wrong). Opened Adafruit's full-size photo 2772-13 and Diodes
   Incorporated's AP2112 datasheet. The regulator at U2's place is marked "G3P" after a logo, and
   the datasheet gives G3P as the marking ID of the AP2112K-3.3TRG1 (SOT25). On the page:
   `partNumber` removed; the body's second paragraph names the revision C schematic's SPX3819-3.3,
   the photo marking and the AP2112K-3.3, and the Express's AP2112-3.3; facts "Marking" and
   "Revision C schematic" added; the shape is now 3.0 × 3.0 × 1.4 from the Express model's U2 (was
   2.9 × 2.8 × 1.45 from the SPX3819 datasheet), with the same centre and rot; a "Regulator part
   number" conflict added; `modelNote`'s sentence on the regulator rewritten. Sources:
   `spx3819-datasheet` removed from the page (nothing cites it now), `ap2112-datasheet` and
   `shop-photo-top-full` added. The 500 mA peak stays (Adafruit, F182, F237, F238).
2. **SDA and SCL notes** (finding 2, unsupported): rewritten as the reviewer asked (Choices).
3. **Header direction** in `modelNote` (finding 3, unsupported): the pilot's "Solder them pointing
   down to plug the board into a solderless breadboard" (Choices).
4. **Battery socket housing** (finding 4, polish): the shape did not move. Research F316 now
   records the housing solid's box and how it differs from F287's whole component (Parts).

Changes to `research.json` (F1 to F312 untouched):

- Sources added: `shop-photo-top-full` (the 4092 × 3147 photo) and `ap2112-datasheet`.
- Facts added: F313 (photo: U2 marked G3P), F314 (AP2112K-3.3TRG1 marking ID G3P), F315 (Express
  model U2 box), F316 (Express model X1 solids, housing box). None has a `secondPass` entry yet:
  they need the second reader.
- `conflictsBetweenSources`: entry 13 added (regulator part number); entry 12 annotated as
  superseded by it.
- `leftOut` 4 and `notesForBuilder` 12 annotated with a bracketed "Build fix round 2" note; their
  original text is kept.

`npm run board:validate -- feather-m0-basic --dir wip/boards/feather-m0-basic` prints
"feather-m0-basic: OK. pins 30, headers 3, parts 9, shapes 9, sources 29, watch-outs 6, limit rows 18".

## Open for the coordinator

1. **Pin voltage limit.** The page uses 3.9 V (Microchip, −40 to 85 °C chips, the grade in
   Adafruit's photo). README rule 3's "safer value wins" default would give 3.6 V (Microchip's 105 °C
   chapter, Atmel's 2015 datasheet). Research conflict 1 flags this as a recipe gap. Either way 5 V
   is over the limit, and the conflict entry and the limit row's note show both values. If the
   coordinator rules 3.6 V, change the absolute-maximum row, the 3.3 V watch-out and the conflict.
2. **Board thickness.** 1.6 mm labelled (settled rule), or 1.57 mm from the Feather M0 Express
   model (research notesForBuilder 18).
3. **I2S pins** as default bus roles on 0, 1 and 9 (Left out).
4. **Outline as a polygon.** The tool's 32-point outline shows the USB-edge notch; the pilot uses a
   `rounded-rect`. Both pass the validator; the polygon is the truer one.
5. **Regulator part number.** The page leaves `partNumber` out and names both parts. If the
   coordinator rules that the photo's marking settles it, set `partNumber` to "AP2112K-3.3" and keep
   the conflict entry.
6. **Research F313 to F316** need the second reader before the board is final.

## Licences

- Board files (`.brd`, `.sch`) and the PrettyPins PDF's repository: Adafruit Industries, Creative
  Commons Attribution-ShareAlike 3.0 Unported (`license.txt`; README "Creative Commons
  Attribution/Share-Alike, all text above must be included in any redistribution"). Positions and pin
  facts were read from them; nothing was copied.
- Feather M0 Express 3D model: MIT, "Copyright (c) 2016 Adafruit Industries".
- ArduinoCore-samd variant files: LGPL 2.1 or later, copyright Arduino LLC (F300). CircuitPython
  board files: MIT (F301).
- Microchip DS40001882 and Atmel 42181 datasheets: copyright, no open licence (F302). Facts and
  numbers only. SPX3819 datasheet (MaxLinear) and AP2112 datasheet (Diodes Incorporated):
  copyright; one marking code and one absence of marking codes read, nothing copied.
- Learn guide pages, the shop page, the fab print and the shop photos (the full-size 2772-13
  included): no licence printed. Linked and quoted only; the crops made to read the marking stay in
  the scratch folder.
