# Recipe: community designs and clones

Read `docs/recipes/README.md` first, especially section 9 (community boards), then the recipe
of the chip's family for chip facts: `docs/recipes/espressif.md` for ESP8266 and ESP32 boards.
Research map: `research/scouting/community-clones.json` (every source in it was opened on
2026-11-24, many of them as archived copies).

No maker documents these boards as a set. Every board's facts come from four places, each
always doing the same job: the origin design (whoever first made the board), the chip or module
maker's datasheet, the Arduino core's board definition, and, only where nothing better exists,
a community reference.

## Boards

| Page id | Board | Model this | Order |
|---|---|---|---|
| `esp32-devkit-v1` | ESP32 DevKit V1 (30-pin) | DOIT's 30-pin layout, as drawn in DOIT's own schematic | |
| `nodemcu-esp8266` | NodeMCU ESP8266 | The NodeMCU team's DEVKIT V1.0 (the "v2" layout), from its published files | Pilot: complete published files. |
| `stm32-blue-pill` | STM32 Blue Pill | VCC-GND's STM32F103C8T6 board of 2016-01-26 | |
| `esp32-c3-supermini` | ESP32-C3 SuperMini | Nologo's ESP32C3 SuperMini | |
| `esp-01` | ESP-01 and ESP-01S | AI-Thinker's ESP-01S | |
| `digispark-attiny85` | Digispark ATtiny85 | Digistump's production design, rev 3 | |

## Decisions already made

- **Every page** has `provenance: "community"`, maker `community`, and a `provenanceNote` of
  this form: "This page follows <origin design> published by <publisher> {source}. Check these
  on the board in your hand: <items>." Each item is something two primary documents disagree on,
  or that a maker says varies. With no such item, end after the first sentence. The banner text
  itself is fixed by the site (design 18.7).
- **Archived copies.** Copies of a maker's own page or file kept by web.archive.org count as
  primary sources. Cite the archive URL; record the original URL beside it in `research.json`.
- **Community references** (the STM32duino wiki, STM32-base) may be cited, with kind
  `reference`, only on these pages and only for a fact no maker document states (a board size,
  a printed label). Each such fact is Careful where it touches a pin, and the README lists them.
- **One layout per page.** Model only the documented layout. Other layouts sold under the same
  name (NodeMCU "v3 LoLin", DOIT's 36-pin board, the original ESP-01) are described in text and
  under "Where sources disagree", not modelled.
- **ESP-01 and ESP-01S** share one page, modelled as the ESP-01S. What differs on the ESP-01
  (LED pin, pull-ups) is a watch-out and a conflict entry.
- **As sold:** the SuperMini's edge pads are `castellated`; the Digispark's loose headers are
  `holes`; the DevKit V1, NodeMCU and Blue Pill come with pins fitted (`male-down`); the ESP-01S
  header is `rows: 2`, `male-down`, numbered round the U as AI-Thinker numbers it, which is
  `order: "by-row"` with the second row reversed: write each pin's position so that
  `pinPosition` puts it where AI-Thinker's drawing does, and check it on the render.
- **Positions with no drawing or file** (DevKit V1, Blue Pill): measure a straight-on photo
  published by the origin maker (an archived product page counts) through
  `tools/positions/table.py`, scaled by the 2.54 mm pitch, every value labelled "measured". With
  no such photo, a dimensioned community reference may give the outline and row spacing, and
  part positions are left as the module or chip only. If not even the row spacing can be
  sourced, the board is parked.
- **Number used in code:** what a sketch types in the board's Arduino core (`doitESP32devkitV1`,
  `nodemcu`, `PILL_F103Cx`, `nologo_esp32c3_super_mini`, ESP8266 `generic`, Digistump's `tiny`
  core). For ESP boards that is the GPIO number, with the printed name (`D4`) in `printed`.
- **Limits** that depend on a part that varies between factories (the regulator) are given as
  the chip's own limits, and the page says the board's parts may lower them.
- **Licences:** NodeMCU's files are MIT and Digistump's CC BY-SA 3.0: the README credits each.
  Everything else is treated as all rights reserved: read facts, link, copy nothing.

## Where each kind of fact comes from

The four places, and the URL patterns that hold for every board here:

1. **Origin design:** its repository or site, named per board below. A dead host (Pitfall 7) is read through the Wayback Machine: `https://archive.org/wayback/available?url=<host/path>` gives a timestamp, and `https://web.archive.org/web/<timestamp>id_/<original-url>` the raw file (`im_` for an image).
2. **Chip and module makers:** Espressif at `https://documentation.espressif.com/<name>.pdf`; ST, Microchip, onsemi, Richtek, Silicon Labs and AI-Thinker (archived) at the URLs in the board's `sources`.
3. **Arduino core:** `https://raw.githubusercontent.com/` plus `espressif/arduino-esp32/master/variants/<variant>/pins_arduino.h`, `esp8266/Arduino/master/variants/<variant>/pins_arduino.h`, `stm32duino/Arduino_Core_STM32/main/variants/STM32F1xx/F103C8T_F103CB(T-U)/variant_PILL_F103Cx.h` or `digistump/DigistumpArduino/master/digistump-avr/cores/tiny/core_pins.h`. `boards.txt` is at each repository's root (Digistump: `digistump-avr/boards.txt`).
4. **Community reference:** the STM32duino wiki and STM32-base, which the map uses for the Blue Pill only.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, layout modelled, specs | The origin design's page or repository (below) | HTML, GitHub README, PDF title block | Seller names ("v2", "v3") are aliases, not the variant. |
| Number used in code, `LED_BUILTIN`, default Serial, I2C and SPI pins, A- and T-numbers | Core variant file and the files it includes | C header; read the `#define`s | Cite it at a commit, not at `master`. |
| Board menu defaults: flash, CDC on boot, LED menu, upload size | The core's `boards.txt` | Text; `grep` the id: `esp32doit-devkit-v1`, `nodemcuv2`, `GenF1.menu.pnum.BLUEPILL_F103C8`, `nologo_esp32c3_super_mini`, `generic`, `digispark-tiny` | |
| Header order; what each pin and part connects to (LED pin and polarity, buttons, pull-ups, divider, regulator, USB-serial chip) | The origin schematic | Altium PDF: `uv run --with pypdf` gives net labels out of pin order, so rasterise with `uv run --with pymupdf` and read the connector symbol. PNG or AVIF image. Eagle `.sch` XML | Net names, not silkscreen. Symbols J1/J2, P3/P4, H1/H2, JP2/JP3. |
| Printed labels (`printed`) | CAD silk (Eagle text layers 21, 22, 25, 26; Gerber GTO/GBO), or the maker's render or pin map | XML, Gerber, image | None for the DevKit V1; the Blue Pill's only on STM32-base (`reference`). |
| Chip pin functions: ADC, touch, DAC, strapping, input only, 5 V tolerant (FT), flash pins | Chip or module datasheet | PDF pin table and strapping section | Page 1 shows NRND or EOL: record it. |
| Chip limits: absolute maximum, recommended, drive per pin | Chip datasheet tables, named per board below | PDF table; cite table and page | Chip limits, not board limits: label each row. |
| Board supply limits: VIN or 5V range, 3V3 current | Regulator datasheet named on the schematic, beside the origin maker's own statement | PDF, HTML | A maker's "input range" is often the regulator's absolute maximum: show it as a maximum. |
| Outline, holes, header and part positions | Maker CAD; else a maker dimension image; else an origin-maker photo (decisions) | See Geometry | |
| Module footprint and height | Module datasheet dimension figure | PDF | WROOM-32 Fig. 7 p36; ESP-12E p9, p11; ESP-01S p7. |
| Part heights | NodeMCU `ComponentBodies6` `OVERALLHEIGHT`; else the part maker's datasheet; else an estimate | | |
| Variation between factories (banner items) | Two primary documents that disagree, or a maker's statement that variants exist | PDF, HTML | Never a seller-reported difference. |
| Facts no maker document states | STM32duino wiki (archived 2019), STM32-base | HTML, kind `reference` | Used by the Blue Pill only. |
| Licence | Repository `LICENSE` or the text on the design file, and the maker's policy page | Text | Decisions say what each allows. |

Per board (the full list is the board's map entry, named under Per-board notes):

- **`esp32-devkit-v1`:** origin DOIT's `esp32_Schematic Prints.pdf` (2017-02-14) in `https://raw.githubusercontent.com/SmartArduino/ESPboard/master/esp32manual.rar` (J1/J2 order, every part). Code: `doitESP32devkitV1`. Chips: ESP32 v5.3 (functions, strapping, Table 5-1 p51), ESP32-WROOM-32 v3.8 (flash pins p9-10, size), CP2102/9 Rev 1.8, NCP1117 Rev 31. Positions, printed labels: none.
- **`nodemcu-esp8266`:** origin `https://github.com/nodemcu/nodemcu-devkit-v1.0`, files at `https://raw.githubusercontent.com/nodemcu/nodemcu-devkit-v1.0/master/<file>`: `NODEMCU_DEVKIT_V1.0.PDF` (boot note p2, CP2102 p3, power p4, keys and LED p6, A0 divider p7), `.PcbDoc`, `_GERBER_V4.rar`, `Documents/NODEMCU_DEVKIT_V1.0_PINMAP.png` (printed order), README BOM. Code: `nodemcu` plus `generic/common.h` (SPI, A0). Chips: ESP8266EX v7.1 (p22, p24, p28), ESP-12E (archived), NCP1117. Variation: AI-Thinker NodeMCU-8266 V1.2 (archived).
- **`stm32-blue-pill`:** origin VCC-GND's schematic of 2016-01-26, copy at `https://stm32-base.org/assets/pdf/boards/original-schematic-STM32F103C8T6-Blue_Pill.pdf` (P1 to P4, every part); provenance from VCC-GND's archived thread. Code: `variant_PILL_F103Cx.h` and `.cpp`. Chips: DS5319 Rev 20 (Table 5 with FT p28-33, Tables 6, 7, 9 p37-38), RT9193 DS9193-18. References: wiki (size, R10, 5V notes), STM32-base (printed labels).
- **`esp32-c3-supermini`:** origin Nologo, all archived: getting-started page (EN, 2026-06-23: specs, power, download mode), `esp32c3schematicdiagram.png` (H1/H2, parts, LED wiring), `dimension.png` (size, rows, printed labels, placement), Pin Usage page. Code: `nologo_esp32c3_super_mini`; the `esp32c3` variant only for its conflict. Chip: ESP32-C3 v2.5.
- **`esp-01`:** origin AI-Thinker ESP-01S specification V1.1 (archived, 16 pages: revisions p3, size p7, drawing and labels p10, pin and boot tables p11, schematic p12); the 2-page ESP-01 V1.2 only for differences. Code: esp8266 `generic` and `common.h`; core docs `https://arduino-esp8266.readthedocs.io/en/latest/boards.html` (boot table, supply). Chip: ESP8266EX v7.1.
- **`digispark-attiny85`:** origin Digistump, schematic `https://s3.amazonaws.com/digistump-resources/files/97a1bb28_DigisparkSchematic.pdf` and Eagle zip `https://s3.amazonaws.com/digistump-resources/files/3a5187f5_digispark_sources.zip` (both live); product page, quickref and pin guide (archived) for limits, LED by revision, analog numbers. Code: `core_pins.h`. Chips: ATtiny85 2586Q (section 21.1 p161), MC78M00 Rev 29.

## Steps

For one board. Every download goes to your scratch directory.

1. Print the board's map entry (index under Per-board notes; entries have no `id`): `python3 -I -c "import json,sys; print(json.dumps(json.load(open('research/scouting/community-clones.json'))['boards'][int(sys.argv[1])], indent=1))" <index>`. Model only the layout in Boards; write it and why as the first fact.
2. Download every URL in the entry's `sources`. Where a Wayback URL lacks `id_`, add it after the timestamp for the raw body. Check the first bytes (`%PDF`, `PK`, `Rar!`), gunzip gzip bodies, convert AVIF to PNG with `uv run --with pillow`. For st.com and silabs.com send the user agent `Mozilla/5.0 (X11; Linux x86_64) doc-check` with `Accept` and `Accept-Language` headers.
3. Unpack RARs with `uv run --with libarchive-c`, the Digispark zip with Python `zipfile`.
4. `sources`: an archived copy is cited by its archive URL with the original URL beside it. STM32duino wiki and STM32-base pages get kind `reference`, serve only facts no maker document states, and each such fact that touches a pin makes it Careful and is listed in the README (decisions).
5. Core: from the variant file and its includes take `LED_BUILTIN`, TX/RX, SDA/SCL, SS/MOSI/MISO/SCK and the A- and T-number maps; from `boards.txt` the flash size and default menu options. Record the commit. `code` as the decisions say; `printed` from the source Step 9 names.
6. Origin schematic: for every header, a table of position, net name, chip pin and on-board load (LED, pull-up, divider, button), read from the connector symbol, pin 1 first.
7. Cross-check 5 against 6: `LED_BUILTIN` against the LED net and its polarity, default I2C against the SDA/SCL labels, any default pin wired to a part or a strapping pin. Each mismatch is a conflict; `code` and `buses` follow the code (README rule 3).
8. Chip and module datasheets: for every header GPIO its ADC channel, touch, DAC, FT, flash and strapping role. Record NRND or EOL from page 1.
9. Printed labels from the source the table names. With none, leave `printed` out and list it under "Left out". A label from STM32-base is a `reference` fact (Step 4).
10. Chip limits: the absolute-maximum, recommended and drive rows, with table and page.
11. Board limits: the regulator datasheet beside the maker's statement, shown as a maximum. Where the regulator varies between factories, the chip's limits and a note that the board's parts may lower them (decisions).
12. Parts: designator and part number from the schematic or BOM for each part in the Shapes table. Passives and transistors stay out unless a watch-out names them.
13. Licences: each file's licence text; the README credits NodeMCU (MIT) and Digistump (CC BY-SA 3.0). Copy no image, render or file.
14. Conflicts: each one under Per-board notes, plus each layout sold under the same name and not modelled, under "Where sources disagree".
15. `provenanceNote` in the decisions' form; an item needs two primary documents that disagree or a maker's statement that variants exist. `modelNote`: the design modelled, whether positions come from CAD, a drawing or a measured photo, 1.6 mm thickness assumed (no source states it), clones may differ. Set `checkedOn`. The research file is complete when every header pin, limits row and part has a quoted fact and every conflict below is entered.
16. Geometry: get the file Geometry names. If there is none and the decisions' fallbacks give no row spacing, stop: the board is parked.
17. Run the tool Geometry names with its `--top` and compare with its anchors. If one is off, fix the file, layer or `--top`, never the numbers.
18. Shapes from the Shapes table, body sizes and heights as Geometry says (a board file's footprint is the pad area). Label every estimate and every measured value.
19. Mirror check on the first render: pin 1 of each header and the USB end where the maker's picture has them; on the ESP-01S also the numbering round the U.

## Geometry

`--top` follows README section 2: the edge at the top of the maker's pinout picture, else the USB end (Questions 5).

- **`esp32-devkit-v1`:** from a straight-on photo published by DOIT (an archived DOIT page counts). The map found none (doit.am no longer lists the board) and lists no community reference for it: without a photo the board is parked (Questions 1).
  Tool: readings into a CSV, `tools/positions/table.py <file.csv> --board <w> <h> --top <edge where the USB is>`, scaled by the 2.54 mm pitch. Heights: module 3.10 mm (WROOM-32 Fig. 7, p36); CP2102 QFN28 5 x 5 mm, no height; the rest estimates.
  Trips: take only the 30-pin PDF from the RAR; `ESP32V2.pdf` is the 2x20 board. Anchors: module 18.00 x 25.50 mm; 15 pins per row, end pins 35.56 mm apart; J1 pin 1 (VIN) and J2 pin 1 (3V3) at the USB end.
- **`nodemcu-esp8266`:** from `NODEMCU_DEVKIT_V1.0.PcbDoc` (Altium binary, MIT) and the Excellon files in `NODEMCU_DEVKIT_V1.0_GERBER_V4.rar`, both listed in the repository.
  Tool: `tools/positions/altium.py NODEMCU_DEVKIT_V1.0.PcbDoc --top <up|down>`: the USB is at the file's -y edge, so `--top up` if `NODEMCU_DEVKIT_V1.0_PINMAP.png` shows it at the bottom, `--top down` if at the top. Holes: `tools/positions/gerber.py --outline <the .GKO> --drill <the RoundHoles file> --top <same>`.
  Heights: `ComponentBodies6` `OVERALLHEIGHT` (headers 335 mil = 8.5 mm); ESP-12E 16 x 24 x 3 mm; LED1 1.6 x 0.8 x 0.6 mm (BOM).
  Trips: records are `|KEY=VALUE|` in mil; the board centre is Y 3023.33 mil, not ORIGIN Y 3523.33 (12.70 mm off); Excellon is INCH 2:5 with leading zeros (`-0136` = -1.36 in); J1/J2 are placed on the BOTTOM layer (pins down): write `male-down` without `face`, as the worked example; use V4, not the V1 or V3 Gerbers.
  Anchors: 25.40 x 48.26 mm, corner radius 2.29; header rows 22.86 mm apart, end pins ±17.78 mm from centre; USB shell pegs ±2.43 mm across, 19.56 mm from centre.
- **`stm32-blue-pill`:** VCC-GND's PCB and dimension RARs were not archived. Use a straight-on photo in VCC-GND's archived thread if it holds one; STM32-base photos are not the maker's. Else the references give the outline (53.0 x 22.5 mm wiki, 23 x 53 mm STM32-base) and parts are the chip only. No primary source states the row spacing; if neither reference does, the board is parked (Questions 2).
  Tool: as the DevKit V1. Heights: LQFP48 7 x 7 mm body (DS5319 p1), no height; the rest estimates. Trips: the wiki's copy of the schematic is a 382-byte stub; P4 is numbered 20 down to 1. Anchors: 53.0 x 22.5 mm; 20 pins per row, end pins 48.26 mm apart; chip 7 x 7 mm.
- **`esp32-c3-supermini`:** from Nologo's `dimension.png`, linked from the archived getting-started page: fetch the `im_` URL (AVIF, 1983 x 1670) and convert it.
  Tool: read from the dimensioned drawing by hand into a CSV, `tools/positions/table.py <file.csv> --board 18.00 22.52 --top up` (USB-C at its top edge). Sizes: buttons 3 x 4 x 2 mm, crystal 3.2 x 2.5 mm (schematic), QFN32 5 x 5 mm; every other height is an estimate.
  Trips: the QFN sits at 45 degrees: draw it square and say so (README); USB-C overhangs the top edge. Anchors: 18.00 x 22.52 mm; rows 15.24 mm apart; 8 pads per row, end pads 17.78 mm apart.
- **`esp-01`:** from ESP-01S spec V1.1 p10 (PDF, linked from AI-Thinker's archived docs index), dimension drawing and top view; rasterise it with `uv run --with pymupdf`.
  Tool: read from the dimensioned drawing by hand into a CSV, `tools/positions/table.py <file.csv> --board <w> <h> --top up` (the top of the p10 drawing; Questions 5). Heights: 11.2 mm overall with the header (p7); ESP8266EX 5 x 5 mm, no height; the rest estimates.
  Trips: header `rows: 2`, `order: "by-row"`, pins listed 1 to 4 then 8, 7, 6, 5, so the numbering runs round the U (pin 8 across from pin 1); confirm on p10-11. Anchors: 24.6 x 14.4 mm; one 2x4 block at 2.54 mm at the end opposite the antenna; ESP8266EX 5 x 5 mm.
- **`digispark-attiny85`:** from `DIGISPARK_PRODUCTION_REV3.brd` (Eagle XML, CC BY-SA 3.0) in the sources zip linked from the archived product page.
  Tool: `tools/positions/eagle.py DIGISPARK_PRODUCTION_REV3.brd --top left` (USB plug at Eagle x 0 to 9; Questions 5). Heights: none in the file; ATtiny85 from the 8S2 drawing in 2586Q, MC78M05 from the DPAK-3 outline in MC78M00; the rest estimates.
  Trips: the layer 20 outline is a polygon (body plus tongue) with bounding-box centre (13.25, 9.5); labels are texts on layers 25/26; layer 49 is the licence. Anchors: 26.5 x 19.0 mm, tongue 9.0 x 12.03 mm; JP3 at Eagle (24.75, 4.25) R90; IC1 at Eagle (17.484, 15.61) R270.

## Shapes these boards need

The research map's kind is in brackets.

| Part on the board | Shape | Header style |
|---|---|---|
| ESP32-WROOM-32 (DevKit V1), ESP-12E (NodeMCU) (`shielded-module-pcb-antenna`) | `module` plus `can`, as in the worked example; the ESP-12E's edge pads are part of it | |
| Micro-USB socket: DevKit V1, NodeMCU, Blue Pill (`micro-usb-socket`) | `usb-micro` | |
| SuperMini USB-C (`usb-c-socket`) | `usb-c`, `overhang: true` | |
| Digispark X1, a USB-A plug made of the board tongue (`usb-a-pcb-plug`) | The tongue is the outline; each copper finger a `pad`, sized from X1's pads in the `.brd` | |
| DevKit V1, NodeMCU 2 x 1x15; Blue Pill 2 x 1x20 (`male-pin-header-strip`) | header | `male-down` |
| Blue Pill P2 SWD, 1x4 (`male-pin-header-strip`) | header, bus kind `debug` | `male-down` |
| SuperMini H1, H2, 8 each (`castellated-edge-pads`) | header | `castellated` |
| Digispark JP3 1x6, JP2 1x3, shipped loose (`male-pin-header-strip`) | header | `holes` (decisions; the map says male-down) |
| ESP-01S 2x4 (`2x4-pin-header`) | header, `rows: 2`, `order: "by-row"` | `male-down` |
| Blue Pill P1 BOOT0/BOOT1, 2x3 with two caps (`2x3-pin-header-with-jumpers`) | `box`: a 2x3 header with two jumper caps; `jumper` is two pins | |
| CP2102 (DevKit V1, NodeMCU), ESP32-C3FN4, ESP8266EX (`qfn-chip`) | `chip` | |
| STM32F103C8T6, LQFP48 (`lqfp-chip`) | `chip-leaded` | |
| ATtiny85; ESP-01S flash, SO8W (`soic-8-chip`) | `chip-soic` | |
| NCP1117 (`sot-223-regulator`); Digispark MC78M05 (`dpak-regulator`) | `regulator` | |
| Blue Pill RT9193-33, SuperMini ME6211C33 (`sot-23-5-regulator`) | `chip-soic` | |
| EN/BOOT, RST/FLASH, RESET, BOOT/RST buttons (`tactile-button-smd`) | `button` | |
| Power and user LEDs (`led-0603`) | `led` | |
| Blue Pill 8 MHz and 32.768 kHz, SuperMini 40 MHz, ESP-01S 26 MHz (`crystal-smd`) | `crystal-smd` | |
| SuperMini A1 ceramic chip antenna (`chip-antenna`) | `box`: a ceramic chip antenna; `antenna` is a printed area | |
| ESP-01S AN1 printed antenna (`pcb-trace-antenna-area`) | `antenna` | |
| SS14, NodeMCU D1, BAT60J, Digispark D1 to D3 (`sod-diode`) | `diode`, only where a watch-out names it | |
| NodeMCU C2 100 uF tantalum (`tantalum-capacitor`) | `capacitor`, only where a watch-out names it | |
| S8050 auto-reset transistors (`sot-23-transistor`) | Left out; `chip-soic` if a watch-out names them | |
| NodeMCU 4 mounting holes, Ø2.92 (`mounting-hole`) | Not a shape: board `holes` `{ x, z, d }` | |
| CH340G (`sop-16-chip`) | Not drawn: only on layouts not modelled | |

## Pitfalls

1. **The wrong board under the right name.** DOIT's RAR holds a 2x20 `ESP32V2.pdf` beside the 30-pin drawing; "NodeMCU" also means V0.9, AI-Thinker's NodeMCU-8266 V1.2 and the unsourced LoLin v3. The schematic named in Boards is the truth.
2. **Header order from PDF text.** Altium PDFs (NodeMCU, DOIT, VCC-GND) give net labels out of pin order. The rasterised connector symbol is the truth.
3. **The core against the schematic.** SuperMini I2C is 8/9 in the variant and 4/5 on Nologo's schematic; the ESP8266 `generic` variant says `LED_BUILTIN` 1 where `boards.txt` defaults to 2. Both values go in conflicts; the code decides `code`.
4. **Printed labels are not pin names.** D0-D10 (D0 = GPIO16), D23/RX2/VP, P0-P5, C13/B10/R/3.3/G. Only CAD silk or a maker's render sources them; DOIT's have no source, the Blue Pill's only STM32-base.
5. **A regulator maximum quoted as an input range.** Digistump's 7-35 V, NodeMCU's "Max Supply Voltage 20V". The regulator datasheet shows each is a maximum.
6. **Search results.** Blogs, pinout sites (mischianti, circuitstate, randomnerdtutorials, espboards.dev, cirkitdesigner) and seller listings come first for every board. None is a source; the origin schematic and the core are.
7. **Dead hosts.** digistump.com, vcc-gnd.com, nologo.tech, docs.ai-thinker.com, aithinker-static, wch-ic.com, microne.com.cn and stm32duinoforum.com failed on 2026-11-24. Use the Wayback `id_` copy, never a blog copy.
8. **Wayback bodies.** Gzip under a text/html type, AVIF images, and a "PDF" that is a 382-byte redirect stub (the wiki's VCC-GND schematic). The magic bytes tell (Step 2).
9. **Refused downloads.** st.com hangs and silabs.com returns 403 for a generic user agent (Step 2).
10. **RAR.** Fedora's 7z cannot open the NodeMCU Gerbers or DOIT's RAR; libarchive-c can (Step 3).
11. **Successor parts.** ESP32-WROOM-32 and ESP8266EX are NRND, ESP32-C3FN4 is EOL (each datasheet's page 1). Say a board may carry a successor; never name one.
12. **Thickness.** No source states it, the Digispark's included. Assume 1.6 mm and say so.
13. **Moving code.** The core files track `master` or `main`. Cite a commit.

## Per-board notes

### `esp32-devkit-v1` (map `boards[0]`)
- Careful: GPIO34, 35, 36 (VP), 39 (VN) input only, no pull-ups; strapping GPIO0 (BOOT), 2, 5, 12, 15, and GPIO12 high at reset changes the flash voltage (ESP32 datasheet). GPIO2 drives the blue LED, lit when high (DOIT schematic). ADC2 (GPIO0, 2, 4, 12-15, 25-27) cannot be read with Wi-Fi on (ESP-IDF ADC docs, in `research/board-sources.json`).
- Watch-out: VIN reaches the NCP1117 through an SS14; 20 V absolute maximum, and DOIT states no range (NCP1117 Rev 31). WROOM-32 is NRND.
- Conflicts: DOIT's two schematics (banner item: pin count), neither titled "DEVKIT V1"; the 30-pin drawing reuses an ESP-12E title block (2014-04-13, V0); no A1/A2 (GPIO37/38 not broken out); flash pins GPIO6-11 only on the 2x20 board.
- Medium: pins fully sourced, geometry and printed labels not. Blocked on a DOIT photo.

### `nodemcu-esp8266` (map `boards[1]`)
- Careful: D3/GPIO0, D4/GPIO2, D8/GPIO15 strapping, GPIO15 low and GPIO2 high at boot (schematic p2). D0/GPIO16: no PWM, I2C or interrupt, drives the board LED (pin map). Do not use: SD0-SD3, CMD, CLK go to the flash, though the pin map labels them MOSI, CS, MISO, SCLK.
- Watch-out: A0 has a 220k/100k divider: the pin takes about 0-3.2 V, TOUT 0-1.0 V (schematic p7; ESP8266EX p22); never quote the chip range for the pin. 12 mA per pin (p24). Two LEDs: GPIO16 on the board, GPIO2 on the module; `LED_BUILTIN` 2, menu offers 16.
- Conflicts: V0.9/V1.0 against seller "v1/v2/v3"; Gerber sets V1, V3, V4, schematic pages dated 0.9 and 1.0; AI-Thinker's V1.2 with CH340G and RGB LED on GPIO2/4/5 (banner item: USB chip and LED); LoLin v3 in text only; ESP-12E superseded by ESP-12F.
- Medium: complete MIT CAD, but Altium parsing and many restricted pins. No blocker.

### `stm32-blue-pill` (map `boards[2]`)
- Careful: PC13 LED lit when low; PC13-PC15 sink about 3 mA at up to 2 MHz (DS5319 Table 5 note 5, p33). PA12: R10 4.7k to 5V (schematic) where USB needs 1.5k to 3.3V (wiki). The 5V pins join USB 5V with no diode (wiki; STM32-base). PA0-PA7, PB0, PB1 not FT. PA11/PA12 are USB; PA13/PA14 only on P2; PB2 (BOOT1) only on P1.
- Watch-out: do not power from USB and an external 5V supply at once (wiki; STM32-base); RT9193 is 300 mA, 6 V absolute maximum (Richtek). "Ships with no USB bootloader" has no source in the map: find one or leave it out.
- Conflicts: size; R10 (wiki: 10k or 4.7k); RT9193-33 against STM32-base's TX6211B; variant shared with the Black Pill (LED PB12). Clone chips are reported but unsourced: never state.
- Medium. Blocked on geometry and on the schematic's host (Questions 2, 3).

### `esp32-c3-supermini` (map `boards[3]`)
- Careful: GPIO8 is the blue LED (lit when low on the schematic), strapping and default SDA; low at reset it can block download mode. GPIO9 is BOOT, strapping and default SCL. GPIO2 strapping (datasheet p23, p30-31). GPIO5 is ADC2, not factory-calibrated (p50), yet A5.
- Watch-out: 5V pin 3.3-6 V, never with USB at once (Nologo). Use the "Nologo ESP32C3 Super Mini" entry: "ESP32C3 Dev Module", which Nologo suggests, has CDC on boot off and an RGB `LED_BUILTIN` (`boards.txt`, `esp32c3` variant). Press RST after upload (Nologo Q2).
- Conflicts and banner items: I2C 4/5 against 8/9; LED polarity, schematic against Nologo's blink comment "HIGH turns the LED on". C3FN4 is EOL.
- Medium: drawing-only geometry from an archived AVIF; heights unstated, so generic shapes, said in the README.

### `esp-01` (map `boards[4]`)
- Watch-out: 3.3 V only, no regulator or USB; the supply must give 500 mA bursts (ESP-01S spec; ESP-01: over 300 mA), more than many USB-serial adapters give (core docs). Flashing: IO0 low at reset; normal boot: IO0 and IO2 high (p11). 12 mA per pin (ESP8266EX).
- Careful: IO2 is the blue LED, lit when low (p12); TX and RX are two of the four signal pins. "Not a breadboard board" has no source in the map: leave it out unless one is found.
- Conflicts and banner items: size (24.7 x 14.4 x 11.0 against 24.6 x 14.4 x 11.2; V1.1 "corrected the size description"); supply current. ESP8266EX NRND. ESP-01 LED and pull-ups: Questions 4.
- Small: 8 pins, one drawing; AI-Thinker only through Wayback.

### `digispark-attiny85` (map `boards[5]`)
- Careful: P3 and P4 carry USB with 3.6 V Zeners and series resistors, P3 a 1.5k pull-up; circuits there can stop it enumerating or uploading (quickref, pin guide). P5 is RESET and gives about 3 to 3.6 V (same).
- Watch-out: analog numbers differ, P2 = A1, P3 = A3, P4 = A2, P5 = A0 (quickref). 6012 bytes per sketch (`boards.txt`). The board-manager URL on digistump.com is dead; GitHub `package_digistump_index.json` works.
- Limits: 20 mA per pin (quickref) beside 40 mA and 200 mA total (2586Q p161); VIN 7-35 V (product page; 35 V is the MC78M05 maximum) against 7-12 V (quickref): the narrower range wins.
- Conflicts and banner items: LED on P1 (Rev2, Rev4) or P0 (no rev label); "rev3" on the files against "we never made a rev3" (quickref). Small: complete Eagle CAD; no blocker once credited (decisions).

## Questions for the coordinator, with answers

1. **Pilot.** The map has no DOIT photo and no community reference for the DevKit V1, so by the decisions it parks at step 16. Move the pilot, or will a DOIT photo be supplied?
2. **Blue Pill geometry.** No maker photo; no primary source gives the row spacing, and the map does not say whether the wiki or STM32-base does; their outlines (53.0 x 22.5, 23 x 53) are not ranked; "the chip only" does not say where the chip sits.
3. **Blue Pill schematic.** It survives only on stm32-base.org, not web.archive.org. Is it a VCC-GND `schematic` or a `reference`? Every header pin rests on it.
4. **Items with no primary source.** The decisions want the ESP-01's LED pin and pull-ups as a watch-out and a conflict, but the map finds no primary document for them; the Blue Pill's R10 and regulator variation rest only on community pages, which the provenanceNote rule excludes. Leave both out?
5. **`--top` and axis.** The decisions give no `--top`; Geometry applies README section 2. On the Digispark (USB at Eagle left, JP3 along Eagle y) and the ESP-01S (the 2x4 sits across the short end), "x along the main rows" and "USB or picture top at -x" cannot both hold.
6. **DOIT's other layout.** The decisions call it "DOIT's 36-pin board"; the map's only primary record of a second DOIT layout is `ESP32V2.pdf` ("ESP32-Bit") in the same RAR, a 2x20-position board, which this recipe follows. Is that the board meant, and which pin count goes in the text?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. The pilot is `nodemcu-esp8266` (complete published files); the Boards table says so. For the
   DevKit V1, a straight-on photo or a dimensioned drawing on a community reference page is
   allowed for positions on this recipe's boards only, measured and labelled (answer 2). If
   none can be opened either, the board is parked.
2. Blue Pill: a source that gives the row spacing wins for the outline and the rows; if both
   give it, the one with a dimensioned drawing wins, and the other goes under "Where sources
   disagree". The chip's centre is measured from a straight-on photo on either community page
   (scaled by the 2.54 mm pitch, labelled). With no photo at all, the chip is left out.
3. Cite it as VCC-GND's schematic (kind `schematic`, publisher "VCC-GND, copy kept by
   STM32-base"), since its title block is VCC-GND's. `research.json` records where the copy lives.
4. ESP-01: leave out what AI-Thinker's ESP-01 sheet does not document; the watch-out says only
   what is sourced. Blue Pill: on these pages a community reference may back an item in
   `provenanceNote`, cited, as long as the note says where it comes from.
5. "x runs along the main pin rows" wins. The top of the flat drawing is then the end of that
   axis nearer the USB plug, or nearer pin 1 where the plug is on a side. The drawing may come
   out wider than tall; that is fine.
6. Yes: the map's ESP32-Bit (40 positions) is the second DOIT layout meant. Name it and its pin
   count as the map records them.

**Clarification of answer 5 (coordinator, 2026-11-24, after the NodeMCU pilot).** Answer 5
applies only when "x along the main pin rows" and the top of the maker's picture cannot both
hold. Otherwise README section 2 stands: the end at the top of the maker's own pin picture is
the top of the flat drawing (NodeMCU: pin 1 at the top, USB at the bottom, `--top up`).
