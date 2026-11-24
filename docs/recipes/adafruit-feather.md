# Recipe: Adafruit Feather

Read `docs/recipes/README.md` first. Research map: the Feather entries and the Adafruit parts
of `research/scouting/strong-makers-b.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `feather-rp2040` | Adafruit Feather RP2040 | PID 4884, revision D and later (right-angle BOOT button) | Pilot. |
| `feather-m0-basic` | Adafruit Feather M0 Basic Proto | PID 2772 as sold now | |
| `feather-esp32-s3` | Adafruit Feather ESP32-S3 | PID 5477, 4 MB flash and 2 MB PSRAM, with the MAX17048 battery monitor | |

## Decisions already made

- **As sold:** the pin headers come loose in the bag, so the rows are style `holes`. `modelNote`
  says headers are included and usually soldered pointing down.
- **Headers:** the 16-pin row and the 12-pin row are separate headers. The 12-pin row is offset
  toward the end away from USB, as in the board file.
- **Number used in code:** RP2040 and ESP32-S3: the GPIO number. M0: the Arduino pin number from
  Adafruit's own `ArduinoCore-samd` variant (`feather_m0`). The printed name (`D5`, `A0`, `SCK`)
  is `printed`, and the pin intro says CircuitPython writes `board.D5`.
- **Top of the flat drawing:** the USB end, as in Adafruit's pinout pictures.
- **The STEMMA QT socket** is a header with style `socket` and its four pins listed, bus kind
  `i2c`. The debug footprints left empty are left out; bare debug pads on the underside are left
  out (README: what counts as a header pin).
- **The battery socket** (JST PH) is a header with style `socket`: BAT and GND.
- **When the board file is older than the board sold** (the ESP32-S3's file has the earlier
  battery-monitor chip): positions come from that file for everything the product page or guide
  does not say changed; the changed part is measured from Adafruit's own photo of the current
  board, labelled as measured; `modelNote` says which revision the file is.
- **Heights:** Adafruit's own 3D models (the Adafruit_CAD_Parts repository, MIT) count as a
  primary source for part heights.
- **Licence:** Adafruit's board files are CC BY-SA 3.0. The README credits Adafruit and names the
  licence.
- **Limits:** chip limits from the chip maker's datasheet; board limits (regulator current,
  charge current) from Adafruit's guide or schematic. Where Adafruit gives none, "Not specified
  by Adafruit".

## Where each kind of fact comes from

`<slug>`, `<PID>`, `<Board>`, the branch, the board file, the code files, the STEP folder and the
chip datasheet of each board are in the second table. Read GitHub files from
`https://raw.githubusercontent.com/adafruit/<repo>/<branch>/<path>` and cite the `github.com` page.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Links to every file of the board | Learn guide `https://learn.adafruit.com/<slug>/downloads` | HTML: the "EagleCAD PCB files on GitHub" repo link, PrettyPins PDF and SVG, chip datasheet, schematic and fab-print PNGs, any "3D Models on GitHub" link | The PNGs are in inches. |
| Pin roles and board-level warnings | Learn guide `https://learn.adafruit.com/<slug>/pinouts` | HTML prose by pin group and part, with the PrettyPins PNG; quote the sentence | Dividers, pull-ups, power-control pins, BOOT GPIO, NeoPixel and STEMMA QT power. Contradicts its own code in places (Pitfalls 2). |
| Revisions with dates, product size, PIDs of the same design | Shop page `https://www.adafruit.com/product/<PID>`, "Technical Details" | HTML: the dated "Revision History" and "Product Dimensions". The repo `README.md` lists the PIDs | Sizes are rounded or include overhangs: conflicts only (Pitfalls 7). |
| Header order and which header each pin is on | Eagle `.brd` and `.sch` in `https://github.com/adafruit/Adafruit-<Board>-PCB` | Eagle XML: elements `JP1` (`1X16_ROUND`) and `JP3` (`1X12_ROUND`), pads in order | Cross-check against the PrettyPins PDF. |
| Printed name, Arduino number, CircuitPython name, port or GPIO, functions of each pin | PrettyPins PDF in the PCB repo | PDF with a text layer: extract with `pypdf` | Cross-check only: the code files win on numbers and buses (README rule 3). |
| Number used in code; default UART, I2C, SPI, LED and NeoPixel pins | The code files in the second table | C: `g_APinDescription` in `variant.cpp` and the macros in `variant.h` (M0); `pins_arduino.h` (ESP32-S3); `adafruit_feather_rp2040.h` (RP2040) | Which number goes in `code`: decisions. |
| CircuitPython name (`board.D5`) | `https://github.com/adafruit/circuitpython/blob/main/ports/<port>/boards/<board>/pins.c` | C table of names to pins | Adafruit's own name-to-GPIO map for the RP2040. SPDX MIT. |
| Alternate functions: ADC channel, touch, PWM, SERCOM, strapping | Chip maker's datasheet (second table) | PDF; note page and table | PrettyPins is a quick cross-check. |
| Chip limits: absolute maximum, current per pin, logic level | Chip maker's datasheet | PDF; note page and table | Never from Adafruit (decisions). |
| Board limits: regulator and charge current | Learn `/pinouts` ("500mA peak"), then the schematic | HTML; Eagle `.sch` | None given: "Not specified by Adafruit". |
| Part numbers and the pins each part uses | `.brd` element `value` and `package`; `.sch` nets | Eagle XML | Some elements are not fitted (Pitfalls 5). |
| Outline, holes, header and part positions, turn | The `.brd` (Geometry) | Eagle XML in mm, origin at the bottom-left corner, y up. Outline: layer-20 wires in `<plain>`; holes: `MOUNTINGHOLE2.5` elements and `<plain><hole>`; parts: element x, y, rot; footprint size: the package's tDocu (layer 51) extent | Read with `tools/positions/eagle.py`. |
| Part heights | STEP in `https://github.com/adafruit/Adafruit_CAD_Parts/tree/main/<PID> <name>` | STEP: `tools/positions/step.py`, one box per solid | MIT. Eagle files carry no heights. No STEP for PID 2772 (Questions 2). |
| Revision of each design file; licences | Repo commit history and file names; repo `README.md` and `license.txt`; `Adafruit_CAD_Parts` `LICENSE`; SPDX line of `pins.c` | Text. Board-file names: "Original", "rev B", no suffix for the newest | Board files CC BY-SA 3.0 Unported; STEP MIT, "Copyright (c) 2016 Adafruit Industries"; CircuitPython MIT. |

| Page id | `<slug>` | `<PID>` | Repo, branch | Board file | Code files | STEP folder | Chip datasheet |
|---|---|---|---|---|---|---|---|
| `feather-rp2040` | `adafruit-feather-rp2040-pico` | 4884 | `Adafruit-Feather-RP2040-PCB`, `main` | `Adafruit Feather RP2040.brd` | `raspberrypi/pico-sdk` `src/boards/include/boards/adafruit_feather_rp2040.h`; CircuitPython `ports/raspberrypi/boards/adafruit_feather_rp2040/pins.c`; `earlephilhower/arduino-pico` `variants/adafruit_feather/pins_arduino.h` (community core, Questions 1) | `4884 Feather RP2040` | `https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf` |
| `feather-m0-basic` | `adafruit-feather-m0-basic-proto` | 2772 | `Adafruit-Feather-M0-Basic-Proto-PCB`, `master` | `Adafruit Feather M0 Basic rev C.brd` | `adafruit/ArduinoCore-samd` `variants/feather_m0/variant.cpp` and `variant.h`; CircuitPython `ports/atmel-samd/boards/feather_m0_basic/pins.c` | none | Microchip SAM D21/DA1 DS40001882 (URL in the map entry) |
| `feather-esp32-s3` | `adafruit-esp32-s3-feather` | 5477 | `Adafruit-Feather-ESP32-S3-PCB`, `main` | `Adafruit ESP32-S3 8MB No PSRAM.brd` (the PID 5323 board) | `espressif/arduino-esp32` `variants/adafruit_feather_esp32s3/pins_arduino.h`; CircuitPython `ports/espressif/boards/adafruit_feather_esp32s3_4mbflash_2mbpsram/pins.c` | `5323 Feather ESP32-S3` | Espressif `esp32-s3_datasheet_en.pdf` and `esp32-s3-mini-1_mini-1u_datasheet_en.pdf` (URLs in the map entry) |

## Steps

1. Open the board's entry in `research/scouting/strong-makers-b.json` (`boards[1]` RP2040, `boards[0]` M0, `boards[2]` ESP32-S3) for its full source list. Put each download in its own new empty folder in your scratch directory.
2. Open `https://learn.adafruit.com/<slug>/downloads`. Record the PCB repo link, the PrettyPins PDF link, the chip datasheet link, the schematic and fab-print PNGs, and whether a "3D Models on GitHub" link to `Adafruit_CAD_Parts` exists.
3. Open `https://www.adafruit.com/product/<PID>`. Quote every "Revision History" entry with its date, and "Product Dimensions".
4. List the PCB repo without the GitHub REST API (it returns 403 from this machine): `git clone --depth 1 --filter=blob:none --no-checkout https://github.com/adafruit/Adafruit-<Board>-PCB`, then `git ls-tree -r -l HEAD` and `git log -1 --format=%ci`. Read single files with `git show HEAD:"<path>"` or from raw.githubusercontent.com. The file names contain spaces: quote them.
5. Take the board file and schematic named in the second table, no other. Compare the last commit date with the shop's revision dates: a change dated later means the file is stale for that part. Quote the licence from `README.md` and `license.txt`, and note the PIDs the README lists.
6. List the parts from the `.sch` and `.brd`: element name, `value`, `package`. Keep those in the map entry's `mainParts`; drop the elements that are not fitted (Per-board notes).
7. Extract the PrettyPins PDF text with `pypdf`. For each pad of `JP1`, then `JP3`, from pad 1, record the printed name, Arduino number, CircuitPython name, port or GPIO, and functions.
8. Open the code files in the second table. Fill `code` as the decisions say: the GPIO number on the RP2040 and ESP32-S3, the `variant.cpp` Arduino number on the M0. Take default buses and the LED and NeoPixel pins from the same files (RP2040: the pico-sdk header). Where PrettyPins or Learn disagrees, the code wins and a conflict entry records both.
9. Open the CircuitPython `pins.c` and record each pin's `board.` name. It confirms `printed` and the pin intro (decisions).
10. Read Learn `/pinouts` from top to bottom. Quote each board-level warning (dividers, pull-ups, power-control pins, BOOT GPIO, NeoPixel and STEMMA QT power) and the regulator current. Each becomes a pin `warning`, a watch-out or a part fact.
11. Take the pins of the battery socket `X1` and of the STEMMA QT socket `CONN1` from the `.sch` nets.
12. Open the chip datasheet in the second table. Record absolute maximum ratings, current per pin, logic level and each header pin's alternate functions, with page and table. On the ESP32-S3 also open the ESP32-S3-MINI-1 datasheet for the module size and the N4R2 memory.
13. Heights: download the STEP folder from `Adafruit_CAD_Parts`, run `tools/positions/step.py "<file>.step" --top <edge where its USB socket is>` and take each part's height from its box. The M0 has no STEP (Questions 2). Record the MIT licence.
14. Conflicts pass: shop size against the board file; Learn text against the code; file revision against the product revision; old revision against new. Each goes in `conflictsBetweenSources` quoting both. `research.json` is complete when every pin, limit, part and conflict has a source key, a locator and a quote.
15. Run `tools/positions/eagle.py "<board file>.brd" --top left`. USB is at Eagle -x on all three boards, so `--top left` puts it at the top (decisions). Site x must equal Eagle x and site z minus Eagle y: check the outline, one hole and one part against the anchors under Geometry. If they do not match, stop and report.
16. Headers: `JP1` (16 pins) and `JP3` (12 pins) are two headers, style `holes` (decisions). The element x/y is the strip centre, not pin 1: `origin` is pad 1 of the package, 19.05 mm (`JP1`) or 13.97 mm (`JP3`) from the centre along x, and `step` runs toward pad 2. Check which end has pad 1 against the PrettyPins order.
17. Holes: four `holes` `{ x, z, d }` per board: two plated `MOUNTINGHOLE2.5` elements at the USB end and two `<plain><hole>` at the far end, each with its own drill from the tool output.
18. Parts: centres and turns from the tool; body sizes and heights from step 13, not the footprint boxes; `overhang: true` only where the STEP shows the body past the outline. On the ESP32-S3, measure the battery monitor on Adafruit's photo of the current board (decisions): readings into a CSV, then `tools/positions/table.py <file.csv> --board 50.80 22.86 --top <edge where the USB is in the photo>`, scaled by the 2.54 mm header pitch and labelled measured.
19. After the first render, do README's mirror check against the PrettyPins picture.

## Geometry

All three boards: the file is an Eagle XML `.brd`, reached from Learn `/downloads` ("EagleCAD PCB
files on GitHub") and read with `tools/positions/eagle.py "<file>.brd" --top left`. Anchors are
the map's numbers in Eagle's frame: mm from the outline centre, y up, USB at -x. Footprint boxes
are tDocu extents, not bodies. The two hole kinds are stored differently (Steps 17): a script
that reads only one kind finds two holes, not four.

- **`feather-rp2040`**: `Adafruit Feather RP2040.brd`, Eagle 9.6.2, commit 2022-12-02 "Add new rev.". Anchors: outline 50.80 x 22.86 mm; `JP3` strip centre (+5.08, +10.224); `IC1` RP2040 (+9.02, 0), R270. Heights: STEP `4884 Feather RP2040`. Trips: two older board files sit beside it ("Original", "rev B"); `X2` 2x5 SWD is a footprint only; `JP3` is 0.064 mm off the 10.16 of the other Feathers, so do not round it.
- **`feather-m0-basic`**: `Adafruit Feather M0 Basic rev C.brd`, Eagle 6.6.0, last commit 2022-04-19, branch `master`. Anchors: outline 50.80 x 22.86 mm; plain holes, drill 2.54, at (+22.86, ±8.89); `U$4` ATSAMD21G18 (-1.27, -1.78). Heights: no STEP for PID 2772 (only the Feather M0 Express, WiFi, RFM95 and Bluefruit have one): estimate and label until Questions 2 is answered. Trips: the four corners are rounded, so check the tool prints them and not a plain rectangle; the designator `U$4` needs quoting in a shell; `JP1` is R180 and `X3` micro-USB R270; the silkscreen in the file is older than the board sold.
- **`feather-esp32-s3`**: `Adafruit ESP32-S3 8MB No PSRAM.brd`, Eagle 9.6.2, the PID 5323 board with the LC709203F. Anchors: outline 50.80 x 22.86 mm; plain holes, drill 2.2, at (+22.86, -9.59) and (+22.86, +9.53); `U1` ESP32-S3-MINI-1 (+15.24, 0), R270, antenna end at the far edge. Heights: STEP `5323 Feather ESP32-S3`; module 15.4 x 20.5 x 2.4 mm (Espressif MINI-1 datasheet p.3; Questions 2). Trips: `IC1` LC709203F is not on PID 5477, so leave it out and take the MAX17048 from the photo (Steps 18, Questions 3); `U4` BME280 is on no listed PID, leave it out; the module footprint is 19.99 mm long against Espressif's 20.5 mm; `CONN1` STEMMA QT is right-angle and mid-board.

## Shapes these boards need

| Part on the board (map's kind) | Shape | Header style |
|---|---|---|
| 16-pin `JP1` and 12-pin `JP3` rows, 2.54 mm, all three (`male-pin-header-strip`) | none: two header entries | `holes` (decisions) |
| USB-C socket CUSB31-CFM2AX-01-X: RP2040 `X6`, ESP32-S3 `X3` (`usb-c-socket`) | `usb-c` | |
| Micro-USB socket 4UCONN 20329: M0 `X3` (`micro-usb-socket`) | `usb-micro` | |
| JST PH 2-pin battery socket `X1`, all three (`jst-ph-2-battery-connector`) | `jst` (Questions 5) | `socket`: BAT and GND (decisions) |
| STEMMA QT, JST SH 4-pin `CONN1`: vertical on the RP2040, right-angle on the ESP32-S3 (`jst-sh-4-stemma-qt`) | `jst` (Questions 5) | `socket`, four pins, bus kind `i2c` (decisions) |
| ESP32-S3-MINI-1 module `U1` (`shielded-radio-module-pcb-antenna`) | `module` plus `can` for its shield, as in `boards/esp32-devkitc-v4/` | |
| SAMD21 TQFN48 `U$4`, RP2040 QFN56 `IC1`, MAX17048 battery monitor (`qfn-chip`) | `chip` | |
| W25Q64JV flash, USON8, RP2040 `U1` (`spi-flash-son8`) | `chip` | |
| SOT23-5 regulators (SPX3819, AP2112 or RT9080) and the MCP73831 charger `U3` (`sot23-5-regulator`) | `chip-soic`: five legs on two sides; `regulator` is three legs and a tab | |
| KMR2 reset and BOOT buttons: M0 `SW1`, RP2040 `SW1`, ESP32-S3 `SW1` and `SW2` (`tactile-button-smd`) | `button` | |
| Right-angle BOOT button `SW3`, RP2040 (`tactile-button-smd`, `SPST_TACTILE_RA`) | `button-side` | |
| NeoPixel `LED1`: WS2812B 3535 on the RP2040, SK6805 1515 on the ESP32-S3 (`addressable-rgb-led`) | `led-rgb` | |
| Chip LEDs: M0 red D13 `L` and orange `CHG` (0805); RP2040 and ESP32-S3 (0603) (`led-smd`) | `led` | |
| 12 MHz crystal `Y1` (RP2040), 32.768 kHz XTAL3215 `X2` (M0) (`crystal-can-smd`) | `crystal-smd` | |
| Mounting holes (`mounting-hole`) | none: board `holes` | |
| Prototyping hole grid, M0 (`proto-hole-grid`) | `box`: a grid of plated prototyping holes (Questions 6) | |
| 2x5 1.27 mm SWD footprint `X2`, RP2040 (`swd-2x5-1.27-box-header`) | none: not fitted, left out (decisions) | |
| SWCLK and SWDIO pads on the underside, M0 and RP2040 (`bottom-test-pads`) | none: left out (decisions) | |

## Pitfalls

1. **Arduino numbers are not chip numbers.** M0 D0 is PA11 and D1 is PA10; RP2040 D0/RX is GPIO1, D1/TX is GPIO0, and D4/D5/D6 are GP6/GP7/GP8. Truth: `variant.cpp` (M0), CircuitPython `pins.c` (RP2040).
2. **The guides contradict their own code.** ESP32-S3 Learn calls the I2C power pin `TFT_I2C_POWER` in one paragraph and `PIN_I2C_POWER` in another; the variant defines `I2C_POWER` and `PIN_I2C_POWER` = 7. M0 Learn says pins 0 and 1 read analog; `variant.cpp` gives them `No_ADC_Channel`. Truth: the code file.
3. **Board files lag the product.** The ESP32-S3 file has the LC709203F, replaced by the MAX17048 in Feb or Mar 2023; the M0 repo (last commit 2022-04-19) predates the July 2023 silkscreen. Truth: shop "Revision History" and Learn `/pinouts`.
4. **The wrong revision's file.** The RP2040 repo holds "Original", "rev B" and the current file; only `Adafruit Feather RP2040.brd` has the right-angle BOOT. Truth: shop revision of Nov 28, 2022 and commit 2022-12-02 "Add new rev.".
5. **Elements that are not fitted.** RP2040 `X2` 2x5 SWD (Learn: "a footprint to solder"); ESP32-S3 `U4` BME280 (on no listed PID; Learn's BME280 section says "if present"). Truth: Learn `/pinouts` and the shop pages.
6. **Copying numbers between Feathers.** ESP32-S3 plain holes are 2.2 mm at y -9.59 and +9.53; M0 and RP2040 are 2.54 mm at ±8.89; RP2040 `JP3` is 0.064 mm off. Truth: each board's own `.brd`.
7. **Shop dimensions are not the board size.** RP2040 page: 50.8 x 22.8 x 7 mm and 51.0 x 23.0 x 7.5 mm; ESP32-S3: 52.3 x 22.7 x 7.2 mm; M0: "8mm" and 0.28 in thick. Truth: the Eagle outline, 50.80 x 22.86; shop figures go to conflicts.
8. **The header anchor is the strip centre.** Eagle `1X16_ROUND` and `1X12_ROUND` x/y is the middle of the row, not pin 1. Truth: the package pads in the `.brd`.
9. **Footprints are not bodies, and there are no heights.** tDocu extents are not body sizes (ESP32-S3 module: 19.99 mm footprint, 20.5 mm in Espressif's datasheet). Truth: the STEP; the part maker's datasheet only if Questions 2 allows it.
10. **Chip limits from Adafruit, or from an old datasheet.** Only regulator and charge current come from Adafruit. Adafruit links the old Atmel 42181 SAMD21 datasheet; Microchip's current one is DS40001882.
11. **Inches.** The Learn schematic and fab-print PNGs are in inches. Truth in millimetres: the `.brd`.
12. **The GitHub REST API returns 403 here.** Use blob-less clones and raw.githubusercontent.com (Steps 4).
13. **The RP2040 repo has no `license.txt`**, though its README points to one. Quote the README's licence sentence (Questions 4).

## Per-board notes

### `feather-rp2040`

Map entry `boards[1]`. Pilot. Small: one current board file that matches the product, a STEP
for heights, every source opened. Blockers: none.
- D0/RX is GPIO1 and D1/TX is GPIO0: printed order and GPIO order run opposite (CircuitPython `pins.c`).
- D4, D5 and D6 are GP6, GP7 and GP8. In arduino-pico `digitalWrite(5)` drives GP5, which is not broken out (`pins_arduino.h`; Questions 1). Careful on all three.
- Only A0 to A3 (GP26 to GP29) read analog (Learn `/pinouts`).
- The BOOT button reads on GPIO4 only on rev D and later (Learn; shop revision of Nov 28, 2022). Say so in the BOOT part.
- The two I2C, two SPI and two UART peripherals each have pin-mux limits, and PWM slices are shared (Learn).
- In arduino-pico `Wire` is I2C1 on SDA/SCL (GP2/GP3) and `Wire1` is I2C0 on D24/D25 (`pins_arduino.h`; Questions 1).
- 3.3 V regulator: 500 mA peak (Learn).
- Revisions and conflicts: the "Original" schematic says 2 MB flash where Learn `/downloads` says it ships with 8 MB; the shop page gives two sizes against the Eagle 50.80 x 22.86; a temporary pink PCB in Feb 2022 (shop); Adafruit's code (CircuitPython, pico-sdk) and arduino-pico number pins differently (settled by the decisions).

### `feather-m0-basic`

Map entry `boards[0]`. Small: one board file and every pin in Adafruit's own variant. The extra
work is heights (no STEP) and a file older than the board sold. Blockers: none.
- D0 is PA11 and D1 is PA10 (`variant.cpp`).
- D9 is also A7 and is wired to the battery divider, so it "sits at around 2VDC" (Learn). Careful.
- SDA and SCL have no pull-ups on the board (Learn).
- A0 is the only true analog output, a 10-bit DAC (Learn): tag `dac`.
- Pins 0 and 1: Learn says they can be analog inputs, `variant.cpp` gives `No_ADC_Channel`, so `analogRead()` does not work on them. No `analog-in` tag; a conflict entry.
- Learn's RST text says "reset the AVR"; the chip is a SAMD21. Do not quote that sentence.
- 3.3 V logic. Regulator SPX3819-3.3, "500mA peak" (Learn). Current per pin and absolute maximum from DS40001882.
- `modelNote`: copper from rev C; the file's silkscreen is older than the July 11, 2023 "Pinguin" silkscreen of the board sold (shop).
- Conflicts: thickness "8mm" against 0.28 in (7.1 mm) on the same shop page; Learn against `variant.cpp` on pins 0 and 1; Atmel 42181 against DS40001882.

### `feather-esp32-s3`

Map entry `boards[2]`. Medium: the only board file is an older board (PID 5323, LC709203F), one
part is measured from a photo, and the module's length differs between Adafruit and Espressif.
The map's blocker (no file for the MAX17048 revision) is settled by the decisions; Questions 3
remains.
- The STEMMA QT socket and the I2C pull-ups are powered through GPIO7 (`I2C_POWER` and `PIN_I2C_POWER` in the variant; `TFT_I2C_POWER` is not defined there).
- A0 to A4 are on ADC2 and A5 on ADC1 (Learn). A Wi-Fi limit on ADC2 needs Espressif's ADC documentation, which the scout did not open: open and quote it, or leave the warning out.
- No DAC (Learn).
- The NeoPixel (GPIO33) has a power-enable pin, GPIO21 (`NEOPIXEL_POWER` in the variant).
- BOOT is GPIO0, a strapping pin (Learn: pin 0 in Arduino).
- The "DB" debug TX pad is the ROM and IDF log UART, not where `Serial.print` goes (Learn). Nothing is fitted to it: not a header; the fact goes in the module's text.
- There is no battery-voltage pin: the MAX17048 monitor at I2C address 0x36 reads the battery (Learn).
- Pins are the same on PIDs 5323 and 5885 (variants); only 5885 has the MINI-1U module and a u.FL socket (shop, Learn). They are aliases or `modelNote`, not modelled.
- Conflicts: battery-monitor change dated Feb 8, 2023 (Learn, shop 5323) and Mar 3, 2023 (shop 5477); the repo README still names the LC709203 and says Arduino support is "coming soon"; shop 5323 says "As of July 13, 2022 - This board may come with a different regulator than AP2112K"; module length 19.99 mm (footprint) against 20.5 mm (Espressif); size 50.80 x 22.86 (Eagle) against 52.3 x 22.7 x 7.2 mm (shop 5477).

## Questions for the coordinator, with answers

1. **RP2040 Arduino core.** Adafruit's guide uses Earle Philhower's arduino-pico, a community core (README rule 1; `rpi-pico.md` leaves community cores out). The map's RP2040 traps come from it (`Wire` is I2C1, `Wire1` on GP24/GP25, `digitalWrite(5)` drives GP5). May it be a source on this page, and do default buses come only from the pico-sdk header and CircuitPython `pins.c`?
2. **Heights without an Adafruit STEP.** PID 2772 has none. The decisions name only Adafruit's 3D models; the map's fallback is the part maker's datasheet, which README allows only where the recipe says so. For the M0: part makers' datasheets, a Feather M0 Express STEP for the same parts, or estimates? Same question for the ESP32-S3 module's 2.4 mm (Espressif datasheet).
3. **ESP32-S3 battery monitor.** The decisions say measure it on Adafruit's photo; the map says the 5323 STEP may show the newer battery-monitor layout (not opened). If the STEP shows the MAX17048, does its position beat the photo?
4. **RP2040 licence version.** The decisions say CC BY-SA 3.0; the RP2040 repo README says "Creative Commons Attribution, Share-Alike license" with no version, and the `license.txt` it points to is missing. Write 3.0, or "version not stated"?
5. **JST sockets.** The decisions make the battery and STEMMA QT sockets headers with style `socket`. Does each also get a `jst` part shape, or does the header draw the body, as `rpi-computers.md` assumes?
6. **M0 prototyping grid.** No library shape fits, and `box` draws a solid block over open holes. Use `box`, or describe the grid in text with no shape?
7. **Tooling not there yet.** `tools/positions/` does not exist, and `src/schema/board.ts` allows only `male-down`, `female-up` and `castellated`, so `holes` and `socket` fail today. Every board here stops at README rule 6 until both land.


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. `code` and the default buses come from the pico-sdk header and CircuitPython's `pins.c`, as
   decided. The community Arduino core is not a source. A watch-out about it may quote Adafruit's
   own guide (cite the guide), never the core.
2. README section 6 now sets the order for body sizes and heights: this board's Adafruit 3D file,
   then Adafruit's 3D file of another board with the same part number (the Feather M0 Express for
   the M0), then the part maker's datasheet (Espressif's for the ESP32-S3 module), then a labelled
   estimate.
3. Yes: if the 5323 3D file shows the MAX17048 layout, its position beats the photo.
4. Write the RP2040 board files' licence as the repository states it: "Creative Commons
   Attribution, Share-Alike (version not stated)".
5. Each socket is a header with style `socket` (pins only) plus a part with the `jst` shape at the
   same place (README section 4, Sockets).
6. The M0's prototyping grid gets no shape. Describe it in the board's summary or a part's text,
   and say in the README why it is not drawn.
7. Noted: plan 1b adds the styles and the tools before any page data is written.
