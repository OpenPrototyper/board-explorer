# Teensy 4.0: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
which values are estimates, what was decided where the recipe left a choice, the licence status
of every file read, and what was left out. Recipe: `docs/recipes/teensy.md`. Checked 2026-11-24.

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
long side (USB end negative, end row positive), `z` across it (pin 0 row positive, Vin row
negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used for the model

None of these files is copied into the repository. Each was downloaded to a scratch folder
outside it, read or rendered there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimension drawing, PNG 483 × 610 px | https://www.pjrc.com/teensy/dimensions_teensy40.png | Outline, thickness, hole pitch and edge distance, VUSB hole, USB socket and Program button, underside pad blocks (bottom view) | No licence or copyright text. All rights reserved by default: numbers only, linked. |
| Component locations, top, PNG 350 × 175 px | https://www.pjrc.com/teensy/parts_placement_teensy40_top.png | Centres and footprints of U1 to U4, Y1, Y2, D3, D4; top silkscreen | As above |
| Component locations, bottom, PNG 350 × 175 px | https://www.pjrc.com/teensy/parts_placement_teensy40_bottom.png | Order of the underside pads, underside silkscreen, USB host pad spacing check | As above |
| Front pinout card, PDF | https://www.pjrc.com/teensy/card10a_rev2_web.pdf | Rendered at 2.5× and the board photo at 9×: pin order, names and functions; mirror check; mask and pad colour | As above |
| Back pinout card, PDF | https://www.pjrc.com/teensy/card10b_rev2_web.pdf | Rendered at 2.5×: underside pad names and order, VUSB, D- and D+ | As above |
| W25Q16JV datasheet (PJRC's copy) | https://www.pjrc.com/teensy/winbond_w25q16jvuxim.pdf | U3's capacity and package, 8-pad USON 2 × 3 × 0.6 mm (via the research file, F148 and F149), shown as the flash part's facts. The same numbers serve as U3's size estimate (see "U3 size" below) | "Winbond and SpiFlash are trademarks". Numbers only. |
| i.MX RT1060 datasheet Rev. 4 (PJRC's copy) | https://www.pjrc.com/teensy/IMXRT1060CEC_rev4.pdf | U1 body 10 × 10 mm (via the research file, F142) | "All rights reserved." Numbers only. |

The recipe says PJRC publishes no board file. Whether PJRC has a 3D model of its own, no PJRC
sentence says: the store page says only "User contributed 3D CAD models may be available on the
forum." (F179), and forum models are not sources.

## How positions were read

Recipe answer 2: the readings were typed into a CSV in the drawing's own top-view frame (mm from
the USB-end edge to the right, mm from the Vin-side edge downward) and converted by the tool:

```
python3 -I tools/positions/table.py teensy40_readings_r1.csv --board 35.56 17.78 --top left --y down
```

`--top left` because the USB socket is on the left of the drawing's top view and the recipe puts
the USB end at the top of the flat drawing. The tool printed no warnings. Fix round 1 changed one
reading, U4's width from 2.0 to 1.9 mm (see Parts), and reran the tool; no other part, hole or
pad moved. Every header origin and
part centre in `board.json` is copied from its output, and each pin position the data implies was
checked against the tool's position for that hole or pad (all within 0.005 mm).

**Dimension drawing scale.** Hole centres in the top view sit every 20.0 px (hole 1 at x 111 px,
hole 14 at 371 px), so 7.874 px per mm. The outline is drawn about 1.5 px outside the true edge
on every side (line width), so edges come from the printed dimensions, not the drawn line. The
bottom view is flipped about the long axis (USB still on the left, the Vin row at the bottom);
its readings were turned into the top-view frame by measuring from the Vin-side edge.

**Placement render scale.** The renders are 350 × 175 px for the 35.56 × 17.78 mm board. Ring
centroids of the holes give 24.95 px per 2.54 mm along the board (9.823 px per mm) and 149.4 px
between the long rows (9.803 px per mm), with hole 1 at pixel (12.33, 12.32) = (1.27, 1.27) mm.
The top render is in the same frame as the drawing's top view (USB left, Vin row on top), so no
mirroring applies to it. The bottom render is seen from below with USB on the right and the Vin
row on top; it was used only for pad order and one spacing check.

**Mirror check.** A top-view plot of `board.json` in flat-drawing orientation (USB at the top)
was compared with the front card turned a quarter turn: Vin row on the right with Vin first,
pin 0 row on the left with GND first, On/Off beside pin 13, VUSB inside the Vin row's GND hole.
Underside: pad 24 beside On/Off, DAT1 and D- on the Vin side, as on the back card.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 35.56 × 17.78 mm | Drawing, printed dimensions (width printed "17.78 ±0.6"; 17.78 used, as the recipe says) | Printed |
| Thickness | 1.57 mm | Drawing, side view | Printed |
| Corners | radius 0 | Drawing shows square corners | Read by eye |
| Mounting holes | none | 34 holes in all (store page, F178) = 14 + 14 + 5 + 1, all signal holes | Count |
| Colours | green mask, light silk, gold pads | Board photo on the front card (gold-plated holes) | Read by eye |

## Headers

All 34 holes are 0.965 mm finished (F178). The schema has no hole-size field, so it is in
`features`.

| Header | Origin (x, z) | Pitch | How obtained | How sure |
|---|---|---|---|---|
| `vin-row`, 14 holes, Vin to 13 | −16.51, −7.62 | 2.54 | Drawing: first hole 1.27 from the USB end and from the Vin edge, 2.54 pitch (printed) | ±0.05 mm |
| `pin0-row`, 14 holes, GND to 12 | −16.51, +7.62 | 2.54 | Along x as above. Across: measured, 120 px = 15.24 mm below the Vin row (not dimensioned) | ±0.1 mm across |
| `end-row`, 5 holes, On/Off to VBat | +16.51, −5.08, along +z | 2.54 | Measured: same column as hole 14, at 20 px steps between the long rows (not dimensioned) | ±0.1 mm |
| `vusb`, 1 hole | −13.97, −5.08 | | Drawing: 2.54 in from the Vin row (printed), under its second hole (crosshair) | ±0.05 mm |
| `pads-24-33`, underside, 2 × 5 | +12.25, −5.08 | 2.54 along z; rows 4.17 apart toward −x | Columns 24.59 and 24.59 + 4.17 from the first hole column (printed). Rows measured level with the end-row holes (10.16 first to last is printed) | ±0.05 mm along x, ±0.1 mm across |
| `usb-host`, underside, D- and D+ | −15.87, −1.145 | 2.29 | 0.64 from the first hole column and 2.29 apart (printed); pair centred across the board (measured: 474 px, board centre 474 px) | ±0.13 mm, see conflicts |
| `sd-pads`, underside, 8 pads | −8.61, −3.50 | 1.0 | Column 7.9 from the first hole column, 7.0 from first to last pad centre (printed). Spacing even, 8 px each, and the column centred across (measured), so 1.0 mm pitch | ±0.1 mm |

Pad sizes from the store page (F178), long along x: pins 24 to 33 2.794 × 0.889 mm, USB host
3.048 × 1.016 mm, memory card 2.000 × 0.600 mm. The schema has no pad-size field.

**Numbering.** The long rows follow the front card, counted from the USB end. PJRC gives no
numbering for the end row, the two USB host pads or the memory-card pads, so this site numbers
them in reading order on PJRC's own cards: the end row top to bottom on the front card (On/Off
first, VBat last), D- then D+ top to bottom on the back card, the memory-card pads top to bottom
on the back card (DAT1, DAT0, GND, CLK, 3.3V, CMD, DAT3, DAT2). Pads 24 to 33 are numbered by
PJRC; they run `zigzag` (24 across from 25, then 26 across from 27), with the even column nearer
the end row and 24 and 25 level with On/Off (back card and bottom render). Header `label`s are
the site's names: PJRC names no header.

**Memory-card pad names.** The research file's facts F70 to F77 give each pad's value as DAT1,
DAT0, CLK, CMD, DAT3 and DAT2. On the back card each of these pads has its number (34 to 39) in
the grey name box, with DAT1 and the rest in a function box beside it, the same layout as every
other numbered pin (F70 quote: "34 | DAT1 | MISO2 | PWM"). So `name` is the number, `code` is
the same number, DAT1 and the rest are the first entry in `functions`, and `printed` holds the
underside silkscreen label (F79). The research file's facts were left as they are.

**Printed labels** (`printed`, from the top and bottom renders, F78 and F79): Vin prints 5V,
the Vin-row 3.3V prints 3V, the pin 0 row GND prints G, the memory-card 3.3V pad prints 3V, and
pads 34 to 39 print DAT1, DAT0, CLK, CMD, DAT3, DAT2. Pins 23 and 1 are labelled only on the
underside, which their notes say. Pins 12, 13, the Vin-row GND, the end row and VUSB carry no
label on either side.

## Parts

Centres are (x, z) in site coordinates from the tool. Sizes are w along x, d along z, h up.
"Render" is `parts_placement_teensy40_top.png`; pixel readings are in its frame, converted with
the scale above. On that render each designator label sits on its part's centre (checked on U1,
U2, Y1, Y2, D3 and S1 to within 0.2 mm), which helped find the small parts' footprints.

| Part | Designator, shape | Centre | w × d × h | How obtained | How sure |
|---|---|---|---|---|---|
| `mcu` | U1, `chip` | −0.61, −0.03 | 10 × 10 × **1.2** | Package outline on the render, x 119 to 218 px, y 37.5 to 136 px. Size 10 × 10 from NXP (F142), the outline measures 10.1 × 10.1. Height: **estimate**, NXP gives none | Position ±0.2 mm |
| `bootloader` | U2, `chip` | −9.01, −3.83 | **3 × 3 × 0.9** | Measured from render: centre of the 16-pad ring around the thermal pad, (86, 49.5) px. The render is undated; the research notes (note 19) take it to show the footprint of the earlier MKL02Z32VFG4, and the GD32E230F8 fitted since June 2022 has no package in any source. Size and height **estimates**, sized to the footprint on the render (the card photo of an older board shows a 3 × 3 mm body there) | Position ±0.2 mm |
| `flash` | U3, `chip` | +6.24, +3.26 | **2 × 3 × 0.6** | Measured from render: body outline x 224 to 247.5 px, y 104 to 134 px, long side across the board (the card photo agrees). Size and height **estimates**, set to the Winbond datasheet's figures for the UX package (F149); see "U3 size" below | Position ±0.2 mm |
| `regulator` | U4, `chip` | −11.91, +4.74 | **1.9 × 2 × 0.8** | Measured from render: six pads in two rows of three (y 122 to 125 and 141 to 145 px), body sides at x 47.5 and 66.5 px (19 px, 1.93 mm). As for U2, the render may show the earlier TLV75733P's footprint, and the AP7366 fitted since March 2022 has no package in any source. Size and height **estimates**: `w` 1.9 from the body sides, rounded down; `d` 2.0 to the pad rows. In round 0 `w` was 2.0, which overlapped the USB socket's back corner by 0.03 × 0.01 mm; at 1.9 the body ends 0.02 mm short of it | Position ±0.3 mm |
| `crystal-24mhz` | Y1, `crystal-smd` | +7.13, −3.32 | **2.5 × 3.2 × 0.8** | Measured from render: four pads spanning x 231 to 258 px, y 37 to 72 px (long side across the board; the card photo agrees). Body size and height **estimates** sized to the pad pattern | Position ±0.2 mm |
| `crystal-rtc` | Y2, `crystal-smd` | +11.71, −3.27 | **3.2 × 1.5 × 0.9** | Measured from render: two pads spanning x 273 to 306 px, y 47 to 63 px. Body size and height **estimates** | Position ±0.2 mm |
| `led-13` | D3, `led` | +14.56, −3.83 | **0.8 × 1.6 × 0.6** | Measured from render: footprint x 314 to 321 px, y 39 to 60 px, along z. Size and height **estimates** (a footprint 2.1 mm long). The card photo puts the LED body 0.5 mm nearer the Vin edge than the footprint centre | Position ±0.5 mm |
| `led-bootloader` | D4, `led` | −12.01, −3.83 | **0.5 × 1.0 × 0.5** | Measured from render: footprint x 54 to 59 px, y 42 to 57 px, along z, under the D4 label. Size and height **estimates** (a smaller footprint than D3's) | Position ±0.3 mm |
| `usb` | J1, `usb-micro`, rot 180, overhang | −15.68, 0 | 5.6 × 7.5 × 2.5 | Drawing: front lip 0.7 past the USB edge, lip 0.6 deep, body 5.0 deep behind it (side view, printed); body 7.5 wide (top view, printed), centred across (measured, within 1 px). Body top 2.5 above the board (printed) | ±0.1 mm |
| `program-button` | S1, `button` | +12.70, 0 | 4.7 × 3.2 × 1.8 | Drawing: actuator centre 29.21 from hole 1 and 7.62 from the Vin row (printed). Body outline 37 × 25 px = 4.70 × 3.18 mm (measured, not dimensioned). Body top 1.8 above the board (printed) | ±0.05 mm position, ±0.15 mm size |

### Choices made deliberately

- **USB socket depth and height.** The recipe's anchor says `w` 5.0, 0.7 mm past the edge,
  3.07 high. On the drawing's side view the 5.0 is the body alone, behind a 0.6 mm lip; the lip's
  front is the part 0.7 mm past the edge, so the body starts 0.1 mm past it and ends 4.9 mm in.
  3.07 is the front flange's full height, and it reaches below the board's top face. The shape
  therefore spans the whole socket, lip plus body (`w` 5.6, front 0.7 past the edge, back 4.9
  in), and `h` is 2.5, the body top above the board. With `w` 5.0 and the front 0.7 past the edge
  the back would sit 0.6 mm short of where the drawing puts it. The round 1 review accepted this
  and suggested the recipe's anchor be corrected instead; that change is the coordinator's.
- **Program button height.** 1.8 mm, the body top, as the recipe says, because `w` and `d` are
  the body outline. The actuator rises to 2.5 mm (F174).
- **U3 size.** The recipe gives sizes only for the USB socket, the button, the PCB and U1's
  outline, and says every other height is an estimate. README section 6.3 allows a part maker's
  datasheet for body size and height only where the category recipe allows it, and the research
  file asked for the coordinator's OK (notesForBuilder, leftOut), which is not recorded. So U3's
  2 × 3 × 0.6 mm is labelled an **estimate** here and in `modelNote`. The numbers are the
  Winbond datasheet's for the exact part, W25Q16JVUXIM (F149). The outline drawn on the render
  measures 2.4 × 3.1 mm, its lines included. The datasheet's package stays in
  the flash part's facts, where it is a sourced fact about the part. If the coordinator allows
  the datasheet as a size source, only the estimate labels change.
- **Chip turns.** No source gives pin 1 or marking direction for U2, U3 or U4 on the current
  board, so every chip has `rot` 0. U1's pin-1 dot on the card photo (an older board) is at the
  USB end on the pin 0 side, which is the −x, +z corner `rot` 0 gives.
- **Shapes.** Every shape is from the library; no `box` was needed. U1 to U4 are `chip` because
  no legs show on the top render or the card photo.

### Estimates, in one list

U1 height 1.2 mm. U2 size 3 × 3 and height 0.9. U3 size 2 × 3 and height 0.6 (the datasheet's
figures, see "U3 size"). U4 size 1.9 × 2 and height 0.8. Y1 size 2.5 × 3.2
and height 0.8. Y2 size 3.2 × 1.5 and height 0.9. D3 size 0.8 × 1.6 and height 0.6. D4 size
0.5 × 1.0 and height 0.5. No pin or pad position is estimated: the across-board positions of the
pin 0 row, the end row and the underside pad blocks are measured on the drawing, as listed
under Headers.

## Pin data decisions

- **Interrupt tag.** Every numbered pin can interrupt (card F106, `digitalPinToInterrupt` F88),
  so by the settled rule in `docs/recipes/README.md` no pin carries the tag and `pinIntro` says
  so. (The research file's note 9 suggested tagging all 40; the settled rule wins.)
- **Bus defaults.** `default: true` on the ports the core names as defaults: Serial1 RX 0
  and TX 1, SPI CS 10, MOSI 11, MISO 12, SCK 13, Wire SDA 18 and SCL 19 (F83 to F85). The USB
  host pads D- and D+ also carry `default: true` on their `usb` role (fix round 1): the USB host
  port's data lines are their only function (F68, F69, F110). The other
  serial, SPI and I2C ports are listed with the pins PJRC's code gives them (F95 to F102), with
  no `default`. Second choices (Serial5 on 38 and 39, Wire1 on 36 and 37) say so in a note.
- **CAN and I2S.** Listed as bus roles without `default`, from the front and back cards (no
  PJRC code file for them was opened). CRX1 on pin 13 and CTX1 on pin 11 are printed in grey on
  the card, and no source says what grey means there, so they are only in `functions`, marked
  "grey on the card". S/PDIF and MQS stay in `functions` (no bus kind for them).
- **Pins 0 and 1.** CS1 and MISO1 are added from the store page and the SPI library, though the
  card leaves them out (conflict on the page).
- **Careful warnings.** Pin 13 (LED), Vin and VUSB (joined), all three 3.3V positions (250 mA,
  not an input), On/Off, Program, VBat, and D- and D+ (no power switch). No pin has a source
  for Do not use.
- **Program button erase.** The button's body text (13 to 17 seconds erases the memory) comes
  from the research file's `alsoWorthKnowing` item 1, which quotes the store page.
- **Level shifter.** The first watch-out's sentence about a level shifter explains what to do
  and carries no citation, as in the worked example. The same goes for the short explanations of
  I2S, TDM and S/PDIF in `features`. The explanations of tightly coupled memory and 4-bit SDIO
  stay inside what the store page says (F12, F111).
- **One name per thing.** The page calls the supply pin "Vin", as the front card prints it
  (F24, F128), everywhere; the only "VIN" left is inside PJRC's own quoted sentence in the Vin voltage
  conflict, kept word for word as the research notes ask. The eight underside pads are
  "memory-card pads" everywhere, header label included. Sizes in bytes use "KB" and "MB" with a
  space, and resistor values "kΩ".
- **Fact chip about pins.** The chip says what F5 quotes, "Header pins are a recommended
  accessory". No PJRC sentence says the TEENSY40 comes without pins (see Left out); `modelNote`
  draws bare holes as the recipe decides and cites F5 and F4 for why.

## Conflicts

The page shows twelve: current per pin, PWM count, flash and EEPROM, Vin voltage and the
August 2022 start-up change, parts fitted versus the schematic, who makes the board (SparkFun
since March 2025, with no design change listed for it), the chip in the card photos, the
underside pad count, USB host pad spacing, SPI1 on pins 0 and 1, On/Off hold time, and the
highest signal voltage (PJRC 3.3 V against NXP's 0.3 V above the I/O supply).

Who makes the board (added in fix round 1, from the recipe's per-board note): built only from
F6 and the four Design Changes entries F8, F150, F143 and F152. The store page's Design Changes
list was rechecked in the downloaded copy: exactly those four entries, then "Test Points". The
entry was also added to the research file's `conflictsBetweenSources`, which had none for it;
no research fact was changed.

USB host spacing: the drawing prints 2.29 mm but draws the pads 20 px (2.54 mm) apart, and the
page follows the printed figure, as the research conflict says. A builder's check, not on the
page because no research fact records it: on the bottom render the pad centres are at rows 76
and 98.5 px, 22.5 px apart, which is 2.29 mm at that render's scale (the round 1 reviewer
re-measured 76.1 and 98.6 px).

Not shown: the comparison table's shorter chip name `IMXRT1062DVL6` (shorter, not different),
Teensy 4.1 sentences copied onto the 4.0 store page (not cited), and Wire1's alternate pins
(shown as non-default roles instead).

## Left out

- Total current from all pins together: PJRC says a limit exists but gives no number. The row
  is in the limits table with "Not specified by PJRC".
- Absolute maximum current per pin, absolute maximum for VIN and VUSB at board level, and a
  board operating temperature: no source gives them. NXP's 5.5 V VBUS limit is for the chip's
  own pads behind F1, L2 and Q1, so it is not used for VIN.
- Electrical limits of Program, On/Off and VBat beyond the coin-cell sentence: none published.
- A sentence saying On/Off, Program and VBat are not GPIO: none exists in those words.
- A "no wireless" fact chip: no PJRC sentence says it (the filter is set to none because no
  radio part exists on the board).
- Pins read at reset: NXP's boot pads (pins 6, 9 and 32) depend on a fuse PJRC does not
  document, so no Careful warning.
- Whether every pin starts with its keeper resistor on: the store page's sentence can be read
  two ways.
- The meaning of grey labels on the cards.
- The packages of the current U2 (GD32E230F8) and U4 (AP7366).
- Heights of U1, U2, U4, Y1, Y2, D3, D4 (estimated above), and of every part not modelled.
- The VIN and VUSB cut pads: shown by an arrow on the back card and the bottom render, never
  dimensioned, so not drawn. The watch-out and limits text name them.
- The two long unlabelled pads either side of the memory-card pad column on the drawing's
  bottom view: named by no source.
- The 11 underside test points (test-points image): none is a header pin.
- Q1, D1, D2, F1, L1, L2, L3, resistors and capacitors: no watch-out names them.
- The i.MX RT pad behind each pin (`CORE_PINn_CONFIG`, F90 to F93): kept in the research file
  for checking, not shown, to keep the pin list readable for beginners.
- The memory-card connector HFW8R-1STE1H1LF: PJRC names it as the part the pads fit, but it is
  not fitted, so it is not a part.
- That the TEENSY40 is sold without pins, as a fact chip: no PJRC sentence says it. The chip
  now quotes F5 instead (fix round 1).
- That PJRC publishes no 3D model of its own: no PJRC sentence says so (research leftOut).
- Whether boards made by SparkFun differ from the August 2022 design: no source says. The
  "Who makes the board" conflict says so.
- The bottom render's measurement of the USB host pad spacing: no research fact records it, so
  it is in these notes only (fix round 1).

## Licences

No licence or copyright notice appears on the store pages, `techspecs.html`, the two cards, the
dimension drawing, the schematic, the placement renders or the test-points image. "Teensy" is a
registered trademark. Facts are stated and linked; nothing is copied. The core headers
(`pins_arduino.h`, `core_pins.h`, `HardwareSerial5.cpp`) carry an MIT-style licence with an extra
clause 2; `SPI.cpp` is GPL-2.0 or LGPL-2.1; `WireIMXRT.cpp` has no notice in the file. Only pin
numbers were read from them.
