# Recipe: Seeed Studio XIAO

Read `docs/recipes/README.md` first, then `docs/recipes/espressif.md` for the ESP32 chip facts
(strapping pins, analog limits, USB pins). Research map: the XIAO entries and the Seeed parts of
`research/scouting/strong-makers-b.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `xiao-esp32c3` | Seeed Studio XIAO ESP32C3 | Board v1.3 | Pilot. |
| `xiao-esp32s3` | Seeed Studio XIAO ESP32S3 | The standard board (not Sense, not Plus), board V1.5, sold without pins | |

## Decisions already made

- **As sold:** both boards are modelled without pins: the two edge rows are `castellated`. The
  pre-soldered versions are aliases and one sentence in `modelNote`. On the ESP32S3 the
  board-to-board connector is fitted only on the pre-soldered version: leave it out.
- **Number used in code:** the GPIO number, as typed in the Arduino core for ESP32. The printed
  name (`D0`) is `printed`. The core's `D0` constants map to GPIOs: record that mapping in the
  pin's `functions`.
- **Top of the flat drawing:** the USB end, as in Seeed's pin map pictures. The two KiCad files
  are turned 90 degrees to each other, so the `--top` value differs per board (see Geometry).
- **Underside pads:** the battery pads are a header with style `smt-pad`, `face: "bottom"`
  (BAT+ and BAT-). The JTAG test pads are left out (README: what counts as a header pin);
  a watch-out names the pins they share.
- **Heights:** Seeed's own 3D model files count as a primary source for part heights, and the
  datasheet's 5.0 mm overall height is the check.
- **Licence:** Seeed's KiCad files are CC BY-SA 4.0. The README credits Seeed and names the
  licence.

## Where each kind of fact comes from

Board page: `https://wiki.seeedstudio.com/<Board_Getting_Started>/`, static Docusaurus HTML (source in
`github.com/Seeed-Studio/wiki-documents`). Every Seeed file is under `https://files.seeedstudio.com/wiki/`
in a folder that differs per board: take each link from the page's Resources section, never build
it. File names end in a version and a `YYMMDD` date (`_260116` is 2026-01-16). Code:
`https://raw.githubusercontent.com/espressif/arduino-esp32/master/variants/XIAO_ESP32C3/pins_arduino.h`
(`XIAO_ESP32S3` for the S3).

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, chip, size, supply and charge figures | Wiki Specification table | HTML table | S3: the Seeed datasheet too. |
| Pin names, chip GPIO and alternate functions per pin | Wiki "Pin Map" table | HTML table: XIAO Pin, Function, Chip Pin, Alternate Functions, Description | Cross-check with the pinout `.xlsx` and the schematic. |
| Which edge pad carries which pin, and in what order | `.kicad_pcb` pads of J1/J2 (C3) or U9 (S3); the `.kicad_sch` | KiCad 9 S-expression text: each pad's net name | Wiki pin map picture for the mirror check. |
| Code numbers, default I2C, SPI and UART pins, LED, touch | `pins_arduino.h` (above) | C header, `static const` lines | Beats the wiki for numbers (README rule 3). |
| ADC channel, touch, JTAG and strapping per GPIO | Espressif chip datasheet, used as `espressif.md` says | PDF | The Pin Map's Alternate Functions column is a cross-check. |
| Board warnings | Wiki Hardware overview, Strapping Pins and Battery Usage; S3 datasheet ch. 3.5 and 6 | HTML / PDF | |
| Board limits | C3: wiki Specification table. S3: Seeed datasheet Tables 6-1 to 6-3 and 6.3.1 | HTML / PDF | Seeed publishes no limits table for the C3. |
| Chip limits | Espressif ESP32-C3 datasheet; ESP32-S3 datasheet (Seeed's copy) | PDF | |
| Part numbers and the pins each part uses | KiCad `Value` property, then the schematic PDF | KiCad text; PDF, text extractable | The schematic wins where `Value` is blank. |
| Outline, thickness, edge pads, part and underside-pad positions | `.kicad_pcb` in the KiCad ("SCH&PCB") zip | `Edge.Cuts`, `general/thickness`, footprint `at`, `B.Cu` footprints; KiCad y points down | S3: check against datasheet ch. 7, Tables 7-1 and 7-3. |
| Part heights | S3: STEP in the 3D model zip. Both: footprint names that encode W x D x H | STEP; text | The C3 model is on GrabCAD only (question 1). |
| Revisions and dates | Revision table on the schematic's "01 Descriptions" sheet | PDF / KiCad | |
| Licence | "CC BY-SA 4.0" on every KiCad schematic sheet; S3 datasheet copyright page | Text | The datasheet is "All rights reserved". |
| Cross-check only | Pinout `.xlsx`, DXF files, shop page | XLSX / DXF / HTML | Differences are conflicts, not facts. |

## Steps

For one board, in `boards/<id>/`. Each download goes into its own new empty directory in your scratch
directory. Fill `research.json` as you go; write `board.json` only after step 13.

1. Open the board's wiki page (Per-board notes), save its raw HTML and list every file link with
   `grep -o 'https://files.seeedstudio.com[^"]*' page.html | sort -u`. Record schematic PDF, KiCad zip,
   pinout `.xlsx`, DXF, 3D model and (S3) datasheet as `sources`; check them against the map's.
2. Download each with `curl -L -o <name> '<url>'`, quoting the URL (S3 names hold `%20` and `&`).
   Read `pins_arduino.h` from `raw.githubusercontent.com`, not the GitHub REST API (Pitfall 13).
3. `unzip -l` the KiCad zip. Write down three versions: the file name's, the project's and the
   schematic title block's. Each difference is a conflict.
4. Schematic, sheet "01 Descriptions": copy the revision table (version, date, change) into `facts`
   in date order, not print order. Licence facts: the "CC BY-SA 4.0" text, the S3 datasheet
   copyright page, and whatever the 3D model zip says (the map records nothing for it).
5. Wiki Specification table: one fact per figure the page uses (chip, size, 3V3 output current,
   charge current, VIN and battery voltage).
6. Wiki Pin Map: one research row per edge pin. `printed` is the XIAO Pin (`D0`); `name` is
   question 4. Quote Function, Chip Pin and Alternate Functions.
7. In the `.kicad_pcb` text, read the net of every pad of J1/J2 (C3) or U9 (S3): that fixes each
   pin's edge and order, pad 1 first. Check it against the `.xlsx` and the wiki pin map picture.
8. `pins_arduino.h`: `code` is the GPIO number, and the core's constant ("D0 = GPIO2") goes in
   `functions`. Default `buses` from `SDA`, `SCL`, `TX`, `RX`, `SCK`, `MISO`, `MOSI`, `SS`; `analog-in`
   from the `A` constants; on the S3 also `LED_BUILTIN` and `T1`-`T9`. Check against the map's list.
9. ADC channel, touch, JTAG and strapping per GPIO from the Espressif datasheet, as `espressif.md` does.
10. Warnings: wiki Strapping Pins, Battery Usage and Hardware overview; on the S3 also datasheet
    sections 3.5 and 6. Each watch-out in Per-board notes becomes a fact with its quote.
11. Limits. S3: datasheet Tables 6-1 to 6-3 and 6.3.1, Espressif's ESP32-S3 datasheet for the chip.
    C3: wiki Specification table, Espressif's ESP32-C3 datasheet, else "Not specified by Seeed".
12. Parts: `grep -E '\(property "(Reference|Value)"' <file>.kicad_pcb` lists every footprint. Match
    each Shapes-table part to its schematic part number; where `Value` is blank, the schematic decides.
13. Conflicts pass: wiki size against `Edge.Cuts`; the versions from step 3; DXF and STEP against
    the KiCad file; wiki against schematic and `pins_arduino.h`. The research file is complete when
    every edge pin, BAT+, BAT-, limit row and part has a quoted fact and each conflict in Per-board
    notes is entered.
14. Unzip the `.kicad_pcb`, run `tools/positions/kicad.py <file>.kicad_pcb --top <value>` with the
    value from Geometry, and check the three anchors there.
15. Headers: two `castellated` headers of 7 at 2.54 mm, `origin` at pad 1, from the pad centres,
    not the footprint anchor (question 3). BAT+ and BAT-: one `smt-pad` header, `face: "bottom"`,
    from their `B.Cu` pads. Leave out the JTAG test pads and, on the S3, J3.
16. Part sizes: for the USB-C socket and any off-centre anchor, use pad, courtyard or silkscreen
    extents. Heights as Geometry gives them; label every other value an estimate.
17. Render, and do the mirror check against the wiki pin map picture, USB end at the top.

## Geometry

Both boards: `kicad.py` on Seeed's `.kicad_pcb` (KiCad 9), 1.6 mm thick (`general/thickness`). `--top`
names the edge as KiCad draws the file, y down (question 2). Anchors are the map's KiCad numbers, mm
from the outline centre, with the site values the tool must print; if it differs, stop and report.

### `xiao-esp32c3`

- **Positions from:** the `.kicad_pcb` in `XIAO_ESP32C3_v1.3_KiCad_260116.zip`, linked from the
  wiki's Resources (`https://files.seeedstudio.com/wiki/XIAO_WiFi/Resources/`).
- **Tool:** `tools/positions/kicad.py <file>.kicad_pcb --top right`. The long axis runs along x and
  USB0 is at +x. Site x is minus KiCad x; site z is minus KiCad y.
- **Heights:** footprint names give U.FL 1.0 mm (`U-FL3P-SMD-2.6X2.6X1.0MM`), the 40 MHz crystal
  2.0 x 1.6 x 0.5 and the 32.768 kHz crystal 1.6 x 1.0 x 0.5. The rest: question 1.
- **Trips a script:** USB0's anchor is not its centre: the body runs from it to the +x edge
  (silkscreen 7.35 x 9.00). J1/J2 are `H7-HALF-HOLE-2.54` strips: use pads. BAT0, GND0 and TP1-TP6 are `B.Cu`
  footprints; confirm by net that BAT0 and GND0 are BAT+ and BAT-. U1's `Value` is blank.
  `XIAO-ESP32C3-DXF.zip` is silkscreen and mask with no dimension text: not for `dxf.py`.
- **Anchors:** outline 20.955 x 17.780 mm (site x by z). Edge rows at KiCad y = ±7.62, 15.24 mm
  apart: site z = ±7.62. U4 ESP32-C3FH4 anchor at KiCad (-0.69, +2.39): site x +0.69, z -2.39.

### `xiao-esp32s3`

- **Positions from:** `XIAO ESP32S3_V1.5.kicad_pcb` in `202003751_XIAO ESP32S3_v1.4_SCH&PCB_260226.zip`
  (wiki Resources, `https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32S3/new-res/`). Check
  against the Seeed datasheet ch. 7, Tables 7-1 and 7-3.
- **Tool:** `tools/positions/kicad.py "XIAO ESP32S3_V1.5.kicad_pcb" --top up`. The long axis runs
  along y, turned 90 degrees from the C3, and USB0 is at -y. Site x is KiCad y; site z is minus
  KiCad x. The shield can has no footprint: unzip `seeed-studio-xiao-esp32s3-3d_model.zip` and run
  `tools/positions/step.py "XIAO-ESP32S3 v2.step" --top <edge>`, once to find the USB-C solid and
  again with the edge that puts it at -x. The solid `Shield` gives the can's centre, size, height.
- **Heights:** from that STEP (decision). Footprint names give U.FL 2.6 x 2.6 x 1.0, buttons 2.6 x 1.6 x
  0.53 (`SW4-SMD-2.8-2.6X1.6X0.53MM`), crystal 1.6 x 1.2 x 0.35. Check: 1.6 mm board plus tallest part is at most 5.0 mm (Table 7-1).
- **Trips a script:** U9 `XIAO-14P-Add-On` is one footprint holding both edge rows and the header
  holes behind them: split its edge pads into two headers and ignore the holes (Pitfall 7). J3,
  the B2B connector, is in the file and not marked DNP: drop it. The STEP is from 2023 and
  labelled Sense: use only solids that match a V1.5 footprint. Quote the file names (spaces, `&`).
- **Anchors:** outline 17.780 x 21.135 mm in the file (site x 21.135, z 17.780). Edge pins sit on the header-hole rows, 15.24 mm
  apart (Table 7-3 header-hole spacing; coordinator ruling 2026-11-25: the 15.20 mm pad-row figure is the pad centre, the pin is drawn at the hole). U1 ESP32-S3R8 anchor at KiCad (+1.52, +1.62): site x +1.62, z -1.52.

## Shapes these boards need

The research map's kind is in brackets.

| Part on the board | Shape | Header style |
|---|---|---|
| C3 U4 ESP32-C3FH4, QFN32 5 x 5 (`qfn-chip`) | `chip` | |
| S3 U1 ESP32-S3R8 under its shield (`rf-shield-can`) | `can`, from the STEP solid `Shield` | |
| S3 U5 GD25Q64 flash, USON8 4 x 3 (`spi-flash-son8`) | `chip` | |
| C3 U2 TLV75733PDBVR regulator, SOT-25 (`sot23-5-regulator`) | `chip-soic` | |
| S3 U3 SGM6029 buck regulator (`qfn-chip`) | `chip` | |
| Chargers: C3 U1 ETA4054, SOT-25 (`sot23-5-regulator`); S3 U4 SGM40567, WLCSP (`qfn-chip`) | `chip-soic` (C3), `chip` (S3); left out unless a watch-out names them | |
| USB-C socket UBF31-0171 (`usb-c-socket`) | `usb-c`, `rot` 180; `overhang: true` only if its extent passes the outline | |
| U.FL connector, C3 ANT0, S3 ANT1 (`u-fl-antenna-connector`) | `ufl` | |
| Boot and reset buttons, C3 BOOT0/RST0, S3 K1/K2 (`tactile-button-smd`) | `button` | |
| Crystals, C3 X4 and X2, S3 X1 (`crystal-can-smd`) | `crystal-smd` | |
| LEDs: C3 CHG0; S3 D3 (user) and CHG0 (`led-smd`) | `led` | |
| Edge rows, 2 x 7 at 2.54 mm (`castellated-edge-pads`) | header | `castellated` |
| BAT+ and BAT- underside pads (`bottom-test-pads`) | header, `face: "bottom"` | `smt-pad` |
| JTAG test pads (`bottom-test-pads`); S3 J3 B2B connector (`b2b-connector`) | Left out (decisions) | |

## Pitfalls

1. **D numbers are not GPIO numbers.** D6/D7 are GPIO21/20 on the C3 and GPIO43/44 on the S3;
   `code` is the GPIO. Truth: `pins_arduino.h`.
2. **One `--top` for both boards.** The C3 file runs along x, the S3 file along y; reusing a value
   turns a board sideways. Truth: USB0 in each `.kicad_pcb`, then the wiki pin map picture.
3. **Versions in file names.** The S3 zip named v1.4 holds project `XIAO ESP32S3 Sense_v1.5`, title
   block V1.3; the C3 KiCad is v1.3, its dimensioning DXF v1.2. Truth: "01 Descriptions" table.
4. **Unfitted parts in the file.** S3 J3 is not marked DNP; the datasheet (5.14.2) fits it on the Pre-Soldered SKU only.
5. **Wiki prose against the schematic.** The S3 wiki says "On-chip 8MB PSRAM & 8MB Flash"; the
   schematic and PCB show an external GD25Q64. Truth: the schematic.
6. **Anchors are not centres.** USB-C and half-hole strip anchors sit off the body. Truth: the
   footprint's pads, courtyard or silkscreen in the `.kicad_pcb`.
7. **S3 holes behind the castellations.** They are 15.24 mm apart (inner five) and 15.4414 mm (end
   positions); the pads are 15.20 mm. Truth: datasheet Table 7-3 and the U9 pads.
8. **Borrowing across boards.** The Seeed datasheet covers the S3 series only. C3 limits come from
   the wiki and Espressif's ESP32-C3 datasheet, or are "Not specified by Seeed".
9. **Rounded sizes.** Wiki 21 x 17.8 mm (C3) and datasheet 21.0 mm (S3) against `Edge.Cuts` 20.955 x 17.780 and 21.135. Truth: `Edge.Cuts`; the rounded value is a conflict.
10. **Heights.** KiCad files carry none. Footprint names encode W x D x H; the S3 STEP has the rest.
11. **Cut-off links.** A text conversion of the wiki drops Resources links: grep the raw HTML. The
    C3 wiki's lower-case shop link returns 404; the capitalised URL works.
12. **DXF files.** `XIAO-ESP32C3-DXF.zip` is Gerber-derived silkscreen and mask, no dimensions; the
    dimensioning DXFs are older (C3 v1.2, S3 v1.1). Cross-check only.
13. **GitHub API.** Rate-limited here: use `raw.githubusercontent.com` or a `--filter=blob:none` clone.
14. **Wiki misprint.** The C3 wiki writes "GP105" for GPIO5 (D3). The number follows `pins_arduino.h`.

## Per-board notes

### `xiao-esp32c3`

Full source list: `boards[3]` ("Seeed Studio XIAO ESP32C3") in the research map. Wiki page:
`https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/`.

Watch-outs and Careful warnings:
- D0, D8 and D9 (GPIO2, 8, 9) are strapping pins (wiki Strapping Pins). D9 is also the BOOT button
  ("Boot | GPIO9", wiki Pin Map); D8 and D9 are the default SCK and MISO (variant).
- D3 is GPIO5 on ADC2, which "may become inoperative due to false sampling signals" (wiki). The
  variant defines no `A3`: a conflict with the wiki's A3.
- `SS` is 20, the same pin as RX on D7 (variant).
- D4 and D5 (GPIO6, 7), the default SDA and SCL, are also JTAG MTCK and MTDO (map). Read the nets of
  all six TP pads for the other JTAG pins; report a TP pad that is not JTAG before leaving it out.
- The radio needs an antenna on the U.FL socket; there is no PCB antenna (wiki).
- Signal pins are 3.3 V; absolute maximum from Espressif's ESP32-C3 datasheet. No user LED: the
  only LED is CHG0, the charge LED (KiCad file).

Revisions and conflicts:
- KiCad and schematic v1.3 (2026-01-15) against the "Bottom Pad Data" DXF v1.2; the wiki says the pin-out is unchanged.
- Revision table out of order: 1.0 2021-01-11, then 2022-05-27, 2022-06-29, 2024-02-26, 2024-08-06;
  changes include U4 310011516 to 310011777, crystal and capacitor values, "Change U1 to ETA4054".
- Shop page `https://www.seeedstudio.com/Seeed-XIAO-ESP32C3-p-5431.html`; GrabCAD model: 403.

Difficulty: small: one KiCad file a tool reads, already along x, no shield, no SKU choice. No blockers in the map; question 1 decides the heights.

### `xiao-esp32s3`

Full source list: `boards[4]` ("Seeed Studio XIAO ESP32S3") in the research map. Wiki page:
`https://wiki.seeedstudio.com/xiao_esp32s3_getting_started/`. Datasheet (107 pages, 29.7 MB):
`https://files.seeedstudio.com/wiki/XIAO/Seeed_Studio_XIAO_ESP32-S3_Series_Datasheet-26.11.3.pdf`.

Watch-outs and Careful warnings:
- Signal pins are not 5 V tolerant: absolute maximum 3.6 V (datasheet Table 6-1).
- BAT+ has no reverse-polarity protection (datasheet 6.1).
- On battery the 5V pin is dead, and no GPIO measures the battery voltage (wiki Battery Usage).
- D2 (GPIO3) is the JTAG-source strapping pin (wiki Strapping Pins).
- `SS` is 44, the same pin as RX on D7 (variant).
- A pin drives about 8 to 9 mA typical for under 5% droop, about 26 mA at VOH minimum (datasheet 6.3.1).
- D11 and D12 (GPIO42 MTMS, GPIO41 MTDI) are underside JTAG pads, not edge pads (wiki Pin Map): question 5.
- The radio needs an antenna on the U.FL socket; no PCB antenna. User LED: GPIO21 (`LED_BUILTIN`).

Revisions and conflicts:
- Versions: download v1.4, project "Sense_v1.5", title block "V1.3", revision table v1.0 (2023/1/4)
  to v1.3 (2025/10/21); the datasheet calls it the "Standard/Sense V1.5 PCB file".
- The wiki's on-chip 8 MB flash against the external GD25Q64 (Pitfall 5).
- J3 (Pitfall 4): the wiki spec does not list it for the Standard board.
- Dimension DXF v1.1 and STEP (2023, "Sense") against the V1.5 KiCad file; size: Pitfall 9.

Difficulty: medium: turned 90 degrees from the C3, one footprint for both rows and the holes, the can
only in the STEP, four version labels. Blockers: the SKU is settled by the decisions; the shield can
is the `step.py` run.

## Questions for the coordinator, with answers

1. **C3 heights.** The decision's height source is Seeed's 3D model, checked against the datasheet's
   5.0 mm. For the C3 the map has only a GrabCAD model (403, not opened) and no Seeed datasheet; 5.0
   mm is the S3's Table 7-1. May a builder open GrabCAD by hand, and what checks the C3's heights?
2. **`--top` for KiCad.** `tools/positions/` is not in the repository yet. This recipe assumes
   `--top` names the edge as KiCad draws the file (y down): `right` for the C3, `up` for the S3. Confirm.
3. **Where a castellated pin sits.** The pad centre (C3 rows 15.24 mm apart in KiCad, S3 pads
   15.20 mm in Table 7-3) or the half-hole on the board edge?
4. **`name` of an edge pin.** The decision puts `D0` in `printed`, which README fills only when it
   differs from `name`. Is `name` the Pin Map's Chip Pin value?
5. **S3 D11 and D12.** Seeed's Pin Map lists them as XIAO pins, but they sit only on the JTAG pads the
   decision leaves out and share no edge pin (edge pins are GPIO1-9, 43, 44), so the watch-out lights
   nothing. Leave them out, or make them pins on a bottom `smt-pad` header?


**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Nobody can open GrabCAD by hand for this build. Follow README section 6's order for heights
   (another Seeed 3D file with the same part number, then the part maker's datasheet, then a
   labelled estimate). The C3 has no overall-height check.
2. Confirmed: `kicad.py` negates KiCad's y itself, and `--top` names the edge as KiCad shows the
   board on screen. C3 `--top right`, S3 `--top up`.
3. A castellated pin sits at its pad centre in the board file, so each row is evenly spaced.
4. Yes: `name` is the Chip Pin column (`GPIO2`) and `printed` the XIAO pin (`D0`).
5. Seeed names D11 and D12 as XIAO pins, so they count as pins (README section 4): an `smt-pad`
   header with `face: "bottom"` holding D11 and D12. The other JTAG pads stay out.
