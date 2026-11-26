# Recipe: ST Nucleo-64

Read `docs/recipes/README.md` first. Research map: the Nucleo entries and the ST parts of
`research/scouting/strong-makers-a.json`.

**Parked.** st.com refused every scripted request on 2026-11-24, so the documents below were
not opened and nothing in this recipe has been checked against them. Do not build these
boards until the owner has put the files in the transfer folder and this recipe has been
finished from them.

Needed from st.com: user manual UM1724 (newest revision); the MB1136 schematic pack; the
board manufacturing files for MB1136; the STM32F401RE and STM32F446RE datasheets.

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `nucleo-f401re` | NUCLEO-F401RE | MB1136, newest revision in UM1724, solder bridges as shipped | Pilot, once unparked. |
| `nucleo-f446re` | NUCLEO-F446RE | Same MB1136 board | Derived from the F401RE: same geometry, its own column of the pin tables. |

## Decisions already made

- **Headers:** the Arduino-style rows are `female-up`. The two morpho connectors are
  `rows: 2`, style `male-both`.
- **Number used in code:** the Arduino name printed on the board (`D13`, `A0`) for pins on
  the Arduino-style rows; the port name (`PA5`) for morpho-only pins.
- **Pins that the shipped solder bridges disconnect or reserve** (D0 and D1 are expected to
  be among them) are decided from UM1724's default-state table, not from memory.
- **5 V tolerant pins** get the tag `5v-tolerant` only where the chip's datasheet marks the
  pin FT.

## Where each kind of fact comes from

`<mcu>` is `f401re` or `f446re`; `<MCU>` is `F401RE` or `F446RE`. Every st.com row is
unverified: the map could not open st.com, so tab names, file names and contents are its
expectation. The GitHub rows were opened on 2026-11-24. `<folder>` is `F401R(B-C-D-E)T` or
`F446R(C-E)T` under `variants/STM32F4xx/` of `https://github.com/stm32duino/Arduino_Core_STM32`.

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Which documents exist | Product page `https://www.st.com/en/evaluation-tools/nucleo-<mcu>.html` | HTML. Documentation tab: UM1724, data brief. CAD Resources tab: MB1136 schematic pack, "Board manufacturing specifications" | Unverified. |
| Every header pin | UM1724, `https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf` | PDF. ARDUINO table (CN5, CN6, CN8, CN9) and morpho table (CN7, CN10), a column per MCU: read only `<MCU>` | Unverified. Ranks above every other source for pins. |
| Board revision, solder bridges, jumpers, power | UM1724 | PDF tables: MB1136 revision (C-0x), bridge states as shipped, CN2, JP5, JP6, U5V/E5V/VIN/3V3, regulator part numbers | Unverified. Newest revision (Pitfall 6). |
| Code numbers, analog list | `<folder>/variant_NUCLEO_<MCU>.cpp` | C++. `digitalPin[]` D0-D51, comments naming the CN7/CN10 side and bridges open by default; `analogInputPin[]`, A0-A5 = D46-D51 | Below UM1724 where they differ. |
| `Serial`, LED, button | `<folder>/variant_NUCLEO_<MCU>.h` | C header | `Serial` = USART2 on PA2/PA3 "Connected to ST-Link"; LED_GREEN PA5; USER_BTN PC13. |
| Default SPI and I2C | `cores/arduino/pins_arduino.h`, same repository | C header, `PIN_SPI_*`, `PIN_WIRE_*` | SS, MOSI, MISO, SCK = D10-D13; SDA, SCL = D14, D15. |
| ADC, PWM, I2C, SPI, UART per pin | `<folder>/PeripheralPins.c` | C, generated from the CubeMX database | |
| Package pins, core, memory, VDD range | `https://github.com/STMicroelectronics/STM32_open_pin_data`, `mcu/STM32F401R(D-E)Tx.xml` or `mcu/STM32F446R(C-E)Tx.xml` | XML pin list | LQFP64: no PB11; pin 30 is VCAP1 (VCAP_1 on the F446RE). |
| ST's labels for on-board parts | Same repository, `boards/A40_Nucleo_NUCLEO-F401RE_STM32F401RE_Board_AllConfig.ioc` or `boards/A42_Nucleo_NUCLEO-F446RE_STM32F446RE_Board_AllConfig.ioc` | CubeMX `.ioc` text, one line per pin | Not the `...2` entries (Pitfall 9). |
| Cross-check of LED, button, SPI | `https://github.com/STMicroelectronics/stm32f4xx-nucleo-bsp/blob/main/stm32f4xx_nucleo.h` | C header | LED2 PA5, button PC13, Arduino SPI on PA5/PA6/PA7. |
| Absolute maximum, 5 V tolerance, current per pin and total, VDD | STM32`<MCU>` datasheet, from `https://www.st.com/en/microcontrollers-microprocessors/stm32<mcu>.html` | PDF. Absolute maximum table; FT/TT/TC column of the pin table | Unverified. |
| Outline, holes, header positions | "Board manufacturing specifications" (Gerber and BOM, zip), CAD Resources tab; else UM1724's mechanical drawing | Fabrication files, or a dimensioned PDF drawing | Unverified. Licence unknown. |
| Designators, nets, part numbers | MB1136 schematic pack (CAD Resources tab); BOM in the manufacturing zip | PDF / zip | Unverified. |
| Licence | GitHub files above: BSD-3-Clause (file headers, `STM32_open_pin_data` LICENSE, BSP licence field). st.com, UM1724, design files: unknown | | Read the terms on st.com when the files are downloaded. |

## Steps

For board `<id>` with MCU `<MCU>`. **Unverified** marks what the map expected but could not
check in the st.com document named: when the document differs, it wins and you report the
difference. Every download goes to your scratch directory.

1. Stop unless the transfer folder holds, for your board: UM1724 (newest revision), the data
   brief, the MB1136 schematic pack, the "Board manufacturing specifications" and the
   STM32`<MCU>` datasheet. A person downloads them from the product page (Documentation and
   CAD Resources tabs) and the MCU page. Never fetch st.com with a script (Pitfall 5).
2. Download as raw files (Pitfall 11): `stm32f4xx_nucleo.h`; `variant_NUCLEO_<MCU>.cpp`,
   `variant_NUCLEO_<MCU>.h`, `PeripheralPins.c` and `cores/arduino/pins_arduino.h` from
   `https://raw.githubusercontent.com/stm32duino/Arduino_Core_STM32/main/`; your MCU XML and
   `.ioc` from `https://raw.githubusercontent.com/STMicroelectronics/STM32_open_pin_data/master/`.
3. UM1724, revision history and board identification: the newest UM1724 revision and the
   newest MB1136 revision (expected C-0x, unverified). Both go into `variant`. Record the
   terms shown with UM1724 and the design files.
4. UM1724, ARDUINO connector table, `<MCU>` column: CN5 (10 pins), CN6 (8, power), CN8 (6,
   A0-A5), CN9 (8, D0-D7) (counts unverified). One pin per position in UM1724's order. `code`
   is the printed Arduino name (decision).
5. UM1724, morpho table, `<MCU>` column: CN7 and CN10, 2 x 19 each (unverified). Note whether
   pin 2 sits across from pin 1 (`order: "zigzag"`) or one row is numbered before the other
   (`by-row`). `code` is the port name for morpho-only pins (decision; question 3).
6. UM1724, solder-bridge table: each bridge's state as shipped and the pins it joins.
   Expected (unverified): USART2 to the ST-LINK rather than D0/D1; LSE on PC14/PC15; HSE/MCO
   on PH0/PH1; AVDD/VREF. Enter a fact for every header position a bridge disconnects or
   reserves (decision). How such a position is drawn: question 1.
7. UM1724, jumpers and power (all unverified): CN2, JP5 (power select), JP6 (IDD); U5V, E5V,
   VIN and 3V3 with their limits; the regulators' part numbers. These give the power
   watch-outs and the board rows of Limits.
8. Variant `.cpp`: `digitalPin[]`, `analogInputPin[]` and their comments. Check every
   ARDUINO-row port against UM1724; a difference is a conflict UM1724 wins (Pitfall 3).
9. Variant `.h` and `pins_arduino.h`: default `buses`. SPI SS, MOSI, MISO, SCK on D10-D13;
   I2C SDA, SCL on D14, D15. `Serial` is USART2 on PA2/PA3 to the ST-LINK, so which header
   position, if any, has a default UART role follows from step 6.
10. MCU XML: every port you wrote exists in the LQFP64 package (no PB11; pin 30 is VCAP1 or
    VCAP_1). Record core, flash, RAM and VDD range (1.7-3.6 V F401RE, 1.8-3.6 V F446RE).
11. Board `.ioc` and `stm32f4xx_nucleo.h`: LD2 green LED PA5, B1 blue button PC13, SWD
    PA13/PA14, SWO PB3, LSE PC14/PC15, HSE PH0/PH1, USART PA2/PA3. These fill `sharedWith`,
    the parts' `pins` and the Careful warnings in Per-board notes.
12. `PeripheralPins.c`: ADC pins get `analog-in`, timer channels `pwm`; I2C, SPI and UART
    roles go in `buses` without `default`. Take `functions` per pin from the same file.
13. Datasheet (unverified): the absolute maximum table; the FT/TT/TC column of the pin table,
    with `5v-tolerant` only on FT pins (decision); current per pin and in total; operating
    VDD; the sentence that limits analog inputs to 3.3 V.
14. Parts: designators and part numbers from UM1724 and the schematic pack for every row of
    the Shapes table. The map has B2, X2, CN1, the ST-LINK MCU and the regulators unverified.
15. The research file is complete when every position of CN5, CN6, CN7, CN8, CN9, CN10 and
    CN4 has a quoted UM1724 fact, every limit row and part has a quoted fact, and every
    conflict in Per-board notes is entered. For the F446RE, start from the F401RE's file and
    redo steps 3 to 14 with the F446RE column, variant files and datasheet.
16. `--top` is the edge at the top of UM1724's pinout figure (README section 2); the decisions
    name none yet (question 2). Open the manufacturing zip. With an outline layer and a drill
    file, run `tools/positions/gerber.py --outline <layer.gbr> --drill <holes.txt> --top <edge>`.
    With a placement table too, run `tools/positions/table.py <placement.csv> --top <edge>`
    for part centres. With neither, read UM1724's mechanical drawing by hand.
17. On the drill output: CN5, CN6, CN8, CN9 `female-up`; CN7, CN10 `rows: 2`, `male-both`.
    Hole counts must equal UM1724's pin counts. Mounting holes go in `holes`.
18. Heights: the LQFP64 body from the STM32`<MCU>` datasheet if it gives one (unverified).
    Every other height, morpho pin length above and below the board included, is an estimate.
19. Check your result against the anchors in Geometry, then do the mirror check: CN7 on the
    left, CN10 on the right, pin 1 of each header and CN1 where UM1724's figures show them.
20. F446RE: copy the F401RE's geometry and README rows. Check that the F446RE page's
    manufacturing files name the same MB1136 revision; if not, stop and report.

## Geometry

Nothing here is checked: the map opened no st.com file and gives no dimension for either board.

### `nucleo-f401re`

- **Positions from:** "Board manufacturing specifications" (Gerber and BOM, zip) on the CAD
  Resources tab of `nucleo-f401re.html`; else UM1724's mechanical drawing (PDF, Documentation
  tab). Last resort, from the map: measure an ST photo, scaled by the 2.54 mm morpho pitch.
- **Tool:** `tools/positions/gerber.py` on the outline layer and drill file, `table.py` on a
  placement table, else read from the dimensioned drawing by hand. File names are unknown.
- **Heights:** none in the map. LQFP64 body from the STM32F401RE datasheet if it gives one;
  the rest estimated and labelled.
- **Trips a script:** the files are for MB1136, shared by every Nucleo-64, and its revisions
  differ (Pitfall 6): check the revision on the files matches `variant`. The ST-LINK section
  is joined by a score line and is part of the board as sold (question 4). The files' licence
  is unknown: record it from the download page before reading them.
- **Anchors:** no dimension is known. Checks: CN7 and CN10 are 2 x 19 at 2.54 mm, CN7 on the
  left and CN10 on the right (variant comments); ARDUINO rows of 10, 8, 6, 8 pins (unverified).

### `nucleo-f446re`

- **Positions from:** the F401RE's result: same MB1136 PCB (map). **Tool:** none. If the
  F446RE page's own CAD files name another MB1136 revision, stop and report (step 20).
- **Heights:** LQFP64 body from the STM32F446RE datasheet (same package, MCU XML).
- **Trips a script:** as the F401RE. **Anchors:** every position equals the F401RE's.

## Shapes these boards need

The research map's kind is in brackets. Designators other than LD2, B1, CN7, CN10 are unverified.

| Part on the board | Shape | Header style |
|---|---|---|
| Target MCU STM32F401RET6 or STM32F446RET6, LQFP64 (`lqfp-chip`) | `chip-leaded` | |
| ST-LINK/V2-1 debugger MCU, part unverified (`lqfp-chip`) | `chip-leaded` if UM1724 shows legs on four sides | |
| CN1 Mini-USB for the ST-LINK (`usb-mini-b-socket`) | `usb-mini` | |
| B1 blue user button on PC13, B2 reset (`tactile-button-6mm`) | `button` | |
| LD2 green user LED on PA5, the bicolour COM LED, any other indicator UM1724 shows (`led-0603`) | `led` | |
| 32.768 kHz LSE crystal on PC14/PC15, X2 (`crystal-smd`) | `crystal-smd`. HSE comes from the ST-LINK MCO per the map (unverified): add a second crystal only if UM1724 shows one | |
| Regulators, 5 V from VIN and 3.3 V (`small-ic-son-soic`) | `regulator` if the package has three legs and a tab, else `chip-soic` | |
| ARDUINO rows CN5, CN6, CN8, CN9 (`female-header-1xN`) | header | `female-up` |
| ST morpho CN7, CN10, 2 x 19 (`male-pin-header-2xN-both-sides`) | header, `rows: 2` | `male-both` |
| JP6 (IDD), CN2 and any other two-pin jumper with a cap (`jumper-header`) | `jumper` | |
| JP5 power select, if it has three pins (`jumper-header`) | `box`: a three-pin header with a jumper cap | |
| CN4 SWD, 6 pins (`jumper-header`) | header | `male-up` if UM1724 shows the pins pointing up (unverified) |
| ST-LINK snap-off section (`snap-off-section`) | No shape: it is part of the board outline (question 4) | |

## Pitfalls

1. **The wrong MCU column.** UM1724 is one manual for dozens of Nucleo-64 boards. Read only
   the column or table for your MCU (UM1724).
2. **A pin wired to nothing.** Shipped solder bridges decide whether a header position is
   connected at all (D0/D1, PC14/PC15, PH0/PH1 expected). UM1724's bridge table is the truth.
3. **A port the chip lacks.** The F401RE variant maps D39 to PB_11; the LQFP64 has no PB11
   (MCU XML: pin 30 is VCAP1). Check every port in the MCU XML; UM1724 decides CN10 pin 18.
4. **Three names for one pin.** PA5 is ST's port name, D13 the printed label. stm32duino
   numbers morpho-only pins D16-D45 in its own order, A0-A5 as D46-D51, and adds aliases (A13-A15
   on D0, D1, D13). `code` follows the decision: never stm32duino's D16-D51 or those aliases.
5. **Scripting st.com.** Every automated request timed out. Use no browser-impersonation tool
   and no third-party mirror (not a primary source); a person downloads the files.
6. **An old manual or board revision.** A search index gives UM1724 Rev 17 (Sep 2025); an ST
   data brief listing names Rev 23 (Oct 2026). MB1136 revisions (C-0x) differ in clock and
   solder-bridge defaults. Use the newest of each, as linked from the product page.
7. **Copying the F401RE's limits.** 84 vs 180 MHz, 96 vs 128 KB RAM, VDD 1.7-3.6 vs 1.8-3.6 V
   (MCU XMLs). Limits come from each MCU's own datasheet; only PCB and headers carry over.
8. **5 V tolerance from memory.** Only pins marked FT in the datasheet's pin table get
   `5v-tolerant`; analog inputs are 3.3 V max (datasheet, unverified).
9. **Second board entries.** STM32_open_pin_data also has `NUCLEO-F401RE2` and `NUCLEO-F446RE2`.
   Use the A40/A42 `..._Board_AllConfig.ioc`; the map found no sign of a different PCB.
10. **Dead Mbed pages.** `os.mbed.com/platforms/ST-Nucleo-F401RE/` and `...-F446RE/`, linked
    by many tutorials, redirect to `github.com/ArmMbed`. They are not a source.
11. **Brackets in stm32duino paths.** The folder names contain `(` and `)`: write `%28` and
    `%29` in raw URLs and quote the path in the shell.

## Per-board notes

### `nucleo-f401re`

Full source list: `boards[3]` ("ST Nucleo-64 NUCLEO-F401RE") in the research map.

Watch-outs and Careful warnings:
- D13 = PA5 is both green user LED LD2 and SPI1 SCK (`.ioc`; `stm32f4xx_nucleo.h`; variant).
- `Serial` is USART2 on PA2/PA3 to the ST-LINK virtual COM port (variant `.h`). D0/D1 are
  expected to be disconnected as shipped (UM1724 solder-bridge table, unverified).
- PC14/PC15 (LSE) and PH0/PH1 (HSE) are expected not to reach the morpho pins as shipped (F446RE
  variant: "NC by default SB49/SB48/SB55 opened"). Check the F401RE in UM1724.
- PA13/PA14 are SWD and PB3 is SWO; using them as GPIO breaks debugging (`.ioc`).
- BOOT0 is on a CN7 morpho pin, not GPIO (variant `.cpp`: D18 = NC/BOOT0).
- 5 V tolerance only on FT pins; analog inputs 3.3 V max (datasheet, unverified).

Revisions and conflicts:
- D39: the variant says PB_11; the MCU XML (pin 30 = VCAP1), the generic F401R variant and
  `PeripheralPins.c` have no PB11. Enter it as a conflict; UM1724 decides CN10 pin 18.
- Analog aliases in the variant: D0/D1 = A13/A14 and D13 = A15 (A14/A15 on D0/D1 in the
  F446RE variant). Code-only; check whether UM1724 shows them.
- UM1724 Rev 17 vs Rev 23, and MB1136 revisions: Pitfall 6.

Difficulty: large. Every pin, bridge, limit and position rests on unopened st.com documents;
six headers, two of them 2 x 19; bridges decide what is connected; three naming schemes.
Blocked by the Parked notice and questions 1 to 4. The map's blocker about morpho pins on both
faces is settled by `male-both`.

### `nucleo-f446re`

Full source list: `boards[4]` ("ST Nucleo-64 NUCLEO-F446RE") in the research map.

Watch-outs and Careful warnings: every F401RE item applies. In addition:
- D39 / CN10 pin 18 is not a GPIO: package pin 30 is VCAP_1 (MCU XML; variant `.cpp` D39 =
  NC). How to mark it: question 1.
- Variant comments: D24 PC14, D25 PC15 and D26 PH0 "NC by default SB49/SB48/SB55 opened";
  D23 = USER_BTN; D13 = LD2. Confirm each in UM1724's F446RE column.
- 180 MHz with voltage scale 1: flash wait states and power numbers differ from the F401RE
  (map; confirm in the STM32F446RE datasheet). Do not copy the F401RE's limits.

Revisions and conflicts:
- D39 is NC here and PB_11 in the F401RE variant; both MCUs lack PB11, so the F401RE variant
  is the inconsistent one.
- Analog aliases: D0/D1 = A14/A15 here, A13/A14 on the F401RE. Code-only; check UM1724.
- `NUCLEO-F446RE2` in STM32_open_pin_data: Pitfall 9. Revisions: Pitfall 6.

Difficulty: large (map); after the F401RE the new work is the F446RE column of every UM1724
table, its variant files and its limits. Blocked by the Parked notice and by the F401RE.

## Questions for the coordinator, with answers

1. **Pins the shipped bridges disconnect.** The decision names the table, not how they are
   drawn. For D0/D1, morpho PC14/PC15/PH0/PH1 and CN10 pin 18 (no GPIO on either MCU):
   `category: "nc"`, or the port name with `careful` or `do-not-use`? The map asks the same.
2. **The `--top` edge.** The decisions name none, and README section 2 points at ST's pinout
   picture, which nobody has seen. Fix it when this recipe is finished from UM1724, or now
   (the ST-LINK end, where CN1 is)?
3. **`code` for a morpho position that repeats an ARDUINO-row pin.** The decision covers
   ARDUINO-row pins and morpho-only pins. If UM1724 puts PA5 on both CN5 and CN10, is the
   CN10 position's `code` `D13` or `PA5`?
4. **The snap-off ST-LINK section.** The map lists it as a shape kind; the library and format
   have nothing for a score line. One outline including the ST-LINK section, noted in README?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. A position that the shipped solder bridges leave unconnected is category `nc`, `name` is the
   port it would carry, and the `note` names the bridge that connects it ("Not connected as
   shipped. Close SBnn to connect it."). CN10 pin 18 is `nc` with no port.
2. `--top`: the ST-LINK end, where the USB socket is.
3. A morpho position that carries the same chip pin as an Arduino-row pin takes the Arduino name
   as `code` (`D13`), with the port in `functions`.
4. One outline that includes the ST-LINK section. The README mentions the snap-off line.

## Coordinator rulings, 2026-11-25 (after the first research pass on the owner's copies)

These answer the first pass's recipe gaps and override the text above where they differ.

1. **Revisions.** Newest UM1724 is Rev 17 (30 Sep 2025); newest F401RE/F446RE board is MB1136-<MCU>-C04 (Tables 34 and 35). Rev 23 belongs to data brief DB2196. Part numbers come from the C-04 BOM, not the schematic or the pick-and-place comments.
2. **Geometry.** Outline 70.00 x 82.50 mm and mounting holes from UM1724 Section 7.2, Figure 5. Part and header positions from `Pick_Place_for_MB1136.csv` through `table.py --unit mil --board 2754 3247 --origin -427 -198 --top up` (the table counts from a point off the corner; `--origin` added for this). Its Ref X/Y is pad 1, so headers are placed from pad 1 with the pitch. Do not use gerber.py on these files or altium.py on the PcbDoc.
3. **CN10 pin 18** is wired to the MCU's VCAP1 pin (U5 pin 30) on F401RE/F446RE with no bridge: `do-not-use`, note "Wired to the chip's VCAP1 pin, which holds its core regulator's capacitor. Connect nothing here."
4. **Solder bridges with no bold default in UM1724 Table 10** take their shipped state from the C-04 BOM (fitted or not fitted); cite the BOM.
5. **PH1 / CN7-31** is connected (SB54 fitted); only PH0 / CN7-29 is cut off (SB55).
6. **Extra headers.** CN3 (ST-LINK VCP TX/RX), CN11 and CN12 (GND jumper storage) and JP1 are parts, not pin headers. Their side follows the pick-and-place (top); UM1724's "bottom side" goes under "Where sources disagree". CN4 is female, per the BOM. JP4 and X3 (empty footprints) are left out. X1 is drawn.
7. **Shapes.** U4 LD39050PU33R (DFN6) is a `chip`; U3 LD1117 (SOT-223) and U1 LD3985 (SOT-23-5) are `regulator`. Heights from the BOM where it gives them (morpho pins 18.5 mm long, female headers 8.5 mm, jumpers 11.6 mm).
8. **5 V tolerance.** Tag `5v-tolerant` from the datasheet's FT column. The logic level and limits stay 3.3 V, and UM1724's "3.3 V compatible" caution goes in a conflict entry and the 3.3 V watch-out.
9. **Licence.** ST's design files: Open Platform License Agreement (www.st.com/opla); UM1724: www.st.com/epla. Cite and link them; never copy ST's files or drawings into the repository.
10. **The DS10086 copy is marked preliminary data**: cite it anyway and say so in its linkNote.
11. **Outline:** the 8-point polygon with the bottom tab (research fact F172), not a rounded rectangle. Mounting-hole x and diameter come from the drill drawing (it matches every Figure 5 dimension). Pad-1 header points come from `table.py` run on a copy of the pick-and-place that keeps Ref X/Y as the position columns. CN10 pin 18 is `do-not-use` (ruling 3 replaces answer 1).
12. **F446RE:** FTf (5 V tolerant with the I2C FM+ option) counts as FT for the `5v-tolerant` tag. TTa pins (PA4/A2, PA5/D13) get no tag and a Careful warning. Never copy the F401RE's tags across.
