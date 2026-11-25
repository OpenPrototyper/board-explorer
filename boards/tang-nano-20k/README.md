# Tang Nano 20K: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
what is an estimate, which shapes were chosen and why, the licence status of every file read, and
what was left out. Everything on the page comes from `research.json` (checked 2026-11-24); no fact
was added from memory. Fix round 2 appended two geometry facts to `research.json`, F177 (iBOM:
where the microSD slot sits) and F178 (3D model: which way it opens), read with the tools and
scripts named below; no existing fact was changed.

Modelled revision: **v3921** (v3922 shares its schematic), per the sipeed-tang recipe's answer 1.

Coordinates are millimetres from the centre of the board outline's box, seen from above: `x`
along the header rows (USB-C end negative, HDMI end positive), `z` across them (header J6 side
positive, J5 side negative). Shapes on the top stand on the top face and `h` is their height
above it; shapes with `face: "bottom"` hang from the bottom face and `h` is their depth below it.

## Vendor files used for the model

None of these files is copied into the repository. Each was downloaded into its own new folder
under the scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Interactive BOM of v3921 (title `Tang_Nano_20K_3921`, 2023-03-27, 231 footprints, InteractiveHtmlBom v2.4.1) | https://dl.sipeed.com/fileList/TANG/Nano_20K/3_Bit_number_map/v3921/Tang_Nano_20K_3921_ibom.html | Outline, header pads (pin 1 flag), every part's pad area, side, value and footprint | No licence or copyright text for the board data (only third-party library licences in the page). Treated as all rights reserved: linked, not copied. |
| 3D model of v3921, `Tang_Nano_20K_3921.step` inside `Tang_Nano_20K_3921_Step.7z` (KiCad export, 2023-06-21) | https://dl.sipeed.com/fileList/TANG/Nano_20K/5_3D_file/v3921/Tang_Nano_20K_3921_Step.7z | Board thickness, body size and height of every modelled part, body centres of the sockets; two cross-sections (FPC and microSD) to find which way each opens (the microSD one is research F178) | No licence text. Linked, not copied. |
| Pin diagram `tang_nano_20k_pinlabel.png` | https://wiki.sipeed.com/hardware/zh/tang/tang-nano-20k/assets/nano_20k/tang_nano_20k_pinlabel.png | Mirror check (USB at top, J6 left, S1 left, S2 right); the FPGA's pin-1 dot at its top left, which agrees with the iBOM | Wiki text is MIT (`sipeed_wiki` `LICENSE`); the image itself carries no licence. Linked, not copied. |
| Datasheet V1.3 | https://dl.sipeed.com/fileList/TANG/Nano_20K/1_Datasheet/Sipeed%20Tang%20nano%2020K%20Datasheet%20V1.3-en_US.pdf | PDF page 5 photos of a v3921 board: microSD slot at the USB end on the underside, board colour, gold pads. PDF page 7 pinout, rendered in fix round 2: it lists LCD_HS IOB6A 25 and then LCD_VS IOB6B 26 down J6, like the schematic (research conflict 1) | "Copyrights © 2018-2023 Sipeed Co, Ltd. All rights reserved." Numbers only. |

The dimension drawing and DXF were not re-read for this file: `research.json` already records
their numbers (F149, F151), and they agree with the iBOM (see Board).

Other licences, from `research.json`: Sipeed's schematics, assembly drawings and drawings carry no
licence text; the example repository has no root licence (only `nestang/` is GPL v3) and its
`.cst` headers carry a Gowin copyright line; Gowin's DS226 is "All Rights Reserved"; the LiteX
board file is BSD-2-Clause and is used only in a "Where sources disagree" entry. The chip
datasheets in Sipeed's `6_Chip_manual` folder (BL616, MAX98357, MS5351M, XT25F64F) were read
for numbers only and linked.

## How positions were read

```
python3 -I tools/positions/ibom.py Tang_Nano_20K_3921_ibom.html --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py Tang_Nano_20K_3921.step --top left
```

`--top left`: in the iBOM's front view and in the STEP's top view the USB-C socket J1 is at the
left (low x) edge, and the recipe puts the USB end at the top of the flat drawing. Both tools
print the same outline box (54.042 × 22.554 mm) and agree on every chip centre to within 0.05 mm,
which also checks that the 3D model is placed like the board file.

Tool warnings: ibom.py "966 pads have no name in this page; they are numbered in the page's
order, and "pin1": true marks the pad iBOM shows as pin 1" and "234 silkscreen items are drawn
strokes, so no text can be read". So header pad numbers 2 to 20 in the tool output are page order,
not pin numbers; the header origin is the pad the iBOM flags as pin 1, and the rest follow at
2.54 mm (the 20 pads span exactly 19 × 2.54 mm). step.py: "board: solid '207', 1.600 thick; its
box is taken as the outline's box". The STEP file labels solids with numbers, not designators,
so each solid was matched to its iBOM footprint by position (all matches within 0.05 mm, except
the sockets, whose pad areas are not their bodies).

**Pin-1 corners of the chips.** `ibom.py` keeps only through-hole and edge pads, so it does not
print a chip's pin-1 pad. A scratch script (`scripts/pin1.py` in the build scratch folder) imports
the tool's own decoder (`ibom.load_pcbdata`, `ibom.corners`) and frame (`frame.Frame` with
`--top left`), so no axis was turned by hand, and prints the pad the iBOM flags as pin 1 relative
to the footprint centre, in site axes: IC1 (−4.20, +5.03), U5 (−2.44, −1.80), U2 (+2.90, +1.91),
IC3 (−0.40, +0.39). Each chip's `rot` puts the shape's pin-1 mark (the −x, +z corner at rot 0) at
that corner: IC1 rot 0, U5 rot 90, U2 rot 270, IC3 rot 0.

**Which centre was used.** Body centres come from the 3D model's bounding boxes, because the
iBOM gives pad areas, not bodies. For chips, LEDs, crystals and buttons the two agree to within
0.05 mm. For the sockets they differ: USB-C body x −24.86 (pad area −24.53), HDMI body x 23.59
(pad area 21.70), microSD body x −20.42 (pad area −22.47), LCD connector body z 5.64 (pad area
5.12). Parts with no 3D model (speaker pads, test points) use the iBOM pad positions.

**Mirror check** (against Sipeed's pin diagram, a top view with USB at the top): J6 pin 1
(FPGA 73) is at x −24.414, z +10.152, the top left; J5 pin 1 (5V) is at the top right; USB-C is
at the top; S1 is on the J6 side and S2 on the J5 side; the six LEDs run down the J6 side; the
LCD connector is on the J6 side and its opening faces the J6 edge; the speaker pads are right of
the FPGA. All match the picture. `npm run board:check` was not run (it builds the site), so the
rendered screenshots still need the usual look.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 54.04 × 22.55 mm | Wiki, datasheet V1.3 p. 8, dimension drawing; iBOM edges 54.042 × 22.554 | Printed dimension |
| Thickness | 1.6 mm | PCB solid in the v3921 3D model (F25) | From the maker's file, not an estimate |
| Corner radius | 2.54 mm | iBOM edge arcs, r = 2.540; DXF arcs agree (F150, F151) | ±0.01 mm |
| Mounting holes | none | No hole footprint and no circle on the edge layer (F153) | Certain |
| J6 pin 1 | x −24.414, z +10.152 | iBOM pad flagged pin 1 | ±0.01 mm |
| J5 pin 1 | x −24.414, z −10.168 | iBOM pad flagged pin 1 | ±0.01 mm |
| Header pitch, rows | 2.54 mm; rows 20.32 mm apart | iBOM pads; dimension drawing (F149, F152) | Exact |

The rows sit 0.008 mm off the board's centre line (+10.152 and −10.168); the data keeps the
tool's values. Header style is `holes`: Sipeed's photos show bare holes and the iBOM leaves J5
and J6 out of its parts list (recipe decision), so the 3D model's pin strips were ignored.
Appearance: black mask, light silk, gold pads, from Sipeed's photos (pin diagram, datasheet V1.3).

## Parts

Centres are (x, z). Sizes are w along x and d along z before turning, then h. "3D" is the v3921
STEP via `step.py`; "iBOM" is `ibom.py`.

| Part id | Designator | Shape | Centre | w × d × h | How obtained | How sure |
|---|---|---|---|---|---|---|
| `fpga` | IC1 GW2AR-LV18-QN88C8/I7 | `chip`, rot 0 | −13.41, −0.88 | 10.31 × 10.31 × 1.41 | 3D box; iBOM pad centre agrees. rot 0 puts the pin-1 mark at −x, +z, where the iBOM's pin-1 pad is | ±0.05 mm |
| `debugger` | U5 BL616C-50-Q2I-QFN40 | `chip`, rot 90 | −2.70, −0.47 | 5.0 × 5.0 × 0.82 | 3D box. rot 90 puts the pin-1 mark at −x, −z, where the iBOM's pin-1 pad is | ±0.05 mm |
| `debugger` | Y2 40 MHz | `crystal-smd` | −0.04, −4.85 | 2.0 × 1.6 × 0.45 | 3D box | ±0.05 mm |
| `usb-c` | J1 | `usb-c`, rot 180, overhang | −24.86, −0.03 | 7.58 × 8.94 × 3.3 | 3D body box; front lip at x −28.65, 1.63 mm past the board end. h is the top of the body above the top face; the model's body also reaches 1.05 mm below the top face | Position ±0.05 mm; h see Estimates |
| `hdmi` | J3 | `hdmi`, rot 0, overhang | 23.59, −0.01 | 11.55 × 15.0 × 6.58 | 3D shell solid (the one with the tallest top); it reaches x 29.37, 2.35 mm past the board end. The signal-pin solids behind it, to x 17.49, are not part of the body | ±0.1 mm |
| `lcd-connector` | J2 FPC-40-0.5mm | `fpc`, rot 90 | 4.17, 5.64 | 5.9 × 23.5 × 2.11 | 3D box. A cross-section of the solid shows the cable slot on its J6 (+z) side, so the opening faces +z; the iBOM tool's `asSocket` gives the same rot | ±0.05 mm |
| `microsd` | J7 | `microsd`, bottom, rot 180 | −20.42, 1.17 | 11.4 × 11.95 × 1.45 | 3D body solid: the one `step.py` reports as solid '97' (from 2.49 mm to 1.04 mm below the top face), the only solid in the slot's place. Research F156 gives 12.05 × 12.68 mm for the Molex 104031-0811 model as a whole; a scan of the model's faces (`scripts/sdfaces.py` in the build scratch folder) finds small pieces outside the body solid, at its HDMI-side end and along one long side, which account for part of that difference; the rest was not traced. The body solid is drawn, as the HDMI socket's shell solid is. A cross-section of the solid (`scripts/sdslot.py`, research F178) shows its only opening at the USB (−x) end, so rot 180; the iBOM puts J7 on the bottom at the USB end (F177), and the datasheet photo agrees. h see Estimates | Position ±0.1 mm |
| `flash` | U2 "64Mbit Flash", DFN-8 6 × 5 | `chip`, rot 270 | 5.92, −0.13 | 4.9 × 6.0 × 1.15 | 3D box (6.0 along x, 4.9 along z), written turned: rot 270 puts the pin-1 mark at +x, +z, where the iBOM's pin-1 pad is | ±0.05 mm |
| `leds` | LED0 to LED5, orange 0603 | 6 × `led` | x −17.37, −15.91, −14.44, −12.96, −11.50, −10.04; z 7.64 to 7.65 | 0.8 × 1.6 × 0.65 | 3D boxes; iBOM agrees | ±0.05 mm |
| `rgb-led` | U1 WS2812B-2020 | `led-rgb` | 11.34, −4.99 | 2.0 × 2.2 × 0.89 | 3D box (body with leads) | ±0.05 mm |
| `button-s1` | S1 Key_3x4 | `button` | −23.83, 7.22 | 4.6 × 3.2 × 2.55 | 3D box | ±0.05 mm |
| `button-s2` | S2 Key_3x4 | `button` | −23.88, −7.19 | 4.6 × 3.2 × 2.55 | 3D box | ±0.05 mm |
| `update-button` | SW4 | `button` | 11.33, −0.46 | 2.9 × 3.9 × 2.05 | 3D body solid (2.9 × 3.9); the legs reach 4.9 mm across z | ±0.05 mm |
| `audio-amp` | IC3 MAX98357AEWL+T | `chip` | −6.64, −4.83 | 1.35 × 1.44 × 0.64 | 3D box | ±0.05 mm |
| `speaker-pads` | J4 pads 1 and 2 | 2 × `pad` | −9.01, −7.60 and −6.81, −7.60 | 1.8 × 1.1 each | iBOM pads (oval, 1.8 × 1.1, slot 1.4 × 0.7); pad 1 (pin 1 flag, AUDIO_OUTP) at the USB end, matching SPEAKER_P on the pin diagram | ±0.01 mm |
| `clock-generator` | U12 MS5351M, MSOP-10 | `chip-soic`, bottom, rot 90 | −10.71, 1.67 | 3.0 × 4.9 × 1.0 | 3D box (4.9 along x is the lead span, so the legs point along x; turned 90 so the shape's leg sides lie along x) | ±0.05 mm |
| `clock-generator` | Y1 25 MHz | `crystal-smd`, bottom | −10.96, −1.48 | 1.6 × 2.0 × 0.45 | 3D box | ±0.05 mm |
| `oscillator` | U3 OSC_27MHz | `crystal-smd`, bottom | −10.75, 7.13 | 2.0 × 1.6 × 0.45 | 3D box | ±0.05 mm |
| `jtag-pads` | TP6 TMS, TP3 TCK, TP5 TDI, TP4 TDO, TP2 GND, TP1 RECONFIG_N | 6 × `pad` | (2.92, −5.43), (4.81, −5.41), (6.84, −5.41), (8.82, −5.41), (−18.95, 6.88), (−18.95, 8.36) | 1.0 × 1.0 each | iBOM pads; designator to signal from the schematic (F141), order checked against the dimension drawing (F142) | ±0.01 mm |
| `dc-dc` | U9 (3.3 V), U10 (1.0 V) MT3520B, SOT-23-5 | 2 × `chip-soic`, bottom, rot 90 | (10.12, −3.99), (10.13, −0.39) | 2.9 × 2.8 × 1.6 | 3D boxes (2.8 lead span along x, 2.9 body length along z) | ±0.05 mm |
| `ldo` | U4 (bank 4), U11 (bank 5) ME6211C33, SOT-23-5 | 2 × `chip-soic`, bottom, rot 90 | (−4.05, −4.02), (−4.95, 6.46) | 2.9 × 2.8 × 1.6 | 3D boxes | ±0.05 mm |
| `backlight-driver` | U6 LP3320, SOT-23-6 | `chip-soic`, bottom, rot 90 | 10.13, 3.21 | 2.9 × 2.8 × 1.6 | 3D box | ±0.05 mm |
| `fuse` | FU1 6V 2A, 0805 | `fuse`, bottom | −22.76, −6.17 | 2.0 × 1.2 × 0.5 | 3D box | ±0.05 mm |

Bottom-side depths are the 3D box's lowest point below the bottom face (for example U9 reaches
3.2 mm below the top face, 1.6 mm below the bottom face). Top-side heights are the box's top
above the top face, so both include the model's 0.05 mm stand-off.

Not modelled: resistors, capacitors, ferrite beads, inductors L1 to L4, ESD parts U7, U8, D2 to
D8, the HDMI level shifter Q1 and diode D1. No watch-out mentions them. The fuse is modelled
because the 5V watch-out and pin note mention it.

## Estimates and judgement calls

No pin position is estimated: both header origins come straight from the iBOM's pin 1 pads.

- **microSD depth, 1.45 mm: uncertain.** 1.45 is the height of the slot's solid in the 3D model.
  The model sits 0.56 mm inside the board, so it reaches only 0.89 mm below the bottom face, which
  cannot be true of a real part. The model is a Molex 104031-0811 while the iBOM footprint is
  `microSD_TF-110_H1.3` (1.3 mm). The page uses the solid's own height.
- **USB-C height, 3.3 mm: from the model, with a caveat.** The body's top is 3.3 mm above the top
  face, and the model's body also reaches 1.05 mm below the top face, so the socket may sit lower
  than drawn.
- **HDMI height, 6.58 mm:** the top of the shell solid; the inner body solid tops out at 6.08 mm.
- **Chip turns.** Every chip's `rot` is set by its pin-1 pad in the iBOM (see "Pin-1 corners of
  the chips"), not by the direction of its printed marking. For the FPGA this agrees with Sipeed's
  picture, which shows its dot at the top left (−x, +z). The convention then runs the FPGA's
  marking along the board, where Sipeed's picture shows it reading across: the convention cannot
  show both, and the pin-1 corner is the fact the board file gives. The BL616's marking direction
  is not read from any picture; it follows from the convention.
- **Plain-word explanations of terms.** LUT4, flip-flop, PLL, JTAG, SPI, SRAM, pull-up and level
  shifter are explained in a few general words where each first appears (features on the
  datasheet page; watch-outs, pins and parts on the board page). Fix round 2 adds differential
  pair and ESD (HDMI facts), class D (audio amplifier summary), WLP (audio amplifier package),
  quad-SPI (flash chip) and MODE0/MODE1 (buttons S1 and S2). These describe what the term
  means in general and state no fact about this board; the sentence's own facts carry its
  citation. MODE0 and MODE1 are the exception: "inputs that select the FPGA's configuration mode"
  is Gowin's definition (research F107), cited to `gowin-ug115-xlsx`.

## Shapes: what was chosen and why

No part uses `box`.

- **Speaker pads J4 as two `pad` shapes: the coordinator's answer is still needed.** The recipe's
  table says `box` for "a 2-pin speaker connector". The iBOM and schematic list J4 as
  `Conn_01x02_Male` (footprint `PRT_1.25MM_2PIN_VER_DIP`), but Sipeed's v3921 photos show two bare
  oval plated pads with nothing fitted and the 3D model has no J4 part (research conflict 19). The
  shared README says to model the board as sold and leave out what the maker leaves empty, so no
  connector body is drawn. The pads themselves stay, drawn like the JTAG test points, because
  Sipeed labels them (SPK on the underside, SPEAKER_P and SPEAKER_N on the pin diagram). The
  research file's builder note says to ask the coordinator before drawing a connector body. **No
  coordinator answer has reached this build** (not in round 1, not in round 2); the question is in
  this round's notes for the coordinator. If the answer is `box`, the change is one shape in the
  `speaker-pads` part.
- **`chip-soic` for the SOT-23-5 regulators and converters (U4, U9, U10, U11)**, as the recipe's
  table says. The convention draws a `chip-soic` under 4 mm long as a SOT-23-5 by its width.
- **`chip-soic` for U12 (MSOP-10) and U6 (SOT-23-6): reported, not worked around.** The recipe
  asks for `chip-soic` when the footprint has legs on two sides, and the data gives each part's
  true size (U12 3.0 × 4.9 mm, U6 2.9 × 2.8 mm). The shape convention draws any `chip-soic` under
  4 mm long as a SOT-23 (3 legs) or SOT-23-5 (5 legs), so U12 (10 legs) and U6 (6 legs) will be
  drawn with 5. No shape in the library draws a 10-leg MSOP or a 6-leg SOT-23-6 at its real size.
  Per rule 6 this is reported to the coordinator rather than hidden by a different shape or a
  false size; the data is right and only the drawn leg count is wrong until the builder or the
  convention changes.
- **`chip` for the QFN, DFN and WLP parts** (IC1, U5, U2, IC3), as the recipe's table says.
- **Crystals Y1, Y2 and the oscillator U3 as `crystal-smd`.** Y2 is drawn as part of `debugger`
  and Y1 as part of `clock-generator`, the chips they serve; the 27 MHz oscillator is its own part.
- **JTAG test points as `pad` shapes** in one part, not a header: the board is sold with nothing
  fitted there.

## Pin names, printed numbers and code

- `name` is the FPGA IO name as Sipeed's pin diagram and Gowin's pin list give it (IOT40A and so
  on). They differ only at pin 31, where the diagram gives a different IO name (IOB29A) and the
  page uses Gowin's `IOB18A`. Pin 30 is `IOB14B` in both (the schematic says IOR14B). Power pins
  use the diagram's 5V, 3V3 and GND.
- `printed` is the number on the board's underside (iBOM bottom silkscreen, F74 and F75). It
  equals `code` everywhere except J6 positions 10 and 11, which print 26 and 25.
- `code` is the FPGA package pin number from schematic 3921's header nets, the number used in
  `IO_LOC`. J6 positions 10 and 11 follow the schematic (25, then 26) and carry the recipe's
  Careful sentence; a watch-out says the same.
- Pins are numbered from the USB end: the iBOM flags the pad there as pin 1 on both rows, and the
  schematic's pin 1 nets (73 on J6, 5V on J5) match the numbers printed beside those pads.
- No bus roles and no tags: the recipe says an FPGA has no default bus pins, and Sipeed lists no
  analog inputs. `functions` holds Sipeed's on-board labels (LED0, LCD_B7, SDIO_D1, ...), the
  HSPI labels from datasheet V1.3 on all seven pins that carry one (HSPI_DIN0 to HSPI_DIN3,
  HSPI_DIR, HSPI_DAT, HSPI_CSN; F73), the DS2_ joystick labels on every position that has one
  (DS2_3V3 and DS2_GND included; F69, F70), and Gowin's dual-purpose names (GCLKT_1, LPLL2_T_fb,
  SO/D1, ...). All five SSPI configuration pins on the header (52 to 56, F84) carry a note.
- `sharedWith` is set on every pin a part lists, the power pins included: J5 position 1 with
  the USB-C socket, both 3V3 pins with the DC-DC converters.

## Left out

Facts the page would want that no source gives, so they are not on the page:

- Current per I/O pin, current available from the 3V3 and 5V pins, and a total current budget:
  not specified by Sipeed (limits rows say so). Gowin gives only drive settings and a per-bank
  total.
- Whether the board may be powered through the 5V pin: Sipeed does not say. The page says so.
- The words "not 5 V tolerant": Sipeed never writes them. The page gives Gowin's 3.75 V limit and
  Sipeed's damage warning instead.
- What happens if S1 or S2 (MODE0, MODE1) is held at power-up: Sipeed does not say.
- Whether loose header strips come in the box: not stated on any Sipeed page opened.
- Part number of the flash chip on v3921: Sipeed names it only "64Mbit Flash".
- The `breadboard` shape filter: no Sipeed document says the board fits a breadboard, so
  `filters.shape` is empty.
- What the GCLK and SSPI functions do on this chip: the research file has the names, not Gowin's
  definitions, so the page names them without explaining them. PLL is explained only in general
  words (see "Plain-word explanations of terms").
- The claim that any I/O pin can carry any signal (removed from `pinIntro` in fix round 1): no
  source says it, and Gowin's pin list shows the pins differ (true LVDS output on some pins and not
  others, F80; clock-capable GCLK pins, F79, F80). The recipe says only that there are no default
  bus pins, which is why no pin has a bus role.
- The current the 5.1 kΩ pull-down on J6 position 11 draws when the pin is driven high: no source
  states it, so the note gives only the resistor.
- The LCD connector's pin-37 to pin-40 lines (XR, YD, XL, YU) are named as the schematic names
  them; no source says what they do.
- The marking direction of the BL616 chip, which the pictures do not show clearly. Its `rot`
  comes from the iBOM's pin-1 pad instead.
- The alias "Tang 20K" (removed in fix round 1): Sipeed's Tang Primer 20K is a different board, and
  Sipeed's own LED page mixes the two up (research conflict 9).
- Not used on the page though sourced: factory LiteX firmware and 115200 baud console, the BL616
  terminal's `choose` command, the latest debugger firmware number, the NES example's joystick and
  UART pins (only the DS2_ labels appear), the BL616's radio (Sipeed lists no wireless feature),
  hot-socket leakage, ESD ratings, the Chinese copy of DS226, and the UART tip about garbled
  output (F176). All are in `research.json`.

## Conflicts not shown on the page

The page's 16 entries cover 17 of the research file's 22 conflicts (its entries 2 and 3, the IO
names of pins 30 and 31, are one entry on the page). Entry 12, the v3921 and v3923 net names and
the rewired debugger chip link, is now the entry "Debugger chip link on v3923" as well as a line
in `modelNote`, per the recipe's answer 1. Not shown: entry 5, Sipeed's short special-pin
labels against Gowin's names (the page uses Gowin's in `functions`); entry 13, the revision history before v3921
(v3850's other header order, width and flash size); entry 14, the misfiled v3920 iBOM in the
v3923 folder and the v3920 wiki renders; entry 21, the copied "camera" text in datasheet V1.3;
entry 22, the MAX98357 file name naming the TQFN part.

## Fix round 1 (2026-11-24)

What the second reader's findings changed. No position, size or pin number moved.

1. J6 position 11 note: the 5.1 kΩ pull-down (R46) is on the pin's own net, before the 2.2 kΩ
   to HPD. Checked on the schematic 3921 render of the DVI TX block.
2. `pinIntro`: the printed number is the constraint-file number except at J6 positions 10 and 11.
3. `pinIntro`: the unsourced "any I/O pin can carry any signal" sentence is removed (Left out).
4. FPGA `rot` 270 to 0 and BL616 no `rot` to 90, from the iBOM pin-1 pads (Chip turns).
5. Pins 52 and 53 get the SSPI configuration note, citing the NES example's project settings.
6. HSPI_DIN0 to HSPI_DIN3 and DS2_3V3, DS2_GND added to `functions`; `sharedWith` on J5-1,
   J6-19 and J5-16.
7. The shared-pins watch-out names the LCD backlight driver.
8. The J6-3 and J5-9 warnings are one sentence each.
9. `modelNote` cites `dl-version-readme`, added to the sources.
10. New conflict entry for the v3923 debugger chip link.
11. U12 and U6 leg counts: reported to the coordinator (Shapes).
12. Terms explained at first use; the debugger is "the debugger chip" everywhere.
13. 5V watch-out title and citation placement.
14. Placement citations (`ibom-3921`) for both crystals and the full-size HDMI socket; a citation
    for the level-shifter sentence.
15. `pinIntro` wording on pin 31's name and on where DS2_ labels appear.
16. Alias "Tang 20K" removed.

## Fix round 2 (2026-11-25)

What the second reader's findings changed. No position, size, rotation or pin number moved.

1. Side and place of parts: the oscillator, clock generator, regulators, backlight driver, fuse
   and microSD slot sentences that say "on the underside" now cite `ibom-3921` (research F145),
   and `datasheet-v13` (F143) where its bottom photo labels the part. The microSD slot's place at
   the USB end and its opening toward that end are backed by two new research facts, F177 (iBOM)
   and F178 (3D model cross-section); `step-3921` is cited for the opening. Citations now sit
   after the sentence each supports in those summaries.
2. The 5V watch-out lights J5 position 3 as well as position 1.
3. The pins 25 and 26 conflict says that the datasheet's pinout page lists 25 then 26, like the
   schematic, and only its photo of a v3921 board shows 26 then 25 (checked on a render of PDF
   page 7).
4. Speaker pads: the missing coordinator answer is recorded under Shapes and raised again.
5. Terms explained at first use: differential pair, ESD, class D, WLP, quad-SPI, MODE0/MODE1.
6. Title chip "40 pins" is now "40 header holes".
7. J5 position 1 note and the DC-DC body: the citation moved to the sentence it supports; the
   "Sipeed does not say" sentence carries none. The limits note had the same pattern and was
   changed the same way.
8. Sipeed's label is quoted: "64Mbit Flash".
9. One name each: "flash chip" (part name, summary, features, programming watch-out, FPGA body,
   conflict, `modelNote`) and "microSD slot" (part name).
10. Parts table: the microSD row names the 3D solid used and why it differs from research F156.
