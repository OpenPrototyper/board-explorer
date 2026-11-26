# ESP32-C3 SuperMini (Nologo ESP32C3 SuperMini): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry came
from, how sure each number is, every estimate, the licence of every file used, and what was left
out. Pin facts, limits and conflicts come from `research.json` in this folder (checked on
2026-11-24); nothing on the page comes from memory. Fact numbers (F1 to F120) refer to that file.

This is a community board (`provenance: "community"`). The page models Nologo's (WMNologo)
ESP32C3 SuperMini with the ESP32-C3FN4 chip, the layout the recipe names (F1). Other boards sold
under the SuperMini name are not modelled.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the pad rows (USB-C end negative, antenna end positive), `z` across them (H1, GPIO5 to
GPIO21, positive; H2, GPIO0 to 5V, negative). Shapes stand on the top face; `h` is height above
it.

## Maker files used for the model

Each file was downloaded with a generic client into its own new, empty folder in the scratch
directory and read there. None is copied into this repository.

| File | Link | What was read | Licence |
|---|---|---|---|
| `dimension.png` (AVIF body, 70,253 bytes, 1983 x 1670 px, sha1 e1cad792...) | https://web.archive.org/web/20260623152026im_/https://www.nologo.tech/assets/img/esp32/esp32c3supermini/dimension.png | Outline, pad rows, every part position and footprint, through `tools/positions/table.py` | No licence text on the image; Nologo's page is "Copyright © 2026 wmnologo" (F109). Numbers only. |
| `esp32c3schematicdiagram.png` (AVIF body, 192,510 bytes, sha1 207121aa...) | https://web.archive.org/web/20260623152026im_/https://www.nologo.tech/assets/img/esp32/esp32c3supermini/esp32c3schematicdiagram.png | Opened only to confirm it is the file the research read; pin facts come from `research.json` | No title block or licence text (leftOut in research). Not copied. |
| `esp32c3.png` (JPEG, 1,062,758 bytes; the first try was reset by the server, the retry worked) | https://web.archive.org/web/20260623152026im_/https://www.nologo.tech/assets/img/esp32/esp32c3supermini/esp32c3.png | Mirror check: USB-C at the top, 21 bottom left, 0 bottom right, BOOT left, RST right; square board corners; chip square to the edges | As the page. Not copied. |

`positions-readings.csv` in this folder holds my readings from `dimension.png` (millimetres in
the drawing's own frame, from its top-left board corner, y counted down). It is my measurement,
not a copy of Nologo's file.

Other licences: the arduino-esp32 core files cited are LGPL-2.1 (F111); Espressif's datasheet
reserves all rights (F112); Nologo's pin usage page is "版权所有", all rights reserved (F110).
Read, linked, nothing copied.

## Which edge is the top (`--top up`)

Nologo's dimension drawing is a top view with the USB-C socket at its top edge, and the recipe's
Geometry section gives `--top up`. Nologo's pin map (`esp32c3foot1.png`) is an underside view and
was not used for sides (research notes).

## How the drawing was scaled and read

The board's black area runs x 482 to 1189 px and y 589 to 1476 px (inclusive), checked on three
rows and three columns; the corners are square. That is 708 px for the printed 18.00 mm
(39.33 px/mm) and 888 px for the printed 22.52 mm (39.43 px/mm). Every reading is
`(pixel − corner) / scale`.

Pads: the gold pad runs along columns x 460, 508, 1163 and 1210 px centre at y 649.0 to 649.5,
749.0 to 749.5, 849.5, 949.5 to 950.0, 1049.5 to 1050.0, 1149.0 to 1150.0, 1249.0 to 1250.0 and
1349.0 to 1351.0 px. The research's measurement of the same pads gives a mean pitch of 99.9 px
(2.53 mm, F104), and the first pad is 1.53 mm from the USB edge. The readings use 1.53 mm and 2.54 mm steps, which put the last pad at 19.31 mm (3.21 mm
from the antenna end; the research measured 3.19 to 3.22).

Rows: each pad has a half hole on the board edge and an inner hole (F105). The inner holes are at
x 535.5 and 1137.0 px, measured 1.36 mm and 16.65 mm (15.29 mm apart), centred 0.01 mm off the
middle. The readings use the printed 15.24 mm instead, centred: 1.38 mm and 16.62 mm. Pin
positions are therefore sized by printed dimensions and the measured pitch, not by a guess.

Tool run, from the repository root:

```
python3 -I tools/positions/table.py wip/boards/esp32-c3-supermini/positions-readings.csv --board 18.00 22.52 --top up --y down
```

It printed no warnings. Anchors from the recipe and the research all hold: size 22.52 x 18.00;
rows at z = ±7.62 (15.24 mm apart); 8 pads per row from x = −9.73 to +8.05 (17.78 mm between
end pads); USB-C at the −x end.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length x width | 22.52 x 18.00 mm | Printed on the dimension drawing (F103); same as Nologo's spec (F10) | Printed |
| Thickness | 1.6 mm | No source states it | **Estimate** (recipe rule) |
| Corners | radius 0 | Black area is square to the pixel at all four corners; photo agrees | Measured |
| Holes | none | Drawing shows none (F107) | Drawn |
| H1 pin 1 (GPIO5) | x −9.73, z +7.62, step +1 | USB end, left row in the top view (F22, F29 note, F38) | ±0.05 mm |
| H2 pin 1 (GPIO0) | x +8.05, z −7.62, step −1 | Antenna end, right row in the top view (F30, F37 note, F38) | ±0.05 mm |
| Pad style | `castellated` | Recipe decision; the photo shows the strips loose (F97) | |

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up. Every centre and footprint was measured
from `dimension.png` and sent through `table.py`; each pixel box is in `positions-readings.csv`
under the name given here.

| Part | Designator | Reading | Centre | Size w x d x h | How obtained | How sure |
|---|---|---|---|---|---|---|
| ESP32-C3 chip (`chip`) | none on the schematic (F94) | `U_QFN32` | 3.221, −0.737 | 5.0 x 5.0 x 0.9 | Centre of the 45 degree diamond (corners at px 865,1015 / 1010,1160 / 865,1305 / 720,1157). Size from "QFN32 5x5" on the drawing (F92) and the datasheet (F93). **Drawn square to the board**, though the drawing turns it 45 degrees: the format takes right angles only, the recipe says to draw it square, and Nologo's photo shows it square (F97). Height **estimate**. | Centre ±0.2 mm; height estimate |
| USB-C socket (`usb`) | USB1 | `USB1` | −9.333, 0.203 | 7.71 x 9.356 x 3.2, rot 180, overhang | Shell edge to edge: x 644 to 1011 px (shaded sides included), y 513 to 816 px; it sticks out 1.93 mm past the top edge (F106). Opening toward −x, from the tool's `asSocket`. The research's narrower 9.0 to 9.1 mm counted only the light part of the shell. Height **estimate**. | ±0.2 mm; height estimate |
| BOOT button (`boot`) | K1 | `K1_BOOT` | −2.523, 2.847 | 3.0 x 4.0 x 2.0 | Centre from the white body (x 644 to 803, y 872 to 994 px, measured 3.12 x 4.07 mm). Size and height from the schematic's "SMD KEY 3*4*2" for K1 (F99). | Centre ±0.1 mm |
| RST button (`reset`) | K2 | `K2_RST` | −2.523, −2.733 | 3.0 x 4.0 x 2.0 | Centre from the white body (x 863 to 1023, y 872 to 994 px, measured 3.12 x 4.09 mm, the same as K1). The schematic gives K2 no size (F99), so size and height are **estimates** copied from K1. | Centre ±0.1 mm; size and height estimate |
| 3.3 V regulator (`regulator`) | PU1, ME6211 | `PU1_SOT23-5_legs` | 1.585, 5.225 | 3.076 x 2.815 x 1.1, rot 90 | Labelled "SOT23-5" on the drawing (F95). Body x 570 to 690, y 1062 to 1125 px; legs reach y 1040 to 1150 px. `chip-soic` per the recipe's Shapes table: w is the body length, d is across the legs, rot 90 puts the legs toward ±x as drawn (three toward the USB end) and the pin-1 dot at the USB end, right-hand side, as on the drawing. Height **estimate**. | ±0.1 mm; height estimate |
| USB diode (`usb-diode`) | PD1, BAT60J | `PD1_SOD323_body` | −9.447, 6.051 | 1.75 x 1.373 x 0.9 | Dark body labelled "SOD-323" (F95), x 571 to 624, y 626 to 694 px. The drawn band is at its antenna end, so the band is at +x (rot 0). Drawn because the "USB or the 5V pad" watch-out names it. Height **estimate**. | ±0.1 mm; height estimate |
| Red power LED (`power-led`) | CD1 | `CD1_PWR` | −6.074, 5.975 | 0.938 x 0.508 x 0.4 | White body x 591 to 610, y 775 to 811 px, beside "PWR" (F75). Height **estimate**. | ±0.1 mm; height estimate |
| Blue LED (`blue-led`) | CD2 | `CD2_IO8` | −0.152, −4.589 | 0.507 x 0.941 x 0.4 | White body x 998 to 1034, y 1017 to 1036 px, beside "IO8" (F75). Height **estimate**. | ±0.1 mm; height estimate |
| 40 MHz crystal (`crystal`) | CY1 | `CY1` | 6.302, 4.373 | 2.105 x 3.254 x 0.8 | Gold-framed body x 600 to 727, y 1240 to 1322 px. The research found no source for a 3.2 x 2.5 mm size (the schematic prints "SMD 3325"), so the measured body is used. Height **estimate**. | ±0.1 mm; height estimate |
| Wi-Fi antenna (`antenna`) | A1 | `A1` | 9.916, −0.025 | 2.232 x 7.119 x 1.0 | Pink body with its gold end pads, x 697 to 976, y 1380 to 1467 px. `box`, see below. Height **estimate**. | ±0.1 mm; height estimate |

Not modelled: resistors, capacitors and the unmarked part near GPIO0 (the dark body at about
px 1015 to 1045, 1255 to 1320). None is named by a watch-out.

### LED size

The schematic calls both LEDs "0603" (F100). On the drawing their bodies measure about
0.94 x 0.51 mm, the same size as the parts the drawing itself labels "0402", not the 1.6 x 0.8 mm
of an imperial 0603. The page draws the measured size, because positions and sizes come from the
drawing. This is recorded here only; it is my reading of the drawing, not a disagreement any
source states.

## Estimates, all in one place

- Board thickness 1.6 mm (no source).
- Heights: chip 0.9 mm, USB-C socket 3.2 mm, RST button 2.0 mm (and its 3.0 x 4.0 mm size, copied
  from BOOT), regulator 1.1 mm, diode 0.9 mm, both LEDs 0.4 mm, crystal 0.8 mm, antenna 1.0 mm.
  Only the BOOT button's 3 x 4 x 2 mm has a source (F99).
- Every position and footprint is measured from the drawing (labelled above). Pins are not
  estimated: their rows come from the printed 15.24 mm and their pitch and first pad from the
  measured pads.

## Box shapes

One: the Wi-Fi antenna A1. The recipe's Shapes table says to use `box` for it, because the
library's `antenna` shape is a flat printed antenna area and this part is a raised body on the
board. The page does not call it ceramic: no source says so (research leftOut).

## Pin decisions

- `name` is the pin map's name (GPIO5, 3V3, GND, 5V; F40). `printed` is the bare number from the
  underside print (F39), plus 5V, G, 3.3, 0 and 21 on the top (F38). `printed` is left out on 5V,
  where it equals the name. `code` is the GPIO number for the core entry
  `nologo_esp32c3_super_mini` (recipe decision); power and ground have none.
- Order: H1 pin 1 (GPIO5) is at the USB end; H2 pin 1 (GPIO0) is at the antenna end, so H2 has
  `step: -1` (F22 to F37, research notes).
- Buses follow the core (F42 to F44): TX 21, RX 20, SDA 8, SCL 9, SS 7, MOSI 6, MISO 5, SCK 4.
  No default UART1 role on GPIO0 and GPIO1 (conflict).
- `analog-in` on GPIO0 to GPIO4 only. GPIO5 is untagged, with a Careful warning and a note, as the
  community recipe's per-board note and espressif.md answer 2 say.
- No `pwm` or `interrupt` tags: every GPIO can do both, said once in `pinIntro` (F62, F63), as the
  C3 DevKitM-1 page does.
- Careful: GPIO8, GPIO9, GPIO2 (strapping, and the board's pull-ups, LED and button), GPIO5 (ADC2),
  5V (USB VBUS itself). No pin is do-not-use: the flash pins and GPIO11 reach no pad (F94).
- The JTAG role of GPIO4 to GPIO7 is in `functions` only (MTMS, MTDI, MTCK, MTDO); the research
  lists it under "also worth knowing", not as a Careful item for this board.
- 3V3's note says only that it is the regulator's output, and the pin lists the regulator in
  `sharedWith` (F78). No source opened says 3.3 V may be fed in there, so the two chip-supply
  limit rows are named "The chip's 3.3 V supply" (F84, F85), not a supply at the pin.
- GPIO2 to GPIO5 carry a note that they start at the 10 mA drive setting (F60). The default drive
  is not a row in the drive table, because it is a setting, not what a pin can drive.

## Left out

- Regulator datasheet (ME6211): could not be opened (research leftOut). So the regulator's
  maximum input, dropout and output current are not on the page. The 5V pad's absolute maximum row
  shows the top of Nologo's 3.3 V to 6 V (F76) as the maximum, as the recipe says for a maker's
  input range; the recommended row carries Nologo's range with a note that the diode and regulator
  (F77, F78) may narrow it. Which end they narrow, and by how much, is not sourced, so no figure
  or direction is given.
- Current available from the 3V3 pad: not specified by Nologo; row with no number.
- Maximum current per pin: not specified by Espressif; row with no number, typical values beside.
- The regulator's full part number (one character is hidden on the schematic, F78): the page says
  "ME6211".
- BAT60J ratings: ST's datasheet not opened. The page says only where the diode sits.
- Antenna type and part number: none sourced.
- Board operating temperature: Nologo states none; the page gives the chip's −40 to 85 °C.
- Which ESP32-C3 version boards carry after the FN4: no source; the page says only that it may
  differ.
- Schematic date, revision and licence: the image has none.
- Pin pitch in words: no Nologo document prints 2.54 mm; it is measured (F104). The features
  line gives only the printed 15.24 mm between rows.
- Minimum input voltage on a signal pin: F86's quote does not include the datasheet's VIL row, so
  the recommended signal-pin row has a maximum only.
- Internal pull-down value: F86's quote proves only the 45 kΩ pull-up (RPU), so the row is the
  pull-up alone.
- A generic "ESP32-C3 mini board" alias: no source uses it, and it is close to Espressif's own
  ESP32-C3-MINI module and DevKitM names.
- Every part height except the BOOT button's, and the RST button's size: estimates (above).
- Whether header strips come in the box: no Nologo text says so. The model note says only that
  Nologo's photo shows two loose 8-pin strips beside the boards (F97).
- Whether Arduino's `analogRead` uses the one-shot mode: not sourced. The page says only that
  Espressif's driver no longer supports one-shot reads on ADC2 (F53).
- The current the red power LED draws: UR7's value is not in the research (F79).

## Known but not shown on the page

In `research.json` with sources, but not on the page:

- GPIO6, GPIO7, GPIO10 and GPIO20 pulse low for about 5 ns at power-up (F61).
- The strapping pins are held for at least 3 ms after CHIP_EN rises (F56).
- GPIO8 also decides, with an eFuse, whether the boot ROM prints to UART0 (F57).
- GPIO0 and GPIO1 can take a 32.768 kHz crystal; the board fits none (F51; their functions list
  XTAL_32K_P and XTAL_32K_N).
- Wi-Fi transmit peaks reach 335 mA (F88): shown only inside the 3V3 current row's note.
- The chip alone draws 5 µA in deep sleep (F91); the page gives Nologo's 43 µA for the board. The
  feature adds that the red power LED stays lit from VSYS (F79); its current is not sourced
  (UR7's value is not in the research), so the page does not say how much it adds.
- Nologo's warning not to short the supply wires when soldering, its troubleshooting Q3, its
  MicroPython link, and the arduino-esp32 variant's history (F113).
- The Nologo core entry's CDC menu offers only "Enabled" (research alsoWorthKnowing).

## Conflicts

The page shows eleven: default I2C pins, blue LED level, Arduino board entry, a second serial port
on GPIO0 and GPIO1, number of analog inputs, number of GPIO and PWM pins, antenna wording, the
chip's angle and the LED label, chip version, Bluetooth version and the floating-point unit. Not
shown: the serial-interface counts on Nologo's two pages (minor), the power pin names (5V/G/3.3
printed, 5V/GND/3V3 on the pin map, VBUS/GND/3.3V on the schematic: one name was picked, not a
disagreement), and the crystal package text ("SMD 3325" against the recipe's 3.2 x 2.5 mm, which
no source states). The LED size note above is mine, not a source conflict.

`provenanceNote` items: I2C pins and LED level (the recipe's per-board note), plus the chip's
angle and LED label (two Nologo pictures that disagree; the research lists it as a candidate).

## Mirror check

To do on the first render: H1 (GPIO5 at the USB end) on the left and H2 (5V at the USB end, GPIO0
at the antenna end) on the right, USB-C at the top, BOOT left of RST, antenna at the bottom, as on
`dimension.png` and the photo. Do not check against the pin map, which is an underside view.

## Check

`npm run board:validate -- esp32-c3-supermini --dir wip/boards/esp32-c3-supermini` (see the
builder's report for the result).

## Coordinator fix round (2026-11-25)

- Removed the Nologo potentiometer-on-A5 sentence from the analog-pins watch-out and the analog conflict; no numbered fact backs it.
