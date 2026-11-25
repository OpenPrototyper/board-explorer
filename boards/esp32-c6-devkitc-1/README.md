# ESP32-C6-DevKitC-1: research notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote (F1 to F208; F208 was added in fix round 2). These notes record where the
geometry came from, how sure each number is, every estimate, the licence of every vendor file
used, and what was left out.

## Fix round 3

| Finding | Kind | What changed |
|---|---|---|
| 1. Read-at-reset watch-out title said GPIO8 decides whether the code runs | wrong | Title now "Two pins choose how the chip starts", as on the S3 page. In a normal start (GPIO9 high) the chip ignores GPIO8 (F205; F95, SPI boot is "GPIO8 Any value, GPIO9 1"), which the GPIO8 note already says. The text is unchanged: it says GPIO8 must be high only for waiting for new code. |
| 2. J5 drawn upright but only 2.5 mm high | polish | `h` now 8.5, the height of an upright 2.54 mm header with a shunt on it, as the catalogue's other upright `jumper` shapes are drawn. Still an **estimate** (Estimates 9). The `jumper` builder draws pins and shunt to the full `h`. |
| 3. `s3-reference-design` linked the raw ZIP route, which serves a 15 KB HTML shell | polish | The page now links the S3 v1.1 user guide's Related Documents, https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#related-documents, as the S3 board does. Checked 2026-11-25: HTTP 200, 40,703 bytes; that section's link "ESP32-S3-DevKitC-1 Reference Design" points to the ZIP. Label says where it is listed. `research.json` keeps the ZIP URL and the API route in its `linkNote`, as the S3 research does. |
| 4. One-supply watch-out said "mutually exclusive" | polish | Now "Espressif lists these as three options to choose between" (F141), the S3 wording. |
| 5. SPI conflict said the guide puts the FSPI signals on other pins, and used "GPIO matrix" unexplained | polish | Now: the guide puts the FSPI clock and data signals on other pins (FSPICLK on GPIO6) and gives GPIO18 to GPIO21 only chip-select signals, FSPICS2 to FSPICS5 (F57 to F60, research conflict 8). "Inside the chip, the GPIO matrix connects functions such as SPI to any pin, so the Arduino pins work too" (F84). |
| 6. RST `functions` was the schematic net name CHIP_PU | polish | Now the guide's own function cell, split at its semicolon like the comma lists on other pins: "High: enables the chip", "Low: disables the chip" (F36). CHIP_PU stays in the Reset button's text, cited to the schematic (F69, F114). |
| 7. Board-versions conflict said every changed resistor's text gives both values, but R29 had none | polish | The RGB LED body now adds "R29 is 10 kΩ on boards from July 2023 and 4.7 kΩ before {c6-user-guide} {c6-schematic}" (F20, F127), so the conflict's last sentence holds for R6, R7 and R29. |

## Fix round 2

| Finding | Kind | What changed |
|---|---|---|
| 1. "Drawing from the v1.1 file" conflict said the page draws a curved J5 | wrong | Last sentences now: "This page takes positions from the v1.1 file. It draws J5 upright over that outline, because the site has no shape for a right-angle jumper, while in Espressif's photos of v1.2 boards J5 lies flat on the board {c6-front-photo}." |
| 2. `modelNote` called J5's direction an estimate and said "this page shows v1.2" | wrong | `modelNote` now says "J5 is drawn upright over its footprint, as on board v1.1, although on v1.2 boards it lies flat on the board {c6-front-photo}", drops "J5's direction" from the estimates, and ends "Apart from J5, the page shows v1.2." The J5 part's body says the same, and the part cites `c6-front-photo` (F184). The shape is unchanged (shape library limit, Notes for the coordinator 3). |
| 3. GPIO4, GPIO5 notes and the reset watch-out said their level "does not change how the chip starts" | unsupported | Notes now: "Espressif marks it as read at reset {c6-user-guide}. Its level there only sets a timing option of one of the chip's interfaces, not whether your code runs {esp32c6-datasheet}." (F34, F93, F98). Watch-out retitled "Two pins decide whether your code runs" (replaced in fix round 3, finding 1); its last sentences say GPIO4 and GPIO5 only set a timing option of one of the chip's interfaces and the chip ignores GPIO15 unless an eFuse is changed (F93, F98, F99). |
| 4. GPIO15 had no Careful warning | polish | Applied: Careful, citing the guide's footnote (F34) and the datasheet's caution list (F106), and saying the chip ignores its level while the eFuses are unchanged (F99). Note keeps only the missing pull resistors (F100). See Pin decisions and Notes for the coordinator 4. |
| 5. "printed UART" and "printed USB" cited only to the v1.1 DXF | polish | Applied: new fact F208 from the v1.2 layout's page 3 (downloaded again, read with pymupdf and by eye). The USB watch-out and both USB port summaries cite `{c6-pcb-layout}`; both ports' `src` include it. |
| 6. RX and GPIO8 warnings and the bridge's facts gave only schematic v1.4 resistor values | polish | Applied: R6 "3.3 kΩ on boards from July 2023, 10 kΩ before" (F20, F128); R7 "470 Ω on boards from March 2024, 0 Ω before" (F21, F120), in the RX warning and the bridge's "Wired to" fact, now also citing `c6-user-guide`. The board-versions conflict's last sentence matches. |
| 7. 5V had no `sharedWith`, 3V3 lacked the regulator; no `pwm` tags | polish | `sharedWith` applied: 5V lists `regulator`, `rgb-led`, `usb-uart-port`, `usb-port` (F69, F122, F123, F125, F127); 3V3 lists `j5`, `regulator` (F115, F125). `pwm` tags not applied: the worked example and the S3 pilot tag none, and the reviewer noted the page matches the S3; left for the coordinator (Notes for the coordinator 1). |

The page models the **ESP32-C6-DevKitC-1-N8, board v1.2, with the part values of schematic v1.4**
(ESP32-C6-WROOM-1-N8 module: 8 MB quad SPI flash, no PSRAM, printed antenna). Research checked on
2026-11-24; geometry read on 2026-11-25.

Coordinates are millimetres from the centre of the 51.8 × 25.4 mm outline, seen from above: `x`
along the long side (antenna end negative, USB end positive), `z` across it (header J1 side
positive, J3 side negative). Shapes stand on the top face; `h` is height above it. File
coordinates (u, v) are the DXF's own frame: mm from the bottom-left corner, USB end at v = 0.

## Vendor files used for the model

None of these files is in this repository. The DXF was downloaded to a scratch folder outside it
and read there; only numbers were written down. Everything else was read during research
(`research.json`, `sources`) and is used here through its facts.

| File | Link | What was read | Licence |
|---|---|---|---|
| `esp32-c6-devkitc-1-dimensions.dxf`, board v1.1 (AC1024, `$INSUNITS` 0, mm). Downloaded 2026-11-25: HTTP 200, 52,527,934 bytes (the size research recorded), SHA-256 `d2c62e15d21584e0fd117d4821dd079a01f744859034e51905b240ddcc6c27c4` | https://dl.espressif.com/dl/schematics/esp32-c6-devkitc-1-dimensions.dxf (linked from the v1.1 guide's Related Documents, F192) | Outline (`BOARD_OUTLINE`), header and part pads (`PADLAYER_TOP`, `PADLAYER_BOTTOM`), courtyards (`PLACEMENT_OUTLINE_TOP`, `_BOTTOM`), body outlines (`2DLINES_1`), antenna area (`TOP`), drill layer (`DRILLHOLE`), top silkscreen text (`LAYNR5`), designators (`LAYNR12`) | No licence text in the file (research notes for builder 24). Espressif's disclaimer grants no licence (F189). Numbers only. |
| v1.2 dimensions drawing and DXF | https://dl.espressif.com/dl/schematics/esp32-c6-devkitc-1-dimensions_v1.2.pdf, https://dl.espressif.com/dl/schematics/esp32-c6-devkitc-1-dimensions_v1.2.dxf | Check only, through research: labels 25.40, 51.80, 22.86, 18.00, 6.35, 1.27, 2.54, 12.125 (F14, F162, F164); pads at the v1.1 positions (F165) | No licence text. |
| Espressif's v1.2 photos (`c6-front-photo`): `_images/esp32-c6-devkitc-1-v1.2-annotated-photo.png` (727 × 459 px) and `_images/esp32-c6-devkitc-1-isometric_v1.2.png`. Downloaded 2026-11-25 (fix round 1): HTTP 200, 421,391 and 572,230 bytes (the sizes research recorded), SHA-256 `448ca640ea3cc2c09ae36f7b4a188a0f7bded5faece80d362fcc1fa4bf9b8404` and `b1a6730fc6dc19672998c2a15da0e280f56ba850d1870154641bf26ba214417a` | https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c6/_images/esp32-c6-devkitc-1-v1.2-annotated-photo.png and `.../_images/esp32-c6-devkitc-1-isometric_v1.2.png`, shown in the user guide's Description of Components (link on the page: the guide section) | The shield's width and length on the module (annotated photo, measured; see How positions were obtained, step 3), J5 lying flat (F184, on the page since fix round 2) and pointing toward the USB end (both photos, README only), the shield's marking (both photos, README only) | Part of the user guide's documentation, CC BY-SA 4.0 (F188). Nothing copied; numbers only. |
| v1.2 and v1.1 PCB layouts | https://dl.espressif.com/dl/schematics/esp32-c6-devkitc-1-pcb-layout_v1.2.pdf, https://dl.espressif.com/dl/schematics/esp32-c6-devkitc-1-pcb-layout.pdf | Through research: pad numbering (F71), silkscreen (F67, F68), back print (F26, F27), J5 outline (F173). Fix round 2: the v1.2 layout downloaded again (HTTP 200, 1,451,081 bytes, the size research recorded, SHA-256 `de37074086fb6d80111fc27bb63c2732015ee59d12074a9952d9c7c84f956266`) and page 3 read for the "UART" and "USB" print (new fact F208) | "Confidential and Proprietary" (F186), "Proprietary" (F187). |
| Schematic v1.4 (and v1.3, v1.2, v1.1 for the conflicts) | https://dl.espressif.com/dl/schematics/esp32-c6-devkitc-1-schematics_v1.4.pdf | Through research: part numbers and nets (F114 to F129) | "Proprietary" title block (F185). |
| ESP32-C6-WROOM-1 datasheet v1.4 | https://documentation.espressif.com/esp32-c6-wroom-1_wroom-1u_datasheet_en.pdf | Through research: module 18.0 × 25.5 × 3.1 mm (F4, F156) | "All rights reserved" (F198). |
| ESP32-S3-DevKitC-1 Reference Design ZIP, `05_BOM/BOM(V0.3)_ESP32-S3-DevKitC-1_XX_TTNNVV.xlsx` | Page link (fix round 3): the S3 v1.1 user guide's Related Documents, https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html#related-documents, whose "ESP32-S3-DevKitC-1 Reference Design" link is https://documentation.espressif.com/ESP32-S3-DevKitC-1_Reference_Design.zip (a JavaScript page, not the file; recipe pitfall 8). Research fetched it through https://documentation.espressif.com/api/docCenter/getDocumentByFilePath?filePath=ESP32-S3-DevKitC-1_Reference_Design.zip&requirePDF=true and https://documentation.espressif.com/api/resource/doc/file/0wyBg1eV/FILE/ESP32-S3-DevKitC-1_Reference_Design.zip | Through research, heights and packages only, for the four part numbers the C6 schematic also names (recipe height decision): U2 SGM2212-3.3XKC3G/TR SOT-223, H1.8 (F158); U3 CP2102N-A02-GQFN28, H0.8 (F159); SW1 and SW2 NTC013-AT1J-A160T, 4.2 × 3.2 × 2.5 (F160); D1 and D7 1N5819HW-7-F (F161, not drawn) | No licence file; Espressif's disclaimer grants none. |

The user guides are CC BY-SA 4.0 (F188); arduino-esp32 is LGPL-2.1 (F190); the chip datasheet
carries "All rights reserved" (F191). Nothing from any of them is copied here.

## How positions were obtained

No axis was converted by hand. Every site coordinate came out of a position tool with `--top up`
(the antenna end, at the top of Espressif's own pin picture, becomes the `-x` end; the file puts
the USB end at v = 0).

1. **DXF tool.** From the repository root:
   `uv run --with ezdxf python3 -I tools/positions/dxf.py <scratch>/esp32-c6-devkitc-1-dimensions.dxf --outline-layer BOARD_OUTLINE --layers PLACEMENT_OUTLINE_TOP,PLACEMENT_OUTLINE_BOTTOM,PADLAYER_TOP,PADLAYER_BOTTOM,DRILLHOLE,2DLINES_1 --top up`.
   It took 20 seconds. Size 51.8 × 25.4 from the outline's vertices (not its 0.127 mm wide
   strokes), outline a 36-point rounded rectangle with 0.5 mm corners, no holes. Warnings, all
   understood:
   - no `$INSUNITS`, read as millimetres: correct, the file is in mm (research F166);
   - outline: 24 inner closed shapes left out: the dots drawn at each stroke's ends;
   - outline: 2 pieces do not join: the outline is drawn twice (15 strokes, eight and seven), so
     two duplicates are left over. Every stroke lies on the outer 25.4 × 51.8 outline (checked
     with a small ezdxf script), so size and outline are right;
   - strokes joined into closed shapes, and dots under 0.3 mm left out, on the courtyard,
     drill and body-outline layers: expected for this PADS export.
2. **Body outlines.** The module outline on `2DLINES_1` is open strokes that the tool does not
   join, and the RGB LED, bridge and button bodies are drawn as broken lines. Their extents were
   read in the file's frame with a small ezdxf script, typed into a CSV (`ref,x,y,w,h,layer`) and
   converted with
   `python3 -I tools/positions/table.py readings.csv --board 25.4 51.8 --top up`. One warning:
   the antenna area's centre is outside the board box, which is correct (it overhangs). The same
   route converted the silkscreen anchors used for the mirror check.
3. **The metal can (fix round 1).** No file outlines the shield, so its width and its pin-end
   edge were measured from Espressif's v1.2 annotated photo, which looks straight down on the
   board (settled rule: the can goes over the area the photo shows). The photo's scale differs
   along and across the board (header pitch about 9.5 px/mm along it, row spacing and module
   width about 9.9 to 10.1 px/mm across it), so each direction was scaled by the module's own size
   in that direction (F4, F156). Brightness profiles through the module, in photo pixels:
   - across the module (columns 12, 20 and 30 on the bare antenna, where the background is white):
     module edges at rows 163.4 and 341.8, 178.4 px for 18.0 mm; shield edges (columns 100, 140,
     180) at rows 170.1 and 333.6, 163.5 px, so **16.5 mm**, with the module's side pads showing
     outside it on both long sides. Its centre is 0.08 mm off the module's centre line, so it is
     drawn centred;
   - along the module (rows 200, 250 and 300): antenna end at column 8.6, module end at column
     251.5 (242.9 px for 25.5 mm), shield ends at columns 67.5 and 236.0. The shield stops
     **1.6 mm** short of the module's pin end. Its antenna-side edge is 6.18 mm from the antenna
     end in the photo against the DXF's 6.31 mm (`TOP` antenna area), so the DXF line is kept.
   Typed in the DXF frame (`U4-can-photo,12.7084,43.047,16.5,17.6,top`: u centred on the module,
   v from 34.247 to 51.847) and converted with
   `python3 -I tools/positions/table.py can-readings.csv --board 25.4 51.8 --top up`: site centre
   (−17.147, −0.008), `w` 17.6, `d` 16.5. No warnings.

Pad 1 is pin 1 on both headers: the v1.2 layout numbers the pads 1 to 16 from the antenna end
(F71), in the order of the guide's tables (F35 to F66) and the schematic (F69, F70). No
numbering conflict.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 51.8 × 25.4 mm | DXF tool (outline vertices); labels 51.80 and 25.40 on the v1.2 drawing (F14) | Exact |
| Thickness | 1.6 mm | No C6 source states it (research leftOut). README settled rule | **Estimate** |
| Corner radius | 0.5 mm | Outline corner arcs, bulge 0.4142 between points 0.5 mm apart (F166) | Exact |
| J1 pin 1 | x −24.325, z +11.43 | DXF tool: the middle pad of each pin's pad group on `PADLAYER_TOP` and `_BOTTOM` is at z ±11.43; 16 pins from x −24.325 to +13.775 in 2.54 mm steps. File (1.27, 50.225), as research F167 | ±0.01 mm |
| J3 pin 1 | x −24.325, z −11.43 | Same, file (24.13, 50.225) | ±0.01 mm |
| Last pins (16) | x +13.775 | 12.125 mm from the USB edge, as the v1.2 drawing labels (F162) | ±0.01 mm |
| Mounting holes | none | `DRILLHOLE` holds only the USB-C sockets' leg slots (tool: eight slots at x 19.52 and 23.70, z ±2.88 and ±11.52); the header and J5 pins are on the drill-mark layers (F181) | Exact |

The header housings are on `PLACEMENT_OUTLINE_BOTTOM` (tool: 41.148 × 3.048 at x −5.275,
z ±11.43), so both headers are `male-down`.

The top silkscreen on `LAYNR5`, from the antenna end, reads
J1: 3V3, RST, 4, 5, 6, 7, 0, 1, 8, 10, 11, 2, 3, 5V, G, NC;
J3: G, TX, RX, 15, 23, 22, 21, 20, 19, 18, 9, G, 13, 12, G, NC (F67, F68; the text positions in
this DXF agree). So `printed` is set only on the GPIO pins, to the bare number (recipe pin-name
decision).

## Parts

Centres are (x, z) in site coordinates; sizes are `w` along x, `d` along z, `h` up.

| Part | Designator | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|
| Module board (`module`, shape `module`) | U4, ESP32-C6-WROOM-1-N8 | −19.497, −0.008 | 25.5 × 18.0 × 0.8, `rot` 180 | Module outline on `2DLINES_1`, line centres u 3.7084 to 21.7084, v 32.647 to 58.147: exactly the datasheet's 18.0 × 25.5 (F4, F156); via `table.py`. Antenna end at x −32.247, 6.347 mm past the board end (F169; drawing 6.35, F162). Module board thickness 0.8: **estimate** (no C6 source gives it). | Position ±0.05 mm; board thickness estimate |
| Metal can (`module`, shape `can`) | on U4 | −17.147, −0.008 | 17.6 × 16.5 × 3.1, `overhang` | No research fact gives the shield's own size (see Left out). Width 16.5 mm and the pin-end edge 1.6 mm short of the module's end **measured from** Espressif's v1.2 annotated photo (step 3 above); the antenna-side edge on the DXF line where the `TOP` antenna area starts (v 51.847), which the photo matches within 0.13 mm. File u 4.4584 to 20.9584, v 34.247 to 51.847, via `table.py`. The antenna-side edge is 0.047 mm past the board end, hence `overhang`. Height: the module's whole 3.1 mm (F4) used for the top of the can. | **Estimate**: size ±0.3 mm (photo), height |
| USB-to-UART bridge (`usb-bridge`) | U3, CP2102N-A02-GQFN28 | 7.628, −2.324 | 5.0 × 5.0 × 0.8, `rot` 90 | Centre: the 3.25 mm thermal pad from the DXF tool (`PADLAYER_TOP`, 3.25 × 3.25 at 7.628, −2.324), and the middle of the body corner marks on `2DLINES_1` (u 12.524 to 17.524, v 15.772 to 20.772) via `table.py`, the same point. Body 5.0 × 5.0 read from those marks and matching the package name QFN28_0P5_5 (F159); no datasheet for the part was opened, so the body size is labelled an **estimate**. Height from the S3 BOM (F159). | Position ±0.01 mm; body size estimate |
| 3.3 V regulator (`regulator`) | U2, SGM2212-3.3XKC3G/TR | −2.882, −3.575 | `w` 7.0 × `d` 6.5 × 1.8, `rot` 90 | Courtyard centre from the DXF tool (`PLACEMENT_OUTLINE_TOP`, 6.7 × 8.75 at −2.882, −3.575; F174 file centre 16.275, 28.782). Lead pads at z −0.4 (x −5.182, −2.882, −0.582), tab pad at z −6.7 (tool). Body: **estimate**, the usual SOT-223 package, 6.5 mm along the lead row and 7.0 mm from lead tips to tab; package name SOT-223 and height 1.8 from the S3 BOM (F158). | Position ±0.05 mm; body size estimate |
| J5 jumper (`j5`) | J5, JUMPER-2.54MM | −2.9, +6.59 | 3.048 × 5.588 × 8.5 | Footprint outline from the DXF tool (`PLACEMENT_OUTLINE_TOP` and `2DLINES_1`, 3.048 × 5.588 at −2.9, 6.59; F171). Its two through-hole pads at z 5.32 and 7.86 (tool, both pad layers), 2.54 mm apart across the board, so the pins run along z, as the `jumper` builder draws them when `d` is the longer side. The v1.1 file draws the straight J5; v1.2 has a curved, right-angle J5 (F18) in the same holes (F165, F173). No layout or drawing gives which way it points or how tall it is (research leftOut 9; coordinator answer 5). Espressif's v1.2 photos (annotated and isometric, `c6-front-photo`) show the shunt lying flat (F184) and, read in fix round 1 from an enlarged crop of the annotated photo, the two pins showing at the holes (photo columns 283 to 295) with the shunt and its grip running from them toward the USB end (+x) to about column 349, roughly 6 mm past the holes. That exact direction is not a research fact, and the `jumper` shape draws only an upright shunt, so the page draws J5 upright over its footprint, as on board v1.1. This is a known difference from v1.2, not an estimate: F184 says the v1.2 shunt lies flat, and since fix round 2 the `modelNote`, the J5 part text and the "Drawing from the v1.1 file" conflict say so with `{c6-front-photo}`. Height and size **estimates**. | Position ±0.05 mm; size and height estimates; drawn upright although v1.2's lies flat |
| USB-to-UART port (`usb-uart-port`) | J2, USB_TYPEC_16P_F | 22.65, +7.2 | 7.3 × 8.65 × 3.2, `rot` 0, `overhang` | Courtyard and body outline from the DXF tool (both 7.3 × 8.65 at 22.65, 7.2; F180): reaches 0.4 mm past the USB edge. The tool's `asSocket` gives `rot` 0 (opening toward +x, the USB edge). Width and depth read from the footprint drawing, which is not a body-size source under README section 6.3: **estimate**. Height **estimate** (no part number; research leftOut). "UART" printed beside it on the v1.1 file (F124) and on the v1.2 layout's page 3 (F208); the page cites the v1.2 layout. | Position ±0.05 mm; size and height estimates |
| ESP32-C6 USB port (`usb-port`) | J4, USB_TYPEC_16P_F | 22.65, −7.2 | 7.3 × 8.65 × 3.2, `rot` 0, `overhang` | Same, at 22.65, −7.2. "USB" printed beside it (F124, F208). | As J2 |
| Boot button (`boot`) | SW1, NTC013-AT1J-A160T | 13.125, −5.0 | `w` 4.2 × `d` 3.2 × 2.5, `rot` 90 | Courtyard and inner outline from the DXF tool, both centred at 13.125, −5.0; body outline (u 15.6 to 19.8, v 11.1495 to 14.3995) via `table.py` gives the same centre. Its four pads (tool, `PADLAYER_TOP`) sit at z −2.925 and −7.075, the ends of the 4.2 mm side, which runs across the board. Size from the S3 BOM (F160). "BOOT" printed over it (F118). | ±0.05 mm |
| Reset button (`reset`) | SW2, NTC013-AT1J-A160T | 13.125, +5.0 | as SW1 | Same; pads at z 2.925 and 7.075. "RESET" printed over it (F118). | ±0.05 mm |
| RGB LED (`rgb-led`) | D6, schematic value WS2812B (no maker part number, so no `partNumber`; the page shows it as "Value on the schematic") | 7.945, +6.2 | 3.5 × 3.5 × 1.6 | Body outline on `2DLINES_1`, u 4.75 to 8.25, v 16.2045 to 19.7045, with one cut corner (F176), via `table.py`. The tool's courtyard (4.8 × 2.8 pad area) has the same centre. Body size read from the footprint drawing: **estimate**. Height **estimate** (research leftOut). "RGB@IO8" printed beside it (F130). | Position ±0.05 mm; size and height estimates |
| Power LED (`power-led`) | D5, RED LED | −1.008, −8.86 | 1.6 × 0.8 × 0.6 | Courtyard centre from the DXF tool (2.845 × 1.422; F177); its two pads at x −1.834 and −0.183, so the LED lies along x. Body and height **estimates** (no part number or package in any C6 source; the pads, 1.65 mm apart, suggest an 0603 part). | Position ±0.05 mm; size and height estimates |

The `TOP` layer's antenna area (u 3.7084 to 21.7084, v 51.847 to 58.157; site x −32.252 to
−25.942) is the bare end of the module shape, so it has no shape of its own.

### Shapes and turns

No `box` shape is used. Every kind comes from the shape library and the recipe's table:

- `module` plus `can` for the WROOM-1, as in the worked example. `rot` 180, because the module
  builder puts the printed antenna at +x and here it is at −x (the S3 pilot does the same).
- `chip` for U3, `rot` 90. The shape conventions put a chip's pin-1 mark at its (−x, +z) corner.
  U3's body outline in the DXF has its cut corner, the usual pin-1 mark, at file (17.524, 20.772),
  which `table.py` puts at site (5.128, −4.824): the (−x, −z) corner. `rot` 90 moves (−x, +z) to
  (−x, −z). No source names U3's pin 1 in words, so this rests on the outline's cut corner.
- `regulator` for U2, `rot` 90: the builder puts the three legs on +x and the tab on −x; `rot` 90
  turns the legs to +z, where the DXF puts the lead pads (z −0.4, above the tab at z −6.7).
- `jumper` for J5 (recipe decision for the C6). No `rot`: the builder lays the two pins along the
  longer side, which is `d`, across the board, as the pads are.
- `usb-c` for J2 and J4 (recipe), `rot` 0, opening toward the USB end, `overhang: true`.
- `button` for SW1 and SW2, `w` 4.2, `d` 3.2, `rot` 90: the builder puts the legs on ±x, and on
  the board they leave the ends of the 4.2 mm side, across the board (±z).
- `led-rgb` for D6 and `led` for D5; neither has a front, so no `rot`.

## Estimates

Every value on the page that no source gives:

1. Board thickness, 1.6 mm (settled rule).
2. Module board thickness, 0.8 mm (the `module` shape's `h`).
3. The metal can's footprint, 17.6 × 16.5 mm: width and pin-end edge measured from Espressif's
   v1.2 annotated photo, antenna-side edge on the DXF's antenna-area line (How positions were
   obtained, step 3). Its height, 3.1 mm, is the module's whole height used for the top of the can.
4. USB-C sockets J2 and J4: width and depth 7.3 × 8.65 mm from the footprint drawing, height
   3.2 mm.
5. RGB LED D6: body 3.5 × 3.5 mm from the footprint drawing, height 1.6 mm.
6. Power LED D5: 1.6 × 0.8 × 0.6 mm.
7. Regulator U2 body, 7.0 × 6.5 mm (usual SOT-223). Its height, 1.8 mm, is from the S3 BOM.
8. Bridge U3 body, 5.0 × 5.0 mm (footprint drawing and package name). Its height, 0.8 mm, is from
   the S3 BOM.
9. J5: size 3.048 × 5.588 mm (the straight header's footprint outline) and height 8.5 mm
   (fix round 3, was 2.5 mm). The page draws J5 upright, as on board v1.1, and an upright
   2.54 mm header with a shunt on it stands about 8.5 mm, the height the catalogue's other
   upright `jumper` shapes use. No source gives J5's height.

Not an estimate but a known difference (fix round 2): J5 is drawn as an upright shunt over its
footprint, as on board v1.1, while Espressif's v1.2 photos show it lying flat (F184) and, read
from the annotated photo, running toward the USB end (+x). The shape library has no right-angle
jumper. The `modelNote`, the J5 part's text and the "Drawing from the v1.1 file" conflict say
plainly that J5 is drawn upright although on v1.2 boards it lies flat, citing `c6-front-photo`.

`modelNote` names all the estimates. Not estimates: the outline, every pin position, every part
centre, the module's 18.0 × 25.5 × 3.1 mm (F4, F156), the buttons' 4.2 × 3.2 × 2.5 mm (F160),
the heights of U2 (1.8) and U3 (0.8). No pin position is estimated.

Two appearance values are choices, not sourced facts: `mask` black is the recipe's decision
(Espressif's photos show a black board, F183, but no text states it); `pad` is tinned
(`#C3CBD8`) because no C6 source states the pad finish (no BOM is published).

## Pin decisions

- **Names, printed, code.** The guide's J1 and J3 tables, row by row (F35 to F66). A bare number
  "4" becomes `name` GPIO4, `printed` 4, `code` 4 (recipe). TX and RX keep their names, code 16
  and 17. 3V3, RST, 5V, G and NC have no code. The guide's type I/O/T is written `I/O`, the
  nearest the schema allows; NC's "–" is left out. RST's `functions` (fix round 3) is the
  guide's own cell, "High: enables the chip; Low: disables the chip." (F36), split at the
  semicolon into two items; the schematic net name CHIP_PU is only in the Reset button's text.
- **Categories.** 3V3 and 5V `power`; G `ground`; RST `control`; NC `nc` (J1 and J3 pin 16); TX
  and RX `bus`; every GPIO `digital`.
- **Buses.** Arduino core defaults from `pins_arduino.h` (F75 to F79): TX 16, RX 17, SDA 23,
  SCL 22, SS 18, MOSI 19, MISO 20, SCK 21, all `default: true`. The core also defines a second
  I2C bus on the chip's fixed low-power I2C pins, SDA1 6 and SCL1 7 (F79): those are `i2c`
  buses with `default: true`, role "Data, second bus" or "Clock, second bus" and signal SDA1 or
  SCL1, as research notes for builder 9 ask. GPIO12 and GPIO13 have `usb` D- and D+ as default
  (F107). GPIO4 to GPIO7 have `debug` JTAG roles without `default`, because with the eFuses
  unchanged JTAG comes from the USB Serial/JTAG controller (F99; research conflict 12).
- **Tags.** `analog-in` on GPIO0 to GPIO6 (ADC1_CH0 to CH6, F88; A0 to A6, F78). The C6 has one
  ADC (F89) and ESP-IDF's ADC page names no pin the board blocks (F90), so no `limited` and no
  `tagFootnote`. No touch, DAC or input-only pin (F37 to F66 are all I/O/T). `pwm` and
  `interrupt` are on no pin: every GPIO can do both (F81, F82, F84, F87), so `pinIntro` says it
  once, as the settled rule asks for interrupts and as the S3 pilot and the worked example do for
  PWM. Research notes for builder 8 asked for `pwm` on every GPIO; see Notes for the coordinator.
  `pinIntro` also gives the LED PWM controller's 6 channels (F86).
- **Careful, strapping:** GPIO9 (Boot button and auto-program circuit; low at reset waits for new
  code, F95, F102, F117, F119) and GPIO8 (RGB LED, pull-up R6; must be high for download, both
  low invalid, F95, F103, F127, F128). The board's own parts make their reset level matter
  here, as the settled rule asks.
- **GPIO15 (Careful again since fix round 2):** guide footnote [3] (F34) flags it on this board's
  own J3 table, the datasheet's caution list names it (F106, "GPIO4, GPIO5, GPIO8, GPIO9, GPIO15 :
  Strapping pins"), recipe step 11 says `careful` for strapping and research notes for builder 3
  ask for it. Unlike the S3 guide (whose GPIO3 the S3 pilot left without a warning), the C6 guide
  flags the pin on this board, so the settled rule's "the board maker's documents ... show that it
  matters on this board" is read as met. The warning says what the chip does with it: read at
  power-up and reset (F34), on Espressif's caution list (F106), and ignored while the eFuses are
  unchanged (F99). Its note keeps only "It has no internal pull resistors" (F100), so the note does
  not repeat the warning. This also makes it match GPIO4 to GPIO7, TX and RX, whose warnings rest
  on the same caution list.
- **GPIO4 and GPIO5 reset reading (fix round 2):** Careful for JTAG (recipe step 11, F106), as
  before. Their notes no longer say the reset level "does not change how the chip starts": the
  datasheet lists MTMS and MTDI among the boot parameters (F93). They now say Espressif marks the
  pin as read at reset (F34) and that its level there only sets a timing option of one of the
  chip's interfaces, not whether your code runs (F93: boot mode is GPIO8 and GPIO9; F98: MTMS and
  MTDI choose the SDIO clock edges). The word SDIO stays off the page.
- **The reset watch-out (fix rounds 2 and 3):** title now "Two pins choose how the chip starts",
  as on the S3 page. Fix round 2's "Two pins decide whether your code runs" was wrong for GPIO8,
  which the chip ignores in a normal start (F205, F95). Its last two sentences
  say Espressif marks GPIO4, GPIO5 and GPIO15 as read at reset (F34), that GPIO4 and GPIO5 only set
  a timing option of one of the chip's interfaces (F93, F98), and that the chip ignores GPIO15
  unless an eFuse is changed (F99). It still lights only GPIO9 and GPIO8.
- **Resistors that changed between batches (fix round 2):** the GPIO8 warning says "resistor R6
  on the board (3.3 kΩ on boards from July 2023, 10 kΩ before)" (F20, F128); the RX warning and the
  bridge's "Wired to" fact say R7 is "470 Ω on boards from March 2024, 0 Ω before" (F21, F120).
  A buyer cannot tell the batch (F22), so the page gives both values instead of only schematic
  v1.4's. The "Board versions on sale" conflict now ends "where a resistor changed, its text gives
  both values". Since fix round 3 the RGB LED body gives R29's too: "10 kΩ on boards from July
  2023 and 4.7 kΩ before" (F20, F127). R9, R17 and R11 did not change (F23 to F25).
- **Careful, wired on the board or by recipe step 11:** RST (Reset button, auto-program circuit;
  F73, F117, F119); TX and RX (CP2102N through R9 0 Ω and R7, F120, F21; caution list F106; ROM
  messages on TX at every reset, F203); GPIO12 and GPIO13 (ESP32-C6 USB port J4, USB Serial/JTAG
  by default, F107, F108, F123, F134); GPIO4 to GPIO7 (JTAG, recipe step 11 and F106). The four
  JTAG warnings share one wording and say JTAG is not on these pins out of the box (research
  conflict 12).
- **No `do-not-use` pins:** the flash pins GPIO24 to GPIO30 never reach the headers (F74, F109,
  F110) and there is no PSRAM (F3).
- **sharedWith.** RST: `reset`, `usb-bridge`; GPIO9: `boot`, `usb-bridge`; TX, RX: `usb-bridge`;
  GPIO8: `rgb-led`; GPIO12, GPIO13: `usb-port`; 3V3: `j5`, `regulator` (fix round 2: the
  regulator's output reaches the pin through J5, F115, F125, and the regulator part lists the
  pin); 5V: `regulator`, `rgb-led`, `usb-uart-port`, `usb-port` (fix round 2: J1 pin 14 is on
  VCC_5V, F69, with U2's input, F125, D6's supply, F127, and both USB ports through D1 and D7,
  F122, F123). The parts' own `pins` lists were left as they were. Research notes for builder 2
  name U6 for RST and GPIO9, but U6 is not drawn as a part (recipe: only if a watch-out names it),
  so the bridge stands for the auto-program circuit and its text names U6.
- **Notes and warnings:** a pin's note does not repeat its warning. GPIO12 and GPIO13 notes give
  their 40 mA starting drive (F112); GPIO15's note gives its lack of pull resistors (F100), and its
  reset reading is in its warning (F34, F99); GPIO4 and GPIO5 notes give their reset reading (F34,
  F93, F98).

## Page text decisions

- **One name per thing.** "USB-to-UART port" (J2, printed UART), "ESP32-C6 USB port" (J4,
  printed USB), "USB-to-UART bridge" (U3), "J5 jumper". The two together are "USB-C ports" or
  "USB ports"; since fix round 1 the page no longer says "socket" for them anywhere. Where the
  guide says "download mode" the page says the chip "waits for new code".
- **Watch-out order:** signal voltage; how the board may be powered; J5 (a missing jumper leaves
  the module unpowered); the pins read at reset; the two USB-C ports, with Arduino's `Serial`
  going to the USB-to-UART port by default (F30, F199, F200). The USB watch-out says that using
  GPIO12 and GPIO13 as normal pins stops uploads, messages and debugging through the ESP32-C6
  USB port (F108, F134), not that the port stops altogether.
- **S3 BOM scope.** Research uses the S3 reference design only for heights and packages of
  parts with the same part number. The page cites it only for those (U2 SOT-223 and 1.8 mm, U3
  0.8 mm, the buttons' size); the regulator's 800 mA, dropout and input ratings in the same BOM
  line are not used anywhere on the page.
- **Power LED.** The page follows the schematic (lit from the regulator's 3.3 V, F126), and the
  guide's narrower wording is a conflict (research conflict 7).
- **Terms explained where they first appear:** USB-to-UART bridge (summary), PWM and interrupt
  (`pinIntro`), JTAG (in each JTAG warning), eFuse ("a one-time chip setting"), LDO (regulator
  body), voltage divider ("two resistors"), ADC ("the part of the chip that reads voltages", in
  the board-versions conflict), GPIO matrix ("connects functions such as SPI to any pin", in the
  SPI conflict, fix round 3). SDIO is no longer in any sentence on the page; it remains only in
  the maker's function names on GPIO18 to GPIO23 (`SDIO_CMD`, `SDIO_DATA0` and so on).
- **Distances.** The page's text gives the v1.2 drawing's rounded 6.35 mm overhang (features,
  module body); the 3D board is drawn from the v1.1 DXF (6.347 mm). The distances conflict now
  says exactly that.

## Mirror check

Espressif's pin picture (antenna up) has J1 with 3V3 at the top on the left beside the "UART"
socket, and J3 with G at the top on the right beside the "USB" socket (c6-pin-layout-figure).
The silkscreen puts RESET on the J1 side and BOOT on the J3 side (F118). In the data, through
the tools: both pin 1s at x −24.325 (the antenna end); J1 z +11.43, UART socket z +7.2 (the
"UART" print at z +1.205), Reset z +5.0, RGB LED z +6.2, J5 z +6.59; J3 z −11.43, USB socket
z −7.2 (the "USB" print at z −2.221), Boot z −5.0, power LED z −8.86. The left side of the flat
drawing is +z, so it matches. The RGB LED sits beside J1 pins 13 and 14 and J5 beside J1 pins 9
and 10 (research notes for builder 19). No render was made here (the task forbids building the
site), so the check must be repeated on the first render.

## Left out

- **5V pin input range:** no Espressif document gives one (F141). Shown as "Not specified by
  Espressif".
- **Maximum current per GPIO:** only typical values and default drive settings exist (F112,
  F150). Shown as "Not specified by Espressif".
- **Current the 3V3 pin can give:** not stated. Shown as "Not specified by Espressif". The
  regulator's 800 mA in the S3 BOM is not used (S3 BOM scope above).
- **Current the 5V pin can give on USB power, and any USB overcurrent protection:** no source
  (the schematic shows only D1 and D7 between the sockets and the 5 V supply). Shown as "Not
  specified by Espressif".
- **Board thickness:** no C6 source; 1.6 mm estimate.
- **Board operating temperature:** none; only the module's −40 to 85 °C is shown.
- **The metal shield's own size and position on the module:** no fact in `research.json` gives
  it (F156 gives only the module's 18 × 25.5 × 3.1 mm). The can is an estimate measured from
  Espressif's photo (see Parts).
- **The marking on the module's shield in Espressif's v1.2 photos:** both the annotated and the
  isometric photo (`c6-front-photo`) show the shield printed "ESP32-C6-WROOM-1", the CMIIT ID
  lines and "XXN4", which looks like the 4 MB module, while the ordering table and the module
  datasheet give the board's module as the N8 with 8 MB (F3, F4). Read in fix round 1 from
  enlarged crops; research recorded the photos (F183, F184) but not this marking, so it is not on
  the page. The page models the N8 that the recipe's Boards table and the ordering table name,
  whatever the photos show. See Notes for the coordinator 6.
- **Module board thickness:** not in `research.json`; 0.8 mm estimate.
- **RGB LED maker part number, package and height:** the schematic says only WS2812B. Estimates.
- **USB-C socket part number, size and height:** footprint name only. Estimates.
- **J5 part number and height on board v1.2:** not given by any layout or drawing. Estimates;
  drawn over the footprint. Which way J5 lies is not given by a drawing either: Espressif's photos
  show it flat (F184), and the page says it draws J5 upright although v1.2's lies flat.
- **Which J5 pin is on VCC_3V3 and which on ESP_3V3:** the schematic text does not number J5's
  pins, so the page does not say.
- **Header strips J1 and J3: part number, plastic height, pin length:** not stated; the header
  builder draws them, so no number was needed.
- **Power LED part number and package:** "RED LED" only. Estimates.
- **U6 (BC847BDW1T1G), D1, D7, D11 and the ESD diodes:** not drawn as parts; no watch-out names
  them (recipe Shapes table). The bridge's text names U6, and the 5V notes name D1 and D7.
  C13, C14, C15, C16 and R14 are not fitted (F129).
- **U3's pin 1 in words:** no source says which corner; the `rot` rests on the outline's cut
  corner (Shapes and turns).
- **1U version:** no C6 ordering list names one (coordinator answer 4), so no alias.

## Known but not shown on the page

In `research.json` with sources, but with no place on the page:

- Only GPIO0 to GPIO7 can wake the chip from deep sleep (F201, F202). GPIO9 (Boot) and every
  J3 GPIO cannot.
- ADC ranges and accuracy after calibration, 0 to 3300 mV within ±40 mV at the highest
  attenuation, for chips from date code 212023, measured with Wi-Fi off and a 100 nF capacitor
  (F91, F92, F206). The page says only that accuracy depends on when the board was made
  (`pinIntro`), and its board-versions conflict says that boards from July 2023 are calibrated at
  more points while older ones get their range and accuracy on request (F19).
- At reset GPIO9 has its pull-up, GPIO13 the USB pull-up, GPIO18 to GPIO23 weak pull-ups, and TX
  and RX weak pull-ups after reset (F111).
- GPIO9's internal pull is about 45 kΩ, so a boot button must pull it down strongly (F104).
- Inputs read high above 0.75 × VDD and low below 0.25 × VDD; outputs reach 0.8 × VDD and
  0.1 × VDD (F148, F149).
- While eFuses are written, VDDPST2 must not exceed 3.3 V (F153).
- Peak radio currents: Wi-Fi 382 mA, Bluetooth LE 309 mA, 802.15.4 302 mA (F154); deep sleep
  7 µA for the chip (F155).
- The ROM prints at 115200 baud (F204).
- The board needs a USB-A to USB-C cable (F140). The page gives the guide's charge-only cable
  warning (F207) on the USB-to-UART port.
- Both sockets have 5.1 kΩ CC resistors and may be plugged in together (research
  alsoWorthKnowing 4); the 5V pin sits after the Schottky diodes (alsoWorthKnowing 3).
- GPIO0 and GPIO1 double as inputs for an optional 32 kHz crystal; none is fitted
  (alsoWorthKnowing 7).
- Arduino's JTAG Adapter and Zigbee Mode menus, and CPU speeds down to 10 MHz (alsoWorthKnowing
  9). Wi-Fi needs 80 MHz or more.
- The pin picture's specs box and its strapping labels (alsoWorthKnowing 10).
- Espressif's terms say the board has no CE, UL or CCC certification (alsoWorthKnowing 11).
- CHIP_PU timing and the R5 / C6 reset network (alsoWorthKnowing 12).
- GPIO14 is not brought out because the module uses the QFN40 chip with external flash
  (alsoWorthKnowing 16).
- The back of the board also prints "www.espressif.com" and "HF" (alsoWorthKnowing 5).

## Conflicts not shown on the page

The page shows eleven conflicts, covering research conflicts 1 to 4, 7 to 10 and 12 to 15
(conflict 14 now with the ADC calibration change too). Not shown:

- Research conflict 5 (width labels): no disagreement in value.
- Research conflict 6: the guide and esptool name the datasheet section "Strapping Pins";
  datasheet v1.6 calls it "3 Boot Configurations". Citations use the datasheet.
- Research conflict 11: the module datasheet says "up to 8 MB" while its table lists a 16 MB
  version. Irrelevant to the N8.
- Not a research conflict: the "XXN4" marking on the module in Espressif's v1.2 photos against
  the N8 of the ordering table (Left out; Notes for the coordinator 6).

## Notes for the coordinator

1. **PWM tags (raised again by the fix round 2 reviewer, finding 7).** Research notes for builder
   8 ask for `pwm` on every GPIO. The page follows the S3 pilot and the worked example instead
   (README: "When a rule here is unclear, do what that folder does"): no pin is tagged, and
   `pinIntro` says every GPIO can do PWM and interrupts. The reviewer rated it polish and noted it
   matches the accepted S3 board, so it was not changed. If the catalogue should tag PWM where a
   maker marks it (Espressif's C6 pin picture marks every GPIO, F87), that is a one-line change per
   pin, best made on all Espressif boards at once. Please rule.
2. **The can.** The C6 research has no shield size. Since fix round 1 the can is 16.5 × 17.6 mm,
   measured from Espressif's v1.2 annotated photo (How positions were obtained, step 3), so the
   module's side pads show as on the photo. A research fact from the C6 module datasheet's
   Figure 10-1 would replace the photo reading with a datasheet size.
3. **J5.** The `jumper` builder draws an upright shunt. The v1.2 J5 is right-angle; Espressif's
   photos show the shunt lying flat (F184) and, read from the annotated photo in fix round 1,
   running from the holes toward the USB end (+x), about 6 mm past them. The shape library has no
   right-angle jumper, so it is drawn upright over the footprint at an estimated 8.5 mm (2.5 mm
   before fix round 3), which is how board v1.1 looks. Since fix round 2 the page says so plainly (`modelNote`, J5 part text and
   the "Drawing from the v1.1 file" conflict: drawn upright although on v1.2 boards it lies flat,
   `{c6-front-photo}`), instead of calling the direction an estimate. The recipe settled `jumper`,
   so this is not a blocker. A flat, +x-pointing jumper shape (or a `rot` on `jumper`) would let
   the page match the photo.
4. **GPIO15 is Careful again (fix round 2, reviewer finding 4).** Fix round 1 had removed its
   warning under the settled rule on pins read at reset. The reviewer pointed out that the C6
   guide, unlike the S3 guide, flags GPIO15 on this board's own pin table (F34), that recipe step
   11 and research notes for builder 3 ask for Careful on all five strapping pins, and that the
   datasheet's caution list (F106), which the page already uses for GPIO4 to GPIO7, TX and RX,
   names GPIO15 too. The warning is back, saying the chip ignores its level while the eFuses are
   unchanged (F99). The reviewer asked the coordinator to rule: to go back to fix round 1, delete
   GPIO15's `warning` and restore the note "Espressif marks it as read at reset, but the chip
   ignores it unless a one-time chip setting (an eFuse) is changed {c6-user-guide}
   {esp32c6-datasheet}. It has no internal pull resistors {esp32c6-datasheet}."
5. **Second I2C bus.** GPIO6 and GPIO7 carry a second `i2c` bus with `default: true` and signals
   SDA1 and SCL1, so the datasheet page will show "Default I2C SDA1" beside "Default I2C SDA" on
   GPIO23. Worth a look on the first render.
6. **Module marking in Espressif's photos.** Both v1.2 photos show "XXN4" on the module's shield,
   which looks like the 4 MB module, while the ordering table says N8 with 8 MB (F3, F4). Research
   read the photos (F183, F184) but did not record the marking, so the page does not show it
   (Left out). A research fact quoting it would let the page add a "Where sources disagree" line
   ("Espressif's photos show a module marked N4; the ordering table says N8"); the N8 still
   decides the page.
7. **New source on the page.** The module part's sources now include `c6-front-photo` (added to
   `sources` from research, unchanged), because the can's size is measured from that photo. Since
   fix round 2 the J5 part cites it too (F184).
8. **New fact not yet second-passed (fix round 2).** F208 (`c6-pcb-layout`, page 3: "UART" and
   "USB" printed beside the two USB-C ports on board v1.2) was added to `research.json` at the
   reviewer's request (finding 5), from a fresh download of the v1.2 layout (same size as research
   recorded). No existing fact, claim, value or quote was changed. The second reader should check
   F208 like any other fact. The USB watch-out and both USB port summaries now cite
   `{c6-pcb-layout}` for the print instead of the v1.1 DXF.
