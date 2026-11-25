# Teensy 4.1: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. No fact in it was changed in this build; one quote was lengthened in fix round
1 (F232, see the notes for the coordinator). These notes record where the geometry came from, how
sure each number is, which values are estimates, what was decided where the recipe left a choice,
the licence status of every file read, and what was left out. Recipe: `docs/recipes/teensy.md`.
Facts checked 2026-11-24 (research file); the geometry files were downloaded again and read on
2026-11-25.

"Research note N" means item N of `research.json`'s `notesForBuilder`, counted from 1.

## Notes for the coordinator

Open items that need a decision or that the recipe asks a builder to report rather than work around:

1. **Ethernet hole numbering (needs a decision).** Recipe answer 4 asks for two things that cannot
   both hold for this block: "reading order on PJRC's back card" and `order: "by-row"`. The card
   draws the block as two columns of three (RX+ | RX−, LED | GND, TX− | TX+), so reading it line
   by line gives RX+ 1, RX− 2, LED 3, GND 4, TX− 5, TX+ 6, which in the schema is `zigzag`. With
   `by-row` the holes are counted down each column instead: RX+ 1, LED 2, TX− 3, RX− 4, GND 5,
   TX+ 6. The research file chose `by-row` (research note 8: "the answer rejected" zigzag) and its
   facts F102 to F107 carry those numbers; its second reader (secondPass F102) asked the
   coordinator to confirm. This page keeps `by-row` and the research file's numbers, and
   `pinIntro` now says the Ethernet block is counted down each column, nearer column first, from
   the Vin row side. Each name sits on the right hole either way. If reading order is wanted, the
   change is two lines: `order: "zigzag"` and the pins listed RX+, RX−, LED, GND, TX−, TX+ (the
   origin, pitches and `rowStep` stay), plus F102 to F107's hole numbers and the `pinIntro`
   sentence.
2. **`chip-soic` cannot draw a SOT-23-6.** U5 (TPD3S014) has three pads on each side at 0.95 mm on
   the render. Under 4 mm long the library draws `chip-soic` as a SOT-23 with 3 legs or, when wider
   than 0.9 of its length, 5 legs (`src/viewer/shapes/chips.ts`), so U5 is drawn with 5 legs, one
   fewer than the board has. Making it longer to get more legs would misstate its size. A 6-leg
   SOT-23 variant in the library would fix it; nothing was worked around here.
3. **USB device pads D− and D+ as pins.** They are labelled on the back card and a wire can be
   soldered to them, so by recipe answer 3 they are pin entries (header `usb-device`, `smt-pad`,
   underneath). The recipe does not name them, and research note 9 asks the coordinator to confirm.
   If they should not be pins, remove that header and name them in the Micro-USB socket's text.
4. **No "Program is not reset" watch-out.** The recipe's 4.1 list has nine watch-out topics and the
   page allows six. The page keeps 3.3 V signals, Vin and VUSB joined, the 3.3V pins, pin 13,
   the Ethernet holes and the backwards numbering. "Program is not reset" is said in the Careful
   warning on the Program hole, the Program button's summary and its text instead (the 4.0 pilot
   has it as a watch-out). The memory card's SDIO note is folded into the numbering watch-out, and
   the empty memory footprints are in `modelNote` and `features`. Please accept or name which one
   to swap.
5. **The Ethernet LED hole lights under the Digital focus.** It is the Ethernet chip's LED output,
   category `digital` by the category table (its name is not a bus role), so the Digital focus
   lights it with the GPIO pins. Its note now says it has no pin number in code and is not a spare
   pin. No category fits better without bending the table.
6. **The 4.0 pilot's VBat warning** has the wording reviewer finding 12 called out here ("For a 3 V
   coin cell ..." with no catch). This page now leads with the catch (no more than 3.3 V, like every
   pin except Vin and VUSB, F23); `boards/teensy-4-0/` was not touched.
7. **`research.json` F232.** Its quote held only the IOH row, while its claim, value and locator
   name IOH and IOL. The IOL row ("Low-level output current IOL VDDE = 3.3 V, VOL = 0.45 V ... 1 1
   2 2 2 4 4 mA", Typical column) was added to the quote after reading page 37 again; claim, value
   and locator are unchanged and the change is recorded in the fact's note.

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
long side (USB end negative, memory card end positive), `z` across it (pin 0 row positive, Vin
row negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used for the model

None of these files is copied into the repository. Each was downloaded to a scratch folder
outside it, read or rendered there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimension drawing, PNG 632 × 629 px | https://www.pjrc.com/teensy/dimensions_teensy41.png | Outline, thickness, both long rows, VUSB hole, On/Off column, USB host row, Ethernet block, USB socket and Program button (top and side views), USB device pads (bottom view) | No licence or copyright text. All rights reserved by default: numbers only, linked. |
| Component locations, top, PNG 600 × 175 px | https://www.pjrc.com/teensy/parts_placement_teensy41_top.png | Centres and footprints of U1 to U6, Y1, Y2, D3, D4, S1, J1 and J2; top silkscreen; cross-checks of the inner holes | As above |
| Component locations, bottom, PNG 600 × 175 px | https://www.pjrc.com/teensy/parts_placement_teensy41_bottom.png | Cross-check of the two USB device pads; underside silkscreen of the USB host and Ethernet holes (via the research file, F100 and F109) | As above |
| Front pinout card, PDF | https://www.pjrc.com/teensy/card11a_rev4_web.pdf | Rendered at 4× and 8×, board photo at 9×: pin order and names of both long rows, grey labels on 38 and 39, colour of CTX1 on pin 11, mirror check, mask and pad colour, U1's pin-1 dot | As above |
| Back pinout card, PDF | https://www.pjrc.com/teensy/card11b_rev4_web.pdf | Rendered at 4×: On/Off column, USB host row, Ethernet block, USB device pads, memory card pins 42 to 47 | As above |
| Store page photos, JPEG 758 × 224 px | https://www.pjrc.com/store/teensy41_4.jpg and `teensy41_4b.jpg` | Whether U3, U4 and U5 show legs (shape choice only) | As above |
| Dimension photos, JPEG | https://www.pjrc.com/teensy/dimensions_teensy41_photo1.jpg and `_photo2.jpg` | Looked at for the memory card socket's end: no overhang is visible. Nothing measured | As above |
| i.MX RT1060 datasheet Rev. 4 (PJRC's copy) | https://www.pjrc.com/teensy/IMXRT1060CEC_rev4.pdf | U1 body 12 × 12 mm (via the research file, F245); page 37 opened to confirm that the IOH and IOL figures (F232) sit in the Typical column, and read again in fix round 1 for the IOL row | "© NXP B.V. 2024. All rights reserved." Numbers only. |
| Comparison table, HTML | https://www.pjrc.com/teensy/techspecs.html | Downloaded again on 2026-11-25 (Last-Modified 13 May 2026) to confirm the Teensy 4.1 column's chip name `IMXRT1062DVJ6` for the "Main chip name" conflict | No licence or copyright text. Facts only, linked. |

The schematic (`schematic41.png`) and the store page (`teensy41.html`) were downloaded too, to
check the Design Changes list (five entries, the newest for March 2023, none naming SparkFun)
and the Dimensions section; every fact on the page still comes from the research file. The
store page says only "User contributed 3D CAD models may be available on the forum", and forum
models are not sources, so no 3D file was used.

## How positions were read

Recipe answer 2: every reading was typed into a CSV in the drawing's own top-view frame (mm from
the USB-end edge to the right, mm from the Vin-side edge downward) and converted by the tool:

```
python3 -I tools/positions/table.py teensy41_readings.csv --board 60.96 17.78 --top left --y down
```

`--top left` because the USB socket is on the left of the drawing's top view and the recipe puts
the USB end at the top of the flat drawing. The tool printed no warnings. Every header origin and
part centre in `board.json` is copied from its output. The CSV was written by a small script
that holds each reading with its source (printed number or render pixel); the script only
scales pixels to millimetres in the drawing's own frame and never swaps or negates an axis.

**Dimension drawing scale.** Hole centres in the top view sit every 20.0 px (hole 1 at x 111 px,
hole 24 at 571 px), so 7.874 px per mm; the Vin row is at y 122 px and the GND/0 row at 242 px.
The outline is drawn 1.5 px outside the true edge on every side (line width), so edges come from
the printed 60.96 and 17.78, not the drawn line. The bottom view is flipped top to bottom (USB
still on the left, the Vin row at the bottom); its readings were turned into the top-view frame
by measuring from the Vin row.

**Placement render scale.** Ring centroids of the 48 long-row holes give 24.99 px per 2.54 mm
along the board (9.839 px per mm, largest residual 0.36 px) and 149.46 px between the long rows
(9.807 px per mm), with hole 1 at pixel (12.45, 12.51) = (1.27, 1.27) mm. The top render is in
the same frame as the drawing's top view (USB left, Vin row on top), so no mirroring applies to
it. The bottom render is seen from below with USB on the right and the Vin row on top.

**Where the drawing disagrees with itself, the printed number wins** (research note 5), and the
render was used to check which one is right:

- USB host row: printed 3.05 mm from the GND/0 row, drawn 25 px (3.18 mm). The render puts the
  row at 13.45 mm from the Vin edge, which is the printed value (13.46). Printed used.
- Program button: printed 41.66 mm from the first column; the extension line and the drawn body
  are at 330 px (41.91 mm). The render's four pads centre at 41.63 mm. Printed used.
- USB socket overhang: printed 0.7 mm past the board end; drawn about 1.2 mm in both views. The
  side view is not to scale (research note 5). Printed used.
- USB socket across the board: the drawn body and both extension-line pairs (7.5 and 8.06) centre
  at y 183 px, 1 px (0.13 mm) toward the GND/0 row from the centre line. The render's footprint
  (five signal pads and six shell pads) centres at 8.87 mm, 0.02 mm from the centre line. The
  socket is drawn centred, `z` 0.

**Mirror check.** A top-view plot of `board.json` in flat-drawing orientation (USB at the top)
was compared with the front card's board photo turned a quarter turn: Vin row on the right with
Vin first, pin 0 row on the left with GND first, the USB host row beside pins 2 to 6 on the pin 0
side, the Ethernet block beside pins 20 and 21 on the Vin side, the On/Off column level with pins
27 and 38 with On/Off on the Vin side, U2 and U6 on the Vin side, U4 and U5 on the pin 0 side,
the memory card socket at the far end. Underside: D− on the Vin side, as on the back card.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 60.96 × 17.78 mm | Drawing, printed (width printed "17.78 ±0.6"; 17.78 used, as the recipe says) | Printed |
| Thickness | 1.57 mm | Drawing, side view | Printed |
| Corners | radius 0 | Drawing shows square corners | Read by eye |
| Mounting holes | none | 65 holes in all (store page, F271: 59 + 6) = 24 + 24 + 5 + 1 + 5 + 6, all signal holes | Count |
| Colours | green mask, light silk, gold pads | Board photos on the front card and the store page (gold-plated holes) | Read by eye |

## Headers

The schema has no hole-size field, so the store page's 0.965 mm (59 holes) and 0.762 mm (6
holes) are in `features` and the Ethernet watch-out. The 6 smaller holes are the Ethernet block:
it is the only group of 6, and 24 + 24 + 5 + 1 + 5 = 59.

| Header | Origin (x, z) | Pitch | How obtained | How sure |
|---|---|---|---|---|
| `vin-row`, 24 holes, Vin to 33 | −29.21, −7.62 | 2.54 | Drawing: first hole 1.27 from the USB end and from the Vin edge, 2.54 pitch (printed) | ±0.05 mm |
| `pin0-row`, 24 holes, GND to 32 | −29.21, +7.62 | 2.54 | Drawing: rows 15.24 apart (printed) | ±0.05 mm |
| `onoff-column`, 5 holes, On/Off to VBAT, along +z | +16.51, −5.08 | 2.54 | Column 45.72 from the first column (printed). Holes measured at y 142 to 222 px in 20 px steps, the middle one on the centre line; the render agrees (24.9 px steps, middle hole 8.87 mm from the Vin edge) | ±0.05 mm along x, ±0.1 mm across |
| `vusb`, 1 hole | −26.67, −5.08 | | Drawing: 2.54 in from the first column and 2.54 below the Vin row (printed) | ±0.05 mm |
| `usb-host`, 5 holes, +5V to GND, along +x | −22.86, +4.57 | 2.54 | Middle hole 11.43 from the first column, row 3.05 from the GND/0 row, 10.16 span (printed); render agrees within 0.05 mm | ±0.05 mm |
| `ethernet`, 2 × 3, `by-row`, rows along +z | −16.24, −5.17; second row at x −14.24 | 2.0 both ways | Block centre 13.97 from the first column, middle row 4.45 from the Vin row, 2.0 pitch (printed; the pins-version page also says 2 mm pitch). Render centre agrees within 0.02 mm | ±0.05 mm |
| `usb-device`, 2 pads underneath, along +z | −28.70, −1.27 | 2.54 | Bottom view: 0.51 from the first column, the nearer pad 6.35 from the Vin row, 2.54 apart (printed). Bottom render agrees within 0.05 mm | ±0.05 mm |

No source gives the size of the two USB device pads (research leftOut), and the schema has no
pad-size field.

**Numbering.** The long rows follow the front card, counted from the USB end. PJRC gives no
numbering for the On/Off column, the USB host row, the Ethernet block or the two USB device pads,
so this site numbers them on PJRC's back card, and `pinIntro` says how: in reading order for the
On/Off column top to bottom (On/Off first, Vin side), the USB host row left to right (+5V first,
USB end) and D− then D+ top to bottom (D− on the Vin side). The Ethernet block is not in reading
order: it follows recipe answer 4's `order: "by-row"` and research note 8, two rows along z, row 1
the column nearer the USB end read from the Vin-row side (RX+, LED, TX−), row 2 the far column
(RX−, GND, TX+), as F102 to F107 number them. `pinIntro` says the Ethernet holes are counted down
each column, nearer column first. Read line by line, the card would give RX+, RX−, LED, GND, TX−,
TX+ (`zigzag`); which one the recipe means is note 1 for the coordinator. The Ethernet numbering is
the site's. In the flat drawing (USB at the top, +z on the left) every header counted from the Vin
row side, the Ethernet columns included, runs right to left, because the flat drawing is the card's
picture turned a quarter turn. Header `label`s are the site's names: PJRC names no header.

**Names and printed labels.** Names follow the cards, with the card's minus sign in D−, RX− and
TX−. `printed` comes from the top silkscreen (card photo and top render: Vin prints 5V, the two
Vin-row GND holes and the first pin 0 row hole print G, the two long-row 3.3V holes print 3V) and,
for the USB host row and the Ethernet block, from the underside silkscreen (5V, and R+, R-, G,
T-, T+); those holes have no top label. Where the silkscreen differs from the name only in the
minus sign (D- on the underside), `printed` is left out. The On/Off column, VUSB and the USB
device pads carry no label in PJRC's photos.

## Parts

Centres are (x, z) in site coordinates from the tool. Sizes are w along x, d along z, h up,
before turning. "Render" is `parts_placement_teensy41_top.png`; pixel readings are in its frame.

| Part | Designator, shape | Centre | w × d × h | How obtained | How sure |
|---|---|---|---|---|---|
| `mcu` | U1, `chip` | −1.331, −0.037 | 12 × 12 × **1.2** | Measured from render: silkscreen outline x 227.5 to 346 px, y 27.75 to 146 px (12.04 × 12.06 mm); size 12 × 12 from NXP (F245). Height: **estimate**, NXP gives none | Position ±0.2 mm |
| `bootloader` | U2, `chip` | −20.972, −3.236 | **3 × 3 × 0.9** | Measured from render: centre of a 16-pad ring around a 16 × 16 px thermal pad at (93.5, 55.5) px. Size and height **estimates**, sized to the footprint; the GD32E230F8 fitted since June 2022 has no package in any source | Position ±0.2 mm |
| `flash` | U3, `chip` | +10.738, +4.054 | **4 × 4 × 0.6** | Measured from render: a centre pad x 395 to 416 px, y 113 to 141 px, with four pads on each side (x 383 to 390 and 422 to 428 px) at 0.8 mm pitch; centre (405.5, 127) px. Size and height **estimates**; the store photo shows a square body about 4 mm across | Position ±0.2 mm |
| `regulator` | U4, `chip` | −17.822, +1.454 | **2 × 2 × 0.8** | Measured from render: silkscreen sides at x 113.5 and 135.5 px, two rows of three pads at y 92 and 111 px; centre (124.5, 101.5) px. Size and height **estimates**; the TLV75533P fitted since March 2023 has no package in any source | Position ±0.3 mm |
| `usb-host-switch` | U5, `chip-soic`, rot 90 | −13.655, +1.505 | **2.9 × 2.8 × 1.1** (2.8 along x, 2.9 along z) | Measured from render: three pads each side (x 148 to 158 and 174 to 183 px) at 0.95 mm pitch, silkscreen body y 88 to 116 px; centre (165.5, 102) px. Size and height **estimates** (body length from the 2.85 mm silkscreen) | Position ±0.2 mm |
| `ethernet` | U6, `chip` | −11.215, −3.211 | **3 × 3 × 0.9** | Measured from render: centre of a 24-pad ring around a thermal pad x 181 to 198 px, y 47 to 65 px; centre (189.5, 55.75) px. Size and height **estimates** (pad ring 3.96 mm outside, 2.5 mm inside) | Position ±0.2 mm |
| `crystal-24mhz` | Y1, `crystal-smd` | +7.587, −3.338 | **2.5 × 3.2 × 0.8** | Measured from render: four pads x 361 to 388 px, y 37 to 72 px, long side across the board. Body size and height **estimates** sized to the pad pattern | Position ±0.2 mm |
| `crystal-rtc` | Y2, `crystal-smd` | +12.669, −3.389 | **3.2 × 1.5 × 0.9** | Measured from render: two pads x 408 to 441 px, y 46 to 62 px. Body size and height **estimates** | Position ±0.2 mm |
| `led-13` | D3, `led` | +8.807, +0.434 | **0.8 × 1.6 × 0.6** | Measured from render: two pads x 383 to 390 px, y 81 to 102 px, along z, with the D3 label between them. Size and height **estimates** | Position ±0.3 mm |
| `led-bootloader` | D4, `led` | −23.412, −1.044 | **0.5 × 1.0 × 0.5** | Measured from render: two pads x 67 to 72 px, y 70 to 84 px, along z, partly under the D4 label. Size and height **estimates** (a smaller footprint than D3's) | Position ±0.3 mm |
| `usb` | J1, `usb-micro`, rot 180, overhang | −28.38, 0 | 5.6 × 7.5 × 2.5 | Drawing: front lip 0.7 past the USB end, lip 0.6 deep, body 5.0 deep behind it (side view, printed); body 7.5 wide (top view, printed), centred across (see above). Body top 2.5 above the board (printed) | ±0.1 mm |
| `program-button` | S1, `button` | +12.45, 0 | 4.7 × 3.2 × 1.8 | Drawing: centre 41.66 from the first column on the centre line (printed). Body outline 37 × 25 px = 4.70 × 3.18 mm (measured, not dimensioned). Body top 1.8 above the board (printed); the cap reaches 2.5 | ±0.05 mm position, ±0.15 mm size |
| `sd-card` | J2, `microsd`, rot 0 | +24.332, −0.076 | **12.04 × 11.93 × 1.9** | Measured from render: silkscreen left edge x 480 px, top y 28 px, bottom y 145 px; the eight contact pads end at x 598 px, 0.13 mm short of the board end. Footprint box used as the body: size **estimate**; height **estimate** | Position ±0.3 mm |

### Choices made deliberately

- **USB socket depth and height.** As on the 4.0: the shape spans lip and body (`w` 5.6, front
  0.7 past the edge, back 4.9 in), and `h` is 2.5, the body top above the board. 3.07 is the
  front tabs' full height, which reaches below the board's top face (research note 6).
- **Shapes.** Every shape is from the library; no `box` was needed. U1, U2, U4 and U6 are `chip`:
  flat packages with no legs on the render or the store photos. U3 is `chip`: its pads sit under
  the body edges and the store photo shows only pad ends at two sides, no legs. U5 is `chip-soic`
  because the render puts its three pads per side well outside a narrow body outline and the
  store photos show gull-wing legs on two sides (the recipe's rule). Its legs point along x, so it
  is turned `rot` 90 with `w` (length) 2.9 and `d` (across the legs) 2.8. The library draws a
  `chip-soic` under 4 mm long as a SOT-23 with 3 or 5 legs; U5 has 6, so it is drawn with 5 (note
  2 for the coordinator, at the top of this file).
- **Memory card socket direction.** No source says which way the card goes in. The socket is
  drawn with its opening toward the board's far end (`rot` 0, +x): its other three sides face the
  On/Off column 1.8 mm away and the two long rows, so the board end is the only open side. This is
  a reasoned choice, not a sourced fact.
- **Memory card socket overhang.** The research notes say the socket overhangs the far end, but
  no fact says so; the render's contact pads stop 0.13 mm short of the edge, and the photos show
  the socket ending at the board end. It is drawn inside the outline, with no `overhang`.
- **Chip turns.** No source gives pin 1 or marking direction for U2 to U6 on the current board,
  so every `chip` has `rot` 0. U1's pin-1 dot on the card photo (an older board, DVJ6A) is at the
  USB end on the pin 0 side, which is the −x, +z corner `rot` 0 gives. U5's `rot` 90 sets the leg
  direction only; its pin 1 is not sourced.

### Estimates, in one list

U1 height 1.2 mm. U2 size 3 × 3 and height 0.9. U3 size 4 × 4 and height 0.6. U4 size 2 × 2 and
height 0.8. U5 size 2.9 × 2.8 and height 1.1. U6 size 3 × 3 and height 0.9. Y1 size 2.5 × 3.2 and
height 0.8. Y2 size 3.2 × 1.5 and height 0.9. D3 size 0.8 × 1.6 and height 0.6. D4 size 0.5 × 1.0
and height 0.5. J2 size 12.04 × 11.93 (its footprint box on the render) and height 1.9. J2's
opening direction is reasoned, not sourced. No pin or pad position is estimated: the On/Off
column's spacing and its place across the board are measured on the drawing and the render, and
every other hole and pad is placed from printed dimensions.

## Pin data decisions

- **Interrupt tag.** Every numbered pin can interrupt (card F27, `digitalPinToInterrupt` F129),
  so by the settled rule no pin carries the tag and `pinIntro` says so.
- **Bus defaults.** `default: true` only on the ports recipe step 7 names: Serial1 RX 0 and TX 1,
  SPI CS 10, MOSI 11, MISO 12, SCK 13, Wire SDA 18 and SCL 19 (F125 to F127), as on the 4.0. The
  USB host and USB device D− and D+ also carry `default: true` on their `usb` role: it is their
  only function. Research note 13 suggests marking the first pin of every port (Wire1, Wire2,
  SPI1, Serial2 to Serial8) as default; the recipe's step 7 and the pilot were followed instead,
  and those ports are listed with no `default`. Second choices (SPI1 on 38 and 39) say so in a
  note.
- **Grey labels.** MISO1 and OUT1A on pin 39, CS1 and IN1 on pin 38 are grey on the front card
  (F83). MISO1 and CS1 there are confirmed as SPI1's second choices by the SPI library (F131), so
  they are bus roles without `default`; OUT1A and IN1 there have no code fact, so they are only in
  `functions`, marked "grey on the card". CTX1 on pin 11 is printed black on this card (checked at
  8×), so it is a CAN role like CTX1 on pin 22.
- **CAN and I2S.** Listed as bus roles without `default`, from the front card. S/PDIF and MQS stay
  in `functions` (no bus kind for them).
- **PWM.** From `digitalPinHasPWM` (F128): pin 41 has no PWM tag although the store page's timing
  section names it (conflict on the page).
- **Ethernet holes.** The schema has no Ethernet bus kind, so RX+, RX−, TX+ and TX− are category
  `bus` with "Ethernet receive" or "Ethernet transmit" in `functions` and a note, and no `buses`
  entry. LED is `digital`, type O, with a note that it has no pin number in code (back card, F120)
  and so is not a spare pin (note 5 for the coordinator). No `type` is given for the four signal
  lines.
- **USB device pads.** D− and D+ under the USB socket are labelled on the back card and can take
  a soldered wire, so by recipe answer 3 they are pin entries (research note 9 asks the
  coordinator to confirm; note 3 for the coordinator). No source in the research file says they
  carry the same signals as the Micro-USB socket, so they have no `sharedWith` and no warning.
- **Careful warnings.** Pin 13 (LED), Vin and VUSB (joined), all three 3.3V positions (250 mA,
  not an input), On/Off, Program and VBAT. VBAT's warning leads with its catch: like every pin
  except Vin and VUSB it must not get more than 3.3 V (F23), and it is meant for a 3 V coin cell
  (F215, F86). No pin has a source for Do not use. The 4.0's "USB host has no power switch"
  warning does not apply: the 4.1 has a current limited switch (F223, research note 14).
- **Watch-outs.** Six: 3.3 V signals, Vin and VUSB joined, 3.3V pins, pin 13, Ethernet holes at
  2 mm, and "Pins 41 to 33 count backwards". That last one lights pins 41 to 33, which count down
  at the far end of the Vin row; its text adds that 42 to 47 reach only the memory card socket,
  used with `SD.begin(BUILTIN_SDCARD)`. "Program is not reset" is a Careful warning on the
  Program hole and the button's summary instead, to stay within six. This departs from the
  recipe's list, so it is note 4 for the coordinator.
- **Attribution.** "Higher signals may damage your Teensy" is PJRC's own wording from the
  comparison table (F300), so the first watch-out gives it as "PJRC says", as the 4.0 pilot does.
- **Level shifter.** The first watch-out's sentence about a level shifter explains what to do and
  carries no citation, as in the worked example. The same goes for the short explanations of I2S,
  TDM, S/PDIF, a ball grid array and a PHY.
- **One name per thing.** The supply pin is "Vin" everywhere, as the front card prints it; "VIN"
  is left only inside PJRC's quoted sentence in the Vin voltage conflict. The socket is the
  "memory card socket" everywhere. Sizes in bytes use "KB" and "MB", resistor values "kΩ".

## Conflicts

The page shows twelve: current per pin, PWM count, which pins have PWM (41 and 53 against 51 and
54), flash and EEPROM, Vin voltage with the August 2022 start-up change, parts fitted against the
schematic, the main chip's name (the comparison table's `IMXRT1062DVJ6` against the store page's
and schematic's `MIMXRT1062DVJ6B`, the first entry of the research file's
`conflictsBetweenSources`, entered as recipe step 11 asks), who makes the
board (SparkFun since March 2025, no design change listed for it), SPI port count, how Ethernet is
connected, the Ethernet chip's name, and the highest signal voltage (PJRC 3.3 V against NXP's
0.3 V above the I/O supply, F23 and F234).

The Ethernet chip is "DP83825I" everywhere on the page (part number, features, conflict), as the
datasheet PJRC links names it (F260).

Not shown: names against printed labels (handled by `printed`); pad 51's grey SCL1 (pad 51 is not
on the page); the store page's rev 3 card picture against the rev 4 PDF (no difference visible).

## Left out

- Total current from all pins together: PJRC says a limit exists but gives no number. The row is
  in the limits table with "Not specified by PJRC".
- Absolute maximum current per pin, absolute maximum for Vin and VUSB at board level, and a board
  operating temperature: no source gives them.
- The VBAT voltage range: PJRC says only "a 3 volt coin cell"; the chip's VDD_SNVS_IN range is
  behind diode D2 (F216), so it is not the VBAT pin's range.
- The current the USB host switch allows: the store page gives none.
- Power consumption: the only figure on the 4.1 page names the Teensy 4.0 (recipe Pitfall 4).
- A "no wireless" fact chip: no PJRC sentence says it. The filter is set to none because no radio
  part is on the board.
- Pins read at reset: NXP's boot pins (pins 6, 9 and 32) depend on a fuse PJRC does not document,
  so no Careful warning.
- The card size. The page says "memory card", because no fact in the research file names the
  socket's size. The store page's comparison table cell reads "Micro SD Socket" for the Teensy
  4.1, but the research file does not record it, so it is not on the page.
- Whether the USB device pads D− and D+ carry the same signals as the Micro-USB socket: no fact.
- The size of the USB device pads: no source.
- The current part number of the memory card socket J2 (changed March 2023): not given.
- What to connect to the Ethernet LED hole and how much current it gives: no sentence.
- Pads 48 to 54 on the two empty memory chip footprints, and the footprints themselves (recipe
  answer 3), named in `modelNote` only.
- Pins 42 to 47 as pin entries (recipe answer 3); they are named in the memory card socket's text
  and facts. With them go the second-choice pins on 44 to 47 (Wire1, Serial5) and on 48, 52 and
  53 (Serial8, Serial1).
- The 11 underside test points (F288): none is a header pin.
- Q1, D1, D2, F1, L1 to L3, C33 and the other passives: no watch-out names them. C33 is named in
  the USB host switch's text only.
- The Vin and VUSB cut pads: shown on the back card, never dimensioned, so not drawn. The
  watch-out and limits text name them.
- The i.MX RT pad behind each pin (`CORE_PINn_CONFIG`, F151 to F205): kept in the research file
  for checking, not shown.
- Input thresholds (F302), the chip's ESD rating (F241), the overclocking speed, CPU voltages,
  RTC RAM, the VBAT power state default and the other items in the research file's
  `alsoWorthKnowing`: true, but no place in the page's copy.
- The marking on the regulator in PJRC's March 2022 change photo: not readable (research
  leftOut).
- Whether boards made by SparkFun differ from the March 2023 design: no source says. The "Who
  makes the board" conflict says so.

## Licences

No licence or copyright notice appears on the store pages, `techspecs.html`, `pinout.html`, the
two cards, the dimension drawing and its photos, the schematic, the placement renders or the
store photos. "Teensy" is a registered trademark. Facts are stated and linked; nothing is copied.
`pins_arduino.h` and `core_pins.h` carry an MIT-style licence with an extra clause 2; the SPI
library is GPL-2.0 or LGPL-2.1; `WireIMXRT.h` is MIT-style with a funding notice. Only pin numbers
were read from them. The NXP datasheet is "© NXP B.V. 2024. All rights reserved."; only numbers
were read.
