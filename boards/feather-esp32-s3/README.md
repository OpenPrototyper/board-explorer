# Adafruit ESP32-S3 Feather: build notes

`board.json` in this folder is the page, as data. `research.json` holds every source and fact with
its quote (308 facts, all confirmed by a second pass); its facts were not changed by this build.
These notes record where the geometry came from, which numbers are estimates or measurements, the
choices made while writing the page, the licences of the files read, and what was left out. Built
on 2026-11-25 from `docs/recipes/README.md` and `docs/recipes/adafruit-feather.md`.

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
pin rows (USB end negative, far end positive), `z` across them (JP1 side positive, JP3 side
negative). On the flat drawing the USB end is at the top, JP1 on the left and JP3 on the right, as
in Adafruit's pin diagram. Shapes stand on the top face; `h` is height above it.

## Files used for the model

None of these files is in the repository. Each was downloaded into its own new folder in the build
scratch directory (`~/.cache/board-explorer-scratch/build/feather-esp32-s3/downloads/<n>/`), read
there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `Adafruit ESP32-S3 8MB No PSRAM.brd`, Eagle 9.6.2, board revision C (the PID 5323 board with the LC709203F), 444,799 bytes, the same size as in research | https://github.com/adafruit/Adafruit-Feather-ESP32-S3-PCB/blob/main/Adafruit%20ESP32-S3%208MB%20No%20PSRAM.brd | Outline, holes, header pads, surface pads of the two sockets and the small chips, part centres and turns, silkscreen and documentation outlines | Creative Commons Attribution-ShareAlike 3.0 Unported (`license.txt` in the repository, fact F285). Credit, as the repository README asks: "Designed by Limor Fried/Ladyada for Adafruit Industries" (F284). |
| `5323 Feather ESP32-S3.step`, AP214, time stamp 2024-07-09, 3,636,928 bytes | https://github.com/adafruit/Adafruit_CAD_Parts/blob/main/5323%20Feather%20ESP32-S3/5323%20Feather%20ESP32-S3.step | Board thickness, body boxes and heights of every part drawn except the MAX17048 | MIT, "Copyright (c) 2016 Adafruit Industries" (Adafruit_CAD_Parts `LICENSE`, F286). |
| `5580 MAX17048.step`, AP214, 710,978 bytes | https://github.com/adafruit/Adafruit_CAD_Parts/blob/main/5580%20MAX17048/5580%20MAX17048.step | Body size and height of the MAX17048's TDFN8 2 × 2 mm package (component `TDFN8_2X2MM:X3`) | MIT, as above. |
| Learn photo `adafruit_products_FESPS3_pinouts.jpg` (asset 118387), 2520 × 2637 px, 5,748,352 bytes: the 8 MB, no PSRAM sister board (PID 5323; its back prints "8MB Flash No PSRAM" and a circled D) with the MAX17048 | https://learn.adafruit.com/assets/118387 | The MAX17048's position (measured, below), the battery socket's opening, the mirror check. Not cited for the printed labels (fix round 1) | No licence printed on the Learn pages. Viewed only, never copied. |
| Shop photos 5477-11 (top) and 5477-10 (side), 970 × 728 px | https://www.adafruit.com/product/5477 | The printed labels and the MAX17048's place on product 5477 itself (top, F42, F273), the STEMMA QT socket standing upright (side, F250), the mirror check | No licence printed. Viewed only, never copied. |

The schematic, the PrettyPins PDF, the code files and the datasheets were not opened again for this
build: every pin, part and limit fact on the page comes from `research.json`, where each is quoted.
A check script compared each header pin's `code` and `functions` with the research facts for the
schematic net, Espressif's pin table, CircuitPython `pins.c` and the Arduino variant: all 21 GPIO
pins match, and the `printed` labels match facts F40 and F41.

## How positions were read

```
python3 -I tools/positions/eagle.py "<scratch>/downloads/1/Adafruit ESP32-S3 8MB No PSRAM.brd" --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "<scratch>/downloads/2/5323 Feather ESP32-S3.step" --top left
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py "<scratch>/downloads/6/5580 MAX17048.step" --top left
python3 -I tools/positions/table.py <scratch>/notes/csv/max17048.csv --board 50.80 22.86 --top left --y up
```

`--top left` puts USB, which is at Eagle `-x`, at the top of the flat drawing (recipe decisions).

Warnings: `eagle.py` and `table.py` printed none. Each `step.py` run printed one: "board: solid
'Board:1', 1.570 thick; its box is taken as the outline's box".

**Anchor check (recipe Step 15).** Outline 50.80 × 22.86 mm, corners rounded 2.54 mm. Plain holes,
drill 2.2, at Eagle (48.26, 1.8415) and (48.26, 20.955), print at site (22.86, 9.588) and
(22.86, −9.525): from the outline centre that is Eagle (+22.86, −9.59) and (+22.86, +9.53), the
recipe's anchors. `U1` element origin at Eagle (40.64, 11.43), R270, prints at site (15.24, 0), the
recipe's (+15.24, 0). So site x is Eagle x and site z is minus Eagle y, as expected.

**Surface pads.** `eagle.py` lists pads only for through-hole or edge pads, so it gives none for the
battery socket `X1`, the STEMMA QT socket `CONN1` or the chips. A small script in the build scratch
directory (`scripts/pads.py`) imported `eagle.py`'s own `load`, `outline_geometry`,
`package_geometry` and `placer` and `frame.Frame`, and printed every pad through `Frame.point`: the
same code path the tool uses, so no axis was converted by hand. It reproduced every `JP1` and `JP3`
pad of the tool's output exactly. The same script printed the silkscreen (layer 21) and
documentation (layer 51) outlines used below.

**Which tool gives a part's centre.** `eagle.py` centres a part on its pad area, which for a socket
or the module is not its body. So every part's body box (centre, size, height) comes from `step.py`
on Adafruit's 3D model, which is the same revision C design as the board file. Where both files
show the same part, the centres agree to 0.001 mm (U2, U3, U5, SW1, SW2, LED1, CHG, D3, X1). The
one exception is the MAX17048, which neither file has (below).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 50.80 × 22.86 mm | Board file outline, layer 20 (`eagle.py`, F28) | Exact |
| Corner radius | 2.54 mm | Board file: 90 degree arcs (F28); the tool's outline runs from 22.86 to 25.40 in each corner | Exact |
| Thickness | 1.57 mm | 3D model board solid (`step.py`, F32) | From the model, not an estimate |
| Holes at the USB end | (−22.86, ±8.89), 2.5 mm, plated | `eagle.py` holes from `U$31`, `U$32` (`MOUNTINGHOLE_2.5_PLATED`, F281) | Exact |
| Holes at the far end | (22.86, 9.588) and (22.86, −9.525), 2.2 mm, plain | `eagle.py` holes from `<plain><hole>` (F282). Not symmetric about the centre line; not rounded | Exact |
| Mask, silk, pads | `#1B2333`, `#E9EDF5`, `#D4AF37` | Black mask, white silk and gold pads on Adafruit's photos (F43) | Sure |

## Headers

| Header | Style | Origin (pin 1) | Pitch, step | From |
|---|---|---|---|---|
| `JP1`, 16 pins | `holes` | (19.05, 10.16), TXD0 (printed DB) | 2.54, −1 along x | `eagle.py` pads 1 to 16 |
| `JP3`, 12 pins | `holes` | (−8.89, −10.16), VBAT | 2.54, +1 along x | `eagle.py` pads 1 to 12 |
| `X1` battery socket, 2 pins | `socket` | (−15.478, −4.238), GND | 2.0, +1 along x | `pads.py`, surface pads 1 (GND) and 2 (VBAT) |
| `CONN1` STEMMA QT, 4 pins | `socket` | (−1.362, 1.5), GND | 1.0, −1 along z | `pads.py`, surface pads 1 (GND), 2 (VSENSOR), 3 (SDA), 4 (SCL) |

- Pins are numbered as the board file numbers its pads (settled rule). `JP1` pad 1 is TXD0 at the end
  away from USB and pad 16 is RESET at the USB end; `JP3` pad 1 is VBAT at the USB end. The two rows
  count in opposite directions. PrettyPins prints no numbers, so there is no numbering conflict.
- The rows are exactly 20.32 mm apart (z ±10.16), unlike the RP2040 Feather.
- Socket pins sit on the surface solder pads, where the board file puts them. The socket bodies are
  separate parts at the same place (recipe Answer 5). The battery socket's names come from the
  schematic (F243), the STEMMA QT socket's from Adafruit's "SCL, SDA, 3.3V, GND" (F251); its 3.3V
  pin is the switched supply VSENSOR (F247, F252), and its note says so.
- `printed` comes from Adafruit's top photo of product 5477 (`shop-photo-top`, F42), which shows the
  same labels as the Learn photo of the 8 MB sister board (F40, F41). It is set only where it differs
  from the name: DB, MO, MI, 3V, RST, BAT, USB and the bare numbers 13 to 5. Those 15 pins cite
  `shop-photo-top`, not the Learn photo (fix round 1).

## Parts

Centres are (x, z). Sizes are `w` along x and `d` along z before turning, then `h`.

| Part | Designator | Shape, rot | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| Module board (`module`) | U1, ESP32-S3-MINI-1 | `module`, 0, overhang | 15.49, 0 | 20.5 × 15.4 × 0.8 | 3D model solid U1#2, the module's own board, x 5.24 to 25.74: 0.34 mm past the far edge (25.40), so `overhang`. Its antenna end (solid U1#4 and Espressif's 5.05 mm antenna area, F236) is +x, as the shape convention wants, so rot 0 | ±0.05 mm |
| Shield (`can`, on the module) | U1 | `can` | 12.515, 0 | 13.55 × 14.0 × 2.55 | 3D model solid U1#3: base 0.80, top 2.55 above the board; 0.5 mm in from the module's end away from the antenna, as Espressif draws it (F236, F237) | ±0.05 mm |
| USB-C (`usb-c`) | X3, CUSB31-CFM2AX-01-X | `usb-c`, 180, overhang | −22.533, 0 | 7.9 × 8.94 × 3.22 | 3D model box: x −26.483 to −18.583, 1.08 mm past the USB edge. The body runs from 0.98 mm below the top face to 3.22 mm above it (F240); the shape draws only the 3.22 mm above. Opening toward −x: `asSocket` and the photos | ±0.05 mm |
| Battery socket (`battery-socket`) | X1, JST PH 2-pin | `jst`, 270 | −14.478, −7.338 | 7.6 × 7.9 × 4.8 | 3D model housing solid X1#3 (x −18.428 to −10.528, z −11.138 to −3.538). The contact tails and pads 1 and 2 are on its +z side and the two mounting pads on its −z side, so it opens toward −z, the JP3 edge: `eagle.py` `asSocket` says rot 270, and the photos show the opening at that edge. `w` and `d` are as before turning (the tool's `asSocket` for the solid) | ±0.05 mm |
| STEMMA QT (`stemma-qt`) | CONN1, JST SH 4-pin | `box` | −3.048, 0.04 | 2.9 × 6.0 × 4.3 | 3D model housing solid CONN1#7 (base 0.05, top 4.30). The board file's silkscreen outline, 2.9 × 6.1 centred (−3.084, 0.05), agrees. The whole component with its solder tails is 3.6 × 6.0 centred (−2.698, 0.04) (F249); the housing alone is drawn. Why `box`: below | ±0.05 mm |
| Reset button (`reset-button`) | SW2, KMR2 | `button` | −14.605, 6.286 | 4.5 × 3.2 × 2.51 | 3D model (F267); legs along x, as the shape draws them | ±0.05 mm |
| Boot button (`boot-button`) | SW1, KMR2 | `button` | −4.445, 6.223 | 4.5 × 3.2 × 2.51 | 3D model (F267) | ±0.05 mm |
| NeoPixel (`neopixel`) | LED1, SK6805 1515 | `led-rgb` | 4.0, 3.302 | 1.5 × 1.5 × 0.48 | 3D model (F264); the board file's centre is 4.001 | ±0.05 mm |
| Red LED (`red-led`) | D3, 0603 | `led` | −23.94, −6.096 | 1.6 × 0.79 × 0.71 | 3D model: terminals to terminals 1.60 mm along x, body 0.787 mm, lens top 0.709 mm (F260) | ±0.05 mm |
| CHG LED (`charge-led`) | CHG, 0603 | `led` | −23.94, 5.969 | 1.6 × 0.79 × 0.71 | Same as the red LED | ±0.05 mm |
| Regulator (`regulator`) | U2, SOT23-5 | `chip-soic`, 0 | −9.855, 1.27 | 3.0 × 3.0 × 1.4 | 3D model (F256). Pads 1 to 3 on the +z side with pad 1 at −x (−10.805, 2.57), so rot 0 puts pin 1 at −x, +z; `chip-soic` under 4 mm long with `d` ≥ 0.9 `w` draws five legs | ±0.05 mm |
| Charger (`charger`) | U3, MCP73831 SOT23-5 | `chip-soic`, 0 | −7.29, −4.826 | 3.0 × 3.0 × 1.4 | As the regulator; pad 1 at (−8.24, −3.526), −x, +z | ±0.05 mm |
| STEMMA QT regulator (`stemma-regulator`) | U5, SOT23-5 | `chip-soic`, 0 | 0.127, 5.842 | 3.0 × 3.0 × 1.4 | As the regulator; pad 1 at (−0.823, 7.142), −x, +z | ±0.05 mm |
| Battery monitor (`battery-monitor`) | MAX17048 (no designator: not in any board file) | `chip`, 0 | −3.825, −6.571 | 2.0 × 2.0 × 0.4 | **Measured from Adafruit's photo** (Learn asset 118387), see below. Body 2.0 × 2.0 × 0.40 (base 0.05) from Adafruit's 3D model of its MAX17048 breakout, 5580 (F275), through `step.py`: README section 6.3 step 2, another Adafruit 3D file with the same part number | Position ±0.1 mm; turn unknown (Estimates 1) |

Turns: every part in the board file sits at a right angle, so no part was squared up.

**The STEMMA QT socket is a `box`.** Part `stemma-qt` uses the `box` shape because nothing in the
shape library draws a top-entry socket: the `jst` builder draws a housing whose opening is on its +x
face, and `rot` only turns a shape about the vertical axis, so any `jst` would show this socket as a
side-entry one. Adafruit's side photo (F250) shows it standing upright with its opening on top,
although the board file's footprint and the schematic's device are named right-angle (`JST_SH4_RA`,
`_QTRA`). The 3D model gives only its size: the whole part 3.60 × 6.00 mm and 4.30 mm tall (F249),
the housing solid 2.90 × 6.00 mm with its top 4.30 mm above the board; it says nothing about where
the opening is. So the page cites the photo alone for the direction (fix round 1, finding 5). The
plain block is the right size and in the right place, and does not show a wrong opening. The
recipe's shapes table expected a right-angle socket and the `jst` shape; see Open for the
coordinator.

**The MAX17048's position.** The board file (revision C) and the 3D model both still have the
LC709203F at `IC1`, so neither places the MAX17048 (recipe decisions; Answer 3 does not apply,
because the 3D model shows the old chip, F272). Research measured it on the full-size Learn photo
of a board with the MAX17048: header pad rings fitted to their 28 board-file positions (41.85 px per
mm, 0.017 mm RMS), giving the chip's centre at Eagle (21.575, 18.001), 2.0 mm square, leads 0.5 mm
apart (F274; a second pass repeated it independently within 0.05 mm). Those readings went into
`notes/csv/max17048.csv` in the drawing's own frame (`IC1-MAX17048,21.575,18.001,2.00,2.00,top`)
and through `table.py`, which printed site (−3.825, −6.571), 2.0 × 2.0. This build checked it by
eye on a crop of the same photo, using the JP3 pad pitch as the ruler: the chip's centre sits about
0.07 mm toward USB from pad 3 (USB) and about 3.56 mm below it, which is Eagle (21.52, 18.03),
within 0.06 mm of the reading. The Learn photo shows a PID 5323 board; the PID 5477 shop photo
5477-11 shows the same chip in the same place (research notesForBuilder 22).

## Estimates

1. **MAX17048 turn (rot 0).** No source places the chip's pin 1 (research leftOut 6), so the `chip`
   shape's pin-1 dot at its −x, +z corner is not a claim. The photo shows its marking "7048 1CA6"
   reading along +x with its leads in two rows along x, which rot 0 matches.

Nothing else on the page is an estimate. No pin position is estimated. The MAX17048's position is a
**measurement from a photo** (above), not an estimate. The board thickness (1.57 mm) and every body
size and height come from Adafruit's 3D models.

## Choices made while writing the page

- **Names** follow PrettyPins, the maker's pin table (F39): RESET, 3.3V, VBAT, VBUS, MOSI, MISO,
  TXD0. The silkscreen's RST, 3V, BAT, USB, MO, MI and DB appear only as `printed`.
- **DB is a header pin.** The recipe's per-board note says the DB pad has nothing fitted and is "not
  a header". The board file disagrees: `JP1` is a 16-pad `1X16_ROUND` whose pad 1 is net TXD0
  (F36, F48, F49), it is labelled DB on the top silk and "Debug TX" underneath (F40, F44 to F46), and
  the board comes with two 16-pin strips (F297), so a header pin can be soldered into it. The
  recipe's own Step 16 also gives `JP1` 16 pins. README section 4 ("a person can plug a wire into it
  or solder one to it, and the maker labels it") makes it a pin: `txd0`, `code` 43 from Espressif's
  pin table (F50) and the Arduino core's UART0 pin (F54), category `bus`, a serial Transmit role with
  no `default` (research notesForBuilder 5). It carries a note, not a warning (notesForBuilder 8).
- **`code`** is the GPIO number (recipe decisions), from the schematic nets, Espressif's pin table,
  CircuitPython `pins.c` and the Arduino variant, which all agree.
- **Default buses** come from the Arduino variant and CircuitPython `mpconfigboard.h`, which agree:
  UART TX 39 / RX 38, I2C SDA 3 / SCL 4, SPI SCK 36 / MOSI 35 / MISO 37 (F202 to F206). No header pin
  has a default SPI chip-select: Arduino's `SS` is GPIO42, which reaches no pin (F203, F204).
- **`functions`** are Espressif's names from the MINI-1 datasheet's Table 3-1, in the table's order
  (recipe: alternate functions come from the chip maker).
- **Tags.** `pwm` on all 21 GPIO pins (any peripheral output can be routed to any GPIO, F164).
  `analog-in` on A0 to A5 and D5, D6, D9 to D13 (F157, F158), with `limited: true` on the ADC2 pins
  A0 to A4 and D11 to D13, explained once in `tagFootnote` (F159, F160). Unlike the RP2040 pilot, the
  A pins carry the tag although their category is Analog: without it the page could not mark A0 to
  A4 as limited, and A5 carries it unmarked so the six read alike. SDA and SCL have no `analog-in`
  (research leftOut 11). `touch` on A4, A5, D5, D6, D9 to D13, SCL and SDA (Espressif's TOUCH
  functions). No `interrupt` tag; the pin intro says Espressif's driver can give each GPIO pin its
  own handler, in the words of F166, not "every pin can" (research leftOut 10). No `dac`,
  `input-only` or `5v-tolerant`.
- **Careful** on D13 (red LED, F183) and on SDA and SCL (STEMMA QT socket, battery monitor at 0x36,
  pull-ups; F185, F186, F190). No start-up warning on SDA (GPIO3): Adafruit says no header pin is a
  bootstrapping pin, and the chip ignores GPIO3 while its eFuses are at their factory values
  (settled rule; F192 to F194; a conflict entry explains it).
- **I2C pull-up value.** The page says 10 kΩ, following the schematic and board file (F186, F187)
  and the "103" marking on the revision D photo (F188), against Learn's "5k" (F150, F156). Research
  left this to the coordinator; this build applied README rule 3 (part values: the schematic beats
  prose) and shows the disagreement. See Open for the coordinator.
- **Regulator** is named "AP2112 or RT9080 (3.3 V)" as the schematic does (F253); the July 2022
  note is cited as the 5323 page's statement (F226 second pass), with the repository's word that
  5323 and 5477 share the design (F9).
- **CHG LED** is one orange LED (schematic, F257), not Learn's yellow; no power-on LED (schematic).
- **NeoPixel power** is GPIO21 directly (schematic, F261), not a regulator (Learn power page, F299).
- **The STEMMA QT regulator U5** is drawn as its own part, because two watch-outs and the SDA and
  SCL notes depend on it (README section 4: support chips are drawn when a watch-out names them).
- **Battery monitor and SDA/SCL.** The page says the MAX17048 shares the SDA/SCL bus. Its address and
  I2C use are Adafruit's (F190, F191); that the monitor sits on the SDA/SCL nets is the revision C
  schematic's (F185, the LC709203F in the same place). VBAT is not listed as the monitor's supply,
  since only the revision C schematic shows that, for the older chip (F175).
- **Arduino board name** "Adafruit Feather ESP32-S3 2MB PSRAM" is in the pin intro (F18), since the
  4 MB and 8 MB boards need different entries.
- **CircuitPython names.** `board.` plus the pin name shown, for GPIO pins only, and TXD0 has none
  (research leftOut 9). The pin intro says "For a GPIO pin" as the pilot does (fix round 1): `pins.c`
  has no `board.VBAT`, `board.EN`, `board.VBUS`, `board.RESET` or `board.GND`.
- **Watch-outs**, most damaging first: 3.3 V signals (with VBUS, VBAT and EN named, as the pilot
  does), battery type and polarity, back-powering, the 500 mA regulator with the module's 355 mA
  transmit peak (F306), GPIO7 and the STEMMA QT power, and serial messages not going to TXD0. That
  watch-out calls the pin "TXD0 (printed DB)" once and TXD0 after, so the page has one name for it.
- **Limits.** The 1500 mA total is the chip's absolute maximum (F223); its row note and the drive
  note add that the pins run from the board's 3.3 V regulator, 500 mA at peak and shared with the
  module (F225, F26), so a beginner does not read 1500 mA as what the board supplies. The input
  ceiling of 3.6 V cites the MINI-1 datasheet (VDD + 0.3 V, F219) beside Espressif's FAQ. The
  module's supply current is written 500 mA, like every other row (F218 gives 0.5 A).
- **Families** `feather` then `esp32`, as the XIAO ESP32-C3 page lists `xiao` then `esp32`.
- **Aliases** do not include products 5323 and 5885: they differ in memory or antenna, so they are
  named in `modelNote` only (recipe: aliases or modelNote).

## Mirror check

Done on the flat-drawing rules (poster x is −z, poster y is x) against Adafruit's own pictures,
turned so USB is at the top: JP1 is on the left with RESET at the top and TXD0 (DB) at the bottom;
JP3 is on the right with VBAT at the top and SDA at the bottom; the battery socket is top right,
opening toward the right edge; the Reset and Boot buttons are on the left, Reset nearer USB; the
CHG LED is top left beside RST and the red #13 LED top right beside BAT; the STEMMA QT socket is mid
board, the NeoPixel beside the module on the JP1 side, and the MAX17048 under the USB label on the
JP3 side; the module and its antenna are at the bottom. All of this matches PrettyPins (F39; research
notesForBuilder 18), the Learn photo and shop photo 5477-11. The 3D render and screenshots were not made here
(this build runs no site build); the same check is due on the first `board:check`.

## Left out

From `research.json` `leftOut`, kept off the page or written around:

- A maximum current per pin: Espressif gives typical values only. The drive table has the row with
  "Not specified by Espressif" and the typical values marked typical.
- A recommended total current from all pins: only the 1500 mA absolute maximum is published (it is in
  the absolute maximum table).
- Maximum voltage on VBUS and VBAT, and the regulators' input range: the row says "Not specified by
  Adafruit". The schematic symbol's "3.75-6V" is a part note, not a board rating.
- An exact charge current: the page says about 200 mA, citing the schematic's note, with no computed
  figure.
- Which regulator, AP2112 or RT9080, a given board carries.
- The MAX17048's pin-1 corner and exact outline (Estimates 1).
- Changes in revision D other than the battery monitor and the silkscreen: none is listed anywhere.
- Header strip size and height: no source for this product gives them.
- A CircuitPython name for DB: there is none.
- A sentence saying every GPIO can raise an interrupt: the pin intro uses F166's wording instead.
- Whether SDA and SCL work as analog inputs with the pull-ups fitted: no source says, so no tag.
- A sentence saying the headers come loose in the bag: only the shop photo shows them (F297), so
  `modelNote` cites the photo.
- Licences of the Learn pages, shop pages and photos: none is printed.

Also left out by this build:

- **"Usually soldered pointing down."** The recipe's decision asks `modelNote` to say so, but no
  research fact for this board says it (the pilot cited an assembly page that this board's research
  did not open). `modelNote` says only that the strips come loose, from the photo.
- Parts not drawn: the LC709203F `IC1` and the empty BME280 footprint `U4` of the board file (recipe
  trips; F271, F276, F277); resistors, capacitors and the resistor pack R3; Schottky diode D4
  (MBR540) and MOSFET Q3 (DMG3415U) of the power path; test pad TP1 on the underside (named in the
  Boot button's facts); fiducials. Passives and support parts are left out unless a watch-out names
  them; only U5 is named, and it is drawn.
- The PID 5885 antenna connector conflict (u.FL against w.FL, F292, F293): that board is not
  modelled, and `modelNote` names its w.FL socket from its own shop page.
- `alsoWorthKnowing` items with no place in the page layout: TX being the JTAG MTCK pin, GPIO26 and
  GPIO48 inside the module, GPIO34's double-tap circuit, the USB-C CC resistors, the power path, the
  extra Arduino A6 to A14 names, CircuitPython's `board.D3` style aliases, the "µUSB charge" back
  print, the Windows 7 and 8 note (F307) and `cdc_on_boot` (F308). Deep-sleep current is in the
  features.
- Module storage temperature (−40 to 105 °C, F217): not in the limits tables the page uses.

## Open for the coordinator

1. **STEMMA QT socket drawn as a `box`** (above). The recipe expected a right-angle socket and the
   `jst` shape; research (F250, conflict "STEMMA QT socket orientation") and this build's look at
   the side photo show a top-entry socket, which the `jst` builder cannot draw with its opening up
   (`SHAPE_KINDS` in `src/schema/board.ts` and design 18.6 were checked again in fix round 1: no
   top-entry variant). Research notesForBuilder 17 suggested stopping if `jst` could not draw it;
   this build used the library's `box`, which README section 4 provides for exactly this, rather
   than stopping. The reviewer agrees the size and place are right and leaves the ruling to you:
   accept `box`, or park the board until a top-entry `jst` exists. If one is added, swap the shape
   (same centre, w 2.9, d 6.0, h 4.3).
2. **DB as header pin 1 of JP1**, against the recipe's per-board note (Choices). The board file,
   the photos and the recipe's own Step 16 support it, and the fix-round-1 reviewer agrees the page
   is right. The recipe's `feather-esp32-s3` note ("Nothing is fitted to it: not a header") should be
   corrected so later reviewers do not undo this.
3. **I2C pull-up value, 10 kΩ** (Choices; research conflict "I2C pull-up value" asked the
   coordinator to confirm). If the ruling is "no value", the SDA, SCL and U5 texts drop "10 kΩ" and
   the conflict entry stays.
4. **`modelNote` has no "soldered pointing down"** (Left out): it needs a research fact first. The
   pilot cites an Adafruit assembly page (`learn-assembly`) for the same sentence; research for this
   board opened no such page. Once research adds the equivalent page with a quote, the sentence can
   go in.
5. **`analog-in` tag on A0 to A5.** The pilot (A0 to A3) and the worked example (VP, VN) put analog
   pins in `analog` with no `analog-in` tag; this page adds it so A0 to A4 can carry the ADC2
   `limited` mark, and A5 has it unmarked so the six read alike (Choices). The reviewer raised it as
   a cross-page question, not an error. If the ruling is "no tag on `analog` pins", the ADC2 limit on
   A0 to A4 needs another home (a note on each pin, or the pin intro).

## Fix round 1 (2026-11-25)

What the reviewer's 14 findings changed. Nothing else on the page was rewritten, no geometry
changed, and `research.json` was not touched. The only file opened again was the scratch copy of
the Learn photo, to see its back print "8MB Flash No PSRAM" for the source label.

| Finding | Change |
|---|---|
| 1 `box` for STEMMA QT | None; for the coordinator (Open 1). |
| 2 DB as JP1 pin 1 | None; the reviewer agrees the page is right (Open 2). |
| 3 "soldered pointing down" | None; needs a research fact (Open 4, Left out). |
| 4 CircuitPython sentence | The pin intro reads "For a GPIO pin, the CircuitPython name is `board.` ...". |
| 5 STEMMA QT direction | `stemma-qt` body and the "STEMMA QT socket direction" conflict cite only `shop-photo-side` for upright and open at the top; the conflict says the 3D model makes it 4.3 mm tall. |
| 6 Learn photo is PID 5323 | The 15 pins with `printed` cite `shop-photo-top` instead of `learn-photo-pinouts`; so do the pin intro's label sentence and the MAX17048's "below the USB label" (with the Learn photo beside it). The Learn photo's source label names the 8 MB, no PSRAM sister board (product 5323). `modelNote` now calls it "a photo of a revision D board" (F6) and adds that product 5477's own photo shows the chip in the same place (F273). |
| 7 3.6 V signal ceiling | Row cites `mini1-datasheet` and `esp-faq-hardware`. |
| 8 1500 mA total | Row note and `driveNote` point to the 3.3 V regulator's 500 mA peak, shared with the module. |
| 9 `analog-in` on A0 to A5 | None; for the coordinator (Open 5). |
| 10 MAX17048 package | "About 2.0 mm square with eight leads 0.5 mm apart" from the photo (F274), "like the TDFN-8 2 × 2 mm package on Adafruit's MAX17048 breakout" (F275). |
| 11 One name for TXD0 | Watch-out title "Serial messages go over USB, not to TXD0"; its text says "TXD0 (printed DB)" once, then TXD0. No module text named the pin DB. |
| 12 Grammar | "dates the change ... to March 3, 2023". |
| 13 One unit | The module supply current row is min 500 mA. |
| 14 Source order | The four photos moved to the end, after the code and reference pages. |

Research `notesForBuilder` and `leftOut` items are numbered from 1 in these notes; the fix-round
findings count them from 0 (their notesForBuilder 21 is this file's 22).

## Licences

- Board files (`.brd`, `.sch`, PrettyPins PDF): Creative Commons Attribution-ShareAlike 3.0
  Unported, "Designed by Limor Fried/Ladyada for Adafruit Industries". Positions and pin facts were
  read from them; nothing was copied.
- 3D models (5323 Feather ESP32-S3, 5580 MAX17048): MIT, "Copyright (c) 2016 Adafruit Industries".
- CircuitPython `pins.c`, `mpconfigboard.h`, `board.c`, `mpconfigboard.mk`: MIT. arduino-esp32: LGPL
  2.1; the board's `variant.cpp` carries its own MIT header.
- Espressif datasheets and documentation: "All rights reserved", no licence granted. Facts and
  numbers only.
- Learn guide pages, the shop pages and Adafruit's photos: no licence printed. Linked and quoted
  only; the photos were viewed in the scratch directory and not copied.
