# Recipe: Sipeed Tang Nano

Read `docs/recipes/README.md` first. Research map: the Tang Nano 9K entry and the Sipeed parts of
`research/scouting/strong-makers-b.json`, and the `tang-nano-20k` entry of
`research/board-sources.json`, which is a finished, twice-checked source and fact list for this
maker. Every source in both was opened on 2026-11-24. The working prototype of the 20K is in
`reference/prototype/` (its data is not a source: check every value it uses).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `tang-nano-20k` | Sipeed Tang Nano 20K | The revision the research file names | Pilot. Start `research.json` from the `board-sources.json` entry and open every source again. |
| `tang-nano-9k` | Sipeed Tang Nano 9K | PCB 3674, the newest | |

## Decisions already made

- **Board type** is `fpga`. There is no Arduino core and there are no default bus pins.
- **Number used in code:** the FPGA's package pin number, as written in a Gowin constraint
  file (`IO_LOC "led[0]" 10;`). Power and ground pins have no `code`.
- **Pins wired to something on the board** (LEDs, buttons, the SD slot, the HDMI socket, the
  LCD connectors, the memory chip) are Careful with what they are wired to, and the part lists
  them. Sipeed's example constraint files are the source for which FPGA pin drives which part.
- **When Sipeed's documents disagree on which header position carries which FPGA pin** (the
  20K's pins 25 and 26): the page follows the schematic, both positions are Careful with the
  sentence "Sipeed's documents disagree on whether this position is FPGA pin 25 or 26. Check
  with a multimeter before relying on it.", and a watch-out says the same. The owner will
  settle the 20K's pair with a test; the coordinator updates the page then. Check the 9K the
  same way, position by position, between the pinout picture and the schematic.
- **Revision files:** the 9K's positions come from the 3674 interactive BOM; the 3672 drawing
  and 3D file are used only for heights and for parts the BOM shows unchanged. `modelNote`
  says so.
- **Headers:** as sold. If Sipeed's product page shows pins fitted, `male-down`; if loose,
  `holes`.
- **Top of the flat drawing:** the USB end.
- **Licence:** Sipeed's files carry no open licence. Read facts and numbers, link, copy nothing.

## Where each kind of fact comes from

Sipeed uses one URL pattern for every Tang board. The names inside it differ in case and spelling:

| Place | Pattern | 9K | 20K |
|---|---|---|---|
| Wiki board page | `https://wiki.sipeed.com/hardware/en/tang/<wiki>/<page>.html` | `Tang-Nano-9K/Nano-9K.html` | `tang-nano-20k/nano-20k.html` |
| Wiki examples | `https://wiki.sipeed.com/hardware/en/tang/<wiki>/<dir>/<name>.html` | `examples/led.html` | `example/led.html`, `example/unbox.html` |
| Wiki images | `https://wiki.sipeed.com/hardware/zh/tang/<wiki>/assets/...` (the `zh` path) | `clip_image010.webp` (pinout) | `nano_20k/tang_nano_20k_pinlabel.png` (pinout) |
| Wiki source text | `https://github.com/sipeed/sipeed_wiki`, `docs/hardware/en/tang/<wiki>/` | | `tang-nano-20k/nano-20k.md` |
| Folder listing (JSON) | `https://dl.sipeed.com/fileList/TANG/<dl>/<folder>/` | `<dl>` = `Nano%209K` | `<dl>` = `Nano_20K` |
| One file | the folder URL plus the file name (`https://dl.sipeed.com/fileList/` + the listing's `file_url`) | | |
| Example code | `https://github.com/sipeed/TangNano-<board>-example` | `TangNano-9K-example` | `TangNano-20K-example` |

| Folder | 9K | 20K |
|---|---|---|
| 1 | `1_Specification` | `1_Datasheet` (V1.1 and V1.3 among them) |
| 2 | `2_Schematic`, flat: 3672 and 3674 | `2_Schematic/v3921_3922` (with `readme.txt`, `Schematic_Update_Note.txt`), `v3923` (with `Schematic_Update_Note.txt`), `archived` (3920, 3850) |
| 3 | `3_Bit_number_map`, flat: iBOM 3672 and 3674 | `3_Bit_number_map/v3850`, `v3920`, `v3921`, `v3923`; `v3921` and `v3923` also hold an `-Assembly.pdf` |
| 4 | `4_Dimensional_drawing`: 3672 PDF and DXF | `4_Dimensional_drawing/v3921`: PDF |
| 5 | `5_3D_file`: 3672 STEP inside a `.rar` | `5_3D_file/v3850`, `v3920`, `v3921` (none for v3923) |
| 6 | `6_Chip_Manual/EN`: Gowin DS117, UG803 | `6_Chip_manual`: Gowin DS226, XT25F64F, MAX98357A |

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, FPGA part number, list of on-board parts | Wiki board page (Parameters table, Introduction); Sipeed datasheet | HTML; PDF, text with pypdf | Quote exact wording from the `sipeed_wiki` markdown when the rendered page is unclear. |
| Revisions, and which files exist for each | `fileList` JSON of each folder; schematic page 1 "Revision History"; the 20K's `readme.txt` and `Schematic_Update_Note.txt` | JSON (`file_name`, `file_size`, `last_update`, `file_url`); PDF; text | The 36xx or 39xx number in a file name is the PCB revision. Check the title inside the file as well. |
| Header order and the FPGA pin at each position | Schematic header symbols J5 and J6, checked against the wiki pinout image | PDF (render the sheet); WebP or PNG | Check every position. A disagreement is handled as the decision on pins 25 and 26 says. |
| Bank and logic level of each header pin | Pinout image legend (`BANKn, VIO=...`); schematic net suffix `_1V8` and the power sheet (what feeds each VCCO) | Image; PDF | Per bank, not per board. On the 20K the image (and datasheet V1.3 p.7) is the only place Sipeed states it in words. |
| Number used in code; FPGA pin of each on-board part | Every `.cst` in the example repo | Gowin text: `IO_LOC "<port>" <pin>;` and `IO_PORT "<port>" IO_TYPE=... DRIVE=... PULL_MODE=... BANK_VCCIO=...;` | The `.cst` header names the part number and the IDE device. |
| Dual-purpose pin functions (JTAG, MODE, DONE, PLL input) | 9K: Gowin UG803 GW1NR-9 Pinout (PDF, XLSX beside it). Both: the pin names on the schematic's FPGA symbol (`IOL7A/LPLL1_T_in`) | PDF; XLSX | The map lists no GW2AR pinout guide for the 20K. |
| Board-level warnings | 9K wiki "Attention" list; wiki example pages; example repo `README.md`; datasheet precautions (20K V1.3 p.9) | HTML; Markdown; PDF | Example pages copy text from other boards. Quote only what the schematic supports. |
| Board limits (USB input, temperature, drive settings) | Sipeed datasheet: 9K V1.0 "Working conditions"; 20K V1.3 p.3 | PDF | |
| Chip limits (absolute maximum, recommended VCCO) | Gowin DS117 (GW1NR, 9K) and DS226 (GW2AR, 20K), Table 4-1, copies in folder 6 | PDF; render the table pages | Text extraction scrambles DS226's table columns. |
| Part numbers | iBOM values and schematic of the revision modelled | iBOM; PDF | Only the 20K's 3923 schematic names the flash (`XT25F64FWOIGT`). |
| Part, header and hole positions | iBOM in folder 3, decoded | HTML holding LZString-compressed JSON; y down; no nets | See Geometry. |
| Outline, row spacing, hole sizes (cross-check) | Dimension drawing in folder 4 | Vector PDF with no selectable text: rasterise with pymupdf and read; 9K also DXF | Older revision than the 9K on sale. |
| Part heights | STEP in folder 5 | STEP (9K: inside a `.rar`) | Not extracted during scouting; contents unverified. |
| Licence | 9K datasheet footer ("All rights reserved"); `sipeed_wiki` `LICENSE` (MIT); example repo (no `LICENSE`; `.cst` headers carry a Gowin copyright line) | Text | Record each in the README's licence notes. |

## Steps

Research, for one board:

1. Create `boards/<id>/`. Download every file into its own new empty directory under your scratch directory. 20K only: start `research.json` from the `tang-nano-20k` entry of `research/board-sources.json`. Keep its source keys, fold each `secondPassNotes` item into `sources`, `conflictsBetweenSources` or `alsoWorthKnowing` (note 11 lists sources to add), and reopen every URL.
2. Open the wiki board page. Take the FPGA part number, every Parameters row the page will use, the "Attention" notes, the download links, and whether the pictures show the header pins fitted or loose (this decides `male-down` or `holes`).
3. Open every example page the board page links. From the LED page take the Gowin IDE device (20K `GW2AR-18C`; the 9K's `GW1NR-9C` is in its `.cst` header), the "Use DONE as regular IO" setting (9K), SRAM versus flash programming (20K), and the level that lights an LED.
4. Download the pinout image from the `zh` path; convert WebP to PNG if your viewer cannot open it. In a scratch table write one row per header position from pin 1: label, FPGA pin, IO name, on-board function, bank colour. Copy the legend word for word.
5. List each numbered folder: `curl -s 'https://dl.sipeed.com/fileList/TANG/Nano%209K/2_Schematic/'` (20K: `Nano_20K`, then its `v39xx` subfolders). Note each file's name, `last_update` and PCB number. Download the schematic, iBOM, drawing, STEP and datasheet for the revision modelled, and the Gowin datasheet in folder 6.
6. Read the schematic: pull the net labels with pypdf and render each sheet with pymupdf to see where they sit. On J5 and J6 read the net at every position. The net name carries the FPGA pin and, on the 9K, the bank voltage (`PIN86_IOT8A_BL_PWM_1V8`).
7. Compare the step 4 table with step 6, position by position. At a disagreement the page follows the schematic, and the position gets the Careful sentence from the decisions (with its two pin numbers), a watch-out and a conflict entry. For the 20K also read the printed numbers in the iBOM's bottom silkscreen and page 2 of the `-Assembly.pdf`.
8. Read the schematic's power sheet: which regulator feeds each VCCO bank. Record the bank and voltage of every header pin, with the schematic as source.
9. Read the revision table on schematic page 1 and, for the 20K, `readme.txt` and both `Schematic_Update_Note.txt` files. Record what each revision changed. Where Sipeed does not say (9K 3674), write that.
10. Clone the example repo into scratch: `git clone --depth 1 --filter=blob:none --no-checkout https://github.com/sipeed/TangNano-9K-example` (or `-20K-`). List the constraint files with `git ls-tree -r -l HEAD | grep '\.cst$'` and read each with `git show HEAD:<path>`. Record every `IO_LOC` and `IO_PORT` line with its file and line number. These give each pin's `code` and the pins each part uses.
11. For an on-board part that no `.cst` uses, record the schematic net as the fact and flag it in the README (see Questions for the coordinator).
12. Limits: board values from the Sipeed datasheet; absolute maximum and recommended VCCO from Gowin DS117 or DS226 Table 4-1, read from the rendered page. Where neither gives a value a beginner will ask for, write "Not specified by Sipeed".
13. Parts: take each visible part's designator, value and footprint from the iBOM and confirm it on the schematic. Check that a chip datasheet in folder 6 is for the package fitted.
14. Licences: record the datasheet footer, the `sipeed_wiki` `LICENSE`, the missing `LICENSE` in the example repo and the Gowin line in the `.cst` headers.
15. Conflicts pass: pinout against schematic, datasheet against wiki, iBOM against drawing, file name against the title inside the file, old revision against new, and (20K) LiteX against Sipeed. Each entry names both sources. `research.json` is now complete.

Geometry:

16. Decode the iBOM of the revision modelled (see Geometry) and check the title and date inside it. Write `ref,x,y,w,h,layer` rows in the iBOM's own frame, measured from the top-left corner of `edges_bbox`.
17. Run `tools/positions/table.py <board>.csv --board <edges_bbox width> <edges_bbox height> --top <edge where J1 sits>`. For the 9K that is `--top left`.
18. Rasterise the dimension drawing and read outline, row spacing, pitch and hole sizes. Compare with the iBOM and record every difference as a conflict.
19. Extract the STEP in scratch and run `tools/positions/step.py <file>.step --top <edge where the USB-C socket sits>`. Take each part's height from it; label any other height an estimate.
20. After `npm run board:validate -- <id> --dir wip/boards/<id>`, compare the positions with the anchors under Geometry and do the mirror check against the pinout image: pin 1 of J5 and J6, and the USB-C socket.

## Geometry

### `tang-nano-9k`

- **Positions:** `Tang_nano_9K_3674-ibom.html` in `fileList/TANG/Nano%209K/3_Bit_number_map/`. HTML holding LZString-compressed base64 JSON: `edges_bbox`, `footprints` (each with `bbox.pos`, `angle`, `layer`, `pads`), `bom.both` mapping designators to footprint indices, no nets. Sheet coordinates, y down.
- **Tool:** no tool reads an iBOM. Decode it with a script in scratch, then `tools/positions/table.py tang-nano-9k-3674.csv --board <edges_bbox size> --top left` (J1, the USB-C socket, is at the low-x end).
- **What 3672 may supply:** decode `Tang_Nano_9K_3672_ibom.html` the same way and compare designators, values and positions with 3674. Per the decision, the 3672 drawing and STEP give heights, and anything else only for parts this comparison shows unchanged.
- **Cross-check:** `Tang_Nano_9K_3672_size.pdf` (vector, rasterise) or `tools/positions/dxf.py Tang_Nano_9K_3672_size.dxf --top <USB end>`. It gives 70.0 x 26.0, pitch 2.54, header holes 1.0 mm, rows 22.8169 apart, mounting holes 2.2 mm and 20.8 apart.
- **Holes:** H1 and H2 are iBOM footprints at the HDMI end. Positions from the 3674 iBOM; diameter 2.2 mm from the 3672 drawing if the comparison shows them unchanged.
- **Heights:** `Tang_Nano_9K_3672_step.rar` in `5_3D_file`. Extract, then `step.py`.
- **Trips a script:** a footprint's position is its anchor, not its body centre (a `Conn_01x24` anchor is pin 1; USB-C is off centre), so take centres from the pad extents. iBOM sizes include pads. J5, J6 and J3 (the TF slot) are on the bottom layer: J3 gets `face: "bottom"`; the header rows are written like the worked example's headers, without `face`.
- **Anchors** (from the outline centre, iBOM axes, y down): outline 70.0 x 26.0 (iBOM 70.09 x 26.07); J5 and J6 pin 1 at x -32.49, rows at y +11.41 and -11.45 (22.86 apart); U5, the FPGA, at (-8.16, +0.36). With `--top left` the x values keep their sign.

### `tang-nano-20k`

- **Positions:** `Tang_Nano_20K_3921_ibom.html` in `fileList/TANG/Nano_20K/3_Bit_number_map/v3921/` (title `Tang_Nano_20K_3921`, dated 2023-03-27, 231 footprints). Same format, decode and `table.py` call as the 9K, with `--top` the edge where J1 sits. Sipeed publishes no v3923 iBOM: `v3923/Tang_Nano_20K_3920_ibom.html` is a v3920 file (title `Tang_Nano_20K_3920`, 2023-02-24, 230 footprints).
- **Drawing:** `Tang_Nano_20K_3921_Demension.pdf` (Sipeed's spelling) in `4_Dimensional_drawing/v3921/`. Vector only, no selectable text: rasterise and read 54.04, 22.55, 20.32 between rows, 2.54 pitch, and the JTAG test point callouts. Read it by hand into the cross-check.
- **Heights:** `5_3D_file/v3921/`; there is none for v3923. The map does not record the file format; list the folder. Then `step.py`.
- **Printed labels:** the iBOM's bottom silkscreen and `Tang_Nano_20K_3921-Assembly.pdf` page 2. Never the wiki renders `tang_nano_20k_3920_top.png` and `_bot.png`.
- **Anchors:** outline 54.04 x 22.55 (wiki, datasheet V1.3 p.8, drawing); J5 pads at iBOM y = 88.22 and J6 at y = 108.54 (20.32 apart, pitch 2.54); SW4, the UPDATE button, at iBOM x = 164.7 beside the HDMI socket J3.

## Shapes these boards need

| Part on the board (map's kind) | Shape | Header style |
|---|---|---|
| FPGA: 9K U5 GW1NR-9 QN88; 20K IC1 GW2AR-18 QN88 (`qfn-chip`) | `chip` | |
| Debugger: 9K U30 BL702C QFN32; 20K U5 BL616C QFN40 (`qfn-chip`) | `chip` | |
| 20K clock generator U12 MS5351M; audio amplifier IC3 MAX98357AEWL+T | `chip` (`chip-soic` if the iBOM footprint has legs on two sides) | |
| SPI flash: 9K U3 P25Q32U; 20K U2 (`spi-flash-son8`) | `chip` for USON or WSON, `chip-soic` for SOP-8, by the iBOM footprint name | |
| Regulators: 9K U24 ME6211C12; 20K U4, U11 ME6211C33 (`sot23-5-regulator`) | `chip-soic` (20K: confirm the footprint is SOT-23-5) | |
| Other power chips: 9K U11 LP3320, U23 TMI7003C; 20K U6 LP3320, U9, U10 MT3520B (`qfn-chip`) | `chip` (20K: by footprint), only if a part text or watch-out needs them | |
| 27 MHz oscillator (9K U16, 20K U3); 20K crystals Y1 25 MHz, Y2 40 MHz (`crystal-can-smd`) | `crystal-smd` | |
| USB-C socket J1 (`usb-c-socket`) | `usb-c` | |
| HDMI socket: 9K J7, 20K J3 (`hdmi-socket`) | `hdmi` | |
| 40-pin RGB LCD connector (9K J4, 20K J2) and 9K 8-pin SPI LCD connector P2 (`fpc-display-connector`) | `fpc` | |
| microSD slot: 9K J3 on the bottom, 20K J7 (`microsd-slot`) | `microsd` (`face: "bottom"` where the iBOM layer says so) | |
| User buttons S1, S2; 20K UPDATE button SW4 (`tactile-button-smd`) | `button` | |
| Six LEDs (`led-smd`) | `led` | |
| 20K RGB LED U1 WS2812B-2020 | `led-rgb` | |
| 20K speaker connector J4 (`Conn_01x02_Male`) | `box`: a 2-pin speaker connector; `jst` only if the iBOM footprint is a JST socket | |
| 20K JTAG test points (dimension drawing) | `pad` | |
| Header rows J5, J6: 9K 1x24, 20K 1x20 (`male-pin-header-strip`) | not a shape | `male-down` if the product page shows pins fitted, `holes` if loose |
| 9K mounting holes H1, H2 (`mounting-hole`) | not a shape: board `holes` `{ x, z, d }` | |

## Pitfalls

1. **Sipeed's pinout, schematic and silkscreen disagree.** On the 20K the schematics (3920, 3921, 3923) and pinout put FPGA pin 25 at J6 position 10; the v3921 iBOM silkscreen, the Assembly PDFs and the datasheet V1.3 photo print 26 there. No document settles it; apply the decision.
2. **Bank voltage is per bank.** The 9K's bank 3 runs at 1.8 V while the rest of its header is 3.3 V. The schematic's `_1V8` net suffix and power sheet show it; the pinout legend agrees.
3. **The LiteX platform file is not Sipeed.** It differs on J5/J6 position 3, pins 25/26, HDMI DDC (52/53) and declares LVCMOS18 for pins 25/26. Sipeed's schematic and `.cst` files are the truth; LiteX goes only in conflicts.
4. **Old pictures print wrong numbers.** The 20K wiki renders (`..._3920_top.png`, `_bot.png`) show v3920 silkscreen and datasheet V1.1 an old pin order; the schematic contradicts both. The 3921 revision table says "Fix some Silkscreen issuses".
5. **A file name can name the wrong revision.** `3_Bit_number_map/v3923/` holds a v3920 iBOM. Check the title and date inside every iBOM and title block.
6. **Drawings and 3D files lag the board.** The 9K's drawing, STEP and designator drawings exist only for 3672; the 20K has no v3923 STEP or iBOM. The `fileList` JSON shows what exists.
7. **`dl.sipeed.com/shareURL/...` is an empty JavaScript page.** Use `dl.sipeed.com/fileList/...` for listings and files.
8. **Wiki pages copy text from other boards.** The 20K LED page says "Primer 20K" and links the Primer 20K schematic folder; the 9K datasheet V1.0 "Plugging" note mentions a camera the board lacks. The board's own schematic is the truth.
9. **"Free IO" counts mislead.** The 20K datasheet says "34 free IOs", but the schematic's J5/J6 nets show most header pins wired to on-board parts. Trust the schematic nets and the `.cst` files.
10. **Schematic labels change between issues.** Both 20K schematics were reissued on 2026-10-28 with corrected labels; the 9K 3672 schematic labels two nets PIN87. Download again and read the update notes.
11. **PDF text is not enough.** DS226 text extraction scrambles table columns and the 20K drawing has no text. Render the pages and read them.
12. **Part numbers are spelled several ways.** 20K: `GW2AR-LV18QN88C8/I7` on the wiki and in `.cst`, `GW2AR-LV18-QN88C8/I7` on the schematic and iBOM, `GA2AR-LV18` in an image caption. README's part-number rule decides which the page shows; record the others as a conflict.
13. **The GitHub REST API is rate-limited here.** Use the blob-less clone in step 10 or `raw.githubusercontent.com`; a `github.com/.../blob/...` page may return 503, so retry.
14. **The IDE device needs the "C" version.** The 9K's `.cst` header names `GW1NR-9C` and the 20K LED page names `GW2AR-18C`; a project with another device does not match the board.

## Per-board notes

### `tang-nano-20k`

Full sources, facts and conflicts: the `tang-nano-20k` entry of `research/board-sources.json`, including its `secondPassNotes`.

Watch-outs and Careful warnings:
- Header I/O is 3.3 V and not 5 V tolerant, and J5 pin 1 is 5V beside I/O pins. DS226 Table 4-1: "I/O Voltage Applied -0.5V 3.75V"; datasheet V1.3 p.9 warns of permanent damage.
- J6 positions 10 and 11 (FPGA 25 and 26): the decision's Careful sentence and watch-out. Schematic 3921 against the v3921 silkscreen.
- Most header pins are wired to parts: header nets include `PIN15_SYS_LED0`, `PIN85_SDIO_D1`, `PIN80_SDIO_D2`, `PIN56_I2S_BCLK`, `PIN51_PA_SD/EN`, `PIN79_WS2812`, `PIN53_EDID_CLK`, `PIN27_LCD_B7` (schematic 3921 sheet 2). Pins 75, 76 and 86 also run to the BL616.
- The entry says only 71 to 74 appear free in v3921, yet their nets are `PIN71_HSPI_DIN0` to `PIN74_HSPI_DIN3` and datasheet V1.3 p.7 labels them HSPI. Trace them on the schematic before calling them free.
- Keys S1 and S2 are pins 88 and 87, which are also MODE0 and MODE1 (nets `PIN88_MODE0_KEY1`, `PIN87_MODE1_KEY2`); pulled down, high when pressed (schematic 3921, `hdmi.cst`).
- LEDs light when driven low (wiki "Low voltage level enable"). HDMI and the 40-pin LCD share pins 33 to 40, with HPD on 26 and CEC on 25 (schematic 3921 sheet 7).
- UART to the BL616 is 69 (TX) and 70 (RX); the FPGA cannot be programmed while the serial port is open (`uart/src/top.cst`, example repo `README.md`). A design in SRAM is lost at power-off (wiki LED page).
- The WS2812 and MAX98357A run from +5V; their signal pins are still 3.3 V I/O (schematic 3921 sheets 3 and 4). The UPDATE button SW4 is the BL616's boot button, not a user key (update-debugger page).

Revisions and conflicts: v3850, v3920, v3921/v3922 and v3923 exist; v3922 corrected a bottom silkscreen label without naming it (`readme.txt`). The entry records 11 conflicts: MS5351 three clocks (wiki, schematic) against two (datasheet V1.3); part-number spelling; the LED page describing the Primer 20K; LiteX header order and I/O standard; pins 41 and 42 coloured BANK5 on the pinout but BANK4 on the schematic (both 3.3 V); ball names of pins 30 and 31; flash part named only on 3923; "CODEC" (datasheet) against an amplifier only (schematic); net names 3921 against 3923; and the 3920 iBOM in the v3923 folder. Sipeed's folder holds the MAX98357AETE+T datasheet while the board fits MAX98357AEWL+T.

Difficulty: the entry gives no rating. Sources and facts are already twice checked; the work left is reopening them, the header table and the iBOM decode. Blocked only by the revision question below; pins 25 and 26 are handled by the decision.

### `tang-nano-9k`

Full sources: the Sipeed Tang Nano 9K entry in `research/scouting/strong-makers-b.json`.

Watch-outs and Careful warnings:
- Bank 3 runs at 1.8 V: FPGA pins 79 to 88 on the header, the LEDs and both buttons are on `VCCO3_1V8`; constraints there use LVCMOS18 (schematic 3674 `_1V8` nets; pinout legend "BANK3, VIO=1.8V"). The other header pins are 3.3 V.
- The header carries a 5V pin next to I/O that is not 5 V tolerant: VCCO absolute maximum 3.75 V (DS117 Table 4-1); datasheet V1.0 warns not to exceed the schematic voltages.
- Pins 68 to 75 are also the HDMI lines, pulled to 3.3 V through 49.9 Ω and AC-coupled with 100 nF (wiki "Attention", `nano_9k_hdmi_io.png`), so they are not free I/O.
- Avoid the JTAG, MODE0/MODE1 (88, 87) and DONE pins (wiki "Attention"). Pin 4, button S2, is also JTAG_SEL (net `PIN4_IOL5A_JTAG_SEL_S2_1V8`).
- Without "Use DONE as regular IO" place-and-route fails with PR2017 (LED example page). The IDE device is `GW1NR-9C` (`.cst` header).
- LEDs are active low (LED example code). On-board pins from `.cst`: clock 52, LEDs 10, 11, 13, 14, 15, 16, reset 4 (`9K_LED_project.cst`); UART 17 (TX) and 18 (RX) to the BL702, LVCMOS33, reset 3 (`uart/src/top.cst`); HDMI 68 to 75 (`hdmi.cst`).

Revisions and conflicts: 3672 and 3674 carry the same revision table (6200 2021/9, 6201 2022/6/11 S1/S2 silkscreen fix, 6202 2022/10/23 pin-name fix); Sipeed does not say what 3674 changed. Row spacing 22.8169 (3672 drawing) against 22.86 (3674 iBOM); outline 70.0 x 26.0 against 70.09 x 26.07 (iBOM, line width included); the 3672 schematic's duplicate PIN87 label. The datasheet V1.0 "Plugging" camera text is copied and describes no part.

Difficulty: medium (map). Positions need the iBOM decode and a 3672/3674 comparison, and bank 3 at 1.8 V needs per-pin care. Not blocked; the position-by-position check of the header against the schematic, which scouting left undone, is step 7.

## Questions for the coordinator, with answers

1. **Which 20K revision is modelled?** The Boards table says "the revision the research file names", but the entry names several: its facts cite schematic 3921 (covering v3921 and v3922), schematic 3923 is the newest board, and the iBOM, drawing and STEP exist only for v3921. If v3923 is modelled, may its positions and heights come from the v3921 files, as the 9K uses 3672 files?
2. **No iBOM reader, no tools yet.** `tools/positions/` is not in the repository, and none of the listed tools reads an iBOM. This recipe has builders decode the iBOM into a `table.py` CSV, but README does not say whether `table.py` takes y up or y down (the iBOM is y down). Confirm, or add an iBOM reader.
3. **9K board size.** The decisions take positions from the 3674 iBOM but do not cover the outline: 70.0 x 26.0 (datasheet V1.0, 3672 drawing) or 70.09 x 26.07 (3674 iBOM edges, line width included)?
4. **Parts no `.cst` uses.** The decisions name Sipeed's `.cst` files as the source for which pin drives which part. The scouted `.cst` files do not cover the 20K's microSD (80 to 85), BL616 SPI link (75, 76, 86), MS5351 clocks (10, 11, 13) or EDID (52, 53), nor the 9K's TF slot. May the schematic net names be the source for those?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Model v3921: every geometry file and most facts belong to it. `variant` says v3921, and what
   v3922 and v3923 change goes into `modelNote` and "Where sources disagree".
2. Plan 1b adds `tools/positions/ibom.py`, which reads the interactive BOM page directly, so no CSV
   is typed. Use it with `--top` naming the edge as the iBOM shows the board on screen.
3. 70.0 by 26.0 mm: the iBOM's box includes the edge line's width.
4. Yes: where no example constraint file uses a part, the schematic's net names are the source.
