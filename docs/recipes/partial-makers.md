# Recipe: makers with partial documentation

Read `docs/recipes/README.md` first. For the chips, also read the recipe of the chip's family:
`docs/recipes/espressif.md` for ESP8266 and ESP32 boards (strapping pins, analog limits).
Research map: `research/scouting/partial-makers.json` (every source in it was opened on
2026-11-24 unless it says otherwise).

These six makers share no document layout. What they share: a product or wiki page with a spec
table, a schematic, a pin picture rather than a pin table, and sometimes a drawing or 3D file.
The facts a maker does not publish come from the chip or module maker, as the README allows.

## Boards

| Page id | Board | Maker id | Variant to model | Order |
|---|---|---|---|---|
| `lolin-d1-mini` | LOLIN D1 mini | `lolin` | V4.0.0 | Pilot. |
| `sparkfun-pro-micro` | SparkFun Pro Micro, 5 V and 16 MHz | `sparkfun` | DEV-12640, board v13 (micro-B) | |
| `weact-black-pill-f411` | WeAct Black Pill | `weact` | MiniSTM32F4x1 V3.1 with STM32F411CEU6 | |
| `heltec-wifi-lora-32-v3` | Heltec WiFi LoRa 32 V3 | `heltec` | V3.2 | |
| `lilygo-t-display` | LILYGO T-Display | `lilygo` | The ESP32 board the pin picture titles "T-Display V1.1" | |
| `lilygo-t-display-s3` | LILYGO T-Display S3 | `lilygo` | The board without touch | Its own page and file. |
| `esp32-cam` | AI-Thinker ESP32-CAM | `ai-thinker` | Schematic ESP32_CAM_V1.6 | Last: see the decision on archived documents. |

## Decisions already made

- **Number used in code:** what a sketch types in the Arduino core the maker names (ESP8266
  core for the D1 mini, the ESP32 core for the LILYGO, Heltec and AI-Thinker boards, SparkFun's
  own board package for the Pro Micro, STM32duino for the Black Pill). For ESP boards that is
  the GPIO number; the printed name (`D1`) is `printed`.
- **Pin pictures:** where a maker publishes its pins only as a picture, read the picture and
  check every pin against the schematic's header symbol. Where they disagree, the schematic
  wins and the page shows the conflict.
- **As sold:** headers are drawn as the maker ships the board. Loose headers in the bag
  (Heltec, Black Pill, D1 mini) mean style `holes`, with one sentence in `modelNote`.
- **Small sockets** (the D1 mini's I2C socket, battery sockets) are headers with style
  `socket` and their pins listed.
- **Default pins of the core that land on a pin wired to something on the board** (the
  T-Display's display bus, the ESP32-CAM's camera pins, the Heltec's radio): the pin is Careful
  and names the part. Defaults on chip pins that are not on a header are named in the part's
  text, not as pins.
- **ESP32-CAM:** AI-Thinker's documentation site did not answer from this machine. Copies of
  AI-Thinker's own documents kept by web.archive.org count as primary sources: cite the
  archive URL, and record the original URL beside it in `research.json`. If a document the page
  needs has no archived copy, the board is parked.
- **Two LILYGO boards, two pages.** They differ in chip, display, pins and size.
- **Heltec:** the page models V3.2. Differences from V3 and V3.1 that change a pin or a limit go
  under "Where sources disagree", and a watch-out names the most important one.
- **Pro Micro:** the page models DEV-12640. The newer Qwiic version with USB-C is a different
  board: one sentence in `modelNote`, no alias.
- **Copies by other makers:** every page here has one sentence in `modelNote`: "Copies of this
  board sold by other makers may differ. This page models <maker> <revision>." Typical
  differences are named only with a source.
- **Tools:** STEP files go through `tools/positions/step.py`. A drawing that exists only as DWG
  may be converted with a converter installed through `uv` or `npm` for this run only; if none
  works, measure the maker's pin picture through `tools/positions/table.py` (README section 6),
  labelled as measured.
- **Files contributed by other people inside a maker's repository** (pin diagrams by named
  contributors, 3D prints from model-sharing sites) are not sources.
- **Licences:** read positions and facts from every maker's files, link, copy nothing. The
  README names each file's licence as the file states it (MIT for LILYGO's repository, CC BY-SA
  for SparkFun's files; where a drawing and its repository state different versions, name both).
  Files with no licence are treated as all rights reserved.

## Where each kind of fact comes from

URL patterns that hold for every board of each maker (GitHub branches as the map gives them):

- LOLIN: `https://www.wemos.cc/en/latest/d1/<board>.html`; plain source `https://www.wemos.cc/en/latest/_sources/d1/<board>.rst.txt`; PDFs `https://www.wemos.cc/en/latest/_static/files/sch_<board>_v<version>.pdf` and `dim_<board>_v<version>.pdf`.
- SparkFun: `https://www.sparkfun.com/products/<sku>` ("Documentation" list); design files in `https://github.com/sparkfun/<repo>` under `Hardware/v<NN>`.
- LilyGO: `https://github.com/Xinyuan-LilyGO/<repo>` (README "Resources" table); wiki `https://wiki.lilygo.cc/products/<series>/<board>/`, markdown `https://raw.githubusercontent.com/Xinyuan-LilyGO/documentation/master/en/products/<series>/<board>/index.md`.
- Heltec: `https://wiki.heltec.org/docs/devices/open-source-hardware/esp32-series/lora-32/<board>/`; files in `https://resource.heltec.cn/download/<Board_Folder>/` (plain index; subfolders `3D`, `datasheet`, `schematic`).
- WeAct: `https://github.com/WeActStudio/<repo>` with `Hardware/`, `Datasheet/`, `General document/`.
- AI-Thinker: `https://docs.ai-thinker.com/en/<board>` does not answer; use `https://web.archive.org/web/<timestamp>id_/<original URL>`.
- Cores: `https://raw.githubusercontent.com/<prefix>/<path>`, prefix `espressif/arduino-esp32/master`, `esp8266/Arduino/master`, `sparkfun/Arduino_Boards/main/sparkfun/avr` or `stm32duino/Arduino_Core_STM32/main`; the paths are in Step 7.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, variant, board features | LOLIN board page; Heltec product page; WeAct `README.md`; SparkFun product page; LilyGO README and wiki; AI-Thinker archived wiki page | HTML or Markdown; read the spec table | Confirm the revision against the schematic title block and the version printed on the board in the maker's picture. |
| Revision history | LOLIN "Version" list; Heltec hardware update log (old docs, no longer updated); WeAct `Hardware/README.md`; SparkFun changelog printed at the right of the schematic; LilyGO pinmap title and schematic date | HTML, Markdown, PDF | Partial for every maker. |
| Header pin order and nets | Schematic header symbols: LOLIN J2/J3, SparkFun JP6/JP7, T-Display P4/P5, T-Display-S3 P1/P2, Heltec JP2/JP3 "Header 18", AI-Thinker P1/P2, WeAct V3.1 schematic | PDF: pymupdf `page.get_text('words')`, rendered crops where unclear | Heltec also has pin tables: datasheet Tables 2.2-1 and 2.2-2. |
| Printed labels | Maker pin picture (LOLIN, LilyGO, Heltec, AI-Thinker spec p3); WeAct Board Shape PDF silkscreen; SparkFun Eagle `.brd`/`.sch` | PNG/JPG read by eye; PDF; Eagle XML | Pictures carry typos: the schematic wins. |
| Functions per pin | Heltec datasheet tables; SparkFun graphical datasheet `ProMicro16MHzv2.pdf` (text layer); the pin pictures | PDF, PNG | No WeAct pin table exists; WeAct's pin layout PDF is contributed, not a source. |
| Number used in code, default buses, LED and button names | Core variant file (Step 7) | C header | Defaults often land on on-board parts or unbroken pins. |
| Pins used by on-board parts, part numbers | Schematic; then LilyGO README "Pinout", Heltec wiki "GPIO Usage Guide", AI-Thinker archived wiki notes, ESP32-CAM `camera_pins.h` | PDF, Markdown, C header | |
| Per-pin current, logic levels, absolute maximum, strapping pins, ADC range | Espressif ESP8266EX v7.1, ESP32, ESP32-S3 (`documentation.espressif.com`); Microchip ATmega16U4/32U4; ST STM32F411xC/xE DocID026289 | PDF; cite the page | No board maker restates these. |
| Board supply ranges, output current | Heltec datasheet 3.2 and 3.3; T-Display-S3 README "Electrical parameters"; SparkFun hookup guide "Power Pins" and schematic regulator note; AI-Thinker spec (archived); LOLIN only "A0 max 3.2V" and "IO 3.3V" | PDF, HTML | A regulator limit no maker states comes from the regulator's datasheet. |
| Outline, holes, positions, heights | Ranked: SparkFun `.brd`; STEP with designators (T-Display, Heltec, WeAct); dimension drawing (LOLIN, WeAct, Heltec datasheet p13, SparkFun PNG); DWG (T-Display-S3); a maker picture | Eagle XML, STEP AP214, PDF, DWG, PNG | Per board under Geometry. `.brd` extents are footprints, not bodies. |
| Licence | Repo `LICENSE`, schematic title block, drawing footer, site footer | Text | The map's `licence` field quotes each maker. |
| Copies by other makers | WeAct `README.md` only | Markdown | No other maker says anything. |

## Steps

For one board. Write only in `boards/<id>/`. Every download goes into a new, empty directory in your scratch directory; read files with `python3 -I`.

1. Fetch GitHub files from `github.com` tree pages and `raw.githubusercontent.com`, never the REST API (60 calls an hour). `lilygo.cc` store pages answer one request, then HTTP 429.
2. Open the maker's hub (patterns above) and list every document on it:
   - LOLIN: `d1_mini.html` and `d1_mini.rst.txt` (the Documentation PDFs and Version list in plain text).
   - SparkFun: product `12640`, then `Hardware/v13` of `sparkfun/Pro_Micro`. Never `Hardware/v20` (DEV-15795).
   - LilyGO: repo `TTGO-T-Display` (branch `master`) or `T-Display-S3` (branch `main`); wiki `t-display-series/t-display` or `t-display-series/t-display-s3`.
   - Heltec: wiki `wifi-lora-32-v3`, product page `https://heltec.org/project/wifi-lora-32-v3/`, folder `WiFi_LoRa_32_V3`.
   - WeAct: repo `WeActStudio.MiniSTM32F4x1` (branch `master`): `README.md`, `Hardware/README.md`, the V3.1 files in `Hardware/`.
   - AI-Thinker: `https://web.archive.org/web/20250122180807id_/https://docs.ai-thinker.com/en/esp32-cam`, then the archived spec and schematic in the map's board entry. Cite the archive URL; record the original beside it in `research.json`.
3. Fix the variant the Boards table names. Read every revision note (table above), confirm the revision against the schematic title block and the version printed on the board, and write down what each revision changed: pin moves, USB chip, regulator, connector.
4. Schematic: extract words with pymupdf (`page.get_text('words')`); list designators and part numbers (U, J, JP, P, SW, S, K, Y, X, ANT). For each header symbol record every pin number and net name. Render a crop of anything unclear (`page.get_pixmap(clip=...)`).
5. Pin picture: read each position's printed label and build the header table: physical order, net, printed label. Pin 1: Heltec and SparkFun at the USB end; LilyGO at the antenna end; LOLIN at the antenna end, J2 on the left; WeAct silk reads B12 ... 3V3 on the bottom row and 5V ... VB on the top row.
6. Check every pin of the picture against the schematic's header symbol. Where they disagree, the schematic wins and the conflict is entered.
7. Core variant file: record the number used in code for every header pin, the default SDA/SCL, SPI and serial pins, `LED_BUILTIN` and button names.
   - D1 mini: esp8266 `variants/d1_mini/pins_arduino.h`; SPI defaults and A0 are in `variants/generic/common.h`, which it includes.
   - Pro Micro: SparkFun `variants/promicro/pins_arduino.h`. Black Pill: stm32duino `variants/STM32F4xx/F411C(C-E)(U-Y)/variant_BLACKPILL_F411CE.h` (`PeripheralPins_BLACKPILL_F411CE.c` beside it).
   - Heltec, T-Display, T-Display-S3: arduino-esp32 `variants/<name>/pins_arduino.h`, name `heltec_wifi_lora_32_V3`, `lilygo_t_display` or `lilygo_t_display_s3`; check the S3 against LilyGO's `examples/factory/pin_config.h` in `T-Display-S3`.
   - ESP32-CAM: no variant of its own. The `boards.txt` entry `esp32cam` uses `variants/esp32/pins_arduino.h`; camera pins are in `libraries/ESP32/examples/Camera/CameraWebServer/camera_pins.h`, block `CAMERA_MODEL_AI_THINKER`.
8. For every default pin, find in the schematic whether it reaches a header, an on-board part, or both, and apply the decision on defaults.
9. Parts: for each part in the Shapes table, its designator, part number and the pins it uses, from the schematic; the maker's own pin tables second.
10. Limits from the chip datasheet with page numbers: ESP8266EX v7.1 (12 mA p24, TOUT p22); ESP32 and ESP32-S3 from `documentation.espressif.com`; ATmega32U4 "Electrical Characteristics" (Microchip's copy); STM32F411 DocID026289 Tables 11 and 12, pp. 60-62. Board supply rows from the maker only. Never a limit from a pin picture.
11. Compare every number across spec page, drawing, STEP and schematic: board size, flash size, USB chip, what each connector is wired to. Enter each mismatch with both sources and the one the page follows.
12. Record the licence printed on each file you read; write the decision's copies sentence for `modelNote`.
13. The research file is complete when every header position, default bus pin, limit row and part has a quoted fact and every conflict under Per-board notes is entered. Only then write `board.json`.
14. Geometry: download the positions file named under Geometry. `--top` is the edge of that file's view holding the end that is at the top of the maker's pin picture (README section 2); the decisions give no value (Questions).
15. Run the tool named under Geometry: `tools/positions/eagle.py <file>.brd --top <edge>` or `tools/positions/step.py <file> --top <edge>`. If `step.py` cannot read a file, stop and report: the map listed these files with `uv run --python 3.11 --with cadquery-ocp==7.7.2`; newer cadquery-ocp has no `TDF_LabelSequence`.
16. What the file lacks (Geometry says what): type readings from the drawing or picture into a CSV in its own frame and run `tools/positions/table.py <file>.csv --board <width> <height> --top <edge>`. Scale a picture by the 2.54 mm pitch; label each value "measured from <picture>".
17. DWG (T-Display-S3): convert to DXF with a converter installed through `uv` or `npm` for this run only, then `tools/positions/dxf.py <file>.dxf --top <edge>`. If none works, measure the pin picture through `table.py`, labelled measured.
18. Sizes and heights from the STEP boxes and drawings named under Geometry. A chip turned 45 degrees (ATmega32U4 at rot 315, STM32F411) is drawn square at its body size, not the turned box. Anything else is an estimate, labelled.
19. Compare the output with the anchors under Geometry, then run README section 8's checks and the mirror check.

## Geometry

- **`lolin-d1-mini`.** **From** `dim_d1_mini_v4.0.0.pdf` (board page, Documentation PDFs): a top-copper plot with dimensions and no text layer; render it with pymupdf at zoom 2. No CAD exists (`wemos/docs` holds only `sch_` and `dim_` PDFs).
  **Tool:** read from the dimensioned drawing by hand into `table.py --board 34.3 25.4`; the ESP8266EX, SOIC-8 flash, CH340C and USB-C are measured from their copper on the same plot, the pin image is a second check. **Heights** and thickness: no source, all estimates.
  **Trips:** text extraction returns nothing; the outline has rounded top corners and a notch at the bottom left; a 9th round pad at the top of the right column is not in J3, so confirm it before modelling. **Anchors:** 34.3 x 25.4 mm with rows 22.86 mm apart; two 2.0 mm holes 20.4 mm apart, 2.5 mm in from the side edges; 17.7 mm from the bottom edge to a header pad.
- **`sparkfun-pro-micro`.** **From** `Hardware/v13/SparkFun_Pro_Micro.brd` in `sparkfun/Pro_Micro` (Eagle 7.3 XML; the same board is in the v13a zip on the product page). **Tool:** `tools/positions/eagle.py SparkFun_Pro_Micro.brd --top <edge>`.
  **Heights:** none for v13, not even thickness (v20's 0.8 mm is another board); the dimension PNG gives the USB overhang, 1.30 in board and 1.37 in with the socket. **Trips:** outline is layer-20 wires; no mounting holes; U3 at rot 315; Eagle mm run from the lower-left corner.
  **Anchors:** 17.78 x 33.02 mm, centre at Eagle (8.89, 16.51); JP7 at x 1.27 and JP6 at x 16.51; U3 at (8.89, 13.97).
- **`weact-black-pill-f411`.** **From** `Hardware/MiniF4x1Cx_V31_3D.step` (AP214 from Altium, designators) for parts, and `Hardware/MiniF4x1Cx_V31 Board Shape 外形.pdf` (vector, 3 pages, no useful text: render it) for header pads, SWD header, buttons and LEDs.
  **Tool:** `step.py`; the rows, SWD header and buttons by hand into `table.py --board 52.81 20.78`. **Heights:** STEP boxes, board 1.49 mm, QFN 0.80, U2 1.35, Y1 0.90, Y2 0.61, D4 1.10, LEDs 0.60.
  **Trips:** origin at the lower-left corner; corners chamfered at the SWD end; the QFN48 is named `S` and its 9.90 x 9.90 box is the 7 x 7 body turned 45 degrees; USB-C and buttons are one `Free-Models` body; no header pins. **Anchors:** 52.81 x 20.78 mm; `S` at (26.31, 10.46) from the lower-left corner, within 0.1 mm of the centre; rows 15.22 mm apart.
- **`heltec-wifi-lora-32-v3`.** **From** `3D/HTIT-WB32LAF_V3.7(3).step` (AP214, 179 products with designators) for U4, U9, U1, P1, S1, S2, E2, X1, X2, and datasheet `HTIT-WB32LA_V3.2.pdf` page 13 plus `Wi-Fi_LoRa32_V3.2_Pinmap.png` for headers and OLED. Not `V3_Non-Exact 3D Model.STEP` (one solid); `WiFi_LoRa32_V3.dwg` is in the folder and was not read.
  **Tool:** `step.py`; headers and OLED by hand into `table.py`. **Heights:** STEP boxes (PCB 1.12, P1 4.62, S1/S2 2.00, U4 0.80, U9 1.00, U1 0.93); page 13: 10.2 total, 8.2 USB height, 5 bottom clearance.
  **Trips:** the STEP has no headers or OLED, is named V3.7, and its PCB (51.69 x 25.40) differs from the datasheet's 50.2 x 25.5, so the two sets of readings are in different frames (Questions). **Anchors:** pin 1 to pin 18 of a row 43.18 mm (2.54 x 17); OLED 33.28 mm outer, 27.28 mm glass, along the length; P1 box 8.30 x 9.50.
- **`lilygo-t-display`.** **From** `3d_file/T-Display.step` in `TTGO-T-Display` (AP214 from Altium, one solid per component, 13 MB). **Tool:** `tools/positions/step.py T-Display.step --top <edge>`.
  **Heights:** STEP boxes, board 1.01, display P1 1.56, U3 0.82, S1 to S3 2.03, headers P4/P5 11.50 including pins. **Trips:** U5 has empty geometry, so match it to the schematic and measure it on `pinmap.jpg` if the page needs it; no text source gives the board size.
  **Anchors:** 25.19 x 51.48 mm; P4 and P5 at STEP x -23.90 and -0.99 (22.91 mm apart); display 17.60 x 32.00 mm.
- **`lilygo-t-display-s3`.** **From** `dimensions/PCB.dwg` (AutoCAD 2013, AC1027) for outline and holes; part centres measured on `image/T-DISPLAY-S3.jpg`. Both STEP files are merged solids: envelope only.
  **Tool:** DWG to DXF (Step 17), `dxf.py`; parts into `table.py --board <width> <height>` with the DXF outline. **Heights:** `t-display-s3-full.stp` board with parts 7.87, LCD-NFP190B 1.53; the rest are estimates.
  **Trips:** the full STEP's third body is a bracket; the Thingiverse STL zip in the repo is a third party's. **Anchors:** board with parts 26.10 x 61.99 mm; display 25.95 x 49.87 mm; each 12-pin row 27.94 mm from pin 1 to pin 12.
- **`esp32-cam`.** **From:** no drawing or CAD from the maker; the archived spec V1.0 (p2) and wiki give only 27 x 40.5 x 4.5 (±0.2) mm, and the pin image on page 3 of the spec is not straight-on.
  **Tool:** none; whether that image may be measured through `table.py` is open (Questions). **Heights:** 4.5 mm overall, nothing per part. **Anchors:** 27 x 40.5 mm; two 1x8 rows at 2.54 mm; no source gives the row spacing.

## Shapes these boards need

The map's kind is in brackets. Its castellated pads, Qwiic socket, reset button and USB-C for the Pro Micro belong to DEV-15795 (v20): not used.

| Part on the board | Shape | Header style |
|---|---|---|
| D1 mini J2/J3, Heltec J2/J3, Black Pill long rows (male pin header strip 1xN) | header | `holes`: shipped loose |
| ESP32-CAM P1/P2 (same) | header | `male-down`: spec "DIP-16", pins down |
| Pro Micro JP6/JP7, T-Display P4/P5, T-Display-S3 P1/P2 (same) | header | As shipped: the map has no packing note (Questions) |
| Black Pill SWD header (SWD 4-pin right-angle header) | header, bus kind `debug` | Open (Questions) |
| D1 mini LOLIN I2C port P1, T-Display-S3 4-pin connector (JST SH 1.0 mm 4-pin) | `jst` | `socket`, pins listed |
| Battery sockets of T-Display, T-Display-S3, Heltec (battery connector 1.25 mm 2-pin) | `jst` | `socket`, pins listed |
| USB-C of D1 mini, T-Display, T-Display-S3, Heltec, Black Pill (USB-C socket) | `usb-c` | |
| Pro Micro X1 (micro-USB B socket) | `usb-micro`, `overhang: true` | |
| ESP8266EX, ESP32-D0WDQ6, ESP32-S3R8, ESP32-S3FN8, SX1262, CP2102, UPG2179, ATmega32U4, STM32F411CEU6, T-Display USB chip (QFN chip) | `chip`, drawn square | |
| D1 mini flash, W25Q32, W25Q128JV, ESP32-CAM PSRAM (SOIC-8 memory chip); CH340C (SOP-16 chip) | `chip-soic`. The Black Pill W25Q footprint is not fitted: left out | |
| ME6211C33, MIC5219, AP2112K-3.3, TP4054, TP4065, XC6206, ME6231A33M3G, CE6260B33M, LGS4056HDA (SOT-23 regulator or charger) | `chip-soic`. UMH3N and AW9364DNR only if a watch-out names them | |
| ESP32-CAM AMS1117 (SOT-223 regulator) | `regulator`; the schematic states no package, so the README calls it an estimate | |
| ESP32-CAM ESP-32S (shielded radio module with PCB antenna) | `module`, with `can` for the shield and `antenna` for its antenna area | |
| D1 mini ANT1 (printed PCB trace antenna) | `antenna`, about 15.2 mm wide (footprint name) | |
| Heltec 2.4 GHz antenna (metal spring antenna) | `box`: a coil spring antenna standing on the board | |
| Heltec LoRa socket; T-Display-S3 external antenna socket only if fitted (u.FL / IPEX) | `ufl` | |
| T-Display and T-Display-S3 TFT, Heltec 0.96 in OLED (TFT display module, OLED display module) | `display` | |
| ESP32-CAM OV2640 and its 24-pin socket (camera module on flex + FPC connector) | `camera` and `fpc` | |
| ESP32-CAM SD1 (microSD slot) | `microsd` | |
| Heltec PRG/RST, T-Display IO0/IO35, T-Display-S3 BOOT/IO14, Black Pill NRST/BOOT0/KEY, ESP32-CAM K1 (top-actuated button) | `button` | |
| D1 mini SW1, T-Display RST, T-Display-S3 RST (side-actuated button) | `button-side` | |
| All crystals, the Heltec 40 MHz TCXO included (crystal can) | `crystal-smd` | |
| Power, user and charge LEDs (LED 0603); ESP32-CAM flash LED (high-power flash LED) | `led` | |
| Pro Micro D2, Black Pill D4, Pro Micro F1; Pro Micro SJ1, D1 mini JP1 (diode / PTC fuse / solder jumper) | `diode`, `fuse` for F1; jumpers `pad`, only if a watch-out names them | |
| ESP32-CAM C4 100 uF (polarised capacitor) | Only if a watch-out names it: `capacitor-can` if the maker picture shows a cylinder, else `capacitor` | |

## Pitfalls

1. **A pin picture over the schematic.** Heltec's V3.2 pinmap labels GPIO19 and GPIO20 both "ADC2_CH9" (datasheet: GPIO19 is ADC2_CH8); datasheet Table 2.2-1 calls J2 pin 6 "U0RXD" where the pinmap says U0TXD. The schematic decides.
2. **Core defaults at face value.** T-Display SPI is the display; the ESP32-CAM's generic variant puts I2C and SPI on camera pins with no pad; Heltec SPI 8-11 is the radio; Pro Micro SS 17 is the RX LED and `LED_BUILTIN` 13 is on no header. The schematic shows each.
3. **The wrong board under the right name.** Heltec V3/V3.1/V3.2 (docs now lead with V4); LOLIN V3.x vs V4.0.0; T-Display V1.0 schematic vs V1.1 picture; WeAct V2.x/V3.0/V3.1; SparkFun v13 and v20 in one repo. Revision notes and title blocks tell them apart.
4. **ESP32 rules from the board maker.** Strapping pins, ADC2 unusable with Wi-Fi and input-only GPIO34-39 are not restated by these makers: cite the Espressif datasheet.
5. **Contributed files.** WeAct's KiCad library README (wrong flash pins), the Richard Balint pin layout in WeAct's repo and the Thingiverse STL in LilyGO's S3 repo are not sources; the schematic wins.
6. **Wiki prose over the schematic.** LilyGO's S3 wiki calls the 4-pin connector "STEMMA QT / Qwiic" with I2C on 17/18; schematic and pin picture show UART0 on 43/44. Heltec's GPIO guide says GPIO33-38 "must not be used" and GPIO1 is free; its datasheet lists 33, 34, 37, 38 as header I/O and GPIO1 as the battery reading.
7. **Limits from a board maker or a picture.** None of these makers publishes per-pin limits. WeAct's repo holds ST's datasheet Rev 7 (2017): cite ST's current revision where it can be fetched.
8. **Size from the spec page.** LOLIN 34.2 x 25.6 (page) vs 34.3 x 25.4 (drawing); Heltec 50.2 x 25.5 vs STEP 51.69 x 25.40; WeAct "1.6mm" (V2.0 note) vs STEP 1.49 mm. Geometry comes from the drawing or CAD; the other value is a conflict.
9. **A STEP that lacks parts.** Heltec's has no headers or OLED; both T-Display-S3 files are merged solids; T-Display U5 is empty; WeAct's USB-C and buttons are one body and it has no header pins. The drawing fills the gaps.
10. **An older revision's values.** LOLIN's V3.1.0 page says 10k pull-ups, the V4 schematic 12k; the V3.0.0 schematic's "VCC Range 1.7V->3.6V" is not a V4 fact.
11. **Typos in the maker's text.** T-Display schematic "CP2014" for CP2104; Heltec wiki V3 table headed "WiFi LoRa 32 (V2)"; Heltec datasheet footer "Rev 1.1 Sep 2022" while its version table ends at V1.2, 2025-08-03.
12. **Sites that fail a script.** `docs.ai-thinker.com` times out and its old `/_media` URLs return the homepage; `docs.heltec.org` is no longer updated (use `wiki.heltec.org`); `www.st.com` PDFs time out; `lilygo.cc` returns HTTP 429.
13. **Loose headers drawn as fitted.** Heltec's packing list says "2.54*18 Header Pin x2"; the decision names the loose boards.

## Per-board notes

Each board's full source list is its entry in `boards[]` of the research map, named below.

### `lolin-d1-mini`
Map entry "LOLIN (Wemos) D1 Mini (ESP8266)". Small: one schematic and one drawing, no CAD; part centres are measured. No blockers.
- Careful: D3/GPIO0 and D4/GPIO2 must be high at boot and D8/GPIO15 low, with 12k pulls on the board (V4 schematic; ESP8266EX datasheet). D4/GPIO2 drives the blue LED, lit when LOW (2k to 3.3 V, V4 schematic).
- D0/GPIO16 has no PWM, I2C or interrupt (board page, "except D0"); it is the deep-sleep wake pin, and JP1 ties RST to IO16 through 470R (V4 schematic). A0 takes 0-3.2 V through a 220k/100k divider; the chip pin takes 0-1.0 V (board page; ESP8266EX p22).
- VBUS is USB 5 V, with no protection diode in the V4 schematic. D1 is GPIO5, not GPIO1 (core `pins_arduino.h`).
- Conflicts: size; pull-ups 10k (V3.1.0 page) vs 12k; supply 1.7-3.6 V (V3.0.0 note) vs 2.5-3.6 V (Espressif); the V3.1.0 page's "Schematic V3.1.0" opens `sch_d1_mini_v3.0.0.pdf`; the 9th pad.

### `sparkfun-pro-micro`
Map entry "SparkFun Pro Micro (ATmega32U4, 5V/16MHz)". Small: full Eagle files. No blockers.
- v13 has no reset button: reset, and the double reset into the bootloader, is RST shorted to GND. Watch-out: the 8 MHz / 3.3 V board setting "bricks" USB until it is reflashed through the bootloader (hookup guide).
- Careful on VCC: an unregulated input, and more than 5 V there bypasses the regulator; RAW is the regulated input (hookup guide). RAW at about 4.8 V on USB power has no source in the map: quote one or leave it out.
- `LED_BUILTIN` 13 is on no header; the RX LED is D17/SS (not broken out) and the TX LED D30 (promicro `pins_arduino.h`).
- Conflicts: RAW maximum 12 V (product page, guide) vs "Max Voltage Input: 16VDC" (schematic); schematic v13b, zip v13a, GitHub v13 (one revision unless the `.brd` differs); the schematic's changelog (v1.3 renamed SS from D14 to D17); BY-SA 4.0 vs 3.0; the guide's power-pin links go to old SKUs 10999 and 11098.

### `weact-black-pill-f411`
Map entry "WeAct Studio Black Pill (STM32F411CEU6)". Small: STEP plus drawing. No blockers; the SWD header is open (Questions).
- Careful: PC13, PC14 and PC15 sink only 3 mA and must not source current (ST p46); the blue LED on PC13 is on when LOW (schematic); PC14/PC15 hold the 32.768 kHz crystal; PA11/PA12 are USB; PA13/PA14 are SWD.
- B2 is BOOT1/PB2 and must be low while BOOT0 is sampled (no source in the map: quote one or leave it out). BOOT0 is a button; NRST is a button and the pin printed "R".
- 5 V tolerant only on ST's FT pins, and not in analog mode (PA0-PA7, PB0, PB1). VDD 1.7-3.6 V, 25 mA per pin, 120 mA total (ST pp. 61-62). The empty flash footprint ("buy and solder yourself", schematic) would take PA4-PA7, the Arduino SPI defaults.
- Conflicts: flash wiring (schematic PA4-PA7 vs the contributed KiCad README's PB12-PB15 vs `Hardware/README.md` history); thickness 1.6 vs 1.49 mm; rows 15.22 vs 15.24 mm; ST Rev 7 copy; V3.0 and V2.2 notes claim the same D4 fix.

### `heltec-wifi-lora-32-v3`
Map entry "Heltec WiFi LoRa 32 V3". Medium: parts from the STEP, headers and OLED from the drawing, many maker conflicts. No blockers.
- The core's SPI 8-11 and pins 12-14 drive the SX1262 and reach no header: name them in the radio's text; the core's `DIO0` = 14 is SX1262 DIO1 (schematic V3.2). Default I2C SDA 41 / SCL 42 are header pins; the OLED has its own bus on 17/18, reset 21; Vext (GPIO36) must be driven to power the OLED and the Ve pins (schematic, pinmap).
- GPIO1 reads the battery through 390k/100k; on V3.2 ADC_Ctrl GPIO37 must be pulled up (update log). Of the V3.1 and V3.2 changes the map records (ideal diode removed, 2.4G RF moved, Vext LDO, LGS4056H charger, voltage detect), it is the only one tied to a pin.
- One supply at a time, except the battery with USB or 5V (datasheet 3.2). The 5V pin outputs only on USB, at most 500 mA; 3.3V 500 mA; Vext 350 mA (Table 3.3). Strapping GPIO0, 3, 45, 46 (ESP32-S3 datasheet; wiki: GPIO46 can stop boot). Fit the LoRa antenna before transmitting; the FAQ blames resets on supplies under 600 mA and a squashed spring antenna (product page).
- Conflicts: size; "ESP32-S3FN8" vs "ESP32-S3N8" (update log); Pitfall 1 and a duplicated "CLK_OUT2"; the GPIO guide (Pitfall 6); -134 vs -137 dBm; 433~510 vs 470~510 MHz; STEP named V3.7.

### `lilygo-t-display`
Map entry "LILYGO T-Display (ESP32) and T-Display S3", part (a). Medium: one STEP with designators, one open conflict. Blockers: none beyond `lilygo.cc` refusing scripts; every source in the entry is on GitHub or the wiki.
- The core's SPI 5/18/19/23 is the display (README: MOSI 19, SCLK 18, CS 5, RST 23) and none is on a header: name them in the display's text; a watch-out says an SPI device needs other pins. GPIO4 (backlight), 14 (battery ADC switch), 34 (battery) and 35 (button) are on no header either.
- GPIO36-39 on the header are input-only (Espressif ESP32 datasheet). Default I2C SDA 21 / SCL 22 are header pins. TFT_eSPI works only with arduino-esp32 2.0.14 or older (LilyGO): a software caveat, not a pin fact.
- Conflicts: USB chip CP2104 (2019 schematic) vs CH9102 (spec image; core VID/PID 1A86:55D4) (Questions); wiki "V1.0 Schematic" vs pinmap "V1.1", and the wiki history lists only V1.0; working voltage 2.7-4.2 V (wiki) vs 3.3 V (spec image, for the LCD).

### `lilygo-t-display-s3`
Same map entry, part (b). Medium: outline only in a DWG, parts measured on a picture. The map's DWG blocker is settled by the tools decision.
- Watch-out: GPIO15 must be set HIGH or the display and peripherals stay off on battery or 5V-pin power (README FAQ). The battery reading on GPIO4 is right only with USB-C unplugged (README). With "USB CDC On Boot" on, a board on external power waits for USB (README FAQ 5).
- The 4-pin connector is UART0: GND, 3V3, 43, 44 (schematic `WAFER-100W-4A`; pin picture "G 3V 43 44"), not the wiki's I2C. 3V pin load at most 100 mA (README).
- `pin_config.h` names 16 and 21 as touch pins, and the touch version (CST816) shares the schematic: check what 16 and 21 reach on the board without touch. P2 positions 9 and 10 and P1 position 9 are NC.
- Conflicts: the 4-pin connector; "JST-GH 1.25mm" (wiki) vs "JST 1.25 mm" (README); STEP dated 2022-09 vs schematic 2024-04, no change log; silkscreen "T_Display_S3 22-5-18 V1.0".

### `esp32-cam`
Map entry "AI-Thinker ESP32-CAM". Large: every maker fact rests on 2025 archive copies and there is no drawing or CAD. Geometry is open (Questions).
- No USB on the board: programming needs a USB-serial adapter on U0TXD/U0RXD with IO0 to GND, and IO0 is the camera clock (archived wiki; `camera_pins.h` XCLK 0). Supply at least 5 V 2 A, or the image shows lines (archived wiki).
- GPIO4 drives the flash LED through Q1 S8050 and is SD DATA1, so using the card flashes the LED. GPIO16 on P1 goes to PSRAM CS; using it can break PSRAM. GPIO12 is a strapping pin (Espressif) with an SD pull-up. The P1 pin "VCC" gives 3.3 V or 5 V by which 0R link, R1 or R2, is fitted (schematic).
- The core's I2C 21/22 and SPI 5/18/19/23 are camera pins with no pad (`variants/esp32`, `camera_pins.h`): name them in the camera's text. GPIO32 is camera power, pull low (archived wiki); the red LED is on GPIO33 (schematic). Confirm the P1 order from the rendered schematic.
- Conflicts: licence CC BY 4.0 (archived wiki) vs "All Rights Reserved" (spec) vs "MIT" (new site footer); schematic V1.6 (2018) vs spec V1.0 (2017), and which ships today is not documented; flash 32 Mbit (spec) and 4MB (`boards.txt`) agree.

## Questions for the coordinator, with answers

1. **`--top`.** The decisions name no `--top` value, and the map does not record which end of each board is at the top of the maker's pin picture. Does each builder apply README section 2 from the picture, or will one value per board be fixed?
2. **D1 mini `printed`.** The decision puts the printed name (`D1`) in `printed`, but the map says V4.0.0 prints GPIO numbers instead of D0-D8. On V4, does `printed` hold the printed GPIO number, and where does `D1` go?
3. **Header style without a packing note.** The decision names loose headers for the Heltec, Black Pill and D1 mini only; the map says nothing on how the Pro Micro, T-Display and T-Display-S3 headers ship. Which style do they get?
4. **Black Pill SWD header.** The map does not say whether the 1x4 right-angle header is fitted when sold. If loose, is it `holes`? If fitted, no header style describes right-angle male pins.
5. **Heltec outline.** Parts come from the STEP (PCB 51.69 x 25.40 mm, file named V3.7), headers and OLED from the datasheet drawing (50.2 x 25.5 mm). Which outline does the page use, and how are drawing readings placed in the STEP's frame?
6. **ESP32-CAM geometry.** No drawing or CAD exists, the one picture (archived spec p3) is not straight-on, and no source gives the row spacing, while pin positions are never estimated. Park the board, or accept positions measured from that picture?
7. **T-Display USB chip.** The page models V1.1; the only schematic is V1.0 (CP2104), while the V1.1 spec image and the core's VID/PID say CH9102, so README's part-number rule has no schematic to apply. Which part does the page name?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Each builder applies README section 2 to the maker's own pin picture (USB end at the top where
   the picture does not settle it), writes the `--top` value and the reason in the README, and
   proves it with the mirror check.
2. D1 mini V4: `name` is the name in LOLIN's pin table (`D1`), `printed` is what V4 prints (the
   GPIO number), `code` is the GPIO number.
3. Header style comes from the maker's own product page or photos. Where neither says how the
   board ships, model it with `holes` and say so in `modelNote`. The ESP32-CAM is `male-down`.
4. Black Pill SWD header: if it ships loose, `holes`. If it ships fitted, `male-up`, and the README
   says the pins are bent at a right angle.
5. Heltec: outline and header positions from the datasheet's dimensioned drawing (50.2 by
   25.5 mm); part centres from the 3D file, placed in the drawing's frame by matching the USB
   socket and the mounting holes both show. The README records the alignment, and the 3D file's
   51.69 by 25.40 mm goes under "Where sources disagree".
6. The ESP32-CAM becomes a community board: `provenance: "community"`, maker `community`, and the
   community recipe's rules for missing facts apply (a dimensioned community reference may give
   the outline and row spacing, labelled; with none, the board is parked). Its sources and
   origin design stay as this recipe says, and `provenanceNote` names AI-Thinker's design. Most
   ESP32-CAM boards sold are copies, so the banner is true.
7. T-Display: name the CH9102, from LILYGO's own V1.1 specification picture (the only document
   for the modelled revision), with the V1.0 schematic's CP2104 under "Where sources disagree".
