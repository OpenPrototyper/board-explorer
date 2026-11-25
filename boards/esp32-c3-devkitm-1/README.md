# ESP32-C3-DevKitM-1: research notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote (158 facts, all confirmed by the research's second pass). These notes record
where the geometry came from, how sure each number is, every estimate, the licence of every vendor
file used, and what was left out.

The page models the **ESP32-C3-DevKitM-1-N4X, board v1.0**: an ESP32-C3-MINI-1 module with
4 MB flash in the chip's package, no PSRAM and a printed antenna (F3, F108). The guide and the
schematic name the module only "ESP32-C3-MINI-1" (F3, F116). The kit's name matches the
ESP32-C3-MINI-1-N4X module (chip ESP32-C3FH4X, chip revision v1.1, F6, F8), and the page says
exactly that: it never states as a sourced fact that this board carries the N4X module. Facts
checked on 2026-11-24 (research); geometry files downloaded and read on 2026-11-25; fix round 1
applied on 2026-11-25 (see the last section).

Coordinates are millimetres from the centre of the 38.913 × 25.40 mm outline, seen from above:
`x` along the long side (antenna end negative, USB end positive), `z` across it (header J1 side
positive, J3 side negative). Shapes stand on the top face; `h` is height above it.

## Vendor files used for the model

None of these files is in this repository. Each was downloaded to a scratch folder outside it
(`~/.cache/board-explorer-scratch/build/esp32-c3-devkitm-1/downloads/<n>/`, one fresh folder per
file), read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.dxf` (DXF R12, 685,102 bytes, `$INSUNITS` unset, mm) | https://dl.espressif.com/dl/schematics/DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.dxf | Outline (`BOARD_OUTLINE` vertices), header pads and every other pad (`PADLAYER_TOP`), courtyards (`PLACEMENT_OUTLINE_TOP`/`_BOTTOM`), body outlines (`2DLINES_1`), antenna area (`Top`), front silk (`LAYNR4`), designators (`TEXT_1`) | No title block, copyright or licence text in the file. Numbers only. |
| `DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf` (1 page, 214,433 bytes) | https://dl.espressif.com/dl/schematics/DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.pdf | Labels 38.91, 25.40, 22.86 and 2.54 mm; pad labels `J1x1`, `J1x15`, `J3x1`, `J3x15`, `U3x1`, `U2x1` to `U2x4`, `SW1x1` (text at each pad) to check pin 1 of each header and of U3; a render at 110 dpi as a visual check | No title block and no licence text. Not copied. |
| Annotated photo `esp32-c3-devkitm-1-v1-annotated-photo.png` and pin layout figure `esp32-c3-devkitm-1-v1-pinout.png` | https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/esp32-c3-devkitm-1/user_guide.html#description-of-components and `#pin-layout` | Mirror check only | User guide text and images are CC BY-SA 4.0 (esp-dev-kits README, research F147). Not copied. |
| ESP32-C3-MINI-1 datasheet v2.2, Figure 10-1, p.35 (read by the research, F130) | https://documentation.espressif.com/esp32-c3-mini-1_datasheet_en.pdf | Module 13.2 × 16.6 × 2.4 mm, module board 0.8 mm, shield 11.95 × 9.95 mm, 0.62 mm from the pin end and the side | "No licenses express or implied ... are granted herein" (research F148, F149). Numbers only. |
| ESP32-S3-DevKitC-1 Reference Design ZIP, `05_BOM/BOM(V0.3)_ESP32-S3-DevKitC-1_XX_TTNNVV.xlsx` (read by the research, F133 to F137) | Page link: https://documentation.espressif.com/ESP32-S3-DevKitC-1_Reference_Design.zip (a JavaScript page); file fetched by the research from https://documentation.espressif.com/api/resource/doc/file/0wyBg1eV/FILE/ESP32-S3-DevKitC-1_Reference_Design.zip | Heights of the three part numbers this board shares with the S3 board and that are drawn here: U2 1.8, U3 0.8, SW1 and SW2 4.2 × 3.2 × 2.5 (recipe height decision) | No licence file; Espressif's disclaimer grants none. Numbers only. |

The other sources behind the page text (schematic, PCB layout, chip datasheet, advisory, ESP-IDF,
esptool and Arduino documentation, `pins_arduino.h`, `boards.txt`) were read by the research and
are listed in `research.json`. Licences: the schematic and the dimensions files carry no licence
text; the PCB layout PDF is marked "Confidential and Proprietary"; both datasheets and the
dev-kit documentation's disclaimer grant no licence; arduino-esp32 is LGPL-2.1; the user guide is
CC BY-SA 4.0. Nothing from any of them is copied here.

## How positions were obtained

No axis was converted by hand. Every site coordinate came out of a position tool with `--top up`
(the antenna end, at the top of Espressif's pin layout figure, becomes the `-x` end; the DXF puts
the USB end at y = 0 and the antenna end up).

1. **DXF, every layer with closed shapes.**
   `uv run --with ezdxf python3 -I tools/positions/dxf.py DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.dxf --outline-layer BOARD_OUTLINE --layers PLACEMENT_OUTLINE_TOP,PLACEMENT_OUTLINE_BOTTOM,PADLAYER_TOP,Top --top up`.
   Size 38.913 × 25.4 from the outline's vertices (not its 0.127 mm wide strokes), no holes, 370
   parts. ezdxf printed many "Found non-unique entity handle" lines, harmless as the recipe says.
   Tool warnings, all expected: no `$INSUNITS` (read as millimetres, which it is); 33 inner closed
   shapes on `BOARD_OUTLINE` left out (the outline is drawn twice, with dots at the line ends);
   strokes joined into closed shapes (46 on the top courtyard layer, 2 on the bottom one) and
   specks under 0.3 mm left out (382 and 16). No part or pad was reported outside the board.
2. **DXF, body outlines.** The same command with `--layers 2DLINES_1` closes 19 shapes, among
   them the module (`2DLINES_1#18`, x −19.404 to −8.204, and `#19`, its antenna end, x −24.804
   to −19.404, both 13.2 wide). Same warnings.
3. **Bodies the tool cannot close.** The Micro-USB socket's front lip, the buttons, the RGB LED
   and the shield are open strokes or datasheet offsets. Their extents were read in the DXF's own
   frame (mm from the bottom-left corner, y up) with a small ezdxf script, typed into a CSV
   (`ref,x,y,w,h,layer`) and converted with
   `python3 -I tools/positions/table.py bodies.csv --board 25.4 38.9128 --top up`. No warnings.
   Readings, DXF frame: J2 u 8.946 to 16.446, v −0.647 to 4.953; D6 u 17.681 to 21.181, v 20.323
   to 23.823; SW1 u 3.475 to 6.725, v 1.075 to 5.275; SW2 u 18.675 to 21.925, same v; module
   u 6.096 to 19.296, v 27.660 to 44.260; shield u 6.721 to 18.671, v 28.280 to 38.230 (module pin
   end + 0.62 mm, 9.95 mm long, 11.95 mm wide, centred across).
4. **Which shape is which part.** `TEXT_1` designators, the PDF's pad labels and the rendered PDF
   name every courtyard and pad group used below.

**Header pads.** Each pad is three entities: a 0.635 mm bar and two 1.27 mm circles 0.3175 mm
either side across the board. The pin is the bar's centre (`PADLAYER_TOP#41` to `#85` for J1,
`#109` to `#153` for J3): x −17.394 to 18.166 in 14 steps of 2.540, z +11.430 and −11.430. The
plastic housings are on `PLACEMENT_OUTLINE_BOTTOM` (`#1`, `#2`: 38.608 × 3.048 at z ±11.43),
under the board, so the style is `male-down`.

**Pin 1.** In the dimensions PDF the pad label `J1x1` sits at the antenna end of the left row and
`J1x15` at the USB end; `J3x1` and `J3x15` likewise on the right. So pad 1 is pin 1 at the antenna
end on both headers, which agrees with the guide's tables, the schematic (J1 pin 1 GND, pins 2 and
3 the 3.3 V net) and the silk. No numbering conflict.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 38.913 × 25.40 mm | `BOARD_OUTLINE` vertices, 38.9128 mm (dxf.py); the drawing's label is 38.91 mm | ±0.01 mm |
| Thickness | 1.6 mm | No source states it (no BOM for this board) | **Estimate** (settled rule) |
| Corner radius | 1.0 mm | Every outline point on the tool's corner arc lies 1.000 mm (one 1.001) from the corner's centre | Exact |
| J1 pin 1 | x −17.394, z +11.430 | `PADLAYER_TOP#41`; 2.06 mm from the antenna edge | ±0.01 mm |
| J3 pin 1 | x −17.394, z −11.430 | `PADLAYER_TOP#109` | ±0.01 mm |
| Last pins (15) | x +18.166 | `#83` and `#151`, 1.29 mm from the USB edge | ±0.01 mm |
| Mounting holes | none | The DXF has no drill or hole layer (research F145); the tool found no holes | Exact |

The front silk (`LAYNR4`, research F60 and F61), from the antenna end, reads
J1: GND, 3V3, 3V3, 2, 3, GND, RST, GND, 0, 1, 10, GND, 5V, 5V, GND;
J3: GND, TX, RX, GND, 9, 8, GND, 7, 6, 5, 4, GND, 18, 19, GND.
So `printed` is set only on the `IOn` pins, to the bare number. TX, RX, GND, 3V3, RST and 5V print
their own names.

## Parts

Centres are (x, z) in site coordinates; sizes are `w` along x, `d` along z, `h` up.

| Part | Designator | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|
| Module board (`module`, shape `module`) | U4, ESP32-C3-MINI-1 | −16.504, +0.004 | 16.6 × 13.2 × 0.8 | `2DLINES_1#18` + `#19` (dxf.py) and the `U4module` reading (table.py) agree: x −24.804 to −8.204, z −6.596 to +6.604, exactly the datasheet's 16.6 × 13.2 mm. Module board 0.8 mm from Figure 10-1 (F130). The antenna end is 5.35 mm past the board end (the `Top` antenna area, research F141, gives 5.33 to its own edge), so `overhang`. | ±0.05 mm |
| Metal can (`module`, shape `can`) | (on U4) | −13.799, +0.004 | 9.95 × 11.95 × 2.4 | Figure 10-1 (F130): shield 11.95 × 9.95 mm, 0.62 mm from the pin end and from the side; the research's second pass reads the 0.62 to the "right edge", which leaves 0.63 on the other side, so it is centred to within 0.005 mm. Converted with table.py (`U4can`). Height: **estimate**, the whole module's 2.4 mm used for the top of the can. | Position ±0.05 mm; height estimate |
| USB-to-UART bridge (`usb-bridge`) | U3, CP2102N-A02-GQFN28 | 6.325, 2.235 | 5.0 × 5.0 × 0.8, `rot` 90 | Centre of the thermal pad `PADLAYER_TOP#232` (3.25 × 3.25), the middle of the 28 pads around it (pad area x 3.475 to 9.175, z −0.615 to 5.085, 5.7 × 5.7). The DXF has no courtyard for U3 (research note 17). Body 5 × 5: **estimate**, from the footprint name `QFN28_0P5_5` that the S3 BOM gives the same part number. Height from the S3 BOM (H0.8, F134). | Position ±0.02 mm; body size estimate |
| 3.3 V regulator (`regulator`) | U2, SGM2212-3.3XKC3G/TR | −1.041, +0.889 | `w` 7.0 × `d` 6.5 × 1.8, `rot` 90 (6.5 along x and 7.0 along z on the board) | Courtyard `PLACEMENT_OUTLINE_TOP#63` (also `2DLINES_1#17`), 6.7 × 8.75. Lead pads `#200` to `#202` at z +4.064 (x −3.341, −1.041, +1.259), tab pad `#203` at z −2.236; the midpoint, z +0.914, is 0.025 mm from the courtyard centre. The PDF's labels `U2x1` to `U2x3` sit on the lead pads and `U2x4` on the tab. Size: **estimate**, the usual SOT-223 package, no source opened. Height from the S3 BOM (H1.8, F133). | Position ±0.05 mm; size estimate |
| Micro-USB port (`usb-port`) | J2, "MICRO USB" | 17.303, +0.004 | 5.6 × 7.5 × 2.6 | Body outline on `2DLINES_1` (table.py `J2body`): main body u 8.946 to 16.446, from v 4.953 to the front lip at v −0.647, which is 0.647 mm past the USB edge, so `overhang`. The lip flange is 8.1 mm wide (u 8.646 to 16.746); the shape uses the 7.5 mm body. dxf.py's closed shape `2DLINES_1#8` (16.955, 0.004, 4.903 × 7.5) is the same body without the lip. Opening toward +x, `rot` 0 (table.py's `asSocket` agrees). Width and depth: **estimate**, read from the footprint drawing, not a README 6.3 body source. Height: **estimate** (no part number, no BOM). | Position ±0.05 mm; size and height estimate |
| Boot button (`boot`) | SW1, NTC013-AT1J-A160T | 16.281, +7.600 | 4.2 × 3.2 × 2.5, `rot` 0 | Body outline on `2DLINES_1` (table.py `SW1body`, 4.2 × 3.25); courtyard `PLACEMENT_OUTLINE_TOP#61` has the same centre. Pads `#192` to `#195` at x 14.206 and 18.356, z 6.525 and 8.675: at the ends of the 4.2 mm side, which runs along x. Size 4.2 × 3.2 × 2.5 from the S3 BOM, same part number (F135). "Boot" silk; schematic SW1 on GPIO9; PDF label `SW1x1` on a pad. | ±0.05 mm |
| Reset button (`reset`) | SW2, NTC013-AT1J-A160T | 16.281, −7.600 | 4.2 × 3.2 × 2.5, `rot` 0 | As SW1: outline u 18.675 to 21.925 (table.py `SW2body`), courtyard `#62`, pads `#196` to `#199`. "RST" silk; schematic SW2 on CHIP_PU. | ±0.05 mm |
| RGB LED (`rgb-led`) | D6, SK68XXMINI-HS (schematic value) | −2.617, −6.731 | 3.5 × 3.5 × 1.5 | Body outline on `2DLINES_1` (table.py `D6body`), with a chamfer at one corner; courtyard `#37` (2.8 × 4.8, the pad area) has the same centre to 0.001 mm; pads `#37` to `#40`. Body size: **estimate**, read from the footprint drawing. Height: **estimate** (coordinator answer 3: the S3's WS2812B-Mini-V3 height is not borrowed). | Position ±0.05 mm; size and height estimate |
| 5V power LED (`power-led`) | D5, "RED LED" | 10.211, +8.179 | 1.6 × 0.8 × 0.6 | Courtyard `PLACEMENT_OUTLINE_TOP#35` (also `2DLINES_1#6`), 2.845 × 1.422 at line centres (research: 2.946 × 1.524 with line width); pads `#35` and `#36` (0.813 × 0.914) at x 9.385 and 11.036, so the LED lies along x. Body 1.6 × 0.8 and height 0.6: **estimate**, an 0603 guess from pads 1.651 mm apart; no source gives the package. | Position ±0.05 mm; size and height estimate |

The DXF's `Top` layer also draws the antenna area, u 6.099 to 19.294, v 38.870 to 44.247
(`MINI-ANT-TYPED`). It is the bare end of the module shape, so it has no shape of its own. The
`Top` ring around the module's pad area and the 0.55 mm squares inside it (`#1` to `#17`) are
module pad details, not parts.

### Shapes and turns

No `box` shape is used. Every kind comes from the shape library and the recipe's table. The turns
follow the viewer's builders in `src/viewer/shapes/` (read, not changed):

- `module` plus `can` for the MINI-1, as on the S3 pilot. `rot` 180, because the builder
  (`chips.ts`, module) puts the printed antenna at the shape's +x end and here it is at −x.
- `usb-micro` for J2, `rot` 0 (opening toward the USB end, +x), `overhang: true`.
- `chip` for U3, `rot` 90. The builder puts pin 1 at the (−x, +z) corner at `rot` 0. U3's pin 1
  is at the (−x, −z) corner: the pin-1 dot `PLACEMENT_OUTLINE_TOP#1` is at (3.725, −0.465), and the
  PDF's label `U3x1` sits on the pad at (3.925, 0.735), the −z end of the −x row. `rot` 90 moves
  (−x, +z) to (−x, −z), by the validator's own turn (+x goes to +z).
- `regulator` for U2, `rot` 90, `w` 7.0 (lead tips to tab), `d` 6.5 (along the lead row). The
  builder puts the three legs on the shape's +x face and the tab on −x; `rot` 90 turns the legs
  toward +z, the J1 side, where the lead pads are and where Espressif's pin figure and photo show
  them.
- `button` for SW1 and SW2, `w` 4.2, `d` 3.2, `rot` 0. The builder (`ui.ts`) puts the tinned legs
  on the shape's ±x faces; on this board the pads are at the ends of the 4.2 mm side, which runs
  along x. (On the S3 the same button lies the other way, hence its `rot` 90.)
- `led-rgb` for D6 and `led` for D5; neither has a front.

## Estimates

Every value on the page that no source gives:

1. Board thickness, 1.6 mm (settled rule).
2. The can's height, 2.4 mm: the whole module's height, used for the top of the can.
3. USB-to-UART bridge U3 body, 5.0 × 5.0 mm, from the S3 BOM's footprint name for the same part
   number. Its height, 0.8 mm, is from the S3 BOM.
4. Regulator U2 body, 6.5 mm along the lead row by 7.0 mm from lead tips to tab (the usual
   SOT-223 size). Its height, 1.8 mm, is from the S3 BOM.
5. Micro-USB port J2, 5.6 × 7.5 mm, read from its body outline in the DXF footprint drawing, and
   its height, 2.6 mm (no part number; the worked example's estimate for the same kind of socket).
6. RGB LED D6, 3.5 × 3.5 mm, read from its body outline in the footprint drawing, and its height,
   1.5 mm.
7. Power LED D5, 1.6 × 0.8 × 0.6 mm, an 0603 guess from its pads.

`modelNote` on the page names all of them. Not estimates: the module's 16.6 × 13.2 × 2.4 mm,
its 0.8 mm board and the shield's 11.95 × 9.95 mm and 0.62 mm offset (F130); the buttons'
4.2 × 3.2 × 2.5 mm and the U2 and U3 heights (S3 BOM, same part numbers, recipe height decision).
No pin position is estimated.

## Pin decisions

- **Names, printed, code.** The guide's J1 and J3 tables already name the GPIO pins "IO2" style,
  so `name` is the table's name (IO2), `printed` the bare silk number (2) and `code` the GPIO
  number (research note 0; recipe per-board note). TX and RX keep their names, code 21 and 20.
  GND, 3V3, 5V and RST have no code. The guide's type I/O/T is written `I/O`, the nearest the
  schema allows (T means high impedance). `5V`, not the pin figure's `5V0` (conflict on the page).
- **Buses.** Arduino core defaults from `pins_arduino.h` (F64 to F66): TX 21, RX 20, SDA 8,
  SCL 9, SS 7, MOSI 6, MISO 5, SCK 4, all `default: true`. GPIO18 and GPIO19 have `usb` D- and D+
  as default (datasheet 2.3.3 and Table 2-6, F88 and F89's second pass). GPIO4 to GPIO7 have
  `debug` JTAG roles without `default`: the datasheet makes MTMS, MTDI, MTCK and MTDO their
  functions after reset (F89), but no source in the research says a JTAG adapter works there out
  of the box (research note 4).
- **Tags.** `analog-in` on GPIO0 to GPIO4 (ADC1_CH0 to CH4, F71). GPIO5 is left untagged with a
  note (coordinator answer 2; F72, F73). No `limited` tag anywhere, so no `tagFootnote`. No touch
  or DAC on this chip. No pin is input only (every GPIO row is I/O/T; RST is CHIP_PU, not a GPIO,
  F56). `pwm` and `interrupt` are on no pin: every GPIO can take PWM (F69, F70) and every GPIO set
  as an input can raise an interrupt (F77), so `pinIntro` says it once.
- **JTAG warnings** (GPIO4 to GPIO7) are one sentence each: Espressif's "use with caution" list
  (F87) and the JTAG signal each pin starts as after reset (F89), with "JTAG debugging pins" as
  the plain explanation of the term.
- **Careful:** the strapping pins GPIO2, GPIO8 and GPIO9 (guide footnote [2], F55, so the board
  maker's documents flag them on this board); RST (Reset button and auto-program circuit); TX and
  RX (CP2102N); GPIO18 and GPIO19 (native USB, recipe step 11); GPIO4 to GPIO7 (JTAG, recipe
  step 11). No `do-not-use` pin and no `nc` position: the flash pins are not bonded out on this
  chip (F93) and there are no 1.8 V pins.
- **GPIO2 wording.** The datasheet says GPIO2 does not choose the start mode but should be pulled
  high because of glitches (F81), and floats by default (F78). The warning says that and no more:
  no research fact says that nothing on this board pulls GPIO2, so the page does not claim it.
- **GPIO9 warning and note.** The warning is one sentence: held low at reset, the chip waits for
  new code (F83). The note names what is wired to it (Boot button SW1 and the auto-program
  transistor, F120, F123), says only the chip's weak pull-up of about 45 kΩ holds it high (F85,
  F120), and names it Arduino's default I2C clock (F65). The I2C clash itself is in the "read at
  reset" watch-out, so the note does not repeat the held-low result.
- **GPIO8.** Must be high for the chip to wait for new code (F84); the board's 10 kΩ R20 holds it
  high (F119); it drives the RGB LED through R17 (F114, F118).
- **TX and RX wording.** "Espressif lists it among the pins to use with caution, because it is
  the chip's serial port UART0" rests on the datasheet's Priority 3 list (F87). The research has
  no "may conflict with" sentence for the C3, so the page does not say what a part on the pin
  does to uploads, only that the pin is wired to the bridge that uploads code (F124, F113).
- **GPIO18 and GPIO19.** Default USB Serial/JTAG function (F88), USB-JTAG turned off when reused
  (F75), and not wired to the Micro-USB port because R2 and R3 are not fitted (F125). Notes:
  GPIO18 goes high for about 50 µs at power-up (F92); GPIO19's USB pull-up is on after reset (F91).
- **Default drive strength.** GPIO2 to GPIO5 start at 10 mA, GPIO18 and GPIO19 at 40 mA, the rest
  at 20 mA (F90). This is a setting, not a limit, so it is a row note in the drive table, not a
  warning (research note 7).
- **Same chip pin on two headers:** none. The two 3V3, two 5V and ten GND positions are separate
  positions on the same supply.

## Page text decisions

- **One name per thing.** "Micro-USB port" (J2), "USB-to-UART bridge" (U3), "auto-program
  circuit" (Q1 and Q2, the schematic's "Auto program" block), "Boot button", "Reset button" (the
  board prints RST, said once in the part's body), "5V power LED", "RGB LED", "USB Serial/JTAG
  controller" (the datasheet's name for the chip's own USB block on GPIO18 and GPIO19; the ESP-IDF
  page's "USB-JTAG" is not used). "Kit" names an ordering code (ESP32-C3-DevKitM-1-N4X, and the
  discontinued kit sold as ESP32-C3-DevKitM-1); "board v1.0" is the one hardware version (F16,
  F17).
- **Module version.** The part number is the schematic's and the guide's "ESP32-C3-MINI-1" (F116,
  F3). The core-version watch-out and the module's body say the kit's name matches the
  ESP32-C3-MINI-1-N4X module, which carries chip revision v1.1 (F5, F6), then give the advisory
  (F151) and the Arduino core versions (F158). The temperature row and fact say -40 to 85 °C for
  the module's 85 °C versions, among them the N4X and the N4 (F98, F6, F7): whichever of the two
  the board carries, that is the rating, and it is the narrower range if it carries neither.
  The GPIO count conflict names the chip, ESP32-C3FH4X, as the chip in the N4X module (F8, F10)
  instead of "the chip in this module".
- **Watch-out order** (README section 4): signal voltage, how the board may be powered, the pins
  read at reset (with the Arduino I2C clash, recipe pitfall 1), the USB pins, then what is
  particular to this board: the Arduino core version for chip revision v1.1 (research note 25),
  and the analog inputs (GPIO5 and the 2.5 V range, F74).
- **Power watch-out.** The guide calls the three power options mutually exclusive and recommends
  Micro-USB (F107) but has no damage sentence, so the page has none (research note 9).
- **Power LED.** On the 5 V supply (F128), so it lights on Micro-USB or 5V-pin power; nothing is
  said about the 3V3-pin case (research note 10).
- **Arduino LED names.** `PIN_RGB_LED` is 8, which matches the board; `RGB_BUILTIN` is "built on
  that pin number" (F68), as the S3 pilot words it.
- **USB CDC On Boot.** Leave it Disabled (the default, F21) so `Serial` is UART0 through the
  bridge (F152, F153, F154).
- **Terms explained where they first appear:** USB-to-UART bridge (summary), level shifter, JTAG,
  PWM, interrupt, LDO, UART. These are plain definitions, not sourced claims.

## Mirror check

Espressif's pin figure (antenna up): J1 down the left with GND then 3V3 at the top, J3 down the
right with GND then GPIO21; Boot bottom left, RST bottom right; the RGB LED right of centre; the
regulator left of centre with its legs toward J1. The annotated photo (antenna on the left) turned
a quarter clockwise shows the same, and the rendered dimensions PDF too. In the data: both pin 1s
at x −17.394 (the antenna end); J1 z +11.43, Boot z +7.6, regulator legs toward +z, power LED
z +8.18; J3 z −11.43, Reset z −7.6, RGB LED z −6.73; Micro-USB centred at the USB end. The left
side of the flat drawing is +z, so it matches. No render was made here (the task forbids building
the site), so the check must be repeated on the first render.

## Left out

- **5V pin input range:** no Espressif document gives one (Power Supply Options names the pins
  only). Shown as "Not specified by Espressif".
- **Maximum current per GPIO:** Espressif gives typical values and default drive strengths only.
  Shown as "Not specified by Espressif".
- **Current the 3V3 pins can give:** not stated. The S3 BOM's 800 mA for the same regulator is a
  part rating, and research note 23 limits the S3 BOM to heights, so it is not on the page. Shown
  as "Not specified by Espressif", with the module's own 350 mA peaks (F106).
- **Current the 5V pins can give on USB power, any USB fuse, and the 5V pin voltage after D1:**
  no source. D1's 0.45 V drop is an S3 BOM part rating and is not used.
- **Board operating temperature:** none for the board; only the module's −40 to 85 °C is shown.
- **Board thickness:** no C3 source; 1.6 mm estimate.
- **Solder mask colour and pad finish:** no C3 text states them. Mask black is a recipe decision
  (Espressif's photo shows a black board, F63); pads tinned `#C3CBD8` because the photo shows
  silver-coloured joints (research note 21). No source says tinned or gold.
- **Maker part numbers and heights** of the Micro-USB socket ("MICRO USB"), the red LED D5
  ("RED LED"), the header strips ("CON15X1_2P54") and the RGB LED D6 (SK68XXMINI-HS): the
  schematic gives only these values and no BOM is published (F129). Heights are estimates.
- **D5's package:** no text gives it; only the DXF courtyard and pads.
- **A source naming this kit's module in full** (ESP32-C3-MINI-1-N4X): the guide's ordering
  table and the schematic say only "ESP32-C3-MINI-1" (F3, F116), and the second reader found no
  "MINI-1-N4X" or "v1.1" in the live user guide. The page says the kit's name matches the N4X and
  does not state it as fact.
- **Which module the discontinued kit (sold as ESP32-C3-DevKitM-1) carried** (N4 with chip v0.4,
  or N4X): no source says; the page does not claim it.
- **The other 4 MB versions in the MINI-1 datasheet's Table 1-1.** The research quotes only the
  N4X and N4 rows (F6, F7). The second reader reports more 4 MB rows (H4X, H4, H4-AZ); they are
  not in the research, so the page says the N4X and N4 are "among" the 4 MB versions and names no
  others.
- **Parts not drawn:** auto-program transistors Q1 and Q2 (L8050QLT1G, SOT-23, H1.11 in the S3
  BOM), Schottky diode D1 (1N5819HW-7-F, SOD-123, H1.35), ESD diodes D2 to D4, and all resistors
  and capacitors. No watch-out names them (README section 4, Parts); the bridge's text mentions
  the two transistors and the drive table's note mentions D1. C4, C5, C13, C14, R2, R3 and R14 are
  not fitted ((NC) on the schematic) although the DXF draws their footprints.
- **Header height and plastic body:** no maker or height; the headers are drawn by the header
  builder, so no number was needed.
- **1U alias:** none (coordinator answer 4). The MINI-1U is one sentence in `modelNote`.
- **JTAG routing on the C3:** the research has no fact on where JTAG goes by default or which
  eFuse moves it, so the GPIO4 to GPIO7 warnings say only what the datasheet's tables say.

## Known but not shown on the page

In `research.json` with sources, with no place on the page:

- Only GPIO0 to GPIO5 can wake the chip from Deep-sleep (F76).
- Strapping pins must hold their level for at least 3 ms after the chip is enabled (F80).
- GPIO8 can turn off the start-up messages on TX only after an eFuse is burnt (F82; the pin
  figure's "LOG" label).
- After reset GPIO9, RX and TX have weak pull-ups and GPIO0 and GPIO1 have their input off (F91);
  GPIO6, GPIO7, GPIO10 and RX show 5 ns low glitches at power-up (F92).
- ESP-IDF's default drive setting is "medium" (F103).
- Inputs read high above 0.75 × VDD and low below 0.25 × VDD (F104).
- Bluetooth LE transmit peaks at 340 mA (F106).
- RST has a 10 kΩ pull-up R5 and a 1 µF capacitor C6 (F117); esptool recommends 1 to 10 µF there.
- While eFuses are written, the supply should not exceed 3.3 V (F156).
- The rest of `alsoWorthKnowing`: the back prints HF and lead-free marks; the CP2102N runs from
  3.3 V and senses VBUS through R19 and R18; GPIO0 and GPIO1 are the 32 kHz crystal pins and no
  crystal is fitted; the board has no CE, UL or CCC certification; flash runs at 80 MHz QIO in
  the Arduino default; the chip's UART goes to 5 Mbps but the bridge to 3 Mbps; module sleep
  currents; errata ADC-270 (continuous-mode ADC).

## Conflicts not shown on the page

The page shows seven of the twelve in `research.json`. The other five:

- **Board length:** label 38.91 mm, DXF vertices 38.9128 mm. Rounding. `size.x` is the tool's
  38.913; the features line says 38.91.
- **Schematic dates:** file name 2020-09-15, sheet 2 2021-05-20, layout 2020-09-16, all Rev 1.0,
  one schematic linked from both places. The page cites the one schematic.
- **MINI-1U:** the guide mentions MINI-1 or MINI-1U, but no 1U board is listed. One sentence in
  `modelNote` (coordinator answer 4).
- **Section name:** esptool calls the datasheet section "Strapping Pins"; datasheet v2.5 calls it
  "3 Boot Configurations". Not cited by section name on the page.
- **Button name:** esptool says boards mark the button "Flash" or "BOOT"; this board prints
  "Boot". The page uses Boot.

## Notes for the coordinator

1. **Module part number (fix round 1).** The part now says `ESP32-C3-MINI-1`, as the guide and
   schematic do (F3, F116). The page links the kit to the MINI-1-N4X only through its name ("the
   kit's name matches the ESP32-C3-MINI-1-N4X"), citing the product listing (F5) and the module
   datasheet (F6), not the user guide. The research's `about` line, F9's value and F151's claim
   still say "this board's N4X module"; their quotes do not, and no research fact ties the kit to
   the N4X directly. A research round could look for one (for example a chip-revision note in the
   kit's own documents); if found, the page can drop "matches" and state it.
2. **JTAG pins as Careful.** As on the S3: recipe step 11 makes GPIO4 to GPIO7 Careful, but the
   catch is narrow for a beginner, and here the research has no source for how JTAG is routed by
   default, so the warnings only say Espressif lists the pins "use with caution" and that they
   start as JTAG signals after reset. They could become notes with the same text.
3. **GPIO18 and GPIO19 as Careful** although the Micro-USB port does not reach them (R2, R3 not
   fitted). The catch is the power-up glitch, the pull-up and the USB Serial/JTAG controller being turned off.
4. **Body sizes from the footprint drawing** (J2, D6) are labelled estimates here, as the S3 pilot
   did for its USB sockets; the S3 pilot did not label its RGB LED body that way. Worth one rule.
5. **S3 reference design** is cited only for the U2 and U3 heights and the button size
   (research note 23). Its regulator and diode ratings are not on the page.
6. **Dates.** `checkedOn` is the research date, 2026-11-24. The DXF, the dimensions PDF, the user
   guide page and its two images were downloaded again on 2026-11-25 (HTTP 200, same sizes as the
   research records for the DXF and the images).
7. **Warnings left at three sentences.** Finding 10 named the JTAG and GPIO9 warnings, which are
   now one sentence each. The GPIO8, GPIO18 and GPIO19 warnings are still three sentences, each
   carrying a different fact; they were not named and were left as they are.

## Fix round 1 (2026-11-25)

What changed after the second reader's ten findings. Geometry was not touched, so no tool was run
again.

1. Module version conflict: "two 4 MB versions" became "the N4X ... and the older N4 ... among its
   4 MB versions"; the discontinued kit is no longer called the "first board".
2. Kit to module link: part number `ESP32-C3-MINI-1`; the core-version watch-out and the module's
   body say the kit's name matches the MINI-1-N4X, citing `espressif-devkits` and
   `mini-1-datasheet` (no `c3-user-guide`); the temperature fact and limit row say "the module's
   85 °C versions, among them the N4X and the N4". The GPIO count conflict, which said "the chip
   in this module has 16", now names the ESP32-C3FH4X as the chip in the N4X module (same
   dependency, not a numbered finding).
3. 3V3 current note: "short" dropped ("draws peaks of up to 350 mA while Wi-Fi transmits").
4. Drive note: "Most pins start at a lower setting, 20 mA or 10 mA" (GPIO18 and GPIO19 start at
   40 mA).
5. Module body: "core 2.0.15 or later in the 2.x series, or 3.0.0 or later", as the watch-out.
6. `modelNote`: "A discontinued kit, sold as ESP32-C3-DevKitM-1, is listed with the same module
   name, and the user guide lists no earlier board version" (F4, F16).
7. Analog watch-out lights GPIO0 to GPIO4 only (GPIO5 removed from its pins).
8. USB watch-out title: "TX and RX carry uploads, GPIO18 and GPIO19 start as USB".
9. "5V power LED" in the features line, the conflict (topic and text) and `modelNote`; "USB
   Serial/JTAG controller" in the USB watch-out.
10. JTAG warnings one sentence each; GPIO9 warning one sentence, its note no longer repeats the
    held-low result.
