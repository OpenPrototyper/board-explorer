# Recipe: Digilent Basys 3

Read `docs/recipes/README.md` first. Research map: the Basys 3 entry and the Digilent parts of
`research/scouting/strong-makers-b.json` (every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `basys-3` | Digilent Basys 3 | Rev D, as in the schematic Digilent links today | Pilot and only board. Last in the queue. |

## Decisions already made

- **Board type** is `fpga`. There is no Arduino core and there are no default bus pins.
- **Headers:** the four Pmod sockets are headers with style `female-side`, `rows: 2`,
  `order: "by-row"` (pins 1 to 6 on the top row, 7 to 12 on the bottom row, as Digilent numbers
  them). The external JTAG header and the 2-pin power header are headers too, if fitted as sold.
  Jumpers are parts (`jumper`).
- **Number used in code:** the FPGA ball as written in Digilent's master constraint file
  (`J1`). The constraint file's port name (`JA[0]`) goes in `functions`.
- **On-board switches, LEDs, buttons and the display** have no header pins. They are parts; each
  part's facts list its FPGA balls from the master constraint file.
- **Geometry:** Digilent publishes no board file or dimensioned drawing that a script could
  open, and its HTML reference site refuses scripted requests. Measure a straight-on top photo
  that Digilent publishes, scaled by the 2.54 mm Pmod pitch, through
  `tools/positions/table.py` (README section 6). Every position and the board size are labelled
  "measured" in the README. If no straight-on photo by Digilent can be opened, stop: the board
  is parked.
- **Top of the flat drawing:** the edge with the Pmod sockets, as in Digilent's reference
  manual figure.
- **Licence:** Digilent's documents carry no open licence. Read facts and numbers, link, copy
  nothing.

## Where each kind of fact comes from

Digilent's layout is the same for every board. PDFs sit in
`https://digilent.com/reference/_media/reference/programmable-logic/<board>/` (below, `MEDIA`;
for this board `<board>` is `basys-3`). The shop page is `https://digilent.com/shop/<slug>/`.
Pin data is `<Board>-Master.xdc` in `https://github.com/Digilent/digilent-xdc`, and Vivado board
files are in `https://github.com/Digilent/vivado-boards`, folder
`new/board_files/<board>/<rev>/`. The HTML pages `.../programmable-logic/basys-3/start` and
`/reference-manual` return HTTP 403 to scripts and are not used (Pitfall 3).

| Kind of fact | Authority | Format and how to read it | Note |
|---|---|---|---|
| Identity, features, SKU, which schematic is current | Shop page `https://digilent.com/shop/basys-3-artix-7-fpga-trainer-board-recommended-for-introductory-users/` | HTML, opens by script. Search it for `_media` links | 16 switches, 16 LEDs, 5 buttons, 4 Pmod ports, SKU 410-183. No dimensions. |
| Revision modelled | Schematic D.1, `MEDIA` + `basys-3-sch-public-rev-d.pdf`, title blocks | Altium PDF, 8 sheets; text with pypdf | Rev D.1, 2021-02-05. Older: `basys-3_sch.pdf`, C.0, 2014, 7 of 8 pages published. |
| Pmod pin order; ground and 3.3 V positions | Reference manual `MEDIA` + `basys3_rm.pdf`, section 9, Table 6 and Figure 20 | PDF, 19 pages, rev C, revised 2019-07-10 | Pins 1-6 top row, 7-12 bottom row; 5 and 11 GND, 6 and 12 3.3 V. |
| FPGA ball (`code`), port name (`functions`), I/O standard, for every Pmod pin and on-board part | `https://github.com/Digilent/digilent-xdc/blob/master/Basys-3-Master.xdc` | XDC text: `PACKAGE_PIN`, `IOSTANDARD` and a `Sch name` comment per port | The comment ties a port to a Pmod pin (`JA[0]` is `JA1`). MIT. |
| Named interfaces (clock, reset, UART, QSPI, Pmod groups), FPGA part | `https://github.com/Digilent/vivado-boards/tree/master/new/board_files/basys3/C.0` | `board.xml`, `part0_pins.xml`, `preset.xml` | Facts on parts, never pin `buses` (Pitfall 9). MIT. |
| Part numbers, Pmod series resistors, bank supplies | Schematic D.1 | PDF text; regex for part numbers (Pitfall 7) | Sheet 4, USB PROG/UART, is published blank. |
| USB-JTAG/UART bridge part | Reference manual section 6 | PDF | FT2232HQ. The only source, since sheet 4 is blank. |
| Active levels of LEDs, buttons and display; JXADC wiring | Reference manual pp. 14-16 and section 9.1 | PDF | |
| Board power and Pmod supply limits | Reference manual section 1 (power, p3) and section 9 | PDF | |
| Chip limits, per-pin drive, XADC input range | Xilinx Artix-7 datasheet and XADC guide | Not opened by the map; no URL given | Question 2. |
| Outline, board size, holes, every position | A straight-on Digilent top photo: reference manual Figure 1, or the shop page images | Raster image, measured (Geometry) | No CAD, STEP or dimensioned drawing in any document the map could open. |
| Part heights and body sizes | No Digilent source. The part maker's datasheet where one is opened | PDF | Otherwise estimates, labelled. |
| Licence | PDF footers; `License.txt` in each GitHub repo | Text | PDFs: "Copyright Digilent, Inc. All rights reserved." `digilent-xdc` MIT 2017; `vivado-boards` MIT 2021. |

## Steps

For `basys-3`. Every download goes into its own new, empty folder in your scratch directory.

1. Do not open `.../programmable-logic/basys-3/start` or `/reference-manual`: they return 403
   to scripts and WebFetch is blocked by a local hook. Do not try to get around it.
2. Shop page: download the HTML. Record the feature list and the SKU. Find the schematic link;
   it must still be `basys-3-sch-public-rev-d.pdf`. If it names another file, stop and report:
   the variant in Boards is the schematic Digilent links today.
3. Download `basys3_rm.pdf`, `basys-3-sch-public-rev-d.pdf` and `basys-3_sch.pdf` from `MEDIA`.
   Extract their text with pypdf.
4. GitHub: `git clone --depth 1 --filter=blob:none --no-checkout <repo>` for `digilent-xdc` and
   `vivado-boards`, list with `git ls-tree -r -l HEAD`, read with `git show HEAD:<path>`:
   `Basys-3-Master.xdc`; `new/board_files/basys3/C.0/board.xml`, `part0_pins.xml`,
   `preset.xml`; `License.txt` in each repo.
5. Schematic D.1: each title block (Rev letter, date) and the sheet list; quote that sheet 4 is
   blank. Pull part numbers with a regex over the page text and drop `PI*`, `NL*` and `CO*`
   tokens. Expect XC7A35T-1CPG236C, PIC24FJ128GB106, MX25L3233FMI and S25FL032P, DSC1033CC1,
   LTC3633EUFD. Quote the 200 Ω Pmod series resistors (sheet 1) and each bank's supply.
6. Schematic C.0: its title block and its flash part (S25FL032P only), for the conflicts.
7. Reference manual: "This manual applies to the Basys 3 rev. C" and its date; section 1 power
   (external 4.5-5.5 V, at least 1 A; LTC3633 3.3 V 2 A; unregulated USB host power, p3); modes
   and JP1; both names of the power-select jumper (Pitfall 8); section 6 FT2232HQ; 100 MHz clock
   on W5, bank 34; the PIC24 HID host; active levels, pp. 14-16; section 9 Table 6, Figure 20,
   the 1 A Pmod supply; 9.1 JXADC and C33-C36 not loaded; both flash vendors.
8. XDC: list every port with its `PACKAGE_PIN`, `IOSTANDARD` and `Sch name`. Quote the header
   line that names the revision, and `CONFIG_VOLTAGE 3.3`, `CFGBVS VCCO` and SPIx4.
9. Pmod headers JA, JB, JC and JXADC, 12 pins each in Digilent's numbering. Each signal pin:
   `name` from Table 6, `code` the ball (`J1`), `functions` the port (`JA[0]`), category
   `digital`, no `buses`. Match port to pin through the `Sch name` comment, never by the index
   (Pitfall 1). Pins 5 and 11 are `ground`, 6 and 12 `power`. On JXADC, tag `analog-in` only
   where section 9.1 or the XDC calls the pin an analog input.
10. J5 (external JTAG, below JA) and J6 (2-pin external power): headers only if the photo shows
    them fitted. The map quotes no pin names for them: find each in the manual or schematic D.1,
    or stop (README section 8). J5 pins get bus kind `debug`.
11. On-board parts (switches, LEDs, display, buttons, VGA, UART, PS/2, flash, clock): each part's
    facts list its balls from the XDC. Cross-check against `board.xml` and `part0_pins.xml`:
    `sys_clock` 100 MHz, reset = BTNC, `usb_uart`, `qspi_flash`, `dip_switches_16bits`,
    `led_16bits`, `push_buttons_4bits`, `seven_seg`, `ja`/`jb`/`jc`/`jxadc`, part
    `xc7a35tcpg236-1`.
12. Limits: board rows from manual sections 1 and 9, chip rows from Xilinx only (Question 2).
    A row a beginner asks about that neither gives: "Not specified by Digilent".
13. Conflicts pass: every item under "Revisions and conflicts" in Per-board notes goes into
    `conflictsBetweenSources` with both quotes. The research file is complete when every Pmod
    pin, every part's balls, every limit row and every conflict has a quoted fact.
14. Photo: extract manual Figure 1 from `basys3_rm.pdf` as the embedded image at its own
    resolution (pymupdf), not a page render. Download the shop page images too. Keep all of them
    in scratch. Use one that is straight-on; if none is, stop: the board is parked.
15. Scale: on every Pmod socket, measure the pixels between the first and sixth position of one
    row; that is 12.7 mm (5 x 2.54 mm). Use the mean. The spread across the four sockets is the
    accuracy written into `modelNote`.
16. Readings: write `readings.csv` (`ref,x,y,w,h,layer`, mm from the board's top-left corner in
    the photo, `layer` `top`): board corners, each mounting hole, each Pmod body and its pin 1,
    J5, J6, JP1, JP2, SW16, J2, J4, the VGA socket, each chip, the oscillator, the display, and
    each switch, button and LED.
17. Run `tools/positions/table.py readings.csv --board <width> <height> --top <edge>`, where
    `<edge>` (`left`, `right`, `up` or `down`) is the photo edge that carries the Pmod sockets.
18. Heights: estimate each and label it, unless you open the part maker's datasheet for it.
19. Mirror check: pin 1 of each Pmod and the micro-USB socket on the same side as in manual
    Figures 1 and 20. If a second straight-on Digilent photo exists, repeat steps 15 to 17 on it:
    the board sizes must agree within the accuracy. The README says "measured from <photo>".

## Geometry

### `basys-3`

- **Positions from:** a straight-on top photo by Digilent: reference manual Figure 1 (embedded
  in `basys3_rm.pdf`) or the shop page images. Raster only. No board file, STEP or dimensioned
  drawing was found; the 403 HTML resource center may link one (Question 1).
- **Tool:** `tools/positions/table.py <readings.csv> --board <width> <height> --top <Pmod edge>`
  (README section 6, the no-file case). No other tool applies.
- **Heights:** no Digilent document gives a height or body size. The map opened no part
  maker's datasheet (not Xilinx's CPG236 package drawing either). Every height is an estimate
  until one is opened.
- **Trips:**
  - A page render of the PDF has fewer pixels than the embedded image. Scale the embedded one.
  - Shop images may be angled. Straight-on means the board edges are parallel in the picture.
  - The Pmods are right-angle sockets at the edge. If no Pmod pitch can be counted on the photo,
    the scale cannot be fixed: stop and report.
  - If the four Pmod sockets are not all on one edge of the photo, stop and ask: the `--top`
    decision assumes one edge.
  - With the Pmod edge at the top, the Pmod rows may run along z, not x. That follows from the
    decision; design 18.5 draws two-row headers as callouts. Do not turn the board to change it.
- **Anchors:** the map has no measured number for this board, and no source states its size.
  Check: pins 1 and 6 of every Pmod row are 12.7 mm apart after scaling, on all four sockets;
  the board size from two independent photos agrees.

## Shapes these boards need

The research map's kind is in brackets.

| Part on the board | Shape | Header style |
|---|---|---|
| FPGA XC7A35T-1CPG236C (`bga-chip`) | `chip` | |
| USB-JTAG/UART bridge FT2232HQ; USB HID host PIC24FJ128GB106; regulator LTC3633EUFD (`qfn-chip`) | `chip` | |
| QSPI flash MX25L3233FMI or S25FL032P (`spi-flash-son8`) | `chip-soic` if the photo shows legs on two sides, else `chip`. The map does not name the package | |
| 100 MHz oscillator DSC1033CC1 (`crystal-can-smd`) | `crystal-smd` | |
| J4 micro-USB, PROG/UART (`micro-usb-socket`) | `usb-micro` | |
| J2 USB-A host socket (`usb-a-socket`) | `usb-a` | |
| VGA DB15 socket (`vga-db15-socket`) | `vga` | |
| 4-digit common-anode display (`seven-segment-display-4-digit`) | `seven-segment` | |
| 16 slide switches (`slide-switches-row`) | `switch`, one per switch (Question 4) | |
| SW16 power switch (`slide-power-switch`) | `switch` | |
| 5 push buttons BTNC, BTNU, BTNL, BTNR, BTND (`tactile-button-smd`) | `button` | |
| 16 user LEDs, DONE and power-good LEDs (`led-smd`) | `led` | |
| JP1 programming mode, JP2 power select (`jumper-header`) | `jumper` (decision) | |
| Pmod JA, JB, JC, JXADC (`pmod-socket-2x6-right-angle`) | header, `rows: 2`, `order: "by-row"`, pitch 2.54 | `female-side` |
| J5 external JTAG, J6 external power (`jumper-header`) | header, if fitted as sold | `male-up` if the photo shows upright pins; if no style fits, stop |
| Mounting holes (`mounting-hole`) | the board's `holes`, `{ x, z, d }`, measured; not a shape | |

## Pitfalls

1. **XDC index is not the Pmod pin.** `JA[4]` is Pmod pin JA7 (`Sch name` comments in
   `Basys-3-Master.xdc`). Map each port through its comment and check it against Table 6.
2. **Free pins.** Switches, LEDs, display, buttons, VGA, UART, PS/2 and flash own their balls
   permanently; only Pmod pins are free (`Basys-3-Master.xdc`). Never draw such a ball as a pin.
3. **The HTML reference site.** `digilent.com/reference/programmable-logic/basys-3/...` returns
   403 to scripts. Do not get around it; cite only the `MEDIA` PDFs, the shop page and GitHub.
4. **Four revision labels.** XDC header "Basys3 rev B", manual "rev. C", Vivado files C.0,
   schematics C.0 (2014) and D.1 (2021). Parts come from schematic D.1; the rest are conflicts.
5. **Two flash chips.** Schematic D.1 shows MX25L3233F beside S25FL032P and the manual says
   boards ship with either; C.0 shows S25FL032P only. The flash part names both.
6. **Blank sheet.** Schematic D.1 sheet 4, USB PROG/UART, is published blank. FT2232HQ comes from
   manual section 6; do not cite the schematic for it.
7. **Altium text noise.** The schematic PDFs' text holds `PI*`, `NL*` and `CO*` tokens; a
   part-number regex catches them unless filtered.
8. **Two names for one jumper.** The manual calls the power-select jumper JP3 on p2 and JP2 on
   p3. Use the designator on schematic D.1 (README rule 3) and enter both pages as a conflict.
9. **Interfaces are not buses.** The Vivado interfaces (`usb_uart`, `qspi_flash`, `ja`) go in
   part facts; no Pmod pin gets `buses` (decision; `board.xml`).
10. **Bank voltage is per bank, not per board.** Read each bank's supply on schematic D.1; do not
    infer it from the XDC's LVCMOS33 alone.
11. **Chip numbers.** Absolute maximum, per-pin drive and the XADC range come from Xilinx's
    Artix-7 documents, never from another FPGA or board. The map opened none (Question 2).
12. **GitHub API.** The REST API is rate-limited from this machine. Use blob-less clones and
    `raw.githubusercontent.com`.
13. **Measuring a render or an angled image.** Either skews every position. Use the embedded
    Figure 1 image of `basys3_rm.pdf` or a straight-on shop image.
14. **Licence.** Manual and schematics say "Copyright Digilent, Inc. All rights reserved." The
    photo stays in scratch; nothing is copied (README rule 4).

## Per-board notes

### `basys-3`

Full source list: `boards[6]` ("Digilent Basys 3") in the research map.

Watch-outs and Careful warnings:
- Signal pins are 3.3 V: every port is LVCMOS33 (XDC); check it against each bank's supply
  on schematic D.1 (Pitfall 10). What happens above 3.3 V needs Xilinx's datasheet (Question 2).
- External supply must be 4.5 to 5.5 V and at least 1 A; USB host power is unregulated
  (manual p3).
- Only Pmod pins are free; every other ball belongs to an on-board part (XDC).
- `JA[4]` is Pmod pin JA7: the XDC index is not the pin number (XDC comments).
- Pmod signal lines have 200 Ω series resistors, which limit drive current (schematic D.1
  sheet 1). Pmod VCC and GND supply up to 1 A (manual section 9).
- JXADC pins are routed as analog pairs with filter capacitors C33-C36 not fitted (manual
  9.1): Careful on those pins.
- Display anodes AN0-AN3 and segments CA-CG and DP are active low (manual p16); LEDs are active
  high through 330 Ω (p15); buttons are momentary, active high (p14). These go in part text.
- Designs must set `CONFIG_VOLTAGE 3.3` and `CFGBVS VCCO` (XDC).

Revisions and conflicts:
- Revision labels: XDC "Basys3 rev B"; manual "applies to the Basys 3 rev. C" (revised
  2019-07-10); Vivado board files C.0; schematics C.0 (2014) and D.1 (2021-02-05).
- Schematic D.1 adds the Macronix MX25L3233F beside the Spansion S25FL032P; the manual says
  boards ship with either.
- The manual names the power-select jumper JP3 on p2 and JP2 on p3.
- The HTML reference manual may be newer than the 2019 PDF; it could not be read.

Difficulty: large. Every position and the board size are measured from a photo; four 12-pin
Pmods and every switch, LED, button and the display need their balls; four revision labels
disagree; chip limits need Xilinx documents not yet opened.

Blocks:
- The map's blocker: the HTML reference manual and resource center (403) could not be checked
  for a newer manual, a drawing or a 3D file; the owner must open them in a browser (Question 1).
- The map's open question 0: the schema allowed only one-row `male-down`, `female-up` and
  `castellated` headers. Before starting, check that `src/schema/board.ts` accepts design 18.4's
  `female-side`, `rows`, `order` and `holes`; if not, stop and report (README rule 6).
- No straight-on Digilent photo opens: parked (decision).

## Questions for the coordinator, with answers

1. **HTML manual first?** The map lists the unreadable HTML manual and resource center as a
   blocker the owner must check in a browser (a newer manual, a drawing or a 3D file may be
   there). The decision goes straight to a photo. Does the builder wait for that check?
2. **Xilinx documents.** Chip limits, per-pin drive and the JXADC input range belong to Xilinx's
   Artix-7 datasheet and XADC guide, which the map names but did not open and gives no URL for.
   May the builder find them on the chip maker's site? If they refuse scripts, are those rows
   "Not specified" or is the board parked?
3. **Which footprint row is pins 1-6.** Digilent calls pins 1-6 the "top row" of a right-angle
   socket (manual Figure 20). The format places row 2 beside row 1 on the board (`rowStep`).
   The map does not say which footprint row, nearer the edge or farther, carries pins 1-6, and a
   top photo may not show it. Which `rowStep`, from which source?
4. **One part or many.** README section 4 asks for "each button, each LED" as a part; the map
   groups them (16 switches; 16 LEDs plus DONE and power-good; 5 buttons). One part per item,
   or one part per group with one shape per item?

**Answers (coordinator, 2026-11-24).** These override anything above that disagrees.

1. Do not wait: the build runs without the owner. Work from the PDF manual, the schematic and the
   photo, as decided; park only if no straight-on photo can be opened.
2. Look for the Artix-7 datasheet and XADC guide on AMD's documentation site. If they cannot be
   opened, chip rows are left out (listed under `leftOut`) and the board rows stand; this does not
   park the board.
3. On a right-angle socket the top row's pins bend down behind the bottom row's: pins 1 to 6 sit on
   the footprint row farther from the board edge. Set `rowStep` so that pins 7 to 12 are nearer
   the edge, check it against the schematic or photo if either shows the footprint, and say so in
   the README.
4. One part per group, one shape per item (README section 4, Groups of identical parts). The power
   LED and DONE LED are their own parts.
