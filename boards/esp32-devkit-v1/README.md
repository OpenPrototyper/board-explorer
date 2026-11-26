# ESP32 DevKit V1 (30-pin): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry came
from, how sure each number is, every estimate, the licence of every file used, and what was left
out. Pin facts, limits and conflicts come from `research.json` in this folder (checked on
2026-11-25); nothing on the page comes from memory. Fact numbers (F1 to F187) refer to that file.

This is a community board (`provenance: "community"`). The page models DOIT's 30-pin ESP32 DEVKIT
V1 as DOIT's schematic `esp32_Schematic Prints.pdf` draws it: two 15-pin headers J1 and J2, an
ESP32-WROOM-32 module, a CP2102 USB chip and an NCP1117 regulator (F1, F10, F121, F123). DOIT's
2 x 20 ESP32-Bit drawing and its later 36-pin board are described in text only (F150 to F154).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the header rows (USB end negative, antenna end positive), `z` across them (J2, 3V3 to D23,
positive; J1, VIN to EN, negative). Shapes stand on the top face; `h` is height above it. In the
measuring notes below, `u` and `v` are millimetres in the photo's own frame after perspective
correction: `u` to the right from the board's antenna end, `v` down from the J2 edge.

## Licences and credit

No DOIT, Espressif, Silicon Labs or onsemi file, photo or drawing is copied into this repository.
Each was downloaded into its own new, empty folder under the scratch directory and read there;
only numbers read from them are here.

| Source key | Licence as recorded |
|---|---|
| `doit-schematic-30pin`, `doit-schematic-esp32-bit` | DOIT's ESPboard repository has no licence file and neither schematic carries licence text (F155). Treated as all rights reserved: facts read, linked, nothing copied. |
| `doit-product-page`, `doit-product-page-2017-11`, `doit-photo-*` | "Copyright @2013-2015 SmartArduino Technology Inc. All rights reserved." (F158). Photos measured, linked, not copied. |
| `doit-wiki-esp32` | No licence recorded; treated as all rights reserved. |
| `wroom-32-datasheet`, `esp32-datasheet` | "Copyright © 2026 Espressif Systems (Shanghai) Co., Ltd. All rights reserved." (F157, F180). |
| `idf-gpio`, `idf-adc-oneshot`, `esptool-boot-mode`, `esp-faq-hardware`, `idf-sd-pullup` | Espressif's copyright in each page footer (F181 and the research linkNotes). |
| `cp2102-datasheet` | "Copyright © 2017 by Silicon Laboratories" (F159). |
| `ncp1117-datasheet` | "© Semiconductor Components Industries, LLC, 2017" (F160). |
| `arduino-variant`, `arduino-boards-txt`, `arduino-hardwareserial`, `arduino-core-arduino-h` | arduino-esp32 is LGPL-2.1 (F156); `HardwareSerial.h` and `Arduino.h` print LGPL 2.1 or later (F182, F183). |
| `idf-soc-caps` | "Apache-2.0 OR MIT" (F179). |

## Files used for the geometry

DOIT publishes no drawing or board file of this board. Following the recipe (decisions, answer 1)
and the research file's GEOMETRY FILE note, every position was measured from DOIT's own top-view
product photos (taken at a slight angle, so corrected for perspective first, below), archived by
web.archive.org. Each was downloaded on 2026-11-25 into its own new
folder with a generic client; every MD5 matches the one `research.json` records.

| File | Link | Bytes, MD5 | What was read |
|---|---|---|---|
| `doit-photo-top` (800 x 800 JPEG) | https://web.archive.org/web/20170606232807im_/http://www.smartarduino.com/upfiles/card/1480489927.jpg | 110,133, `40b2b98e6764ccc7046a2665b9315611` | Outline, holes, both pin rows, every part; the main photo |
| `doit-photo-top-2` (800 x 800 JPEG) | https://web.archive.org/web/20170609014821im_/http://www.smartarduino.com/upfiles/card/20161130/14804899091127.jpg | 117,304, `d85d8f790fe5e2a64f012e0c9f43c320` | The same readings again, as an independent second measurement |
| `doit-photo-angle` | https://web.archive.org/web/20170609000646im_/http://www.smartarduino.com/upfiles/card/20161130/14804899081239.jpg | 126,016, `e045c5329e280b44bf154881796c7fee` | Mirror check; the module's antenna end at the board's far edge; the CP2102's marking direction |
| `doit-photo-bottom` | https://web.archive.org/web/20170609050903im_/http://www.smartarduino.com/upfiles/card/20161130/1480489910307.jpg | 94,504, `481893cea5141d9ca06a5c4c63e5aef4` | Headers fitted pins down; a shallow notch in the board edge under the USB socket (not drawn, see Left out) |

## Which edge is the top (`--top right`)

DOIT publishes no pin picture, so README section 2 puts the USB end at the top of the flat drawing.
In both top photos the USB socket is at the right edge, so the CSV below was run with `--top right`,
as the recipe's Geometry line and the research file say. J2 (the row beside BOOT) is at the top of
those photos and lands on +z; J1 (beside EN) lands on -z; pin 1 of both (3V3 and VIN) is at the USB
end (F54 to F56).

## How the photos were measured

The photos are not straight-on: the board's image is a trapezoid about 3 % larger at the USB end and
at the J1 edge (photo 1's board edges measure 569.3 and 584.2 px along the long sides, 315.5 and
325.9 px across the ends), and the pin pitch in pixels grows toward the USB end, as the research
file warned. A single scale would be off by up to 0.8 mm at the ends, so each photo was first
corrected for perspective. Scripts are in the scratch folder; nothing they produced is in the
repository.

1. **Board edges.** Each edge of the board (black on a white background) was found on every pixel
   column or row as the sub-pixel point where the grey level crosses halfway between background and
   board, and a straight line was fitted (residuals 0.17 to 0.27 px). The antenna end was fitted only
   where the board itself forms the edge (photo 1 rows 233 to 262 and 480 to 518 px): between those
   rows the module's end forms it. The USB end was fitted above and below the socket.
2. **Perspective.** The four corners where those lines meet were mapped to a rectangle by a
   homography. The rectified photo shows the board as a rectangle, both pin rows straight and
   evenly pitched, and the two photos agree with each other.
3. **Length, from the pitch.** In each rectified photo each pin was located as the centroid of its
   solder joint (pixels above a grey threshold of 40 and of 55), and a straight line was fitted along
   each row of 15. The eight fits (2 photos x 2 rows x 2 thresholds) give a mean pitch of 50.566
   provisional px (50.39 to 50.80). Scaling that to 2.54 mm makes the board 50.93 mm long. No DOIT
   document states the pitch (research leftOut); 2.54 mm is the recipe's ruler.
4. **Width.** A homography cannot tell the across scale from the along scale, so four estimates
   were taken: the photo's own scale at the board's centre, assumed equal in both directions, gives
   28.32 mm (photo 1) and 28.22 mm (photo 2); the module's width at its antenna end, where its corners
   show as small steps in the board's edge, set to the datasheet's 18.00 mm (F20), gives 28.27 mm and
   28.10 mm. The page uses their mean, **28.23 mm** (spread ±0.11). The module's metal can was not
   used: its top stands 3.1 mm up and the camera is close, so it shows 3 % larger than the
   datasheet's 15.80 x 17.60 mm (F21) in both directions (18.15 x 16.25 mm measured).
5. **Readings.** The rectified photos were drawn at 30 px per mm with a millimetre grid, and each
   feature was read in millimetres in the photo's frame (u, v above), on both photos; the two agree
   to about 0.1 mm. Tall parts were read by their legs or pads on the board, not by their tops,
   because tops are shifted by the camera's closeness (see the can, below).

### Pin rows (measured)

| Reading | Photo 1 | Photo 2 | Used |
|---|---|---|---|
| J2 row, v (joint centroid / joint bounding-box centre) | 1.57 / 1.50 | 1.49 / 1.40 | raw mean 1.49 |
| J1 row, v | 27.19 / 27.11 | 27.15 / 27.06 | raw mean 27.12 |
| Row spacing | | | **25.63 mm** |
| USB-end pin (3V3, VIN), u: mean of the eight row fits | | | 41.13 |
| Antenna-end pin (D23, EN), u: mean of the eight row fits | | | 5.60 |

The rows' raw midpoint lies 0.19 mm toward J1 from the board's centre line. Three other features,
measured the same way but flat or at board level, are centred: the four holes (margins 2.50 and
2.41 mm), the module (centre at 0.5002 and 0.5003 of the width in the two photos) and the two rows of
printed labels (centred to 0.03 mm). Every solder joint carries its highlight on the same side, the
J1 side, which pulls every centroid that way. So the offset was taken as a lighting bias common to
both rows and removed: the rows are placed symmetric about the centre line, 25.63 mm apart, at
v = 1.30 and 26.93 (z = ±12.816). A shift common to both rows does not change the spacing. If the
bias were in one row only, the spacing would be about 25.25 mm, so the spacing is given as
25.63 ± 0.3 mm. The pins along x are placed at the 2.54 mm pitch, centred on the measured midpoint of
the rows (u = 23.363), so pin 1 is at u = 41.143 and pin 15 at u = 5.583. See "Open for the
coordinator", items 1 and 2.

### The CSV and `table.py`

Readings in the rectified photo's frame, millimetres from the board's upper-left corner (the
antenna end, J2 edge), y counted downward; `w` and `h` along that frame's own axes:

```
ref,x,y,w,h,layer
J2P1,41.143,1.299,,,top
J2P15,5.583,1.299,,,top
J1P1,41.143,26.931,,,top
J1P15,5.583,26.931,,,top
HOLE_TL,2.276,2.457,,,top
HOLE_TR,48.654,2.457,,,top
HOLE_BL,2.276,25.773,,,top
HOLE_BR,48.654,25.773,,,top
MODULE,12.750,14.122,25.500,18.000,top
CAN,15.400,14.122,17.600,15.800,top
USB,48.550,14.100,5.500,7.200,top
BOOT,47.640,6.090,4.000,3.000,top
EN,47.650,22.380,4.000,3.000,top
CP2102,38.830,8.130,5.000,5.000,top
REG,38.600,18.595,6.500,6.250,top
```

Run from the repository root:

```
python3 -I tools/positions/table.py readings.csv --board 50.93 28.23 --top right --y down
```

It printed `"size": {"x": 50.93, "z": 28.23}` and `"warnings": []`. Its centres, used unchanged in
`board.json`:

| Row | x | z | w | d |
|---|---|---|---|---|
| J2P1 / J1P1 | −15.678 | +12.816 / −12.816 | | |
| J2P15 / J1P15 | 19.882 | ±12.816 | | |
| Holes | ±23.189 | ±11.658 | | |
| MODULE | 12.715 | −0.007 | 25.5 | 18.0 |
| CAN | 10.065 | −0.007 | 17.6 | 15.8 |
| USB | −23.085 | 0.015 | 5.5 | 7.2 |
| BOOT | −22.175 | 8.025 | 4.0 | 3.0 |
| EN | −22.185 | −8.265 | 4.0 | 3.0 |
| CP2102 | −13.365 | 5.985 | 5.0 | 5.0 |
| REG | −13.135 | −4.48 | 6.5 | 6.25 |

Pin 15 lands 35.56 mm (14 pitches) from pin 1 on both headers, the recipe's anchor.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length | 50.93 mm | Measured from both photos, scaled by the 2.54 mm pitch | ±0.2 mm |
| Width | 28.23 mm | Measured: mean of four estimates (above) | ±0.2 mm |
| Thickness | 1.6 mm | No source (research leftOut); settled rule | **Estimate** |
| Outline | Rounded rectangle, radius 2.0 mm | Measured: the eight corners of the two photos fit radii of 1.85 to 2.20 mm | ±0.3 mm |
| J1 pin 1 (VIN) | x −15.678, z −12.816; pitch 2.54, step +1 | Measured (rows above) | ±0.3 mm across, ±0.2 mm along |
| J2 pin 1 (3V3) | x −15.678, z +12.816 | Measured | as J1 |
| Holes | (±23.189, ±11.658), Ø 3.0 mm | Measured: circle fits to each hole's bright opening, averaged to the measured symmetric margins (2.28 mm from the ends, 2.46 mm from the long edges). The diameter is the least narrowed opening (2.99 and 3.01 mm at the USB-end J1 hole in the two photos); the others look smaller because the hole's far rim cuts them off at a slant, so 3.0 mm is a lower bound | ±0.3 mm |
| Mask, silk, pads | black `#1B2333`, `#E9EDF5`, tinned `#C3CBD8` | DOIT's photos (F127); the underside photo looks white, which the research takes for lighting (notesForBuilder) | From a photo |
| Headers | `male-down`, no `face` | F128 and the recipe's "As sold" | |

## Parts

Sizes are `w` along x and `d` along z before turning.

| Part id | What | Shape | Centre | w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| `module` | U3 ESP-WROOM-32 (F9, F10) | `module`, rot 0 | 12.715, −0.007 | 25.5 × 18.0 × 0.8 | Size and the module board's 0.8 mm from the datasheet (F20, F21). Its antenna end is at the board's antenna end (u = 0): both photos show its end at the board edge, the apparent 0.1 to 0.25 mm step being what the module's 0.8 mm height produces from this close camera, and its pin end shows as ten castellated pads at u ≈ 25.3. Centred across the board as measured (0.500 of the width in both photos). `rot` 0 puts the printed antenna, the shape's +x end, at the board's +x (antenna) end. No `overhang`. | Position ±0.3 mm |
| `module` (can) | the module's metal can | `can` | 10.065, −0.007 | 17.6 × 15.8 × 3.1 | Size from F21, height the whole module's (F20). Centred across the module. Along it: the can's top measures u 5.90 to 24.05 in both photos, 3 % larger than F21's 17.60 mm because the top is 3.1 mm up and the camera is close; the same 3 % across puts the camera's foot point near the J1 edge, and undoing that magnification with the foot point at u ≈ 25 to 35 moves the centre from u 14.98 to about 15.4 | **Measured, corrected for height; ±0.5 mm** |
| `usb-bridge` | U2 CP2102 (F121, F126) | `chip`, rot 180 | −13.365, 5.985 | 5.0 × 5.0 × 0.9 | Centre midway between its four rows of pads (u 36.15 and 41.50; v 5.35 and 10.95). Body 5 × 5 mm (F145), 0.90 mm typical (F146). A silkscreen dot marks the pad corner toward the antenna end and J1, site (+x, −z); `rot` 180 puts the shape's pin-1 corner (−x, +z) there | Position ±0.2 mm |
| `regulator` | U1 NCP1117 (F123) | `regulator`, rot 90 | −13.135, −4.48 | 6.25 × 6.5 × 1.8 | The body measures u 35.4 to 41.9 and v 17.0 to 20.45 in both photos, centre (38.6, 18.72), which matches the SOT-223 body of 6.50 × 3.50 mm (F144); three leads toward J2, the tab toward J1. `rot` 90 turns the builder's legs (+x) to +z. `w` 6.25 makes the builder's body (56 % of `w`) exactly 3.50 mm; the CSV centre is the body's moved 0.125 mm toward the legs, because the builder sets its body that far back. Height 1.80 mm is F144's maximum | Position ±0.2 mm; **leg and tab lengths estimate** |
| `usb` | Micro-USB socket (F122) | `usb-micro`, rot 180, overhang | −23.085, 0.015 | 5.5 × 7.2 × 2.6 | Across: centred between its five signal pads and its two shell legs (v 14.15 and 14.05). Shell top measured u 46.0 to 51.65 and v 10.05 to 17.6 (with its J1-side wall showing); with the top's shift for its height taken out, the body is about u 45.8 to 51.3 and v 10.5 to 17.6. Its front passes the board's end by 0.4 mm (0.7 mm at the top as photographed), so `overhang: true` | **Measured, ±0.4 mm; height estimate** |
| `boot-button` | BOOT, the schematic's FLASH (F57, F117) | `button` | −22.175, 8.025 | 4.0 × 3.0 × 1.7 | Centre between its two leg pads (u 45.15 and 50.10, v 6.09 averaged over both photos). Body measured 4.05 × 2.65 mm at the top, about 2.9 mm with its visible side | Position ±0.15 mm; size measured ±0.3 mm; **height estimate** |
| `en-button` | EN (F57, F118) | `button` | −22.185, −8.265 | 4.0 × 3.0 × 1.7 | As BOOT; legs at u 45.15 and 50.15, v 22.38 | as BOOT |
| `power-led`, `blue-led` | the red and the blue LED (F114, F116) | none | | | Not drawn: two small LED-like parts show in the photos, but they are unlit and the board prints no designators, so which is which cannot be read (research leftOut) | |

All parts sit square to the board.

## Estimates, all in one place

1. Board thickness 1.6 mm (settled rule; no source).
2. Micro-USB socket height 2.6 mm (no source).
3. Button height 1.7 mm (no source). The tops of both buttons sit about 0.35 mm off their legs in the
   photos, about half of the can's shift at the same distance, which fits a part about half the can's
   height; that is only a check.
4. Regulator legs and tab: `w` 6.25 mm sets the body to the datasheet's 3.50 mm, and the builder then
   draws the legs 1.5 mm and the tab 1.25 mm long. The datasheet values for these were not recorded.
5. The can's centre along the module (u 15.4) uses an estimated camera position to undo the
   magnification of its 3.1 mm-high top: measured, but with a correction that is an estimate (±0.5 mm).
6. The USB socket's body outline (5.5 × 7.2 mm) uses the same kind of correction (±0.4 mm).

Measured from a picture (all scaled by the 2.54 mm pitch, every value "measured from
`doit-photo-top`", checked on `doit-photo-top-2`): the board's length, width and corner radius, the
two header rows, the four holes, and the centre of every drawn part. No pin position is estimated:
the pins sit at the pitch along rows whose place across the board was measured.

## Box shapes

None. Every drawn part uses a named shape from the library.

## Pin decisions

- **Order and names.** One entry per position, pin 1 at the USB end, in the schematic's order
  (F22 to F51). Names follow the coordinator's rule for boards with no maker pin table: `name` is the
  module's GPIO name, `printed` the label (F54, F55). VIN, GND, EN and 3V3 print their own names, so
  they have no `printed`. GPIO36 and GPIO39 are named so, printed VP and VN, as the research file now
  has them (notesForBuilder, CHANGED 2026-11-25).
- **`code`** is the GPIO number (recipe decision; F84 to F90). Power, ground and EN have none.
- **Categories.** VIN and 3V3 power, GND ground, EN control. GPIO36 and GPIO39 `analog` (the module
  table names them SENSOR_VP and SENSOR_VN, F68, F69) with the `input-only` tag. GPIO34 and GPIO35
  `digital` with `analog-in` and `input-only` (settled rule; research CHANGED 2026-11-25). GPIO1 and
  GPIO3 `digital` with the serial roles. All others `digital`.
- **Tags.** `analog-in` on the 13 `digital` header GPIOs with an ADC channel. GPIO36 and GPIO39 also
  have one (ADC1_CH0, ADC1_CH3), but they are category `analog` and carry only `input-only`, as the
  worked example's VP and VN do. `limited` on the nine ADC2 pins,
  explained once in `tagFootnote` (F108, F109). `touch` on the nine touch pins (F89), `dac` on GPIO25
  and GPIO26 (F90), `input-only` on GPIO34, 35, 36, 39 (F98). No `interrupt` tags: every GPIO can
  interrupt in the core (F94), said once in `pinIntro`. No `pwm` tags, as the worked example; `pinIntro`
  says any output pin can make PWM (F97, F96), and GPIO34 to GPIO39 cannot (conflict entry, F95).
- **`functions`** are each pin's row of Espressif's module table, without the GPIO name itself and
  without the table's pin-name column (F58 to F83): GPIO1 drops TXD0, GPIO36 drops SENSOR_VP and
  GPIO39 drops SENSOR_VN (fix round 2). EN has none: the module table gives it no function name
  (F70), and `CHIP_PU` is only the chip datasheet's name (F113; fix round 3).
- **Buses.** I2C SDA 21, SCL 22 (F86); SPI SS 5, MOSI 23, MISO 19, SCK 18 (F87); `Serial` TX 1, RX 3
  (F85, F91); `Serial2` defaults RX 4, TX 25 (F92); `Serial1` defaults RX 26, TX 27 (F93), all with
  `default: true`. GPIO16 and GPIO17 carry the UART2 roles (U2RXD, U2TXD, F74, F75) without `default`,
  and their notes say only that `Serial2` started without naming pins does not use them (F92). How
  to pass pins to `Serial2.begin()` is left out (fix round 2, Left out).
- **Careful pins.** GPIO2 (blue LED, 10 kΩ pull-down, needed low for uploads: F114, F115, F106);
  GPIO5 (R11 10 kΩ pull-up, so it reads high when nothing drives it, F119. Its reset sampling
  (F100, F168) is not on the page: the pull-up equals the chip's default, so it does not matter on
  this board, and the settled rule puts it in alsoWorthKnowing; fix round 2); GPIO12 (must be low at power-up: F167, F103, F104,
  F105); GPIO1 and GPIO3 (wired through 1 kΩ to the CP2102, GPIO1 also a 10 kΩ pull-up; UART0 carries
  uploads and log output: F121, F119, F184, F185); VIN and 3V3 (the regulator differs between DOIT's
  own boards, README section 9: F123, F153; DOIT gives no VIN range and no 3V3 current). GPIO15 has
  no warning (coordinator ruling; its strapping role stays in `research.json` alsoWorthKnowing).
  GPIO0 is on no header (F170): its reset role is in the BOOT button's text. GPIO34, GPIO35, GPIO36
  and GPIO39 are Careful, as the recipe's per-board line says ("input only, no pull-ups"): "Input
  only: it cannot be an output, and it has no internal pull-up or pull-down resistor" (F98). The
  earlier note saying the same was dropped so it is not repeated (fix round 2).
- **`sharedWith`.** VIN to the regulator and the Micro-USB socket (USB 5 V reaches VIN through D1,
  F123; the socket part lists `vin` in its `pins`); 3V3 to the regulator, the CP2102 (VDD and REGIN
  on VDD3V3, F37; the USB chip part now lists `3v3`) and the red LED; EN to the EN button
  and the CP2102 (which reaches it through VT1, not drawn, F124); GPIO2 to the blue LED; GPIO1 and
  GPIO3 to the CP2102.

## Left out

- **The two LEDs' positions.** See Parts: which small LED is red and which blue cannot be read from
  unlit photos with no designators (research leftOut). Both are parts with text and pins, no shape.
- **D1 (SS14), VT1 and VT2 (S8050).** The watch-out on VIN names the diode, but no photo shows which
  part it is (research leftOut), so it is not drawn. The transistors are in text only.
- **Passives.** The orange tantalum capacitor and the resistors in the photos are not drawn: no
  watch-out names them and no designator identifies them.
- **The notch in the board edge under the USB socket.** The underside photo shows the USB end of the
  board cut back where the socket sits, roughly 0.5 mm deep over about 9 mm, with rounded inner
  corners, and the top photos show the matching corners beside the socket. The outline is drawn as a
  plain rounded rectangle: from above the socket covers the notch, and its depth is near the limit of
  what the less certain underside photo can measure. A polygon outline could show it (see "Open for
  the coordinator").
- **Breadboard filter.** No source says the board fits a breadboard, so `filters.shape` is empty.
- **Header pitch as a fact.** No DOIT document states it (research leftOut); 2.54 mm is used only as
  the recipe's ruler and is not stated on the page as a fact.
- From the research file's leftOut, unchanged: VIN input range ("Not specified by DOIT" rows), current
  left on 3V3, maximum current per pin ("Not specified by Espressif"), USB, VIN and 3V3 at the same
  time (the page says only that USB 5 V reaches VIN through a diode), SS14 and S8050 ratings, part
  numbers of the LEDs, buttons and USB socket, the regulator's package (drawn as SOT-223 from the
  photos' three legs and tab), board operating temperature, board revision, the module's flash
  voltage (no number on the page), Serial Monitor and DTR/RTS, default upload speed.
- From `alsoWorthKnowing`, not on the page: the EN capacitor cross-reading (F161, F162, F177; only the
  "hold BOOT if an upload does not start" tip from F162 is used, in the USB chip's text); interrupts on
  GPIO36 and GPIO39 with the ADC or sleep (F110); JTAG on GPIO12 to GPIO15 (F111); the touch sensor's
  CS test (F163); GPIO15's strapping role; the core's `A11` and `T1` for GPIO0; the upload speed menu
  (F165).
- **A light nub at the module's antenna end** in photo 1 (about 1 mm, beside the board's end) does not
  show in photo 2 and is not drawn.
- **That a higher VIN heats the regulator** (fix round 1). No quote in `research.json` ties the
  NCP1117's heat to its input voltage (F176 gives only the 160 °C/W, the junction limit, the
  dissipation formula and the 175 °C shutdown), so the VIN watch-out no longer says it. The
  regulator's text keeps only the sourced shutdown and onsemi's "proper heatsinking" line (F176); the
  160 °C/W figure is not on the page.
- **That ADC1 pins keep working with Wi-Fi on** (fix round 1). Only `notesForBuilder` says so; F108
  and F109 say only that ADC2 cannot be used. The Wi-Fi watch-out now names ADC2 alone.
- **The regulator's three legs and tab as a page fact** (fix round 1). `research.json` has no fact
  for it (only leftOut and notesForBuilder), so the regulator's text no longer cites the photo; it
  says the schematic names no package and that the part is drawn as SOT-223. The legs and tab are
  still used as a measurement for the drawing (Parts table).

- **How to give `Serial2` the printed pins** (fix round 2, finding 1). No fact in `research.json`
  quotes `begin()`'s parameter list, so the page no longer tells the reader to "pass 16 and 17". The
  reviewer re-read HardwareSerial.h at commit 58531a1, lines 327 to 330: `void begin(unsigned long
  baud, uint32_t config = SERIAL_8N1, int8_t rxPin = -1, int8_t txPin = -1, ...)`. With a fact for
  those lines, the watch-out and the GPIO16 and GPIO17 notes can give the full call,
  `Serial2.begin(115200, SERIAL_8N1, 16, 17)` (Open item 15).
- **The internal pull-up and pull-down resistance, 45 kΩ** (fix round 2, finding 2). F135's quote has
  no RPU or RPD line, so the limits row is dropped (it also did not fit the drive note's "strongest
  drive setting"). See Open item 12 for the lines to add.
- **Which ADC attenuation `analogRead()` uses** (fix round 2, finding 8; fix round 3, finding 3). No
  fact gives the core's default. `pinIntro` states only the datasheet's note on readings above about
  2450 mV at attenuation 3 (F187); the sentence saying the page does not give the default is gone.
- **That the core's I2C, SPI and serial pins can be moved in code** (fix round 3, finding 1). F86,
  F87, F92 and F93 only define the default constants, and no fact quotes a pin argument for `Wire`,
  `SPI` or `Serial`, so `pinIntro` now says only that the tagged pins are the core's defaults.
- **A rule that a printed `D` number is what you type** (fix round 3, finding 2). No variant fact maps
  a printed label to a number; `pinIntro` now shows the core's constants as GPIO numbers instead
  (`LED_BUILTIN` 2, `SDA` 21, `A14` 13 for the pin printed D13; F84, F86, F88). The `code` field still
  follows the recipe decision.
- **GPIO5's reset sampling and SDIO slave timing** (fix round 2, finding 7). F100 and F168 stay in the
  research file; the page no longer mentions them.
- **The aliases "DOIT ESP32 DevKit V1", "ESP32 DevKit V1 30-pin" and "ESP32 Development Board"**
  (fix round 2, finding 13): a case duplicate, the page name, and a name generic enough to catch
  searches for Espressif's own DevKitC.

## Open for the coordinator

1. **Rows placed symmetric.** The raw joint centroids put the rows' midpoint 0.19 mm toward J1; the
   page removes that as a lighting bias common to both rows (see "Pin rows"). Raw values, if wanted:
   J2 z = 12.624, J1 z = −13.008.
2. **Row spacing 25.63 mm, not 25.40.** Ten pitches (25.40 mm) lies inside the ±0.3 mm uncertainty,
   but the measurement does not show it and no source states the spacing, so the page keeps the
   measured value. A dimensioned source would settle it.
3. **GPIO1 and GPIO3 are Careful.** This follows the research file's recommendation (F184, F185,
   F121, and the NodeMCU pilot), outside the coordinator's ruling; the worked example gives its TX and
   RX no warning. To match the worked example, drop both warnings and keep `sharedWith`.
4. **Names GPIO36 and GPIO39** (printed VP, VN) and **GPIO34, GPIO35 as `digital`** follow the research
   file's 2026-11-25 changes, which it marks for confirmation.
5. **The regulator banner item is gone** (fix round 3). It rested only on DOIT's photo of its 36-pin
   board (F153), a different layout, and the 30-pin board's own marking cannot be read, so no two
   primary documents disagree about this board. It is dropped from `provenanceNote`, VIN's and 3V3's
   warnings and `limits.note`; the AMS1117 stays in the regulator part's text and the "Regulator"
   conflict, where the 36-pin board is described as a separate layout. If you rule that DOIT's photo
   counts as the maker showing a variant, the item can return to all four places.
6. **The recipe's VIN watch-out line** says "VIN reaches the NCP1117 through an SS14"; the schematic
   wires VIN straight to the regulator, with the SS14 between USB 5 V and VIN (F123, research
   correction). The page follows the schematic.
7. **Outline notch.** Not modelled (Left out). Say if it should be a polygon.
8. **Module turn.** `rot` 0 puts the module's printed antenna at the board's +x end, where it is. The
   worked example's module has its antenna at −x with no `rot`, which the shape convention would draw
   the wrong way round (the pilot's item 10 raised the same kind of thing for the regulator).
9. **Camera closeness.** Both top photos were taken close to the board, so anything tall is shifted
   and enlarged in them (the can by 3 %). Positions were taken from board-level features where they
   exist; the can and the USB socket needed a correction that is an estimate.
10. **`Serial1` roles** are on GPIO26 and GPIO27 (F93); the worked example lists no Serial1. Remove the
    two `buses` entries if pages should not show it.
11. **Input-only pins are now Careful** (fix round 2), following the recipe's per-board line. This
    departs from the worked example, whose VP, VN, IO34 and IO35 have no warning. To go back, drop the
    four warnings and restore the note "No internal pull-up or pull-down. {esp32-datasheet}".
12. **The 45 kΩ row was dropped** (fix round 2). In fix round 1 I re-read ESP32 Series Datasheet v5.3
    (989,523 B, MD5 `052d3499869df47f5683d05280036d44`), page 52, Table 5-3, which prints "RPU
    Resistance of internal pull-up resistor — 45 — kΩ" and "RPD Resistance of internal pull-down
    resistor — 45 — kΩ". The task forbids changing research facts, so F135's quote was not extended.
    If those lines are added, the row can return, best under its own note rather than the drive
    note's "strongest drive setting".
13. **A fact for the regulator's package in the photo** (reviewer finding 8). The reviewer confirmed
    three legs toward J2 and a tab toward J1 on `doit-photo-top`. If a fact is added to
    `research.json`, the regulator's text can say so again with `{doit-photo-top}`; it does not now.
14. **The research file's WATCH-OUTS note (2)** asks for "A high VIN also heats the regulator" with
    no quote behind it; the page no longer says it (Left out).
15. **A fact for `Serial2.begin()`'s pin arguments** (fix round 2, finding 1). The task forbids
    changing research facts, so none was added. If the researcher adds one quoting HardwareSerial.h
    lines 327 to 330 at commit 58531a1, the serial2-names watch-out and the GPIO16 and GPIO17 notes
    can say `Serial2.begin(115200, SERIAL_8N1, 16, 17)`.

## Conflicts

The page shows eleven: pin count (with the flash pins of DOIT's other layouts), regulator, the BOOT
button's name, the schematic's A-numbers, Serial2 pins, GPIO16 and GPIO17, PWM on the input-only pins,
total pin current, storage temperature, the board's name, and pin names. These are the research
file's thirteen less two: "Flash pins" is folded into "Pin count", and the step 7 cross-check's only
mismatch is the Serial2 entry. The recipe's per-board item "no A1/A2" is in the A-numbers entry (F88),
and "Pin count" says the 36-pin board has one GND where this board has two (F153, F38).

## Fix round 1 (2026-11-25)

The reviewer's sixteen findings, and what was done:

1. Unsupported: the VIN watch-out and the regulator's text no longer tie its heat to VIN (Left out).
2. GPIO5 left the reset watch-out; its warning says what the pull-up means, and a note says what its
   reset level sets (F168).
3. "Pin count" adds the dropped GND.
4. The 3.3 V watch-out says a divider protects a pin from damage above 3.6 V (F133).
5. The PWM conflict cites `{idf-soc-caps}` for the 40.
6. GPIO12's note cites `{idf-sd-pullup}` for "weak".
7. The Wi-Fi watch-out names ADC2 only.
8. The regulator's photo sentence is gone (Open item 13).
9. The 45 kΩ row is kept and the verified quote handed over (Open item 12).
10. 1100 mA and 1200 mA are written one way.
11. `modelNote` says the photos were taken at a slight angle.
12. ADC, DTR and RTS are explained where they appear; the 160 °C/W figure is gone.
13. "No `A1` or `A2`" is added to the A-numbers entry.
14. The input-only departure from the recipe is recorded (Open item 11).
15. The tags line counts 13.
16. The Micro-USB socket lists `vin`, and VIN's `sharedWith` names it.

## Fix round 2 (2026-11-25)

The reviewer's thirteen findings, and what was done:

1. Unsupported: the "pass 16 and 17 to `Serial2.begin()`" text is gone from the serial2-names
   watch-out and the GPIO16 and GPIO17 notes; they now say only that `Serial2` started without naming
   pins does not use the printed pins (F92). Left out, Open item 15.
2. Unsupported: the 45 kΩ pull resistor row is dropped (Left out, Open item 12).
3. GPIO34, GPIO35, GPIO36 and GPIO39 are Careful, as the recipe's per-board line says; their note is
   gone (Open item 11).
4. The VIN absolute-maximum row and `limits.note` say that C1 on VIN has no voltage on the schematic,
   so the board's own limit may be lower (F120).
5. The A-numbers entry says the core's names "jump straight from `A0` (GPIO36) to `A3` (GPIO39)".
6. The GPIO16 and GPIO17 drive row's note says the table gives 20 mA, a note under it gives about
   30 mA falling to 10 mA, and the page shows the lower starting figure (F135, F175).
7. GPIO5's warning gives only the R11 pull-up; the reset sentence and the SDIO note are gone.
8. `pinIntro` drops the attenuation gloss and says the page does not state which attenuation
   `analogRead()` uses (Left out).
9. PWM is explained in `pinIntro`, PSRAM in the GPIO16 and GPIO17 conflict, UART2 in the Serial2
   conflict ("one of the chip's serial ports"); the second ADC explanation in wifi-analog is gone.
10. GPIO36 and GPIO39 `functions` drop SENSOR_VP and SENSOR_VN, as GPIO1 and GPIO3 drop TXD0 and RXD0.
11. 3V3's `sharedWith` adds `usb-bridge`, and the USB chip part lists `3v3` (F37).
12. The board-name conflict says only the 30-pin schematic is not titled DEVKIT V1, and cites
    `{doit-schematic-esp32-bit}` for the other drawing's file name, ESP32-Bit.SchDoc (F150).
13. Aliases are now "ESP32 DEVKIT V1", "DOIT ESP32 DEVKIT V1" and "ESP32 30-pin board".

No geometry changed.

## Fix round 3 (2026-11-25)

1. Unsupported: `pinIntro` no longer says the I2C, SPI and serial pins can be moved in code; it says
   the tagged pins are the core's defaults, citing `{arduino-variant}` and `{arduino-hardwareserial}`
   only (Left out).
2. `pinIntro`'s numbering sentence now rests on variant facts: `LED_BUILTIN` 2, `SDA` 21 and `A14`,
   the pin printed D13, 13 (F84, F86, F88).
3. `pinIntro` ends on the datasheet's 2450 mV note; the sentence about what the page does not say is
   gone (Left out).
4. EN has no `functions` (F70 gives none; `CHIP_PU` was F113's chip name).
5. The board-name conflict ends "This page uses the printed name, with the pin count added to tell it
   from DOIT's 36-pin board."
6. The regulator banner item is dropped from `provenanceNote`, and its echo from the VIN and 3V3
   warnings and `limits.note` (Open item 5). The banner now names only the pin count.
7. The Micro-USB socket has a `body` (F122, F123); the red and blue LEDs have `facts` (F114, F116,
   F84).

No geometry changed.

## Mirror check

`board.json` was drawn in the flat drawing's orientation (−x at the top, +z on the left) over each
rectified photo turned the same way (scratch script `overlay.py`; the site's own render was not run,
because this task runs nothing that builds the site). USB socket at the top; J2 down the left, 3V3
first, with BOOT above it; J1 down the right, VIN first, with EN above it; the CP2102 on the J2 side
with its pin-1 corner on the silkscreen dot, the regulator on the J1 side with its legs toward J2;
the module and its antenna end at the bottom; a hole in each corner. DOIT's angled photo, turned
180 degrees, shows the same: the board is turned, not mirrored. Every pin circle falls on its solder
joint and every part outline on its part, in both photos.

## Check

`npm run board:validate -- esp32-devkit-v1 --dir wip/boards/esp32-devkit-v1` prints:

```
esp32-devkit-v1: OK. pins 30, headers 2, parts 8, shapes 7, sources 25, watch-outs 6, limit rows 19
```
