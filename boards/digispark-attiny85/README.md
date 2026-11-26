# Digispark USB Development Board (DIGISPARK_PRODUCTION_REV3): research notes

`board.json` in this folder is the board's page as data; `research.json` holds every source and
fact with its quote (facts F1 to F144). These notes say where the geometry came from, how sure
each number is, which values are estimates, the licence of each file read, and what was left
out. Built 2026-11-25 from `research.json` (checked 2026-11-24).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the 6-pin row JP3 (P0 end negative), `z` across it (JP3 side positive, USB plug side
negative). Shapes stand on the top face; `h` is height above it.

## Credit

Positions, outline, pad sizes and printed labels on this page are read from Digistump's
Digispark design files, DIGISPARK_PRODUCTION_REV3 (schematic, layout, concept) by Digistump
LLC, licensed under CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/), as stated
on the schematic, in layer 49 of the board file, on the product page and on Digistump's licence
page (F129 to F132). The Digispark and Digistump names and logos are Digistump's and are used
here only to name the board. No Digistump file, drawing or photo is copied into this repository.

## Maker files used for the model

Downloaded only to `~/.cache/board-explorer-scratch/build/digispark-attiny85/downloads/`, each into
its own new folder; nothing copied into the repository.

| File | Link | What was read | Licence |
|---|---|---|---|
| `3a5187f5_digispark_sources.zip` (32,686 B, magic `PK`), members `DIGISPARK_PRODUCTION_REV3.brd` (58,524 B) and `.sch` (207,130 B), Eagle 6.2 XML | https://s3.amazonaws.com/digistump-resources/files/3a5187f5_digispark_sources.zip | Outline, header pads, part placements, USB finger pads, IC1 pad 1, D1/D2 cathode pads, V1 pad 1 (signal wires checked against pad positions) | CC BY-SA 3.0 (layer 49 text, F130); SparkFun footprint library CC v3.0 Share-Alike (F135) |
| Schematic PDF | https://s3.amazonaws.com/digistump-resources/files/97a1bb28_DigisparkSchematic.pdf | Not re-read for geometry; wiring facts are in `research.json` | CC BY-SA 3.0 (F129) |

Other sources (wiki pages, datasheets, core files) are listed with their licences in
`research.json`. Digistump's wiki text is CC BY-NC-SA 3.0 (F133): the page paraphrases it and
quotes only short phrases. Digistump's product photos carry no licence: they are linked, never
copied. The page links photo 5
(https://s3.amazonaws.com/digistump-resources/images/l/62779e34f1553179532b56e213a64f21.jpg),
because that photo shows both the TINY85 and the ST 78M05 markings (F114). Photo 1, the URL in
`research.json`, shows neither, so the board's source URL differs from the research file's on
purpose.

## Which edge is the top (`--top down`)

The recipe's Geometry line says `--top left`, but coordinator Answer 5 overrides it: x runs
along the main pin row, and where the plug is on a side, the top of the drawing is the end
nearer pin 1. JP3 runs along Eagle y, JP3 pin 1 (P0) is at the low-y end, and the plug is on
the Eagle -x side, so the Eagle bottom edge becomes the top: `--top down`. Digistump publishes no
pinout picture of this board, so the clarification of Answer 5 (maker's picture wins) does not
apply. The drawing comes out wider (26.5 mm along z) than tall (19.0 mm along x), which
Answer 5 allows.

## The position tools

Run from the repository root:

```
python3 -I tools/positions/eagle.py <scratch>/downloads/2/DIGISPARK_PRODUCTION_REV3.brd --top down
```

Output: `size` x 19.0, z 26.5; `holes` []; `warnings` []. Anchors from the recipe and
`research.json` all match: outline 26.5 x 19.0 mm in Eagle; tongue 9.0 x 12.03 mm (site x -6.0
to 6.03, z -13.25 to -4.25); JP3 pads 1 to 6 at x -5.25 to 7.45, z 11.5; JP2 pads at x -7.75,
z 3.75 (VIN), 1.21 (GND), -1.33 (5V); IC1 at (17.484, 15.61) R270 in Eagle; V1 at (15.678,
7.956) R90.

The tool prints pads only for through-hole parts and edge pads, so the USB fingers (surface
pads 1.05 mm from the tongue's end) and the pin-1 pads I needed for turns were typed into a CSV
in the Eagle frame (`readings/eagle-pads.csv`: absolute Eagle mm, origin at the board's
lower-left corner, y up) and run through:

```
python3 -I tools/positions/table.py <scratch>/readings/eagle-pads.csv --board 26.5 19 --top down
```

Each CSV position was checked against the board file before use: the X1 pads are X1's package
pads plus its placement (5, 9.5) R0; IC1 pad 1 (14.1058, 17.5146) is the end of signal N$8's
copper; D1 pad 1 (cathode) (10, 15.9) is on signal N$10's copper; D2 pad 1 (cathode) (14.1,
12.25) on N$11's; V1 pad 1 (IN) (20.478, 5.676) from the DPACK package turned R90. `warnings`
[].

| Reading | Site x | Site z |
|---|---|---|
| USB finger 5V (7.5 x 1.5 mm) | -3.5 | -8.45 |
| USB finger D- (6.5 x 1.0 mm) | -1.0 | -7.95 |
| USB finger D+ (6.5 x 1.0 mm) | 1.0 | -7.95 |
| USB finger GND (7.5 x 1.5 mm) | 3.5 | -8.45 |
| IC1 pad 1 | 8.015 | 0.856 |
| D1 cathode pad | 6.4 | -3.25 |
| D2 cathode pad | 2.75 | 0.85 |
| V1 pad 1 (IN) | -3.824 | 7.228 |

## Board

- Outline: the tool's polygon (body 19.0 x 17.5 mm plus the 12.03 mm wide, 9.0 mm long USB
  tongue), from Eagle layer 20. Sure: exact from the file.
- Size: x 19.0, z 26.5 from the tool. Thickness 1.6 mm is an **estimate** (settled rule; no
  source states it; Eagle's default layer stack sums to about 1.57 mm, which is not a stated
  thickness).
- Holes: none. The board file has no `<hole>` element (F111).
- Headers: JP3 (1x6) and JP2 (1x3), style `holes`: Digistump ships both headers loose (F24;
  recipe decision). JP3 origin (-5.25, 11.5), axis x, step 1. JP2 origin (-7.75, 3.75), axis z,
  step -1. Pitch 2.54 mm. Numbered as the board file numbers the pads (pad 1 is pin 1).
- Appearance: black mask `#1B2333`, silk `#E9EDF5`, gold pads `#D4AF37` from Digistump's photos
  (F115).

## Parts

Part centres are the centre of the footprint's pad area as the tool prints it. For IC1 that
is also the body centre (package silk and pad area share a centre within 0.01 mm). For V1 the
pad area runs from the lead pads to the tab pad, and its centre sits about 0.5 mm toward the
leads from the plastic body's centre; I used the pad-area centre.

| Part | Designator | Centre (x, z) | Size w x d x h | Turn | How obtained | Sure |
|---|---|---|---|---|---|---|
| ATtiny85, `chip-soic` | IC1 | 6.11, 4.221 | 5.24 x 7.98 x 2.16 | 180 | Centre from the tool. Body from the 8S2 drawing (F113): w = D midpoint of 5.13 to 5.35, d = E (over the legs) midpoint of 7.70 to 8.26, h = A maximum 2.16. Turn: pin 1 is at the part's +x, -z corner (table above), and `chip-soic` puts pin 1 at -x, +z at turn 0; legs on the ±z sides at both turns | Position exact; size within 0.3 mm |
| MC78M05BDTRKG, `regulator` | V1 | -1.544, 2.838 | 9.91 x 6.54 x 2.28 | 90 | Centre from the tool (pad area). Size from the DPAK-3 table (F105): w = H 9.91 (body plus legs, along the legs), d = E 6.54, h = A 2.28. Turn: pad 1 lies at +z of the centre, and the shape's legs are at its front | Position within about 0.5 mm (pad-area centre); size from datasheet |
| USB fingers, 4 x `pad` | X1 | see the table above | 1.5 x 7.5 and 1.0 x 6.5 | 0 | Pad sizes from the X1 package (F107), through `table.py` | Exact |
| 3.6 V Zeners, `diode` | D1 | 5.25, -3.25 | 2.5 x 1.3 x 0.9 | 0 | Centre from the tool. Cathode at +x (the band end). Size and height **estimates** for a SOD-323 (no datasheet in the sources) | Position exact; size estimate |
| | D2 | 2.75, 2.0 | 2.5 x 1.3 x 0.9 | 270 | Centre from the tool. Cathode at -z, so the band faces -z. Size and height **estimates** | Position exact; size estimate |
| User LED, `led` | LED | 2.504, 7.123 | 0.8 x 1.6 x 0.6 | 0 | Centre from the tool. 0603 package (F109); 1.6 x 0.8 mm is the 0603 size name, the 0.6 mm height an **estimate** | Position exact |
| Power LED, `led` | PWR | -7.77, 5.97 | 1.6 x 0.8 x 0.6 | 0 | As LED | Position exact |

Left out as parts: R1 to R5, C1, C2 (passives; no watch-out names them as parts, though the
66.5 Ω and 1.5 kΩ values are named in text), D3 (the Schottky diode; its direction conflicts
between the files and the product page, so no watch-out uses it and it is named only in the
USB plug's text), the OSHW logo on the underside.

## Estimates, all in one place

- Board thickness 1.6 mm.
- D1 and D2 bodies 2.5 x 1.3 mm, height 0.9 mm.
- LED and PWR heights 0.6 mm (and their 1.6 x 0.8 mm bodies, taken from the 0603 package name,
  not a datasheet).
- No position on the page is estimated.

## Box shapes

None. Every part uses a library shape: `chip-soic`, `regulator`, `pad`, `diode`, `led`.

## Pin decisions

- **Names.** Digistump has no pin table naming the JP3 pins beyond their numbers; its pages and
  the silk call them P0 to P5, so `name` is P0 to P5 and `printed` is left out as identical. The
  chip pins (PB0 to PB5) and the chip maker's function names (Table 10-3) are in `functions`.
- **`code`.** 0 to 5 (core_pins.h, F43). JP2 pins have no code.
- **Categories.** P0 to P5 `digital` (general pins, analog-capable ones tagged). P5 is the
  chip's RESET, but Digistump and the core treat it as digital pin 5, so it is `digital` with a
  Careful warning rather than `control`.
- **Buses.** I2C SDA on P0 and SCL on P2 marked default: the core defines none, but the bundled
  Wire and TinyWireM libraries fix them (F63, F64). Serial transmit on P2 marked default: the
  core's `Serial` is TinyDebugSerial on PB2 at the default 16.5 MHz (F66, F128). USB D- on P3 and
  D+ on P4 marked default (Digistump's USB code and the bootloader, F71, F72), as other boards on
  the site mark USB pins. SPI shown with the USI names DI, DO, USCK and no default (the core has
  no SPI default; conflict "SPI pin names").
- **Tags.** PWM on P0, P1, P4 (F60). Analog in on P2 to P5 (F55, F56). Interrupt only on P2
  (INT0, F69); pinIntro says pin-change interrupts reach all six (F127).
- **Careful.** P0: LED on unmarked boards (banner item, F83, F84). P1: LED wired here, pull-up
  unreliable (F80, F87). P3, P4: USB lines through 66.5 Ω to Zeners and (P3) the pull-up (F32,
  F33, F139, F73). P5: RESET, about 3 V high, weak driver, reset threshold given only as a
  condition because the fuse state of shipped boards is unknown (F52, F54, F78, F140). P2 has no
  warning.
- **No 3.6 V output level** is given for P3 or P4 (conflict "P3 and P4 output level").

## Left out

- `printed` for every pin: the silk labels equal the names.
- Board thickness: no source (estimated above).
- Whether pulling P5 low resets a shipped board: depends on the RSTDISBL fuse, which no
  Digistump document states for shipped boards. The page gives the threshold only as a
  condition.
- Values of R4 and R5 and the colours of both LEDs: no source.
- Current the 5V pin can supply when running from USB, and D3's rating: not specified by
  Digistump; the MBR0520LT datasheet is not among the sources. The drive table has the row with
  "Not specified by Digistump".
- An absolute maximum for the Zener-clamped P3 and P4 beyond the pin guide's wording.
- Board operating temperature: only the chip's ratings are shown.
- `LED_BUILTIN`, SDA, SCL, MOSI, MISO, SCK, SS names: the core defines none.
- Mounting holes: none exist.
- That some computers and hubs do not recognise the board because of its software USB: F121's
  quote ends at "considered borderline out of spec" and says nothing about recognition, so the
  MCU text keeps only the out-of-spec phrase.
- That I2C and `Serial` cannot be used together: an inference from F63 and F66 with no quote.
  The P2 note states only the two facts (Serial send pin, I2C SCL).
- A part number for D1 and D2: the board file gives only the value "3.6 Zener", the BZT52 device
  variant and the SOD-323 package (F77); the library's 3.4 V description (alsoWorthKnowing) is
  not used. The part has no `partNumber`.
- Bootloader version and D3's direction: sources disagree (conflicts); not stated.
- The research's `alsoWorthKnowing` items (the No USB board entries, internal temperature
  sensor, DigiUSB libraries, sold out, AREF, reset pull-up 30 to 60 kΩ) are not on the page.
- The lowest chip supply at 16.5 MHz below 4.5 V. Reading Figure 21-2's straight slope gives
  about 3.9 V (F138 value), but that arithmetic is the researcher's, not the datasheet's, so the
  recommended row uses 4.5 V, the corner the figure states (fix round 3).
- What the chip does when P0 to P4 go above VCC + 0.5 V: the research quotes no consequence, so
  the voltage watch-out gives the limit and the level shifter, not a damage claim.

## Conflicts

All entered in `board.json` `conflicts` from `research.json` `conflictsBetweenSources`: LED pin,
rev3 mark, USB+/USB- labels, VIN range, current per pin, P3/P4 output level, P5 output level,
SPI names, D3 direction, bootloader version, regulator maker, SRAM size. Not entered as page
conflicts, because they are about how the page was built rather than the board: header style
(map said `male-down`, recipe says `holes`; the page follows the recipe) and the Digispark Pro
sharing the Arduino package.

## Mirror check (for the coordinator's render)

With `--top down` the drawing should show: JP3 down the left side (+z) with P0 at the top and
P5 at the bottom; JP2 across the top end with VIN nearest JP3 and 5V nearest the plug; the USB
tongue on the right (-z), the 5V finger toward the top and GND toward the bottom. That is the
board file's top view turned a half turn, not mirrored.

## Fix round 1

- MCU clock sentence now cites the bootloader Makefile (F8, `digistump-micronucleus-fork`) for
  the internal PLL clock; the schematic is cited only for "no crystal".
- Set-up feature no longer says the digistump.com address is offline (see Left out).
- Regulator photo source now links photo 5, which shows the marking.
- Voltage watch-out: the 0.5 V-above-the-rail limit is stated for P0 to P4, with P5 (RESET)
  rated higher (F92); P0 to P4 added to the watch-out's pins.
- Pin intro: the chip's USI names are DI, DO and USCK; the back prints DI, DO and SCK (F40).
- `driveNote` says the per-pin row is Digistump's figure (F98) and the rest are the chip's.
- Chip supply row was set to 4.5 to 5.5 V at the board's 16.5 MHz (F138; changed in fix round 2 and back in fix round 3); the note says the chip
  alone runs from 2.7 V.
- Zener part number was set to "3.6 V Zener, SOD-323" (removed in fix round 2).
- Summary: the USB plug sentence cites the board file (F107).

## Fix round 2

- Chip supply at 16.5 MHz: min was set to about 3.9 V, read from Figure 21-2's slope (F138), labelled
  an estimate above. 4.5 V is where 20 MHz starts, not the 16.5 MHz limit.
- MCU body: cut "so some computers and hubs do not recognise the board" (F121's quote does not
  say it).
- P5 warning: the about 3 V output is stated only for RESET off; with RESET on the pin cannot
  drive (F53).
- P2 note: states the facts (Serial send pin and I2C SCL, F66, F63) and cites
  `digistump-wire-usi`; the "cannot be used together" inference is gone.
- 5V pin `sharedWith` adds `power-led` (F81) and `usb-plug` (through D3, F38).
- No-protection watch-out: the hub "often limits the damage of a short to the hub" (F23).
- Internal pull-up row moved from the drive table to the recommended table.
- `usb-zeners` has no `partNumber` (F77 gives only a value and a package).
- Photo source: the page links photo 5. `research.json` was not changed (its facts are fixed for
  the builder); F114's locator already names photo 5 (62779e34....jpg), so the record a second
  reader opens points at the photo the page links. The research source's top-level URL is still
  photo 1; the coordinator may update it.

## Fix round 3

- Chip supply at 16.5 MHz: min is 4.5 V, the corner Figure 21-2 states (F138); the 3.9 V reading
  is moved to Left out.
- Set-up feature: says the digistump.com address did not answer when checked (24 November 2026,
  the `digistump-board-index` link note) and gives the GitHub index address to paste, as the
  research's notesForBuilder ask. It rests on a link note, not a quoted fact; see coordinator note.
- P2 note: two sentences.
- P5 warning: says Digistump does not say how shipped boards were set, and cites F123 (the
  bootloader Makefile leaves RESET on by default, with a separate disablereset step).
- Voltage watch-out: adds the consequence for a beginner (a signal from anything above 5 V needs a
  level shifter).
- Absolute maximum row renamed "Operating temperature", the datasheet's own term (F94).
- Pull-up row note gives the 5.5 V test supply (F88).
- Sources: `digistump-board-index` at commit f914873, `micronucleus-repo` at commit 4dd1b49
  (firmware/configuration/t85_default) and `digistump-micronucleus-fork` at commit 605633f, the
  commits the link notes name. The pasted board-manager address in the feature stays on master,
  because that is the address the Arduino IDE needs.
- Photo source still links photo 5 (see Maker files); `research.json` still lists photo 1.
- `usb-plug` and `power-led` now list `5v` in `pins`, so the 5V pin and those parts light each
  other (F38, F81).

## Check

`npm run board:validate -- digispark-attiny85 --dir wip/boards/digispark-attiny85` printed
`digispark-attiny85: OK. pins 9, headers 2, parts 6, shapes 10, sources 25, watch-outs 6, limit rows 21`
(2026-11-25, after fix round 3).

## Coordinator fix round (2026-11-25)

- Removed the 'did not answer on 24 November 2026' clause from the setup feature; it rested on a link note, not a quoted fact.
- USB-A summary: 'four gold fingers' now also cites digistump-product-photos (F115).
