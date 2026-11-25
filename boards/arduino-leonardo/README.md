# Arduino Leonardo: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact behind it (148 facts). F1 to F140 were written and second-passed by the researcher on
2026-11-24. Fix round 1 (2026-11-25) added five facts, F141 to F145, and one conflict entry,
`conflictsBetweenSources[14]`, each marked "Added by the builder in fix round 1"; the fix round 2
reviewer checked F141 to F145 against live copies of their sources, and their second-pass entries
now record that. Fix round 2 (2026-11-25) added F146, which the fix round 3 reviewer checked
against the board file; its second-pass entry now records that. Fix round 3 (2026-11-25) added two
facts, F147 and F148, marked "Added by the builder in fix round 3", which have no second-pass entry
yet. Apart from the housekeeping listed under fix rounds 2 and 3, no build has changed a
researcher's fact. These notes record how the geometry was read, what is an estimate, the licence
of every maker file used, the choices made while writing the page, and what was left out.

### Fix round 3 (2026-11-25)

| Finding | Change |
|---|---|
| 1, wrong | The absolute-maximum row "Voltage on RESET" (−0.5 to 13 V, F91) is removed. 13 V is Microchip's rating for the chip's own RESET pin; on this board both RESET header pins are tied through diode D2 to the 5 V rail (F74), so the row would have told a beginner the board's RESET pins take 13 V. It is under "Left out". The absolute-maximum table now has four rows; the Uno page has no RESET row either. |
| 2, unsupported | The ICSP +5V warning now reads "Wired to the 5V pin. {cad-files} Feeding power into the 5V pin is not recommended: it can damage the board's regulator. {power-pins-guide}". "An output" and the `{leonardo-pinout}` citation are gone, and so is the pin's `functions` entry "5 V output": no research fact gives the ICSP pin's direction (F46 covers only J3, F62 does not record the page 3 arrow), so the page leaves the direction unsaid. The same-net link rests on F146. See "Left out" and Notes for the coordinator. |
| 3, unsupported | New fact F147 (`cad-files`): RN2 is a four-resistor array valued 1K (`.brd` line 20856, `.sch` line 33158, deviceset 4R-N with gates A to D, CAY16 pad map), so RN2A (ON LED), RN2C (TX) and RN2D (RX) are 1 kΩ each. The ON LED's "through a 1 kΩ resistor. {cad-files}" now rests on F70 with F147, and F147 also backs the 1 kΩ in the TX and RX LED texts, which F70's claim gave without a quoted value. No `board.json` text changed for this finding. F70 itself is unchanged, because this build changes no researcher fact (see Notes for the coordinator). |
| 4 | `{cad-files}` added before `{power-pins-guide}` on "this pin carries that supply's voltage" in the VIN note and on the same sentence in the barrel jack's text (F80 and F140), as on the Uno page. |
| 5 | The 3V3 drive row's note now ends `{power-pins-guide}` (F86). |
| 6 | The VIN absolute-maximum note is now "Not specified by Arduino. Arduino's full pinout gives 6 to 20 V for VIN as an input range. {leonardo-pinout}". The `{product-page}` citation is gone from the note; the row's `src` keeps `product-page`, as the temperature row's does. |
| 7 | `pinIntro` adds one sentence after the pinout one: where Microchip's datasheet differs from the pinout, the page follows Microchip, so the inverted OC4D is on pin 12 only and ICP3 is on pin 13 (see Where sources disagree), and OC0A, OC4B and CLKO are spelled with the letter O where the pinout prints a zero. It cites `{atmega32u4-datasheet}` (F137, F141 and new F148, Microchip's port B table, p.74) and `{leonardo-pinout}` (F54, F58). `atmega32u4-datasheet` is added to the `src` of D10 (OC4B) and D11 (OC0A); D13 already had it. |
| 8 | The supply capacitors' facts are now "Value: 10 µF", "Library description: Polar tantalum" and "Case: B (footprint SMC_B)". The library's description says "Polar tantalum capacitors with solid electrolyte" but not "case B", which comes from the footprint's name (F119), so the reviewer's single row was split in two. The part stays, as on the Uno page (see Notes for the coordinator). |
| 9 | The op amp's summary now ends "compares half of the VIN supply with 3.3 V and drives the gate of the USB power switch" (F93, F106), so it states wiring, not a purpose, and the "Left out" sentence about the op amp's text is true as written. |
| 10 | `research.json`: a confirmed second-pass entry for F146 records the fix round 3 reviewer's check of the board file. |

`research.json` was edited by one script (`scripts/fix3_research.py` in the scratch folder). A raw
diff against the copy taken before it shows 25 changed lines: F147 and F148 appended, the F146
second-pass entry appended, page 74 added to the ATmega32U4 datasheet's link note, and one sentence
added to `about`. No claim, value or quote of an existing fact changed. No geometry changed, so the
position tool was not run again; the check script still finds all 38 pins at their pads
(0.000 mm), the holes and outline equal to the tool's output, and every citation, `src` key and
`sharedWith` consistent.

### Fix round 2 (2026-11-25)

| Finding | Change |
|---|---|
| 1, unsupported | The limits tables now follow the recipe's Leonardo decision (Tech Specs, the ATmega32U4 datasheet and, by answer 5, the full pinout). Removed: the recommended row "Current the jack supply should be able to give" (1 A, power guide only) and the drive row "Current from the 5V pin, as Arduino's power guide gives it" (1 A, power guide only); both are under "Left out". The VIN absolute-maximum row keeps "Not specified by Arduino" and the pinout's 6 to 20 V, and loses the NCP1117's 20 V and its source (src is now `product-page`, `leonardo-pinout`). `limits.note` now says which three documents the limits come from. The 20 V regulator maximum stays in the 5 V regulator's part text, which is not a limits row. |
| 2, unsupported | New fact F146 (`cad-files`): U2's VCC pads 14 and 34 and UVCC pad 2 are on the +5V net with the 5V pin (J3 pad 5); AVCC pads 24 and 44 are on net AVCC, fed from +5V through L1. The first watch-out now says "The chip's supply pins are wired to the 5V pin, so a signal pin takes at most 0.5 V more than the 5V pin: 5.5 V when the 5V pin is at 5.0 V. {cad-files} {atmega32u4-datasheet}". The signal-pin absolute-maximum row keeps 5.5 V, its src is `atmega32u4-datasheet` and `cad-files` (no longer `product-page`), and its note says the 5.5 V holds when the 5V pin is at 5.0 V and is 0.5 V above the 5V pin at any other voltage. |
| 3 | `{leonardo-pinout}` added to the notes of the recommended VIN row and the per-pin drive row, and `leonardo-pinout` to both rows' `src`. |
| 4 | `tagFootnote` now reads "Using `tone()` disturbs PWM on pin 5, because both use timer 3. {tone-cpp} {pins-arduino-h}". |
| 5 | D13's `functions` are now PC7, ICP3, CLKO, OC4A (Microchip's order, F137). The conflict "ICP3 on pin 5 or pin 13" now ends "This page follows Microchip, the chip's maker, as it does for OC4D: ICP3 on pin 13, not on pin 5." and cites `pins-arduino-h` for "PC7, which is pin 13" (F36), as the OC4D entry does. One sentence appended to `conflictsBetweenSources[9]` says so. |
| 6 | One name per thing: the board's virtual serial port is "the USB serial port" (pin intro, D0 and D1 notes, the serial watch-out's title and text, the micro-USB socket's and the reset button's text); a computer's physical port is "a computer's USB socket" (micro-USB socket text and the 5V-on-USB drive row's note). "USB connection" stays for the link itself. |
| 7 | `modelNote` now says the crystal's 3.2 × 2.5 mm comes from its footprint in the board file, before "The other parts take their sizes from their makers' datasheets." |
| 8 | The SKU conflict now adds "Read in order, the declaration pairs A000052 with "with headers", the opposite of the pairing this page uses. {ce-declaration}" |
| 9 | The 5V pin's warning cites `{leonardo-pinout}` (F46) for "An output." The ICSP +5V warning reads "An output, wired to the 5V pin. {cad-files} {leonardo-pinout}"; its note, which said the same, is now "The board's 5 V supply. {cad-files}". |
| 10 | `research.json`: second-pass entries for F141 to F145 record the reviewer's live checks; the ATmega32U4 datasheet's link note lists pages 7, 78 and 79; F138's locator says "fourth" paragraph, as its second-pass recheck asked; `about` says which four sources were opened again on 2026-11-25 and for which facts; the CAD zip's link note records the fix round 2 download. `checkedOn` stays 2026-11-24 (see Notes for the coordinator). |

The research file was edited by one script (`scripts/fix2_research.py` in the scratch folder); a
diff against the copy taken before it shows only the changes above. The position tool was run again
on the fresh download: its output is identical to round 1's and has no warnings, and the check
script still finds all 38 pins at their pads (0.000 mm), the holes and outline equal to the tool's
output, and every citation, `src` key and `sharedWith` consistent.

### Fix round 1 (2026-11-25)

| Finding | Change |
|---|---|
| 1, wrong | D6 now lists `OC4D`; D12 keeps `OC4D (inverted)`. Microchip's port D table added as F141 and the core's comment table as F142; new conflict "Inverted OC4D on pin 6 or pin 12" on the page and in `research.json`. `atmega32u4-datasheet` added to the `src` of D6 and D12. |
| 2, wrong | The analog-names conflict now says "the board file's silk texts agree with the core", not "the board's printing". |
| 3 | Both RESET warnings are one sentence and cite Microchip's RESET pin description (new F143) instead of the pinout's bar. The reset button's summary, which said the same thing, now cites it too. |
| 4 | The 5 V regulator's text says 20 V is its absolute maximum input and that onsemi warns more can damage it (new F145), then gives Arduino's 7 to 12 V. |
| 5 | The first watch-out explains "absolute maximum ratings" with Microchip's notice (new F144), drops VCC and VBUS, and says "its own supply voltage", which is the board's 5 V. For one name per thing, the 200 mA limit is "through its supply and ground pins" in the watch-out, the absolute-maximum row and the drive note (they said "VCC and GND pins"). |
| 6 | The power watch-out's title is now "Power: 7 to 12 V into the jack or VIN; 5V and 3V3 are outputs", and its text adds "The 5V and 3V3 pins are outputs" from the full pinout (F46). |
| 7 | The main chip's QFN sentence is split: the footprint cites `cad-files`, NOT USED cites `leonardo-schematic`. |
| 8 | The VIN absolute-maximum note says no Arduino document gives one, and that the full pinout's 6 to 20 V is an input range. |
| 9 | New absolute-maximum row "Voltage on RESET", −0.5 to 13 V (F91); the signal-pin note no longer mentions RESET and VBUS. |
| 10 | Not changed; left to the coordinator (see Notes for the coordinator). |
| 11 | The 3V3 conflict says 150 mA, as the drive note does; "Arduino's pinout" is now "Arduino's full pinout" in the 3.3 V regulator and ON LED texts. |

Nothing else in `board.json` changed. No geometry changed, so no position tool was re-run; the
earlier check script still finds all 38 pins at their pads (0.000 mm), the holes and outline equal
to the tool's output, and every `sharedWith` and citation consistent.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the long side (USB end negative, as at the top of Arduino's full pinout), `z` across it
(`+z` is the J3 and J4 side, the left of the flat drawing; `-z` is the digital side). Shapes stand
on the top face; `h` is height above it. Every part drawn is on the top face: the only parts on the
underside, R2 and R3, are valued NM (not mounted) and are left out (F121).

## Maker files used for the model

Nothing below is copied into the repository. Each file was downloaded on 2026-11-25 into its own
empty folder under the build scratch directory, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `A000057-cad-files.zip`: `Leonardo_Rev3d.brd` (Eagle 9.3.0, 1715692 bytes) and `Leonardo_Rev3d.sch` | Listed under Downloads on https://docs.arduino.cc/hardware/leonardo/ (downloaded from https://docs.arduino.cc/static/fd50e8f3be44a3217bbfd5d123295bdf/A000057-cad-files.zip, 414486 bytes, Last-Modified 05 Oct 2026, the same size the researcher recorded; the hash part of that URL changes when Arduino updates the file) | Outline, holes, header pads, part positions, every pad of the parts drawn, footprint silk and documentation outlines, silk text | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." (F126). Positions are used as facts, with attribution through the source list. |
| `A000057-full-pinout.pdf`, pages 1 and 2 | https://docs.arduino.cc/resources/pinouts/A000057-full-pinout.pdf (253625 bytes, Last-Modified 06 Nov 2026, "Last update: 25/11/2025") | Page 2 rendered at 80 dpi for the mirror check, and its right-hand function labels at 300 dpi to read the bars over timer names (see "Choices" below) | CC BY-SA 4.0 (licence box on every page, F128). Not copied. |

Opened in fix round 1 (2026-11-25), each into its own new empty folder, for the facts F141 to F145:

| File | Link | What was read | Licence |
|---|---|---|---|
| ATmega16U4/32U4 datasheet, Atmel-7766J (5610594 bytes, 438 pages, the size the researcher recorded) | https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7766-8-bit-AVR-ATmega16U4-32U4_Datasheet.pdf | p.7 section 2.2.14 RESET (rendered at 110 dpi), p.78 Table 10-8 Port D (rendered at 130 dpi to see which OC.4D has the bar: only PD6's), p.79 PD6 entry, p.383 notice | None printed: facts and links only |
| `pins_arduino.h`, Leonardo variant (9870 bytes, the size in the source's link note) | https://raw.githubusercontent.com/arduino/ArduinoCore-avr/master/variants/leonardo/pins_arduino.h | Comment table, lines 175, 176, 182, 183 | LGPL 2.1 or later (F129) |
| NCP1117/D Rev. 31 (1750668 bytes, the size the researcher recorded) | https://www.onsemi.com/download/data-sheet/pdf/ncp1117-d.pdf | p.2 Maximum Ratings table and the paragraph under it | None printed: facts and links only |

Opened in fix round 2 (2026-11-25), into a new empty folder, for F146:

| File | Link | What was read | Licence |
|---|---|---|---|
| `A000057-cad-files.zip` (414486 bytes, Last-Modified 05 Oct 2026); `Leonardo_Rev3d.brd` and `.sch` extracted into a second new empty folder, byte-identical (SHA-256) to round 1's copy | The same `/static/fd50e8f3be44a3217bbfd5d123295bdf/` URL, listed under Downloads on https://docs.arduino.cc/hardware/leonardo/ | `.brd` signals +5V (lines 20956 to 20982) and AVCC (22217 to 22223); `.sch` deviceset ATMEGA32U4-XU, device AU, pin-to-pad connects (lines 18029 to 18044) | CC BY-SA 4.0 (F126) |

Read again in fix round 3 (2026-11-25), with no new download, from the copies above:

| File | What was read | For |
|---|---|---|
| Fix round 2's `Leonardo_Rev3d.brd` (SHA-256 4c453e3f8c70275ff14fd190df49f240063b61ef2d1507fe096fa45b65d116ba, 1715692 bytes) and `.sch` | `.brd` line 20856 (element RN2, value 1K) and the RN2 contactrefs; `.sch` line 33158 (part RN2), deviceset 4R-N (gates A to D, lines 19775 to 19778) and device CAY16's pad map (lines 19828 to 19835); the SMC_B package description (`.brd` line 13285) for finding 8 | F147 |
| Fix round 1's ATmega32U4 datasheet (5610594 bytes) | p.74, section 10.3.1 and Table 10-3 (Port B), rendered at 130 dpi to see the bars, and its text layer to tell the letter O from a zero | F148 |

Body sizes and heights come from the part makers' datasheets named in the parts table (Microchip,
onsemi, Texas Instruments, Bourns), as recorded in `research.json`. None prints an open licence:
numbers only, with links. The schematic PDF (CC BY-SA 4.0, F127) and the core files (LGPL 2.1 or
later, F129) were read by the researcher; this build took their facts from `research.json`.

## How positions were read

One command, from the repository root, with the `--top` value the recipe gives (USB end at the
top):

```
python3 -I tools/positions/eagle.py <scratch>/Leonardo_Rev3d.brd --top left
```

The tool printed no warnings. Its frame matches the recipe's anchors: outline 68.58 × 53.34 mm;
JP1 centre at site (-4.064, -24.13) from Eagle (-4.06, 24.13); U2 at site (12.7, 10.16) from Eagle
(12.70, -10.16); four 3.2 mm holes at the Uno positions. So site x is Eagle x and site z is minus
Eagle y, as the recipe requires. The three curved corners came out as 15 degree chords and the
stepped, chamfered end away from the USB socket is in the polygon, so the outline is the tool's 27
points unchanged. No scaling was needed: the Eagle file is in millimetres.

The tool lists pads only for through-hole parts, and its part boxes are pad areas. Two helper
scripts in the scratch folder imported `tools/positions/eagle.py` and `frame.py` unchanged and
called their own placer, `outline_geometry` and `Frame.point`, so no axis was converted by hand:

- one printed every pad of the parts drawn, surface pads included, and the box of each drawn
  layer of their footprints (top silk, layer 21; documentation, layer 51). Pin 1 of U2, U3, IC2
  and T1, the lead side of IC1, and the cathode of D1 were read from it to set `rot`;
- one printed each line of the footprints of J1, EXTPOWER, RESET and Y1, to find the body outline
  inside each silk drawing.

A script then recomputed all 38 pin positions from `board.json` with the rule in design 18.4 and
compared them with the tool's pads: all match to 0.000 mm. The holes and outline in `board.json`
are equal to the tool's output, checked by the same script. The same script checked that the two
pairs of positions with the same `code` (D2 and D2/SDA, D3 and D3/SCL) have the same functions,
tags and buses, and that every `sharedWith` matches the parts' `pins` both ways.

**Mirror check** (against pages 1 and 2 of the full pinout, rendered at 80 dpi; both draw the board
the same way, USB at the top): barrel jack top left (z +18.87), micro-USB socket top
right of centre (z -11.43), J3 and J4 on the left (z +24.13) with NC at the top and A5 at the
bottom, JP1 and J2 on the right (z -24.13) with D3/SCL at the top and D0/RX at the bottom, the reset
button top right (-27.94, -22.73), the four LEDs in a row near the USB end, from left of centre
(ON, z +10.16) to just right of it (RX, z -1.27), and
the 2 × 3 ICSP header at the bottom just right of centre with pad 1 at the right end of the upper
row, as the pinout's "5 3 1" over "6 4 2" shows (F62). All match. This was checked on coordinates;
the rendered check is left to `board:check`, which this build did not run.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 68.58 × 53.34 mm | Eagle outline (tool), F22 | Exact to the file |
| Thickness | 1.6 mm | No source gives it (`research.json` leftOut) | **Estimate** (settled rule) |
| Outline | Polygon, 27 points | Tool, F123 | Exact; arcs as 15 degree chords |
| Holes | (31.75, -8.89), (31.75, 19.05), (-19.05, -24.13), (-20.32, 24.13), all 3.2 mm | Tool, F122 | Exact |
| Mask colour | Teal `#0E7C86` | No Arduino text states the colour; the pinout draws the board teal | Choice, not a sourced fact |
| Pad colour | Tinned `#C3CBD8` | No source states the pad finish | **Estimate** |

## Headers

| Header | Eagle element | Style | Origin (pin 1) | Direction | Pin 1 is |
|---|---|---|---|---|---|
| `j3` | J3, 1X08, `8x1F-H8.5` | `female-up` | (-6.35, 24.13) | step +1 along x | NC, at the USB end |
| `j4` | J4, 1X06, `6x1F-H8.5` | `female-up` | (16.51, 24.13) | step +1 along x | A0 |
| `j2` | J2, 1X08, `8x1F-H8.5` | `female-up` | (29.21, -24.13) | step -1 along x | D0/RX, at the far end |
| `jp1` | JP1, 1X10, `10x1F-H8.5` | `female-up` | (7.366, -24.13) | step -1 along x | D8; pad 10 (D3/SCL) is nearest the USB |
| `icsp` | ICSP, 2X03, value `ICSP` | `male-up`, 2 rows, zigzag | (29.337, -3.81) | step +1 along z, second row at +x | MISO |

Pins are in the board file's pad order (pad 1 is pin 1), 38 in all (F44, F48, F52, F56, F61). J2 pad
8 (D7) and JP1 pad 1 (D8) are 4.064 mm apart, not 2.54 mm (F60); two headers express that with no
trick. The shield headers are 8.5 mm tall female headers (F120); the data format has no header
height field, so that number is not in `board.json`. The ICSP header is drawn fitted: the Features
text names "an ICSP header" (F11) and the pinout's page 3 draws it (F62); the schematic's
"3x2M_NM" text belongs to a ground symbol, not to the header (research note).

**Printed labels.** From the silk text on layers 21 and 25, matched to the nearest pad (the tool's
`silk` list; F47, F51, F55, F59): `RST`, `3V3` and `5V` on J3 (where the pin table says RESET,
+3V3 and +5V), `0` to `13` on J2 and JP1, and `RX1` and `TX1` printed about 4.6 mm inboard of the
`0` and `1`, so those two are `RX1 0` and `TX1 1`, as the Uno page writes `RX 0`. IOREF, GND, VIN,
AREF and A0 to A5 print the same as their names, so `printed` is left out. J3 pad 1 has no label.
JP1 pads 9 and 10 get no `printed`: the file's SDA and SCL texts lie outside the board outline (site
z -29.0 and -29.1 against the edge at -26.67), and so do A6 to A11 and (AIN0), so those labels go
in no field (F55, F59, research leftOut). The PWM marks (`#` on the silk, `~` on the poster) go in
no field (recipe answer 3); they fall on 3, 5, 6, 9, 10, 11 and 13, the same pins as
`digitalPinHasPWM`. The ICSP header has only a `1` beside pad 1.

## Choices made while writing the page

- **Pin names** are the pinout's labels (F46, F49, F53, F57, F62): `D0/RX`, `D1/TX`, `D2` to `D13`,
  and `D2/SDA` and `D3/SCL` for JP1 pads 9 and 10. Because those names are not a bus role and
  nothing else, all of these are category `digital` (README category table); the Uno page's
  `SDA` and `SCL` were `bus` because its pinout named them only SDA and SCL. The ICSP pins use
  MISO and MOSI, the names in the core and the board file, with CIPO and COPI in `functions` and a
  conflict entry (recipe pitfall 12).
- **Numbers in code.** ICSP MISO, SCK and MOSI have `code` 14, 15 and 16, the core's `MISO`, `SCK`
  and `MOSI` (F30). D4, D6, D8, D9, D10 and D12 keep their digital number in `code`; their analog
  names A6 to A11 are separate numbers 24 to 29 (F25), so their notes say to use `A6` and so on with
  `analogRead()` (research note; recipe answer 4 makes them `digital` with `analog-in`).
- **Bars over names.** The pinout draws a bar over some names (rendered and checked at 300 dpi):
  OC4A on pin 5, OC4B on pin 9, OC4D on pins 6 and 12, and RTS on pin 11. The page writes a barred
  timer output as `OC4A (inverted)` and so on, and the barred RTS as `RTS (active low)`. Microchip's
  tables confirm the bar on pin 5 (PC6, F137) and on pin 12 (PD6, F141), and put the plain OC4D on
  pin 6 (PD7, F141), so pin 6 lists `OC4D` with no "(inverted)". The pinout's bar on pin 6 and the
  core comment's `#OC4D` on pin 6 (F142) go in the conflict "Inverted OC4D on pin 6 or pin 12"; the
  page follows the chip maker, as it does for ICP3, and the core's own code agrees (pin 6 runs on
  `TIMER4D`, F38).
- **Misspellings** in the pinout (`0C0A`, `0C4B`, `CLK0`, F58) are written OC0A, OC4B and CLKO,
  with the letter O, as Microchip's port tables print them: OC0A on PB7 and OC.4B on PB6 (F148,
  Table 10-3), CLKO on PC7 (F137, Table 10-6). The page drops Microchip's dot in OC.4B, as the
  pinout writes it on pin 9 (F58). Since fix round 3 a `pinIntro` sentence says the page follows Microchip
  where it differs from the pinout, for these spellings and for OC4D and ICP3.
- **The ICSP +5V pin's direction is left unsaid** (fix round 3). Its warning says it is wired to
  the 5V pin (F146) and repeats the power guide's advice against feeding power into the 5V pin;
  its `functions` entry is gone. The J3 5V pin keeps "An output" and "5 V output", which F46 (the
  pinout's page 1 arrows) supports.
- **ICP3** is on pin 13 (fix round 2): Microchip's port C table puts it on PC7 (F137), which is pin
  13 (F36), and the pinout's ICP3 on pin 5 is shown under "ICP3 on pin 5 or pin 13"
  (`conflictsBetweenSources[9]`). The page follows the chip maker for alternate-function names, the
  same ruling as for OC4D; README rule 3 has no row for them (see Notes for the coordinator).
- **PWM tags with `limited`.** Pins 9 and 10 (the Servo library turns their PWM off, F134) and pin 5
  (`tone()` runs on timer 3, F131, and timer 3 makes pin 5's PWM, F38; `conflictsBetweenSources[10]`
  says the page follows the code). `tagFootnote` explains both, saying what happens to pin 5's PWM.
- **Limits** (fix round 2) come only from the documents the recipe's Leonardo decision and answer 5
  name: Tech Specs, the ATmega32U4 datasheet and the full pinout. Where none gives a value a beginner
  will ask about, the row says "Not specified by Arduino". The power guide appears in limits rows
  only as a second source for the 7 to 12 V supply row (Tech Specs gives the same), as the 150 mA in
  the 3V3 row's note (a disagreement, with the pinout's 50 mA used), and in the note of the
  "Current from the 5V pin on USB power" row, which says "Not specified by Arduino" (see Notes for the
  coordinator).
- **The signal-pin maximum** is Microchip's "VCC + 0.5 V" (F91) with VCC on the +5V net, the same net
  as the 5V pin (F146). The page gives 5.5 V and says it holds when the 5V pin is at 5.0 V; on USB
  power the rail passes the fuse and the USB power switch (F93), so the page states the limit against
  the 5V pin's voltage rather than a fixed 5.0 V supply.
- **Pins 0 and 1** carry no Careful warning: on this board they reach only the header and the
  ATmega32U4 (F66), so the Uno's USB-chip warning does not apply. Their notes say they are
  `Serial1` and repeat the serial reference's RS232 caution (F138).
- **"Pulling it low resets the ATmega32U4"** on both RESET positions and in the reset button's
  summary rests on Microchip's RESET pin description (F143) and the button wiring between RESET and
  ground (F114). Each RESET warning is one sentence: wired to the button (F114), resets the chip
  (F143), drops the USB connection (F76).
- **A000052** is listed as an alias: Arduino's EU declaration covers the Leonardo with and without
  headers under A000052 and A000057 (F4), so a person typing either SKU wants this page. `variant`
  stays A000057 (recipe decision), and the SKU question is a conflict entry.
- **The ICSP and 5V pins' `sharedWith`** name the 5 V regulator and the USB power switch, the two
  parts that feed the 5 V rail (F81, F93, F106).

## Parts

Centres are (x, z); sizes are w along x and d along z before turning. "Tool" means `eagle.py`'s
part centre (the pad area's centre). Every value marked **estimate** has no source.

| Part | Designator | Centre | w × d × h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` ATmega32U4 (`chip-leaded`) | U2, ATMEGA32U4-XUAU, TQFP44-PAD | 12.7, 10.16 | 12.0 × 12.0 × 1.2, rot 270 | Tool centre. Pad 1 at (18.5, 14.16): the +x, +z corner, so `rot` 270 puts the builder's pin-1 corner there; pads 1 to 11 run along the +x side toward -z, counter-clockwise as seen from above. 12.00 across the leads, 10.00 body, 1.20 max (F97, F98). U1, the QFN footprint at the same place, is left out (F96) | Exact |
| `usb` micro-USB socket (`usb-micro`, overhang) | J1, USB Micro, CON2_USB_MICRO_B_AT | -32.588, -11.43 | 5.08 × 7.11 × 2.6, rot 180 | Centre, w and d: the footprint's thick silk body outline placed by the tool's frame (x -35.128 to -30.048, z -14.986 to -7.874). The tool's pad-box centre is (-31.547, -11.43). The front line runs 0.84 mm past the board edge at -34.29 (F111), so the opening faces -x. The signal pads P1 to P5 sit at the back, x -30.15 | Position ±0.3 mm. **w × d from the silk outline, an estimate of the body; height 2.6 is an estimate** |
| `power-jack` barrel jack (`barrel-jack`, overhang) | EXTPOWER, POWERSUPPLY_DC21MMX | -29.35, 18.872 | 13.49 × 8.99 × 11.0, rot 180 | Silk outline x -36.093 to -22.606, z 14.376 to 23.368; 1.80 mm past the edge (F113). The tool's pad-box centre is (-25.603, 20.866) and its `asSocket` points at +z, which is wrong for this jack: its pins sit behind the body, and the silk's front line is past the board's USB edge | Position ±0.3 mm. **w × d from the silk outline, an estimate; height 11.0 is an estimate** |
| `reset-button` (`button`) | RESET, TS42 | -27.94, -22.733 | 5.95 × 5.78 × 2.5, rot 0 | Tool centre (pad box 10.0 × 5.9; pads at x ±4.2 from the centre, so the legs run along x). Body from the footprint's silk square, x -30.917 to -24.963, z -25.622 to -19.844, which is centred on the tool's centre. No part number on this board (research leftOut) | Position exact. **Body size and height are estimates** |
| `regulator-5v` (`regulator`) | IC1, NCP1117ST50T3G, SOT223 | -17.771, 9.525 | 7.0 × 6.5 × 1.8, rot 0 | Tool centre (the element origin is -17.78). Leads, pads 1 to 3, at x -14.681, tab pad 4 at x -20.879, so the leads face +x: `rot` 0. 7.00 across leads and tab, 6.50 body, 1.80 max (F101) | Exact |
| `regulator-3v3` (`chip-soic`) | U3, LP2985-33DBVR, SOT23-DBV | -9.525, 9.525 | 2.9 × 3.0 × 1.45, rot 90 | Tool centre. Pads 1 to 3 at x -10.825, pads 4 and 5 at -8.225: the three-leg row faces -x, so the builder's three-leg +z row turns there with `rot` 90, and pad 1 lands at the -z end of that row, as the builder draws pin 1. Length 2.9, the middle of 2.75 to 3.05, and height 1.45, the maximum (F103). `d` must be the size across the legs (the `chip-soic` legs are on its ±z sides, and a width under 0.9 of the length would draw three legs instead of five); `research.json` gives only the body width 1.45 to 1.75, so 3.0 is the width of the footprint's documentation outline (layer 51, 3.0 × 2.844) | Length and height exact to the datasheet's range. **Width across the legs, 3.0, is an estimate** |
| `op-amp` (`chip-soic`) | IC2, LMV358IDGKR, MSOP08 | -13.336, -7.62 | 3.0 × 4.9 × 1.1, rot 0 | Tool centre. Pads 1 to 4 at z -5.507, 5 to 8 at -9.732; pad 1 at (-14.311, -5.507), the -x, +z corner: `rot` 0. 3 × 3 body, 4.9 over the leads (middle of 4.75 to 5.05), 1.1 max (F105) | Exact. See the shape note below |
| `usb-power-switch` (`chip-soic`) | T1, FDN340P, SOT-23 | -16.51, -1.88 | 2.92 × 2.51 × 1.12, rot 270 | Tool centre. Pads 2 and 3 at x -15.494, pad 1 alone at -17.526: the two-leg side faces +x, so the builder's two-leg +z side turns there with `rot` 270. D 2.92, E 2.51 (across the legs), A max 1.12 (F107) | Exact |
| `usb-fuse` (`fuse`) | F1, MF-MSMF050-2 500mA, L1812 | -21.59, -17.145 | 4.55 × 3.24 × 0.85 | Tool centre; pads at x -19.64 and -23.54, so it lies along x. Middle of Bourns' 4.37 to 4.73 and 3.07 to 3.41 mm, and the 0.85 mm maximum height (F109) | Exact to the datasheet's range |
| `vin-diode` (`diode`) | D1, M7, SMB | -12.7, 19.05 | 5.59 × 3.81 × 2.3, rot 270 | Tool centre. Cathode pad C at z 16.85 (-z), anode A at 21.25, so the band faces -z: `rot` 270. "M7" is the board file's value, not a part number, so the page shows it as "Value in the board file" and sets no `partNumber`. w × d from the footprint's documentation outline (layer 51, 5.588 along the diode, 3.81 across) | Position exact. **Size and height are estimates** |
| `supply-capacitors` (`capacitor`, three shapes) | C8 (USB power), C10 (VIN), C12 (5 V), 10u, SMC_B | -21.59, -1.905; -16.51, 19.05; -8.89, 19.05 | 3.5 × 2.7 × 1.9 (C8, along x); 2.7 × 3.5 × 1.9 (C10, C12, along z) | Tool centres; pads along x for C8 and along z for C10 and C12. w × d from the footprints' documentation outline (layer 51, 3.5 × 2.7). The library calls them polar tantalum capacitors (F119); no part number exists in the files | Position exact. **Size and height are estimates** |
| `crystal` (`crystal-smd`) | Y1, 16MHz KX-7, CRYSTAL-3.2-2.5 | 14.605, -1.905 | 2.5 × 3.2 × 0.8 | Tool centre; w × d from the footprint's silk rectangle (2.5 along x, 3.2 along z), which is the 3.2 × 2.5 mm package of F115 | Position and footprint exact. **Height 0.8 is an estimate** |
| `led-on`, `led-l`, `led-tx`, `led-rx` (`led`) | ON, L, TX, RX, CHIPLED_0805 | (-29.845, 10.16), (-29.845, 6.35), (-29.845, 2.54), (-29.845, -1.27) | 2.0 × 1.25 × 0.8 each | Tool centres; pads along x. w × d from the footprints' documentation outline (layer 51). The values say only Green and Yellow (F116) | Position exact. **Size and height are estimates** |

### Every estimate, in one list

1. Board thickness 1.6 mm.
2. Pad colour (tinned); mask colour chosen from the pinout drawing.
3. Micro-USB socket body 5.08 × 7.11 mm (silk outline) and height 2.6 mm.
4. Barrel jack body 13.49 × 8.99 mm (silk outline) and height 11.0 mm.
5. Reset button body 5.95 × 5.78 mm (silk outline) and height 2.5 mm.
6. U3's width across its legs, 3.0 mm (documentation outline).
7. D1 body 5.59 × 3.81 mm (documentation outline) and height 2.3 mm.
8. C8, C10 and C12 bodies 3.5 × 2.7 mm (documentation outline) and height 1.9 mm.
9. Y1 height 0.8 mm.
10. The four LEDs, 2.0 × 1.25 mm (documentation outline) and 0.8 mm tall.

No pin position is estimated. The page's `modelNote` names items 1 and 3 to 10 in words. The
colours (item 2) are appearance, not model size, and are not in it.

### Shapes

No part uses `box`. Each shape follows the recipe's table: `chip-leaded` for the TQFP ATmega32U4,
`usb-micro` for the micro-USB B socket J1, `barrel-jack`, `button` for the TS42 reset button,
`regulator` for the SOT-223 NCP1117, `chip-soic` for the SOT-23-5 LP2985, the VSSOP-8 LMV358 and
the SOT-23 FDN340P (the recipe's small-smd-ic row), `fuse` for the 1812 fuse, `diode` for the SMB
diode, `capacitor` for the three case-B moulded capacitors, `crystal-smd` for the 3.2 × 2.5 mm
crystal, and `led` for the four 0805 LEDs.

Shape note for IC2: the LMV358IDGKR is an 8-leg VSSOP only 3 mm long. The `chip-soic` builder draws
any package under 4 mm long as a SOT-23-5 (shape conventions), so it shows five legs, not eight.
The data gives its true size; the drawing is a builder limitation, the same as on the Uno page.

Not modelled: U1 (the QFN footprint marked NOT USED), R2 and R3 (NM, the only bottom-side parts),
the fiducials FID1 to FID3 and the test points D-, D+, VUSB and GND (all DNP), FRAME1 (DNP), and the
passives and small parts R1, R4, C1 to C7, C9, C11, C13, C14, C22, RN1 to RN3, L1, L2, Z1, Z2 and
D2 (research note).

## Left out

From `research.json` (no allowed source, or no field for it):

- An Arduino datasheet for this board: none exists (the hardware page lists none; the URL returns
  404). So there is no Arduino operating temperature, no Arduino VIN absolute maximum, no mechanical
  drawing and no side view. The temperature row and the VIN maximum row say "Not specified by
  Arduino".
- Board thickness (estimated above).
- Current the 5V pin can give on USB power, and total current through all I/O pins: Arduino
  states neither. Both are drive rows with "Not specified by Arduino" and the nearest sourced
  facts in their notes.
- Current limits for IOREF and AREF; a USB connector voltage maximum for the board.
- Bootloader size; the page gives 28672 bytes for sketches instead.
- Differences between board revisions up to Rev3d.
- Part numbers and body sizes for J1, the jack, the reset button, the LEDs, Y1, D1 and C8, C10 and
  C12 (estimates above).
- What D1 is for: the page says only where it is wired.
- Pins read at reset or input-only pins: none named for this board.
- That the board has no radio (not stated in words).
- Printed labels for JP1 pads 9 and 10 and for A6 to A11 and (AIN0) (text outside the outline).
- The switching voltage of the +5V auto selector.
- Weight 20 g (Tech Specs only, nothing to check it against).
- The store page (recipe decision).

Added while building:

- ICP3 on pin 5: the pinout's placement is shown only as a conflict; the page lists ICP3 on pin 13
  (fix round 2, see Choices).
- From the limits tables, in fix round 2 (finding 1; the recipe's Leonardo decision allows only Tech
  Specs, the ATmega32U4 datasheet and the full pinout there):
  - the recommended row "Current the jack supply should be able to give", 1 A (F85, power guide
    only). The barrel jack's part text still says Arduino recommends a supply that can give 1 A;
  - the drive row "Current from the 5V pin, as Arduino's power guide gives it", 1 A (F86, power
    guide only). So the drive table has no row for the 5V pin on jack or VIN power: the power guide
    gives a figure, so "Not specified by Arduino" would not be true, and the recipe does not let that
    figure fill a row. The 5 V regulator's part text gives its "more than 1 A" rating (F100);
  - the NCP1117's 20 V absolute maximum input (F100, F145) from the VIN absolute-maximum row's note.
    It stays in the 5 V regulator's part text.
- What the op amp's follower stage is for (why pin 13 drives the L LED through it): no fact says
  so; the page gives only the wiring (F67).
- What the "+5V auto selector" does in use (that a supply on VIN turns USB power off): F93 gives the
  wiring and the schematic's name for the block, and `alsoWorthKnowing` describes the behaviour, but
  no fact states when it switches. The op amp's text gives the wiring and the block's name only.
- The 8.5 mm shield header height: sourced (F120), but the format has no field for it.
- Facts in `alsoWorthKnowing` not on the page: pin-change interrupts on 8 to 11, 14 to 17 and A8 to
  A10; the HWB pin; the serial buffer filling faster than on the Uno; the Features tab's
  "Battery Connector" heading and 9 V battery line; the unconnected USB ID pin; the IDE's upload
  settings; the design file's logo and "MADE IN ITALY" texts (recipe: none of it in the data).
  The page uses the JTAG one (F135, F136) for one sentence in `pinIntro`, and A0 to A5 as digital
  18 to 23 (F25) in their notes.
- The ATmega32U4's internal pull-up of 20 to 50 kΩ (F92): sourced, but no table row fits it.
- Microchip's −0.5 to 13 V rating for the chip's RESET pin (F91), removed from the
  absolute-maximum table in fix round 3. It is the chip's rating, not the board pins': on this
  board both RESET header pins (J3 pad 3, ICSP pad 5) are tied through diode D2 to the 5 V rail
  (F74). No source gives a maximum for the board's RESET pins, and no fact says what D2 is for, so
  the page states neither.
- Which way power flows on the ICSP header's +5V pin (fix round 3). The fix round 3 reviewer read
  the arrow on page 3 of the full pinout as pointing toward the board (an input), the opposite of
  the J3 5V arrow on page 1 (F46). No research fact records that arrow (F62 lists the ICSP names
  only), so the page says neither "input" nor "output" for this pin.

## Conflicts between sources not shown on the page

The page shows thirteen of the fifteen in `research.json`: `conflictsBetweenSources[0]` to `[11]`,
and `[14]`, added in fix round 1 and shown as "Inverted OC4D on pin 6 or pin 12". `[6]`, where all
sources agree the pin is unconnected and differ only in its name, is shown as "First pin of the
power header". Not shown, `[12]` and `[13]`:

- Board size: Tech Specs' 68.6 × 53.3 mm is the Eagle outline rounded, so it is not a conflict
  (recipe decision).
- The docs-content licence file names CC BY 4.0 in words but links CC BY-SA 4.0; nothing from
  docs-content is copied, so it does not touch the page.

## Notes for the coordinator

- **New facts not yet second-passed.** F147 (RN2 is a 1K four-resistor array) and F148
  (Microchip's port B table, p.74) were added in fix round 3 from copies this build downloaded in
  fix rounds 2 and 1 (see "Maker files used"). The second reader should check them like any other
  fact. F141 to F145 carry the fix round 2 reviewer's confirmations and F146 the fix round 3
  reviewer's.
- **F70 was not edited** (fix round 3, finding 3). The reviewer asked for RN2's value to go into
  F70's claim and quote; the task says not to change the research file's facts, so the value is in
  a new fact, F147, and F70 is as the researcher wrote it. If the coordinator prefers it inside
  F70, merge F147's quote into F70 and drop F147; no `board.json` text depends on the fact id.
- **ICSP +5V direction** (fix round 3, finding 2). The page now leaves it unsaid. The reviewer's
  other option was to record the pinout's page 3 arrow (toward the board, an input) as a fact and
  a conflict with the power guide's advice. That would add a fact read only from a drawing's
  arrowhead, whose meaning for this header no Arduino document states in words, so this build took
  the narrower route. The Uno page's ICSP 5V pins still say "An output" with `functions`
  "5 V output"; whether the Uno pinout's ICSP arrows point the same way was not checked here. The
  power watch-out still lights `icsp-5v` under the title "...; 5V and 3V3 are outputs"; its text
  names only the 5V and 3V3 pins (F46), so it was left as it is.
- **Supply capacitors and the passives rule** (fix round 3, finding 8). README section 4 leaves
  passives out unless a watch-out mentions them, and no watch-out mentions C8, C10 or C12. The part
  stays because the Uno page keeps its supply capacitors; if the ruling is to apply section 4
  literally, delete the `supply-capacitors` part, item 8 of "Every estimate, in one list" and the
  capacitors in `modelNote`.
- **Alternate-function names follow Microchip (OC4D in fix round 1, ICP3 in fix round 2).** Pin 6
  lists `OC4D` and pin 12 `OC4D (inverted)` (F141); pin 13 lists `ICP3` and pin 5 does not (F137).
  The full pinout's other placements are shown as conflicts. README rule 3 has no row for
  alternate-function names (its default, the newer document, would pick the 2025 pinout over the
  2016 datasheet); this page treats the chip maker's port tables as the authority. Confirm that
  ruling, or name another, so the other classic boards do the same.
- **Limits now follow the recipe's Leonardo decision literally** (fix round 2, finding 1; the open
  question from fix round 1 is closed by applying the recipe as written). Two power-guide rows (jack
  supply 1 A, 5V pin 1 A) and the NCP1117's 20 V in the VIN row's note are gone from the limits
  tables and listed under "Left out". The published Uno page keeps both power-guide rows, so the two
  pages now differ; `research.json`'s builder note (written before the recipe's answers) still
  recommends those rows. One row still cites documents outside the three: "Current from the 5V pin
  on USB power" says "Not specified by Arduino", and its note gives the 500 mA fuse (schematic,
  Bourns) and a computer's 500 mA (power guide), as the research file's `leftOut` asks. The reviewer
  did not flag it; if the ruling is "notes too", the next round trims that note to "Not specified by
  Arduino." alone.
- **`checkedOn` stays 2026-11-24** in both files. The page prints "Checked against these documents
  on" that date, and every source was opened that day; only four were opened again on 2026-11-25
  (`about` in `research.json` names them). Moving it to 2026-11-25 would claim a check of the other
  23 sources that day.
- **NCP1117 at 20 V.** onsemi's page 1 also says "Operation to 20 V Input" (seen while opening the
  datasheet in fix round 1; not a fact in `research.json`). The 5 V regulator's part text calls 20 V
  its absolute maximum input and does not call it a working voltage; no limits row uses it now.
- **`D2/SDA` and `D3/SCL`** are category `digital`, because the pinout names them that way. The Uno
  page's `SDA` and `SCL` are `bus`. If the site should treat every SDA and SCL position the same,
  rename these to `SDA` and `SCL` with category `bus`.
- `research.json`'s builder note says `tools/positions/eagle.py` existed only in a worktree. It is
  in the main repository now, and this build ran that copy.
- J1's `overhang: true` follows README section 4 (its silk front line is 0.84 mm past the edge,
  F111); recipe step 15 does not name the Leonardo's micro-USB socket.
- `eagle.py` prints pads only for through-hole and edge pads, and its boxes are pad areas, so the
  sockets and the button needed the helper scripts described above. An option in the tool to print
  every pad and each drawn layer's box would remove that step (the Uno build said the same).
- `research.json`: fix round 1 appended F141 to F145 and `conflictsBetweenSources[14]` and changed
  no existing entry. Fix round 2, on the reviewer's finding 10, changed four researcher-written
  strings that are not claims or quotes: F138's locator ("third" to "fourth" paragraph, as its own
  second-pass recheck asked), the ATmega32U4 datasheet's and the CAD zip's link notes, and `about`.
  It also appended F146, five second-pass entries and one sentence to `conflictsBetweenSources[9]`.
  Fix round 3 appended F147, F148 and the F146 second-pass entry, added page 74 to the ATmega32U4
  datasheet's link note and one sentence to `about`. No claim, value or quote of an existing fact
  changed in any round (checked with a diff each time).
