# Recipe: Espressif development kits

Read `docs/recipes/README.md` first. Research map: `research/scouting/espressif.json`
(every source in it was opened on 2026-11-24). `boards/esp32-devkitc-v4/` was built this way
and is the worked example for this recipe.

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `esp32-devkitc-v4` | ESP32-DevKitC V4 | ESP32-DevKitC-32E | Done. |
| `esp32-s3-devkitc-1` | ESP32-S3-DevKitC-1 | N16R8, board v1.1 | Pilot: it has a placement table. |
| `esp32-c3-devkitm-1` | ESP32-C3-DevKitM-1 | N4X | |
| `esp32-c6-devkitc-1` | ESP32-C6-DevKitC-1 | N8, board v1.2 | |

## Decisions already made

- **Number used in code:** the GPIO number, as typed in the Arduino core for ESP32.
- **Pin names:** the user guide's header table. Where that table names a pin with a bare
  number ("4"), `name` is `GPIO4` (the first GPIO name in the table's function column) and
  `printed` is `4`.
- **Top of the flat drawing:** the antenna end, as in Espressif's own pin layout figures.
  Their drawings put the USB end at y = 0, so run the position tool with `--top up`.
- **Board colour:** `mask` black.
- **S3 length:** 62.74 mm, which the drawing's label and the BOM both state. Record the DXF
  outline's 62.865 mm as a conflict.
- **S3 revisions:** one page, for v1.1 (RGB LED on GPIO38). A watch-out tells the reader how
  to tell a v1.0 board (RGB LED on GPIO48) from the "RGB@IO38" or "RGB@IO48" print.
- **C6 jumper J5:** the right-angle one of board v1.2, shape `jumper`.
- **Heights on the C3 and C6** (no BOM is published): a height may come from the S3 BOM only
  for a part whose exact part number the C3 or C6 schematic also names, and the README says
  so. Otherwise estimate and label.
- **The reference-design archive** behind the user guide's JavaScript link may be fetched from
  Espressif's documentation server to read facts. The page links the user guide. If the
  route stops working, use the DXF and the drawing.
- **External-antenna (1U) versions** are aliases and one sentence in `modelNote`, not pages.
- **Licence:** Espressif's drawings carry no open licence. Read numbers, link, copy nothing.
- **Analog inputs that the board itself blocks** are not tagged `analog-in` (the DevKitC V4's
  IO0 is the example). Check the ADC driver page's hardware limitations for each chip.

## Where each kind of fact comes from

`<chip>` is `esp32s3`, `esp32c3` or `esp32c6`; `<board>` is the page id; `<kits>` is
`https://docs.espressif.com/projects/esp-dev-kits/en/latest/<chip>/<board>/`.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Variant, module, flash and PSRAM, antenna, EOL status | `<kits>user_guide.html` or `<kits>user_guide_vX.Y.html` > Ordering Information; Buy table at `https://www.espressif.com/en/products/devkits` | HTML table, one line per row | The product page still sells S3 variants the v1.1 table omits (N8R8, 1U-N8R8). The S3 v1.0 table adds SPI-voltage and QD/OT columns. |
| Board revisions | Hardware Revision Details in every guide listed on `<kits>index.html`; per-revision schematics in Related Documents | HTML | C6 changes are tied to PW batch numbers printed only on wholesale cartons. |
| Header pin order, names, types, functions | Guide > Header Block > J1 and J3 tables (No. / Name / Type / Function) and footnotes; source at `https://raw.githubusercontent.com/espressif/esp-dev-kits/master/docs/en/<board>/` | HTML tables, one line per row | Name is the printed text. Cross-check the DXF silkscreen and the schematic symbols `CON22X1`, `CON15X1_2P54`, `CON16X1_2P54`. |
| Strapping pins and their boot effect | Chip datasheet section 3 Boot Configurations (Tables 3-1, 3-3); `https://docs.espressif.com/projects/esptool/en/latest/<chip>/advanced-topics/boot-mode-selection.html`; C3 and C6 guide footnotes | PDF tables, HTML | The S3 guide has no strapping footnotes. |
| GPIO limits: flash, USB-JTAG, octal PSRAM, ADC channel, PWM, touch | `https://docs.espressif.com/projects/esp-idf/en/latest/<chip>/api-reference/peripherals/` + `gpio.html` (GPIO Summary, notes), `adc/adc_oneshot.html` (Hardware Limitations), `cap_touch_sens.html` (S3); chip datasheet 2.3.4 Restrictions for GPIOs | HTML, PDF | PWM on every output GPIO rests on the GPIO page's "routed to any GPIO pin" sentence. C3 and C6 list no touch or DAC. |
| Pins used inside the module, 1.8 V pins | Module datasheet section 3 Pin Definitions notes; guide Note under Description of Components | PDF | Example: S3-WROOM-1 v1.8 p.12, IO35-IO37 taken by octal PSRAM. |
| GPIOs the board itself uses (RGB LED, Boot, UART bridge, native USB) | Guide Description of Components; schematic nets (`RGB_CTRL`, `USB_DN`/`USB_DP`, `U0TXD`/`U0RXD`); silkscreen `RGB@IOxx` | HTML; schematic text with pymupdf `get_text` | |
| Pin numbers in code, default buses | `https://raw.githubusercontent.com/espressif/arduino-esp32/master/variants/<chip>/pins_arduino.h`; menus in `.../master/boards.txt` | C header; record line numbers | Generic `<CHIP> Dev Module` variant, not per board. |
| Electrical limits | Module datasheet Tables 6-1, 6-2, 6-3; chip datasheet Table 5-1 (cumulative IO output current); `https://docs.espressif.com/projects/esp-faq/en/latest/hardware-related/hardware-design.html` (voltage tolerance in words) | PDF tables, HTML | Datasheets live at `https://documentation.espressif.com/<name>.pdf`. Ambient maximum depends on the module variant (S3 R8: 65 °C). |
| Power options | Guide > Power Supply Options; C6 also Current Measurement (J5) | HTML | No document gives an input range for the 5V pin. |
| Part numbers and body heights | Schematic PDF at `https://dl.espressif.com/dl/schematics/<file>` (names from Related Documents); S3 only: BOM `.xlsx` in the Reference Design ZIP (manufacturer, alternates, H values) | PDF text with pymupdf; XLSX with openpyxl | |
| Outline, size, row spacing, overhang, thickness | Dimensions PDF labels for the numbers; Dimensions DXF for geometry (both on dl.espressif.com); S3 BOM `PCB` line for thickness | PDF rendered to PNG; DXF with ezdxf: layer `BOARD_OUTLINE`, origin at the bottom-left corner, USB end at y = 0, mm although `INSUNITS` is unset | Thickness is stated only for the S3. |
| Part positions, footprints, module body | S3: `Placement_*.html` in the ZIP. C3, C6: DXF layers `PLACEMENT_OUTLINE_TOP`/`_BOTTOM`, `PADLAYER_TOP`, text layers. Module: datasheet section 10 and Table 1-1 | HTML table, DXF, PDF | The PCB layout PDF is a visual check only. |
| Licence of each file | Every drawing's title block; "Open Source Licensing" in `https://raw.githubusercontent.com/espressif/esp-dev-kits/master/README.md`; Disclaimer and Copyright Notice page | PDF and DXF text, Markdown, HTML | Repository docs are CC BY-SA 4.0; the dl.espressif.com files and the ZIP carry no open licence; arduino-esp32 is LGPL-2.1. |

## Steps

Downloads go to scratch, one fresh directory per file, scripts elsewhere. There is no `pdftotext`
or `pdftoppm`: run pymupdf, ezdxf and openpyxl through uv (`uv run --with pymupdf python3 -I ...`).

1. Open `<kits>index.html`; convert every user guide it links to text, one line per table row.
2. Identity: Ordering Information, every guide's Hardware Revision Details, the Buy table. Record
   module part number, flash, PSRAM (quad or octal), antenna, EOL status, which revision moved what.
3. Pins: the J1 and J3 tables row by row with footnotes, one fact per row, the row as the quote;
   apply the pin-name decision. Order comes from the tables, never from label positions.
4. Chip datasheet: Tables 3-1, 3-3 and 5-1, section 2.3.4. Record the redirected URL and version.
5. ESP-IDF `gpio.html` and `adc/adc_oneshot.html` (apply the analog-in decision), on the S3
   `cap_touch_sens.html`; then the esptool Boot Mode Selection and ESP-FAQ pages.
6. `pins_arduino.h`: TX/RX, SDA/SCL, SS/MOSI/MISO/SCK, A-pins, T-pins and `PIN_RGB_LED`, with line
   numbers. `boards.txt`: the chip's PSRAM, FlashMode and CDCOnBoot menus.
7. Module datasheet: Table 1-1, section 3 notes, Tables 6-1 to 6-3, section 10 (link the STEP
   model, keep no copy). Then Power Supply Options and, on the C6, Current Measurement.
8. Download every Related Documents file: schematics, PCB layout, Dimensions PDF and DXF. Note each
   file's date or revision, and whether the Header Block text links a different schematic.
9. S3 only: `curl -s 'https://documentation.espressif.com/api/docCenter/getDocumentByFilePath?filePath=ESP32-S3-DevKitC-1_Reference_Design.zip&requirePDF=true'`
   gives `result.id` (`0wyBg1eV`); download `https://documentation.espressif.com/api/resource/doc/file/<id>/FILE/ESP32-S3-DevKitC-1_Reference_Design.zip`
   (about 3.4 MB) and extract only the placement `.html`, BOM `.xlsx` and `.asc`. C3, C6: none found.
10. Schematic text with `get_text`: pair each designator with the value after it, such as
    `U2 SGM2212-3.3XKC3G/TR`; render pages to PNG to see what each 0 Ω "(NC)" option resistor does.
    S3: manufacturer parts, alternates and H values from the BOM Description column. Note the
    GPIO each part uses (RGB LED, Boot button, CP2102N TX/RX, native USB) for `sharedWith`.
11. Warnings: `careful` for strapping, Boot-button, RGB LED, UART0, native USB, JTAG and (on the
    modelled variant) 1.8 V pins; `do-not-use` for pins taken by octal PSRAM or flash; NC is `nc`.
12. Licence (title blocks, esp-dev-kits README, Disclaimer page) and conflicts (length, schematic
    links, ordering lists, Arduino vs wiring, section names). `research.json` is now complete.
13. Open the DXF named under Geometry with ezdxf: `BOARD_OUTLINE` vertices and corner radius,
    `PADLAYER_TOP` pads, `PLACEMENT_OUTLINE_TOP`/`_BOTTOM` courtyards, `LAYNR3`/`LAYNR4`/`TEXT_1`
    designators, antenna `MINI-ANT-TYPEB`/`TYPED` on `TOP`/`Top`. Check them on the Dimensions PDF.
14. Run the tool named under Geometry with `--top up`; compare its output with the anchors there.
15. Centres come from courtyards (placement origins and pads are not bodies), the module size from
    its datasheet, heights as Geometry says. Label every estimate.
16. Mirror check: pin 1 of both headers at -x; J1 at +z, on the side of the "UART" socket (S3, C6)
    or the Boot button (C3).

## Geometry

The S3, C3 and C6 files share one frame: mm from the bottom-left corner, USB end at y = 0, antenna
end up. Anchors are in that frame; in site coordinates the rows come out at z = ±11.43.
`esp32-devkitc-v4` was read by hand from its drawing and layout PDFs (see its README).

**`esp32-s3-devkitc-1`.**
- Files: `Placement_ESP32-S3-DevKitC-1_V1.1_20220429.html` in the ZIP (step 9; 48 parts with
  RefDes, PartDecal, Layer, Orient, PositionX/Y); `DXF_ESP32-S3-DevKitC-1_V1.1_20220429.dxf`
  (Related Documents) for outline, pads and courtyards; the PADS `.asc` adds detail if needed.
- Tools: convert the placement table to CSV in scratch, then run
  `tools/positions/table.py <placement.csv> --top up` and `tools/positions/dxf.py <the DXF> --top up`.
- Heights: BOM H values (RGB LED 1.9, LDO 1.8, CP2102N 0.8), module 3.1 (WROOM-1 Table 1-1).
- Anchors: DXF outline 25.40 × 62.865, r0.5 (page: 62.74); J1 pin 1 (1.270, 61.300), pin 22 at
  y 7.96; U3 origin (13.589, 20.142).

**`esp32-c3-devkitm-1`.**
- File and tool: `DIMENSION_ESP32-C3-DEVKITM-1_V1_20200915AA.dxf` (Related Documents) with
  `tools/positions/dxf.py <the DXF> --top up`. No placement file or BOM.
- Heights: module 2.4 (MINI-1 Table 1-1); S3 BOM under the height decision for SGM2212-3.3XKC3G/TR,
  CP2102N-A02-GQFN28, NTC013-AT1J-A160T, L8050QLT1G, 1N5819HW-7-F; estimate the rest.
- Trips: each header pad is two 1.27 circles at x ± 0.32; a pin is their midpoint (15 per row,
  not 30). Module body (16.6 long) about y 27.65 to 44.25; antenna area on layer `Top`.
- Anchors: outline 25.4 × 38.912 (label 38.91), r1.0; J1 pin 1 (1.27, 36.85), pin 15 at y 1.29;
  antenna area x 6.10 to 19.29, y 38.87 to 44.25.

**`esp32-c6-devkitc-1`.**
- File and tool: the v1.1 `esp32-c6-devkitc-1-dimensions.dxf` (52 MB, from the v1.1 guide) with
  `tools/positions/dxf.py <the DXF> --top up`, 1 to 2 minutes. The v1.2 DXF has no placement
  layers: its DIMENSION values and the v1.2 drawing are checks only.
- Heights: module 3.1 (C6-WROOM-1 Table 1-1); S3 BOM only for SGM2212-3.3XKC3G/TR,
  CP2102N-A02-GQFN28, NTC013-AT1J-A160T, 1N5819HW-7-F; USB-C, WS2812B, U6 and J5 are estimates.
- Trip: the v1.1 file draws J5 straight; the page draws the v1.2 right-angle J5 in its place.
- Anchors: outline 25.4 × 51.8, r0.5; J1 pin 1 about (1.27, 50.225), pin 16 at y 12.125;
  antenna area x 3.708 to 21.708, y 51.847 to 58.157.

## Shapes these boards need

| Part on the board | Shape | Header style |
|---|---|---|
| Header strips J1 and J3: single row, 2.54 mm, housing under the board | a header, not a part shape | `male-down` |
| WROOM module, S3 and C6 (18.0 × 25.5 × 3.1) | `module` with `overhang: true` (board and antenna tongue) plus `can`, as in the worked example. The u.FL module of the 1U versions is not drawn (aliases). | |
| MINI module, C3 (13.2 × 16.6 × 2.4) | `module` with `overhang: true` plus `can` | |
| Micro-USB socket (S3 J2 and J4, C3 J2) | `usb-micro`, `overhang: true` where the shell passes the edge | |
| USB-C socket (C6 J2 and J4) | `usb-c` | |
| Boot and Reset buttons (NTC013-AT1J-A160T) | `button` | |
| Addressable RGB LED D6 | `led-rgb` | |
| 3.3 V LDO U2, SOT-223 | `regulator` | |
| USB-to-UART bridge U3, QFN28 | `chip` | |
| Power LED D5, 0603 | `led` | |
| C6 current-measurement jumper J5 | `jumper` | |
| Schottky diodes D1, D7 (SOD-123); auto-program transistors Q1, Q2 (SOT-23), C6 U6 (SOT-363) | `diode`; `chip-soic`. Only if a watch-out names them | |
| ESD diodes, 0402 and 0603 passives | left out (README section 4, Parts) | |

## Pitfalls

1. **Arduino defaults are per chip, not per board.** S3 `PIN_RGB_LED` is 48 but v1.1 boards use
   GPIO38; C3 SDA 8 / SCL 9 are the LED and Boot strapping pins. The guide and schematic win.
2. **Strapping pins differ per chip**, and the S3 guide does not flag them: S3 GPIO0, 3, 45, 46;
   C3 GPIO2, 8, 9; C6 GPIO4, 5, 8, 9, 15. Chip datasheet Table 3-1.
3. **Placement points are footprint origins**, not body centres (S3 J1 at pin 1, U4 at a corner).
   Headers sit on layer `Bottom` because their housings are under the board: still `male-down`.
4. **Outlines are drawn 0.127 mm wide**, so bounding boxes are 0.127 mm too large. Use vertices
   and check them against the Dimensions PDF labels.
5. **The antenna overhangs the board end** (S3 about 6.3, C6 6.35, C3 about 5.3 mm): `overhang: true`.
6. **No mounting holes.** `DRILLHOLE` holds only the USB connector legs; write no `holes`.
7. **User-guide filenames vary.** S3 `user_guide.html` is 404; C6 `user_guide.html` is v1.2. Old
   ESP-IDF hw-reference URLs redirect for the S3 and C3 and are 404 for the C6.
8. **The Reference Design ZIP link is a JavaScript page**; a plain download is a 15 KB HTML shell.
9. **DXF formats differ:** S3 AC1027; C3 R12 with harmless "non-unique entity handle" warnings;
   C6 v1.2 silk and pads in an offset frame; C6 v1.1 full layers, 52 MB. Units are mm everywhere.
10. **Datasheet links redirect** to documentation.espressif.com, and "Strapping Pins" in guides
    and esptool is "3 Boot Configurations" in datasheets. Cite the final URL and Table 3-1.
11. **One power source at a time** (Power Supply Options); no document gives a 5V-pin input range,
    and the S3 BOM's LDO "Input.max=20 V" is a part rating. Write "Not specified by Espressif".

## Per-board notes

Full sources, traps and conflicts: the board's entry in `boards[]` of the research map.

### `esp32-devkitc-v4`

The worked example; done.

### `esp32-s3-devkitc-1`

Medium: the easiest geometry (placement file, BOM heights), but 44 pins, two revisions on sale and
the most pin warnings. Nothing blocks it.

- RGB LED on GPIO38 (v1.1) or GPIO48 (v1.0), told apart by the `RGB@IO38` / `RGB@IO48` print
  (guide v1.1 revision details; DXFs). Arduino's 48 does nothing on v1.1 (`pins_arduino.h` l. 13).
- GPIO35-37 (J3 pins 11-13) belong to octal PSRAM or flash on every sold variant (guide v1.1
  Note; WROOM-1 p.12). The EOL N8 and N8R2 exception is a note.
- Strapping GPIO0 (also BOOT), 3, 45, 46; GPIO46 must be floating or low for download mode (S3
  datasheet Table 3-1; esptool S3 page).
- GPIO19/20: native USB, right "USB" socket; using them disables USB-JTAG (IDF GPIO page). TX/RX
  (GPIO43/44): CP2102N, left "UART" socket; parts there can break uploads (schematic `U0TXD`).
- ADC2 (GPIO11-20) shares the ADC with Wi-Fi (IDF ADC oneshot). R8 modules: 65 °C ambient
  maximum (WROOM-1 Tables 1-1, 6-2). GPIO47/48 are 1.8 V only on N32R16V (WROOM-2 p.12): a note.

Conflicts to record: v1.0 (2021-03) and v1.1 (2022-04) both on sale; 62.74 vs 62.865 mm; last
pin 7.96 vs label 8.00; schematic `..._20220413.pdf` (Header Block) vs `..._20221130.pdf`; three
ordering lists; `SK68XXMINI-HS` vs WS2812B-Mini-V3; octal-pin wording (guide, WROOM-2, IDF GPIO33-37).

### `esp32-c3-devkitm-1`

Small: 30 pins, one revision, one USB socket. No BOM or placement file, so most heights are
estimates; no text states the mask colour, so the board README says black is a recipe decision.

- GPIO8 drives the RGB LED and is a strapping pin that must be high for download; R20 is a
  10 kΩ pull-up (guide footnote [2]; esptool C3 page; schematic).
- GPIO9 is the BOOT button and a strapping pin (esptool C3; schematic SW1). Arduino's I2C is
  SDA 8 / SCL 9: a device pulling GPIO9 low at power-up stops the sketch (`pins_arduino.h`).
- GPIO2 is a third strapping pin, floating by default, recommended high (C3 datasheet Table 3-1).
- GPIO5 lists ADC2_CH0, but ESP-IDF does not support ADC2 oneshot on the C3 and Arduino maps A5
  to it; only GPIO0-4 are reliable analog inputs (IDF ADC oneshot C3 page).
- GPIO18/19 (USB D-/D+, USB-JTAG by default) reach only the headers; the micro-USB socket goes to
  the CP2102N (schematic R2/R3; IDF GPIO page). TX/RX are GPIO21/20 via 0 Ω R21/R22.
- RST is CHIP_PU, not a GPIO (guide J1 pin 7). Names stay "IO2" style, as on the worked example.

Conflicts to record: N4X and the EOL kit both list "ESP32-C3-MINI-1" while the MINI-1 datasheet
ties N4X to chip v1.1 and MINI-1-N4 to v0.4; schematic filename 2020-09-15 vs title block
2021-05-20 (layout 2020.09.16); "MINI-1 or MINI-1U" but no MINI-1U kit; ADC2_CH0 on IO5 vs ESP-IDF.

### `esp32-c6-devkitc-1`

Medium: geometry from the earlier revision's 52 MB file, J5, five strapping pins, no BOM. USB-C,
WS2812B, U6 and J5 sizes and heights are estimates; the mask colour needs the C3's README note.

- J5 must carry its jumper or the module gets no 3.3 V; to power through the 3V3 pin, remove J5
  and put an ammeter in series (guide Current Measurement and Note).
- Strapping GPIO4 (MTMS), GPIO5 (MTDI), GPIO8 (RGB LED, high for download), GPIO9 (BOOT), GPIO15
  (guide footnote [3]; C6 datasheet Table 3-1; esptool C6). GPIO4-7 are also JTAG (datasheet p.25).
- GPIO12/13 are native USB on the right "USB" socket; reusing them disables USB-JTAG (IDF GPIO
  page). TX/RX are GPIO16/17 to the CP2102N on the left "UART" socket, 470 Ω in RXD from v1.4.
- Pin 16 on both headers is NC; RST is CHIP_PU (guide J1/J3). ADC1 only, on GPIO0-6; accuracy
  depends on the batch (guide v1.2 revision details). Arduino I2C: SDA 23 / SCL 22 (`pins_arduino.h`).

Conflicts to record: v1.1 to v1.2 changes keyed to PW numbers on wholesale cartons only (J5
curved from PW-2023-02-0139, ADC calibration, R29/R6 in schematic v1.3, R7 470 Ω in v1.4); Header
Block links schematic v1.2, Related Documents v1.4; 12.12 vs 12.125; WROOM-1(U) vs N8 only.

## Questions for the coordinator, with answers

1. **S3 outline frame.** The page is 62.74 mm long, the files' outline 62.865 mm. Which edge
   stays where the files put it: the USB edge, the antenna edge, or both ends trimmed equally?
2. **C3 GPIO5.** The chip and driver, not the board, block ADC2 on the C3, yet the guide lists
   ADC2_CH0 and Arduino maps A5 to it. Tag `analog-in`, add `limited`, or leave it off?
3. **Heights from the S3 BOM.** C3 D6 is `SK68XXMINI-HS`, the S3 BOM's value for a part made as
   WS2812B-Mini-V3 (H1.9): same part? S3 micro-USB: main part 3.0 mm or alternate 2.61 mm?
4. **1U aliases on the C3 and C6.** Their guides mention MINI-1U and WROOM-1(U), but neither
   ordering table lists a 1U kit. Do they get 1U aliases, or only the S3?
5. **C6 J5 direction.** No mapped source says which way the right-angle J5 points or how tall it
   is, and the v1.1 geometry file shows it straight. Read it from the v1.2 layout, or estimate?
6. **Position tools.** `tools/positions/` is not in the repository yet, and `table.py` takes CSV
   while the S3 placement is HTML. Convert it in scratch, and do builders wait at step 14?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Keep the USB edge where the files put it (y = 0) and draw the outline 62.74 mm from it; the
   origin is the centre of that outline. Record the DXF's 62.865 mm as the conflict.
2. Leave GPIO5 on the C3 untagged. Its note says Espressif's ADC driver does not read it on this
   chip, with the ESP-IDF source; the guide's ADC2_CH0 and the core's `A5` go under "Where sources
   disagree". This follows the DevKitC V4's IO0.
3. A different part number is not "the exact part number": estimate the C3's RGB LED height and
   label it, unless the SK68XXMINI-HS maker's datasheet is opened. Model the micro-USB socket from
   the BOM's main part (3.0 mm).
4. Only a board whose ordering table lists a 1U kit gets the alias. The S3 does; the C3 and C6 do
   not.
5. Read J5's direction and height from Espressif's v1.2 layout or drawing if one is published;
   otherwise estimate them and label both in the README.
6. `tools/positions/table.py` reads the first HTML table in a file, so the S3 placement file goes
   in as it is. The tools exist before any page data is written (plan 1b); research does not need
   them.
