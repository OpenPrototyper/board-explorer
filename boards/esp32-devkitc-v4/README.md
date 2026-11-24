# ESP32-DevKitC V4: research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, the licence status of every vendor file used, and what was
left out. The pin facts, limits and conflicts come from `research/board-sources.json`
(board `esp32-devkitc-v4`), checked on 2026-11-24.

Coordinates are millimetres from the board centre, seen from above: `x` along the long side
(antenna end negative, USB end positive), `z` across it (header J2 side positive, J3 side
negative). Shapes stand on the top face of the board; `h` is height above it.

## Vendor files used for the model

None of these files is copied into this repository. They were downloaded to a scratch folder
outside it, rendered there, and only measurements were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimensions drawing, 1 page (AutoCAD 2016 export, created 2023-06-28) | https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_dimensions.pdf | Board outline, header rows, module and antenna, and the outlines of every part on the top face | The file carries no licence, copyright or terms text. No open licence was found. Linked, not copied. |
| PCB layout, 6 pages | https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_pcb_layout.pdf | Reference designators and pad centres (pages 1, 2 and 5); top silkscreen (page 5) | The file carries no licence, copyright or terms text. No open licence was found. Linked, not copied. Listed in `board.json` sources as `devkitc-v4-pcb-layout`, for the board-size conflict. |
| ESP32-WROOM-32E datasheet v2.1, Figure 10, page 40 | https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf | Module size, module board thickness, metal can size and position | Page 52: "Copyright © 2026 Espressif Systems (Shanghai) Co., Ltd. All rights reserved." and "No licenses express or implied ... are granted herein." Numbers only were read. |
| Schematic, 1 sheet | https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_sch.pdf | Which designator is which part (U1 bridge, U2 regulator, D1 power LED, SW1 on IO0, SW2 on EN), via the registry facts | The file carries no licence text. Linked, not copied. |

## How the drawings were calibrated

**Dimensions drawing.** The page is a vector drawing. Its dimension lines give the scale:
48.26 mm spans 388.95 pt, 27.94 mm spans 225.18 pt, 25.40 mm spans 204.69 pt and 18.00 mm
spans 145.05 pt, all 8.059 pt per mm to within 0.02 %. The origin is pin 1 of J2, taken from
the 25.40 and 2.54 dimension lines. Checks: pin 19 falls 18 × 2.54 mm after pin 1 to within
0.01 mm; the board edge is 1.25 mm before pin 1 at the antenna end and 1.29 mm after pin 19 at
the USB end; the long edges are 1.30 mm outside J3 and 1.25 mm outside J2. So the outline sits
about 0.02 mm off the centre line between the header rows. The data ignores that and puts the
rows at z = ±12.70.

**Layout.** The pad labels `J2x1` to `J2x19` and `J3x1` to `J3x19` are text at each pad
centre. Using J2 as the ruler (8.994 pt per mm), J3 pin 1 lands at z = −12.70 and J3 pin 19
at x = 22.84, exactly where they should. Every other designator's pad labels (`U1x1`,
`SW1x2` and so on) then give pad centres in board millimetres.

Where both files show the same feature they agree to about 0.1 mm. Edges were read from
renders at 6× to 14× with a 0.5 mm grid drawn over them in board coordinates.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 48.26 × 27.94 mm | Dimensions drawing | Printed dimension |
| Thickness | 1.6 mm | Not in any drawing. Assumed, the usual board thickness | Estimate |
| Corner radius | 1 mm | Corner arc read on the dimensions drawing | ±0.2 mm |
| J2 pin 1 | x −22.88, z +12.70 | 1.25 mm from the antenna end; rows 25.40 mm apart | ±0.05 mm |
| J3 pin 1 | x −22.88, z −12.70 | Same | ±0.05 mm |

Pin 1 of both headers is at the antenna end. The EN button is on the J2 side and Boot on the
J3 side.

The silkscreen (dimensions drawing, and layout page 5) prints, from the antenna end:
J2: 3V3, EN, VP, VN, 34, 35, 32, 33, 25, 26, 27, 14, 12, GND, 13, D2, D3, CMD, 5V.
J3: GND, 23, 22, TX, RX, 21, GND, 19, 18, 5, 17, 16, 4, 0, 2, 15, D1, D0, CLK.
So `printed` is set only on the `IOn` pins, to the bare number.

## Parts

Centres are (x, z). Sizes are w along x, d along z, h up.

| Part | Designator | Centre | Size w × d × h | How it was measured | How sure |
|---|---|---|---|---|---|
| Module board (`module`) | D2 on the layout (footprint "ESP-WROOM-32") | −17.42, −0.05 | 25.5 × 18.0 × 0.8 | Antenna edge at x = −30.17 (6.04 mm past the board end, drawing). Sides at z = +8.95 and −9.05 (the 18.00 dimension lines). Length 25.5 and board thickness 0.8 from the module datasheet, Figure 10. The pin-end edge this gives, x = −4.67, matches the drawing's module outline (−4.70) and the layout's bottom pad row (−4.66). | ±0.1 mm |
| Metal can (`can`, on the module) | – | −14.52, −0.05 | 17.6 × 15.8 × 3.1 | Can size 17.6 × 15.8 and its edge 1.05 mm in from the module's pin end, from the module datasheet, Figure 10; centred across the module. Height 3.1 is the whole module's thickness. The board drawings do not show the can. | ±0.2 mm |
| USB bridge (`usb-bridge`) | U1, CP2102N-A02-GQFN28 | 11.89, −0.07 | 5.0 × 5.0 × 0.9 | Thermal pad centre on the drawing; the layout's pad rows (4.80 mm apart each way) give 11.88, −0.07. Silkscreen outline 5.16 × 5.18. Size 5 × 5 as briefed. Height not from a source. | Position ±0.1 mm; height estimate |
| Regulator (`regulator`) | U2, AMS1117-3.3 | 4.95, −0.13 | 6.5 × 7.0 × 1.8 | SOT-223 land pattern: three lead pads at z = +3.02, x = 2.66, 4.95, 7.25; tab pad at 4.95, −3.28 (drawing; the layout agrees within 0.02 mm). Centre is midway between the lead row and the tab. Leads face +z (J2 side), the tab faces −z. Size is the usual SOT-223 package, 6.5 mm long and 7.0 mm across the leads; no opened source states it. | Position ±0.2 mm; size and height estimate |
| Micro-USB (`usb`) | J1 | 21.73, 0 | 6.66 × 7.38 × 2.6 | Receptacle outline on the drawing: back edge x = 18.40, front lip x = 25.06 (0.93 mm past the board end), sides z = ±3.69. Layout: signal pads at x = 19.24, shell pads at x = 18.81 and 22.28, z = ±3.56. The opening faces +x. Height not from a source. | Outline ±0.1 mm; height estimate |
| Boot button (`boot`) | SW1 | 20.25, −8.06 | 4.1 × 3.0 × 2.0 | Pads at x = 17.77 and 22.77, z = −8.06 (layout and drawing agree). Body outline on the drawing: x 18.20 to 22.26, z −6.57 to −9.57. Identified by the "Boot" silkscreen and the schematic (SW1 on IO0). Height not from a source. | Position ±0.1 mm; height estimate |
| EN button (`en`) | SW2 | 20.25, 7.94 | 4.1 × 3.0 × 2.0 | Pads at x = 17.77 and 22.77, z = 7.94. Body outline x 18.20 to 22.26, z 6.44 to 9.44. "EN" silkscreen; schematic SW2 on EN. Height not from a source. | Position ±0.1 mm; height estimate |
| 5V power LED (`power-led`) | D1, "RED LED" | 11.01, 7.70 | 1.6 × 0.8 × 0.6 | Pads at x = 10.21 and 11.81, z = 7.70 (layout; drawing 10.2 and 11.8, 7.71), with a polarity mark on the drawing. Pad pitch 1.6 mm and pads about 0.85 mm suggest an 0603 package; size and height follow from that guess. | Position ±0.1 mm; size and height estimate |

The drawing also outlines a longer module footprint that runs to about x = +1.0. That is the
unfitted ESP32-WROVER footprint (U3 on the layout and schematic), not the fitted module.

Not modelled: the auto-program transistors Q1 and Q2, diodes D3 to D6, and the resistors and
capacitors. The brief asks only for the eight shapes above.

## IO0 is not tagged as an analog input

GPIO0 is ADC2 channel 1 on the chip, so the approved mockup tagged IO0 Analog in* like the
other ADC2 pins. It no longer carries that tag. Espressif's ADC oneshot driver page, section
Hardware Limitations, says: "ESP32-DevKitC: GPIO0 cannot be used in oneshot mode, because the
DevKit has used it for auto-flash" (source `idf-adc-oneshot`). The pin's note says so, and the
Wi-Fi watch-out now lists nine pins instead of ten. `ADC2_CH1` stays in its functions, because
that is what the chip's pin is.

## Known but not shown on the page

These are in the research file with sources but have no place in the approved copy:

- Even at the highest attenuation the calibrated ADC range is about 150 to 2450 mV, not
  0 to 3.3 V (ESP32 datasheet, Table 4-4).
- Some early V4 boards boot into download mode by themselves because of capacitor C15 on
  GPIO0 (user guide, Note on C15).
- GPIO2 must be floating or low to enter the serial bootloader (esptool, Boot Mode Selection).
- Espressif says not to use the interrupts of GPIO36 and GPIO39 when using the ADC, or Wi-Fi
  and Bluetooth with sleep mode enabled (ESP-IDF GPIO page).
- The board is sold with male or female headers (user guide, Overview). The data models male
  headers.
- Module storage temperature, −40 to 105 °C (module datasheet, Table 13), is not in the
  approved limits table.
- The 3 Mbps bridge speed rests on Espressif's user guide only; the CP2102N maker's datasheet
  was not opened.

## Conflicts between sources

The research file lists eight. The page shows the four the approved datasheet mockup shows
(flash pins, IO16 and IO17, analog inputs with Wi-Fi, board size). The other four:

- The schematic (Rev V4, 25 February 2020) names the fitted module ESP-WROOM-32, not
  ESP32-WROOM-32E; it was not redrawn for the newer module.
- DAC channel names differ: DAC_1 and DAC_2 (ESP32 datasheet, user guide), DAC1 and DAC2
  (Arduino core), DAC0 and DAC1 (ESP-IDF GPIO table), Channel 1 and 2 (ESP-IDF DAC page).
  The data uses DAC_1 and DAC_2.
- esptool's documentation points to a datasheet section "Strapping Pins"; the current ESP32
  datasheet calls it "3 Boot Configurations".
- Minimum supply: 3.0 V for the module, "2.3/3.0" V for the bare chip. Different scope; the
  module value applies to this board.

On the dimensions drawing itself: the research file's second pass found that 25.40 + 2 × 1.30
does not add up to 27.94. Measured, the two long-side margins differ: 1.30 mm on the J3 side
and 1.25 mm on the J2 side, which does add up.
