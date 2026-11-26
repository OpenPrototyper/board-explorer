# Tang Nano 9K: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
what is an estimate, which shapes were chosen and why, the licence status of every file read, and
what was left out. Every fact on the page comes from `research.json` (checked 2026-11-24); no fact
was added from memory, and `research.json` was not changed.

Modelled revision: **PCB 3674**, the newest Sipeed publishes (recipe Boards table; research F3, F4).

Coordinates are millimetres from the centre of the board outline's box, seen from above: `x`
along the header rows (USB-C end negative, HDMI end positive), `z` across them (header J5 side
positive, J6 side negative). Shapes on the top stand on the top face and `h` is their height
above it; the shape with `face: "bottom"` hangs from the bottom face and `h` is its depth below it.

## Vendor files used for the model

None of these files is copied into the repository. Each was downloaded on 2026-11-25 into its own
new folder under `~/.cache/board-explorer-scratch/build/tang-nano-9k/downloads/`, read there, and
only numbers were written down. Each download had the byte size the research file records, and
the iBOM (`2d20ad3d...`) and datasheet (`c7e31250...`) the SHA-256 it records.

| File | Link | What was read | Licence |
|---|---|---|---|
| Interactive BOM of PCB 3674 (title `Tang_nano_9K_3674`, 2026-06-11, 176 footprints, InteractiveHtmlBom v2.12.0) | https://dl.sipeed.com/fileList/TANG/Nano%209K/3_Bit_number_map/Tang_nano_9K_3674-ibom.html | Outline, mounting holes, header pads (pin 1 flag), every part's footprint box, pads, side, value and footprint name | No licence or copyright text for the board data (only third-party library licences in the page). Linked, not copied. |
| 3D model of PCB 3672, `Tang_Nano_9K_3672.step` (85,388,258 bytes, STEP time stamp 2021-12-07) inside `Tang_Nano_9K_3672_step.rar` (RAR5; 7-Zip here cannot open it, extracted with libarchive through `uv run --with libarchive-c`) | https://dl.sipeed.com/fileList/TANG/Nano%209K/5_3D_file/Tang_Nano_9K_3672_step.rar | Body size of each modelled part, and the height of the DC-DC converter U23 (see "How positions were read" for why positions were not taken from it) | No licence text. Linked, not copied. |
| Pin map `clip_image010.webp` (720 × 652) | https://wiki.sipeed.com/hardware/zh/tang/Tang-Nano-9K/assets/clip_image010.webp | Mirror check; the FPGA's, BL702's and TMI7003C's pin-1 dots; which way the two FPC connectors open | Wiki text is MIT (`sipeed_wiki` `LICENSE`, research F163); the image carries no licence. Linked, not copied. |
| Board photo `9K.png` | https://wiki.sipeed.com/hardware/assets/Tang/Nano-9K/9K.png | Bare header holes, colours | As above. |
| Datasheet V1.0 | https://dl.sipeed.com/fileList/TANG/Nano%209K/1_Specification/Sipeed_Tang_nano_9K_Datasheet_ENV1.0.pdf | PDF page 4 photos: bare holes, black mask, gold pads, white print; the microSD slot on the underside at the USB end with its mouth toward that end; the HDMI socket standing past the board's end | "Copyrights © 2021 Sipeed Limited. All rights reserved." (F162). Numbers only. |

Other licences, from `research.json` (F162 to F165, leftOut 12): Sipeed's schematics, iBOMs,
drawing, DXF and STEP carry no licence or copyright text; the example repository has no licence
file and its `.cst` headers carry a Gowin copyright line; Gowin's DS117 is "All Rights Reserved".

## How positions were read

```
python3 -I tools/positions/ibom.py Tang_nano_9K_3674-ibom.html --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py Tang_Nano_9K_3672.step --top left
```

`--top left`: in the iBOM's view the USB-C socket J1 is at the left (low x) end, and the recipe
puts the USB end at the top of the flat drawing (recipe Geometry; research note 12).

**ibom.py** exits 0: size 70.044 × 26.024 mm, holes H2 (32.392, 10.448) and H1 (32.392, −10.392),
d 2.2. Warnings: "676 pads have no name in this page; they are numbered in the page's order, and
"pin1": true marks the pad iBOM shows as pin 1" and "silk: 58 silkscreen items are drawn strokes
(svgpath), so no text can be read". So the tool's header pad names are page order, not pin
numbers (its pad "2" is the tenth hole). The header origins are the pads the iBOM flags as pin 1,
both at x −32.492, and every one of the 24 pads in each row sits at −32.492 + k × 2.54 mm
(k = 0 to 23, largest error below 10⁻¹⁴ mm), ending at +25.928.

**step.py does not read this model correctly** (research note 24, confirmed here). It exits 0
but warns "board: solid 'J3_User Library-112J-TXAR-R_C_1-1_0000615690ad#9', 1.900 thick; its box
is taken as the outline's box", prints size 14.65 × 16.1 and no holes. The model's board body
`Pcb_50f9` holds no solid, so the tool takes the microSD slot's shell, the largest solid, as the
board. Every x and z it prints is then measured from the microSD slot's centre, and every height
from that shell's top face, 1.54 mm above the board's top face. The tool has no option to name
the board solid, so it was not worked around (README rule 6): **no position on the page comes
from step.py.** What was taken from it is frame-free: each solid's own size along x and z (the
axes are right, since `--top left` puts J5 at +z and J6 at −z exactly as ibom.py does) and, for
U23 only, the solid's own thickness (its top minus its base, 2.29 − 1.54 = 0.75 mm; the base of
every part that sits on the board reads 1.54). Every other height is research F151 and F152,
which the researcher read against the board's top face, and the step.py tops minus 1.54 agree
with all of them.

**Which centre was used.** Every part's centre is the centre of its footprint box as ibom.py
prints it. For the chips, LEDs, crystal and buttons this is the body centre, because the pads
sit evenly round the body: a scratch script (`scripts/padinfo.py` in the build scratch folder)
that imports the tool's own decoder (`ibom.load_pcbdata`, `ibom.corners`) and frame
(`frame.Frame` with `--top left`, built as `ibom.py` builds it, so no axis was turned by hand)
gives pad-extent centres equal to the tool's centres, except U5 (the FPGA, pad centre x −8.157
against −8.357; its footprint box carries a 0.4 mm extra on one side) and U3 (the flash, 6.345
against 6.470). Both differences are 0.2 mm or less and were left as the tool printed them. The
recipe's anchor for U5, (−8.16, +0.36), is the pad centre.

For the sockets the footprint box is not the body. The 3D model's solids, compared with the same
chips in both tools, sit at one constant offset from the iBOM frame (27.897, −0.032 mm, the same
for U30, U23, U24, U11, U16, U3, LED1, LED6 and D25 to 0.001 mm), so the 3D bodies' places can
be compared with the footprint centres. **For information only, not used on the page:**

| Part | Footprint centre (used) | 3D body centre | Difference |
|---|---|---|---|
| HDMI J7 | 29.642, −0.032 | 31.637, −0.011 | body 2.0 mm further toward the HDMI end |
| RGB LCD connector J4 | 9.928, 7.435 | 9.928, 6.494 | body 0.94 mm further from the J5 edge |
| microSD J3 (bottom) | −27.041, −0.043 | −27.897, 0.032 | body 0.86 mm further toward the USB end |
| SPI LCD connector P2 | 14.156, −0.018 | 13.714, −0.020 | body 0.44 mm further toward the USB end |
| USB-C J1 | −32.097, −0.018 | −32.432, −0.018 | body 0.34 mm further toward the USB end |
| Buttons S1, S2 | −31.411, −8.189 and 8.016 | −31.485, −8.180 and 8.025 | 0.07 mm |

So the HDMI socket is drawn overhanging the board's end by 0.40 mm where the 3D model (research
F152) and Sipeed's pin map and photos show about 2.4 mm. This is reported to the coordinator.

**Pin-1 corners of the chips.** The same scratch script prints the pad the iBOM flags as pin 1,
relative to the pad centre, in site axes: U5 (−4.90, −4.20), U30 (−1.95, −1.40), U23 (+0.80,
−1.45), U3 (+2.76, +1.91), U24 (−0.95, +1.10). Each chip's `rot` puts the shape's pin-1 mark (the
−x, +z corner at rot 0) at that corner: U5 rot 90, U30 rot 90, U23 rot 180, U3 rot 270, U24 rot 0.
Sipeed's pin map shows the FPGA's dot at its top right, which is (−x, −z) on the drawing, and the
BL702's dot at its top right and the TMI7003C's at its bottom right: all three agree with the
iBOM.

**Mirror check** (against Sipeed's pin map, a top view with USB at the top): J5, starting with
pin 38, is the left column and J6, starting with 63, the right; on the page J5 is at +z (the
drawing's left) and J6 at −z, both with pin 1 at the USB end. Button S2 is top left and S1 top
right in the picture; on the page S2 is at z +8.016 and S1 at −8.189. USB-C is at the top (−x),
HDMI and both mounting holes at the bottom (+x). The six LEDs run across the board above the FPGA,
with the debugger LED D25 and the BL702's crystal to their left, as in the iBOM. The 40-pin FPC
connector is on the J5 side. All match. `npm run board:check` was not run (it builds the site), so
the rendered screenshots still need the usual look.

**Header cross-check.** A scratch script (`scripts/check.py`) compares every one of the 48
positions in `board.json` with `research.json`: FPGA pin, IO name, bank voltage and on-board
connection from the schematic facts (F27 to F74), the underside print (F79, F80) and the pin map
(F76, F77). It reports no difference, and it does report each of four errors planted in a copy
to test it.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 70.0 × 26.0 mm | Datasheet V1.0, dimension drawing (F23, F147); coordinator answer 3. iBOM edges 70.044 × 26.024 | Printed dimension |
| Thickness | 1.6 mm | Research F24: the PCB body in the 3672 3D model is 1.59 mm | From the maker's file, not an estimate |
| Corner radius | 2.54 mm | iBOM edge arcs, r = 2.540 (F144) | ±0.01 mm |
| J5 pin 1 | x −32.492, z +11.412 | iBOM pad flagged pin 1 | ±0.01 mm |
| J6 pin 1 | x −32.492, z −11.448 | iBOM pad flagged pin 1 | ±0.01 mm |
| Header pitch, rows | 2.54 mm; rows 22.86 mm apart | iBOM pads (F145) | Exact |
| Mounting holes | (32.392, ±10.4), d 2.2 mm | ibom.py holes; drill 2.2 (F146), drawing Ø 2.2 (F147) | ±0.01 mm |

The tool's frame is centred on the edge segments' box (70.044 × 26.024), and `size` is the
coordinator's 70.0 × 26.0, so the drawn edges sit 0.022 mm and 0.012 mm inside the iBOM's. The
rows sit 0.018 mm off the board's centre line (+11.412 and −11.448); the data keeps the tool's
values. Header style is `holes`: Sipeed's photos show bare holes (F154, F155; recipe decision).
Appearance: black mask, white print, gold pads, from Sipeed's photos (research note 21).

## Parts

Centres are (x, z), all from ibom.py. Sizes are w along x and d along z before turning, then h.
"3D" is the 3672 STEP; "F151" and "F152" are research facts read from it.

| Part id | Designator | Shape | Centre | w × d × h | Size and height from | How sure |
|---|---|---|---|---|---|---|
| `fpga` | U5 GW1NR-9 QN88P, QFN-88 10 × 10 | `chip`, rot 90 | −8.357, 0.363 | 10.0 × 10.0 × 0.9 | Size from the footprint name `QFN-88_EP_10x10` (F6); pad area 10.4 × 10.4. **Height 0.9 mm is an estimate**: the 3D model has no FPGA solid | Position ±0.2 mm; height estimate |
| `debugger` | U30 BL702C_A0-Q2I, QFN-32 4 × 4 | `chip`, rot 90 | −22.332, 5.189 | 4.0 × 4.0 × 0.92 | 3D solid; height F151. The value changed from BL702S in 3672, the footprint did not (F160) | ±0.05 mm |
| `usb-c` | J1 | `usb-c`, rot 180, overhang | −32.097, −0.018 | 7.58 × 8.94 × 3.25 | 3D solid; height F151 (the shell also reaches 1.10 mm below the top face). Opening at −x (the USB end); ibom.py's `asSocket` gives the same rot | Footprint centre, 0.34 mm from the body (table above) |
| `hdmi` | J7 HDMI-A-19P | `hdmi`, rot 0, overhang | 29.642, −0.032 | 11.55 × 15.0 × 6.23 | 3D shell solid `1020` (the model's HDMI is a loose shape outside the board assembly, F152); height F152. Opening at +x: the 19 signal pads sit at its −x end (x 26.292) | Footprint centre, 2.0 mm from the body (table above) |
| `rgb-lcd` | J4 FPC-40-0.5mm | `fpc`, rot 90 | 9.928, 7.435 | 5.9 × 23.5 × 2.06 | 3D solid (23.5 along x, 5.9 along z, written turned); height F151 | Footprint centre, 0.94 mm from the body |
| `spi-lcd` | P2 FPC-0.5-8P-1.14inch | `fpc`, rot 0 | 14.156, −0.018 | 3.8 × 6.0 × 1.11 | 3D solid; height F151 | Footprint centre, 0.44 mm from the body |
| `microsd` | J3 TF_CARD, bottom | `microsd`, bottom, rot 180 | −27.041, −0.043 | 14.65 × 16.1 × 1.85 | 3D shell solid `#9` (the one step.py took for the board), from 3.44 to 1.54 mm below the top face; depth below the bottom face 1.85 (F151) | Footprint centre, 0.86 mm from the body |
| `flash` | U3 PUYA P25Q32U, WSON-8 6 × 5 | `chip`, rot 270 | 6.470, −7.184 | 5.0 × 6.0 × 0.70 | 3D body solid `#10` (6.0 along x, 5.0 along z, written turned); height F151 | Position ±0.15 mm |
| `leds` | LED1 to LED6, orange 0603 | 6 × `led` | x −16.201 (LED1 to 4), −16.210 (LED5, 6); z −3.387, −1.863, −0.339, 1.210, 2.753, 4.230 | 1.6 × 0.8 × 0.60 | 3D body solids (1.6 × 0.8); height F151 (the lens tops out at 0.60, the body at 0.31) | ±0.05 mm |
| `debugger-led` | D25, orange 0603 | `led` | −15.890, 8.944 | 1.6 × 0.8 × 0.60 | As the LEDs | ±0.05 mm |
| `button-s1` | S1 Key_3x4 | `button` | −31.411, −8.189 | 4.6 × 3.2 × 2.50 | 3D solid `43472` (3672's S3 at the same place); height F151. **Size is an estimate for 3674**: the button footprint changed between 3672 and 3674 (F160) | Position ±0.1 mm; size estimate |
| `button-s2` | S2 Key_3x4 | `button` | −31.411, 8.016 | 4.6 × 3.2 × 2.50 | 3D solid `43472001` (3672's S2); as S1 | Position ±0.1 mm; size estimate |
| `oscillator` | U16 27MHz, Crystal_SMD_3225 | `crystal-smd` | 2.542, 0.718 | 3.2 × 2.5 × 0.64 | 3D solid (3.2 × 2.501); height F151 | ±0.05 mm |
| `dc-dc` | U23 TMI7003C, QFN-20 3 × 3 | `chip`, rot 180 | −19.741, −5.275 | 3.02 × 3.02 × 0.75 | 3D solid; **height 0.75 mm read from the solid's own thickness**, not in F151 | ±0.05 mm |
| `core-regulator` | U24 ME6211C12, SOT-23-5 | `chip-soic`, rot 0 | 7.784, −2.761 | 2.9 × 2.8 × 1.55 | 3D solid (2.9 body length along x, 2.8 across the legs along z); height F151 | ±0.05 mm |

Mounting holes H1 and H2 are board `holes`, not parts.

Not modelled: the LCD backlight driver U11 (LP3320, SOT-23-6), the BL702's 32 MHz crystal U31,
the HDMI protection chips U1 and U2, the 0 Ω link IC3, inductors, ferrite beads, diodes,
resistors and capacitors. No watch-out mentions them. U11 (the RGB LCD connector's backlight
driver), U1 and U2 (the HDMI socket's protection chips) and IC3 (the USB-C socket's 0 Ω link)
are described in those parts' text without being drawn.

## Estimates and judgement calls

No pin position is estimated: both header origins come straight from the iBOM's pin 1 pads, and
every other pad was checked against them.

Estimates, each labelled in the parts table:

- **FPGA height, 0.9 mm: estimate.** The 3D model has no solid at U5's place, and the research
  file has no package drawing for the QN88P. 0.9 mm is a usual QFN height, not a sourced number.
- **FPGA body, 10.0 × 10.0 mm: from the footprint name** (`QFN-88_EP_10x10_Pitch0.4mm`, F6), not
  measured from a body.
- **Button bodies, 4.6 × 3.2 mm: estimate for 3674.** Measured from the 3672 model, whose button
  footprint (KEY4_3X4, turned 90°) differs from 3674's (Button_3x4_white_smd), so the recipe's
  rule (3672 files only for heights and for unchanged parts) allows the 2.50 mm height but not
  the size. The 3674 pad area is 5.3 × 2.8 mm.

Judgement calls:

- **Socket centres are footprint centres**, not body centres (README section 4 allows either, and
  says to name which). The 3D bodies could only be placed by shifting step.py's output, which is
  the work-around rule 6 forbids. See the table in "How positions were read".
- **Which way the FPC connectors open.** For J4, ibom.py's `asSocket` (nearest edge +z, rot 90)
  agrees with the pads (the 40 contact pads on the −z side, the two mounting pads at z +8.263) and
  with Sipeed's pin map and photo, where the connector's wide actuator faces the J5 header. For
  P2, ibom.py's `asSocket` says rot 270 because −z is its nearest edge, but P2 sits mid-board; its
  8 contact pads are on its −x side (x 12.869) and its mounting pads on the +x side, and the pin
  map shows the contacts and the printed "1 ... 8" toward the USB end and the body toward the
  HDMI end, so the cable enters from +x: rot 0.
- **microSD rot 180**: its contact pads are at its +x end (x −20.522) and its two locating holes
  at the −x end, and the datasheet's underside photo shows the slot's mouth at the USB end.
- **Chip turns** come from the iBOM's pin-1 pads (see above). As on the 20K, the shape convention
  then runs each chip's printed text along whatever axis follows from that corner.
- **Board thickness** 1.6 mm per research F24, which rounds the model's 1.59 mm.
- **Plain-word explanations of terms.** FPGA, LUT4, flip-flop, PLL, JTAG, SPI, SRAM, pull-up,
  level shifter, differential pair and ESD are explained in a few general words where each first
  appears. These state no fact about this board; the sentence's own facts carry its citation.

## Shapes: what was chosen and why

No part uses `box`.

- **`chip`** for the QFN and WSON parts (U5, U30, U23, U3), as the recipe's table says. The
  recipe lists U23 under "other power chips, only if a part text or watch-out needs them": the
  3V3 pin's note and the DC-DC part text do, and research note 20 lists it.
- **`chip-soic`** for U24, a SOT-23-5, as the recipe's table says. Its pads lie in two rows along
  z, so rot 0 puts the shape's legs on the ±z sides.
- **`crystal-smd`** for the 27 MHz oscillator U16.
- **`usb-c`, `hdmi`, `fpc` (twice), `microsd`, `button`, `led`** for J1, J7, J4 and P2, J3, S1
  and S2, the LEDs, as the recipe's table says.
- **The LCD backlight driver U11 is not drawn.** The research file found it is a SOT-23-6
  (footprint `SOT-23-6-m`), not a QFN as the recipe's table says. The shape convention draws a
  `chip-soic` under 4 mm long with 3 or 5 legs, so it would be drawn with the wrong leg count (the
  20K build reported the same for its LP3320). No page text needs it drawn: on this board the
  FPGA cannot switch it (R24 not fitted), and the RGB LCD part names it in words.

## Pin names, printed numbers and code

- `name` is the FPGA IO name as Sipeed's pin map and Gowin's pin list give it (IOB31B and so on);
  the two agree at every position (F76, F77, F82, F83). Power pins use the map's 5V, 3V3 and GND.
- `printed` is the number on the board's underside (F79, F80, iBOM bottom silkscreen). It equals
  `code` everywhere.
- `code` is the FPGA package pin number from the schematic's header nets, the number used in
  `IO_LOC`. The schematic, the pin map and the underside print agree at all 48 positions (research
  note 3), so no position needs the recipe's "Sipeed's documents disagree" sentence.
- Pins are numbered from the USB end: the iBOM flags the pad there as pin 1 on both rows (F75).
- No bus roles and no tags: the recipe says an FPGA has no default bus pins, and Sipeed lists no
  analog inputs (research note 10, leftOut 8).
- `functions` holds Sipeed's on-board labels from the pin map (TF_CS, RGB_B7, SPILCD_MO, RGB_BL,
  HDMI_D2P ...) and Gowin's dual-purpose names (GCLKT_4, GCLKC_4, GCLKC_3, RPLL_T_in, DOUT/WE_N,
  DIN/CLKHOLD_N, SSPI_CS_N/D0, SO/D1, FASTRD_N/D3; F82, F83). The five configuration pins 53 to
  57 carry a note, not a warning (research note 7). GCLKT_4 and the two GCLKC pins carry Gowin's
  definition (F179).
- Careful warnings (research note 6): every pin wired to the microSD slot, the RGB LCD connector,
  the SPI LCD connector or HDMI says what it is wired to; the eight bank 3 pins (J6 positions 2 to
  9) carry the 1.8 V warning. The free pins (25 to 30, 79 to 85) carry the note "Free"; pin 86's
  note says its backlight link is not fitted.
- `sharedWith` is set on every pin a part lists, the power pins included: 5V with the USB-C socket,
  3V3 with the DC-DC converter. Pin 86 shares with nothing (R24 not fitted).
- Buttons S1 and S2 are tied to no pin (coordinator rule for buttons whose wiring the documents
  disagree on; research note 1). Their text gives pins 3 and 4 and the disagreement.

## Left out

Facts the page would want that no source gives, so they are not on the page (research leftOut):

- Current per I/O pin, total current per bank, current available from the 3V3 and 5V pins, and
  a total current budget: not specified by Sipeed or Gowin. The limits rows say so.
- An absolute maximum voltage on an I/O pin itself: DS117 Table 4-1 has no such row, and Sipeed
  never writes "not 5 V tolerant". The page gives the VCCO limit, the 3.6 V input-high maximum,
  Sipeed's 1.8 V marking and Sipeed's damage warning instead, and the limits row says "Not
  specified".
- Whether the board may be powered through the 5V pin: Sipeed does not say. The page says so.
- Which printed button is FPGA pin 3 and which is pin 4: Sipeed's documents disagree.
- The I/O standard Sipeed sets for bank 3: none of its constraint files sets one. The page names
  LVCMOS18 from Gowin's table and says Sipeed's examples set none.
- What PCB 3674 changed: Sipeed does not say. `modelNote` gives only what comparing the files shows.
- Whether loose header strips come in the box: not stated on any Sipeed page opened.
- Wireless: Sipeed lists none for this board (the BL702 has an antenna pin, but Sipeed publishes
  no BL702 datasheet here and mentions no radio), so `filters.wireless` is empty.
- The `breadboard` shape filter: no Sipeed document says the board fits a breadboard.
- The FPGA's package height, and every chip datasheet's body size (BL702, P25Q32U, TMI7003C,
  LP3320, ME6211C12): not in Sipeed's 9K folders (leftOut 13).
- What the XL, YD and XR lines of the 40-pin connector do: the page names them as the schematic
  names them (research conflict 7's reading of them as touch lines has no quote saying so).
- What RPLL_T_in, DOUT, SSPI and the other dual-purpose functions do beyond Gowin's one-line
  definitions: the page names them without explaining them, except GCLKT and GCLKC (F179).
- Not used on the page though sourced: the QN88P package's missing DONE pin and MODE2 (alsoWorth
  1, 3), ESD ratings, hot-socket leakage, the FPGA's 608 Kbit user flash, the LCD backlight
  current resistor, the SPI LCD supply diode, the ESD diodes on the microSD and button lines,
  Sipeed's 3672 designator drawings, the LED example's start pattern, and Sipeed's general
  handling advice. All are in `research.json`.

## Conflicts not shown on the page

The page's 14 entries cover 14 of the research file's 17 conflicts. Not shown, because they touch
nothing on the page: entry 10, the 3672 parts list against the 3672 schematic (R3, the BL702
suffix, button names); entry 11, the 3672 schematic's duplicate PIN87 label (pin 87 is not on the
header); entry 16, the datasheet's copied "camera" text. Entry 3 also notes that the coordinator's
reason for 70.0 × 26.0 (the edge line's width) explains only 0.05 mm of the iBOM's extra size; the
page still uses 70.0 × 26.0 as answered.

## Notes for the coordinator

1. **step.py cannot read this model's frame**: the board body `Pcb_50f9` has no solid, so the tool
   takes the microSD shell for the board. A way to name the board solid (or to use the `Pcb`
   component's box) would let the socket bodies be placed from the 3D model. Until then the HDMI
   socket is drawn 2.0 mm short of where the model and Sipeed's photos put it (0.40 mm overhang
   instead of about 2.4 mm), and the other sockets 0.3 to 0.9 mm off (table above). If the tool is
   fixed, only the five socket centres change.
2. **The recipe's 9K notes have three errors** the research file corrects and the page follows:
   "Pin 4, button S2" (the documents disagree; no pin is tied to either button), "pins 79 to 88 on
   the header" (only 79 to 86 are; 87 and 88 are MODE pins), and "constraints there use LVCMOS18"
   (no Sipeed file sets it). The research file also notes the recipe swaps revision rows 6201 and
   6202 (F156).
3. **A press test would settle the buttons**: with Sipeed's LED example (reset on pin 4) loaded,
   the button that restarts the pattern is pin 4.
