# Arduino UNO R3: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact behind it (149 facts: F1 to F146 confirmed by a second pass; F147 to F149 added in fix
round 3 from Arduino's power guide, fetched on 2026-11-25, and not yet second-passed). These notes record how
the geometry was read, what is an estimate, the licence of every maker file used, and what was
left out.

Coordinates are millimetres from the centre of the outline's bounding box, seen from above:
`x` along the long side (USB end negative, as at the top of Arduino's full pinout poster), `z`
across it (`+z` is the POWER and AD side, the left of the flat drawing; `-z` is the digital
side). Shapes stand on the top face; `h` is height above it. Every part on this board is on the
top face.

## Maker files used for the model

Nothing below is copied into the repository. Each file was downloaded to a scratch folder
outside it, read there, and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| `A000066-cad-files.zip`: `UNO-TH_Rev3e.brd` (Eagle 9.3.1, 707996 bytes) and `UNO-TH_Rev3e.sch` | Listed under Downloads on https://docs.arduino.cc/hardware/uno-rev3/ (downloaded on 2026-11-24 from https://docs.arduino.cc/static/6bb7a3ca51ebee82a252f60c0b418787/A000066-cad-files.zip, 303265 bytes, Last-Modified 30 Jul 2026; the hash part of that URL changes when Arduino updates the file) | Outline, holes, header pads and their nets, part positions, footprint outlines, silk text | `License.txt` in the zip: "This project's hardware is licensed under the Creative Commons Attribution-ShareAlike 4.0 International License." Positions are used as facts, with attribution through the source list. |
| `A000066-full-pinout.pdf`, page 1 | https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf (341147 bytes, "Last update: 12 Nov, 2026") | Rendered at 80 dpi for the mirror check | CC BY-SA 4.0 (licence box on the page). Not copied. |

Body sizes and heights come from the part makers' datasheets named in the parts table below
(Microchip, onsemi, Texas Instruments, Bourns). None prints an open licence: numbers only, with
links.

## How positions were read

One command, from the repository root, with the `--top` value the recipe gives (USB end at the
top):

```
python3 -I tools/positions/eagle.py <scratch>/UNO-TH_Rev3e.brd --top left
```

The tool printed no warnings. Its frame matched the recipe's anchors exactly: outline
68.58 × 53.34 mm; hole at site (31.75, -8.89), 3.2 mm, from Eagle (31.75, 8.89); ZU4 at site
(12.065, 10.287) from Eagle (12.06, -10.29). So site x is Eagle x and site z is minus Eagle y, as
the recipe requires. The curved corners came out as 15 degree chords at three corners, and the
stepped, chamfered end away from the USB socket is in the polygon, so the outline is the tool's
27 points unchanged. No scaling was needed: the Eagle file is in millimetres.

The tool lists pads only for through-hole parts, and its part boxes are pad areas. Two small
helper scripts in the scratch folder imported `tools/positions/eagle.py` and `frame.py` unchanged
and called their own placer and `Frame.point`, so no axis was converted by hand:

- one printed every pad of every part, surface pads included. Pin 1 of U3, U2, U5 and T1 and the
  lead side of U1, D1, PC1 and PC2 were read from it, to set `rot`;
- one printed the box of each footprint's drawn outline (top silk, layer 21, and documentation,
  layer 51). The USB-B socket and the barrel jack hang over the board edge, and their pads sit
  well behind their bodies, so their centres and `w` × `d` come from these outlines, not from the
  pad box.

A script then recomputed every pin position from `board.json` with the rule in design 18.4 and
compared it with the tool's pads: all 44 match to 0.000 mm. Holes and outline are the tool's
numbers.

**Mirror check** (against page 1 of the full pinout, USB at the top): USB socket top right of
centre (z -11.43), barrel jack top left (z +18.87), POWER and AD on the left (z +24.13) with NC
and A0 at their top ends, IOH and IOL on the right (z -24.13) with SCL at the top and D0 at the
bottom, the reset button top right, the 2 × 3 ICSP header at the bottom end, ICSP1 beside the USB
socket. All match the poster. This was checked on coordinates; the rendered check is left to
`board:check`, which this build did not run.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 68.58 × 53.34 mm | Eagle outline (tool) | Exact to the file |
| Thickness | 1.6 mm | No source gives it (`research.json` leftOut) | **Estimate** (settled rule) |
| Outline | Polygon, 27 points | Tool | Exact; arcs as 15 degree chords |
| Holes | (31.75, -8.89), (31.75, 19.05), (-19.05, -24.13), (-20.32, 24.13), all 3.2 mm | Tool | Exact; the datasheet drawing agrees (F132) |
| Mask colour | Teal `#0E7C86` | No Arduino text states the colour; the pinout drawing is teal | Choice, not a sourced fact |
| Pad colour | Tinned `#C3CBD8` | No source states the pad finish | **Estimate** |

## Headers

| Header | Eagle element | Style | Origin (pin 1) | Direction | Pin 1 is |
|---|---|---|---|---|---|
| `power` | POWER, 1x08, `8x1F-H8.5` | `female-up` | (-6.35, 24.13) | step +1 along x | NC, at the USB end |
| `ad` | AD, 1x06, `6x1F-H8.5` | `female-up` | (16.51, 24.13) | step +1 along x | A0 |
| `iol` | IOL, 1x08, `8x1F-H8.5` | `female-up` | (29.21, -24.13) | step -1 along x | D0, at the far end |
| `ioh` | IOH, 1x10, `10x1F-H8.5` | `female-up` | (7.366, -24.13) | step -1 along x | D8; pad 10 (SCL) is nearest the USB |
| `icsp` | ICSP, 2x03, `3x2 M` | `male-up`, 2 rows, zigzag | (29.337, -3.81) | step +1 along z, second row at +x | MISO |
| `icsp1` | ICSP1, 2x03, `3x2 M` | `male-up`, 2 rows, zigzag | (-13.462, -20.828) | step -1 along x, second row at +z | MISO of the ATmega16U2 |

Pins are in the board file's pad order (pad 1 is pin 1), not the datasheet's JANALOG and
JDIGITAL order. IOL pad 8 (D7) and IOH pad 1 (D8) are 4.064 mm apart, not 2.54 mm; two headers
express that without any trick. The shield headers are 8.5 mm tall female headers (`H8.5` in
their values); the data format has no header height field, so that number is not in
`board.json`.

Pad nets were checked directly in the `.brd` as well (contactrefs): POWER 2 to 8 are +5V, RESET,
+3V3, +5V, GND, GND, VIN and pad 1 is in no signal; IOH 3 to 6 are SS, MOSI, MISO, SCK; ICSP 1 to
6 are MISO, +5V, SCK, MOSI, RESET, GND; ICSP1 1 to 6 are MISO2, +5V, SCK2, MOSI2, RESET2, GND.

**Printed labels.** From the silk text on layers 21 and 25, matched to the nearest pad: `3V3`
and `5V` (where the pin table says +3V3 and +5V), `0` to `13`, and `RX` and `TX` printed beside 0
and 1, so those two are `RX 0` and `TX 1`. IOREF, RESET, GND, VIN, AREF and A0 to A5 print the
same as their names, so `printed` is left out. POWER pad 1 has no label. IOH pads 9 and 10 get no
`printed`: the file's SDA and SCL texts lie outside the board outline (z -28.6 against the edge
at -26.67), as research fact F53 says. The PWM marks (`#` on the silk, `~` on the poster) go in
no field (recipe answer 3). ICSP has only a `1` beside pad 1; ICSP1 has no silk label at all.

## Parts

Centres are (x, z); sizes are w along x and d along z before turning. "Tool" means
`eagle.py`'s part centre (the pad area's centre). Every value marked **estimate** has no source.

| Part | Designator | Centre | w × d × h, rot | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` ATmega328P (`chip-dip`) | ZU4, ATMEGA328P-PU, DIL28-3 | 12.065, 10.287 | 35.2 × 10.2 × 7.5, rot 180 | Centre: tool (also the silk outline's centre). Pin 1 (pad 1 at x 28.575, z 6.477) is at the +x, -z corner, so `rot` 180 puts the builder's -x notch and pin-1 corner there. The chip itself is 34.67 × 7.24 mm with at most 5.08 mm above its seating plane (Microchip 28P3, p.644). The `chip-dip` shape (the recipe's choice for this part) draws the chip in a socket, but the socket is in no file, so the page text says only what the product page says: the chip is not soldered to the board and can be replaced (F16). | Position exact. **The drawn socket's size 35.2 × 10.2 and the stack height 7.5 are estimates**; 35.2 was kept short enough to clear PC1 |
| `usb-chip` ATmega16U2 (`chip`) | U3, ATMEGA16U2-MU(R), MLF32 | -14.351, -8.001 | 5.0 × 5.0 × 1.0, rot 0 | Tool centre; 5 × 5 × 1 mm from Microchip (7799D p.295). Pad 1 at (-16.101, -5.551): the -x, +z corner, so `rot` 0 | Exact |
| `usb` USB-B socket (`usb-b`, overhang) | X2, USB-B_TH, PN61729 | -32.755, -11.43 | 15.75 × 11.8 × 10.9, rot 180 | Centre, w and d: the footprint's silk outline placed by the tool's frame (x -40.63 to -24.88, z -17.33 to -5.53). The tool's pad-box centre is (-28.51, -11.43). The outline runs 6.34 mm past the board edge at -34.29, so the opening faces -x. No part number or datasheet exists in the files | Position ±0.3 mm. **w × d from the silk outline, an estimate of the body; height 10.9 is an estimate** |
| `power-jack` barrel jack (`barrel-jack`, overhang) | X1, POWERSUPPLY_DC21MMX | -29.35, 18.872 | 13.49 × 8.99 × 11.0, rot 180 | Same method: silk outline x -36.09 to -22.61, z 14.38 to 23.37; 1.80 mm past the edge. The tool's pad-box centre is (-25.603, 20.866) and its `asSocket` points at +z, which is wrong for this jack (its pins sit behind the body); the silk front line is at the board's USB edge | Position ±0.3 mm. **w × d from the silk outline, an estimate; height 11.0 is an estimate** |
| `reset-button` (`button`) | RESET, TS42031-160R-TR-7260, TS42 | -27.94, -22.733 | 5.7 × 4.0 × 2.5, rot 0 | Tool centre (pad box 10.0 × 5.9, pads at x ±4.2 from the centre, so the legs run along x). Body from the footprint's silk rectangle (5.7 × 4.0). The maker's datasheet was not found | Position exact. **Body size and height 2.5 are estimates** |
| `regulator-5v` (`regulator`) | U1, NCP1117ST50T3G, SOT223 | -26.534, 9.271 | 7.0 × 6.5 × 1.8, rot 0 | Tool centre. Leads (pads 1 to 3) at x -23.444, tab pad at x -29.642, so the leads face +x: `rot` 0. 7.00 over the leads, 6.50 body, 1.80 max: onsemi case 318H, p.17 | Exact |
| `regulator-3v3` (`chip-soic`) | U2, LP2985-33DBVR, SOT23-DBV | -12.319, 11.43 | 2.9 × 2.8 × 1.45, rot 90 | Tool centre. The three-pin row (pads 1 to 3) is at x -13.619, so the builder's three-leg +z row is turned to -x: `rot` 90. All three sizes from TI's DBV0005A outline (F107): body length 2.9, the middle of D 2.75 to 3.05; 2.8 across the legs, the middle of E 2.6 to 3.0; height 1.45, the maximum. `d` is the size across the legs (E), not the 1.45 to 1.75 body width (E1), because `chip-soic` legs are on its ±z sides (shape conventions); U5 and T1 use their across-the-legs sizes the same way | Exact to the datasheet's range (fix round 2: no longer listed as an estimate) |
| `op-amp` (`chip-soic`) | U5, LMV358IDGKR, MSOP08 | -15.239, 6.351 | 3.0 × 4.9 × 1.1, rot 270 | Tool centre. Pad rows at x -13.127 (pads 1 to 4) and -17.352; pad 1 at (-13.127, 7.326), so pin 1 is +x, +z: `rot` 270. 3 × 3 body, 4.9 over the leads, 1.1 max: TI DGK0008A | Exact. See the shape note below |
| `usb-power-switch` (`chip-soic`) | T1, FDN340P, SOT-23 | -26.162, 0.152 | 2.92 × 2.51 × 1.12, rot 270 | Tool centre. Pads 2 and 3 at x -25.146, pad 1 at -27.178: the two-leg side faces +x, `rot` 270. D 2.92, E 2.51, A max 1.12: onsemi case 527AG, p.5 | Exact |
| `usb-fuse` (`fuse`) | F1, MF-MSMF050-2 500mA, L1812 | -30.226, 0.127 | 3.24 × 4.55 × 0.85 | Tool centre; pads at z 2.077 and -1.823, so it lies along z. Middle of Bourns' 3.07 to 3.41 and 4.37 to 4.73 mm, and the 0.85 mm maximum height (p.4) | Exact to the datasheet's range |
| `jack-diode` (`diode`) | D1, M7, SMB | -12.7, 23.876 | 5.4 × 3.6 × 2.3, rot 0 | Tool centre. Cathode pad C at x -10.5 (+x), so the band is at +x: `rot` 0. "M7" is the board file's value, not a part number, so the page shows it as a fact ("Value in the board file") and sets no `partNumber`; no datasheet was opened | Position exact. **Size and height are estimates** (usual SMB body) |
| `supply-capacitors` (`capacitor-can`, two shapes) | PC1 (VIN), PC2 (5 V), 47u, PANASONIC_D | -8.763, 17.526 and -15.875, 17.526 | 6.3 × 6.3 × 5.4, rot 270 | Tool centres. Minus pads at z 19.926, so the minus mark faces +z: `rot` 270. The values say only "47u". The package's description in the `.brd` is "Panasonic Aluminium Electrolytic Capacitor VS-Serie Package D"; its documentation outline is a 6.5 × 6.5 mm base with a 3.1 mm radius can | Position exact. **Size and height are estimates**: 6.3 mm across and 5.4 mm tall, the usual Panasonic size D can. No datasheet was opened for the EEE-1EA470WP the Arduino datasheet lists |
| `crystal` (`crystal`) | Y1, 16MHz, QS | -15.367, 0.508 | 11.4 × 4.6 × 3.5 | Tool centre; w × d from the footprint's silk outline (11.43 × 4.57) | Position exact. **w × d from the silk, an estimate; height 3.5 is an estimate** |
| `resonator` (`crystal-smd`) | Y2, CSTCE16M0V53-R0 16MHZ, RESONATOR | 6.985, 1.778 | 2.8 × 1.6 × 1.0 | Tool centre; w × d from the footprint's documentation outline (layer 51). Murata's datasheet redirects to a JavaScript page (tried twice by the researcher) | Position exact. **Size and height are estimates** |
| `led-on`, `led-l`, `led-tx`, `led-rx` (`led`) | ON, L, TX, RX, CHIP-LED0805 | (24.13, -9.906), (-6.35, -15.494), (-6.35, -9.906), (-6.35, -7.62) | 2.0 × 1.25 × 0.8 each | Tool centres; pads along x. The values say only GREEN and YELLOW | Position exact. **Size and height are estimates** (usual 0805 body) |

### Every estimate, in one list

1. Board thickness 1.6 mm.
2. Pad colour (tinned); mask colour chosen from the pinout drawing.
3. ZU4's drawn socket 35.2 × 10.2 mm and stack height 7.5 mm (no file has a socket part).
4. USB-B socket body 15.75 × 11.8 mm (silk outline) and height 10.9 mm.
5. Barrel jack body 13.49 × 8.99 mm (silk outline) and height 11.0 mm.
6. Reset button body 5.7 × 4.0 mm (silk outline) and height 2.5 mm.
7. D1 body 5.4 × 3.6 × 2.3 mm.
8. PC1 and PC2 cans 6.3 × 6.3 × 5.4 mm (fix round 1: the first build gave 7.7 mm, which is the height of Panasonic's larger D8 case, not case D).
9. Y1 body 11.4 × 4.6 mm (silk outline) and height 3.5 mm.
10. Y2 body 2.8 × 1.6 mm (documentation outline) and height 1.0 mm.
11. The four LEDs, 2.0 × 1.25 × 0.8 mm each.

No pin position is estimated. Fix round 2 removed U2's 2.8 mm from this list: it is the middle
of TI's E range, 2.6 to 3.0 mm (F107), not an estimate.

The page's `modelNote` names items 1 and 3 to 11 in words, so a reader of the page sees which
sizes are estimates without this file. The colours (item 2) are appearance, not model size, and
are not in it.

### Shapes

No part uses `box`. Shapes follow the recipe's table: `chip-dip` for the ATmega328P (the recipe's
"DIP-28 in its socket"; the shape library describes `chip-dip` as a through-hole chip in a socket),
`chip` for the QFN ATmega16U2, `regulator` for the SOT-223, `chip-soic` for U2, U5 and T1,
`crystal-smd` for the CSTCE resonator ("nearest shape; it is a resonator, not a crystal"),
`crystal` for Y1, `capacitor-can`, `fuse`, `diode`, `button`, `led`, `usb-b` and `barrel-jack`.

Shape note for U5: the LMV358IDGKR is an 8-pin VSSOP only 3 mm long. The `chip-soic` builder
draws any package under 4 mm long as a SOT-23-5 (shape conventions), so it shows five legs, not
eight. The data gives its true size; the drawing is a builder limitation, reported below.

Not modelled: the resistor arrays (RN1 to RN4), the 0603 capacitors and resistors, L1 and L2,
the varistors Z1 and Z2, diodes D2 and D3, the solder jumpers RESET-EN and GROUND (GROUND is on
the bottom), the fiducials FD1 to FD3, every `TP_` test point, and the empty footprint JP2
(value "2x2 M - NM") and FRAME1 (DNP).

## Left out

From `research.json` (no allowed source, or a placeholder):

- Board thickness: no Arduino document gives it (estimated above).
- Maximum power consumption: the datasheet row reads "xx mA".
- Current the 5V pin can give on USB power, and total current through all I/O pins: Arduino
  states neither. Both are limits rows with "Not specified by Arduino" and the nearest sourced
  facts in their notes.
- Current limits for IOREF and AREF: not specified by Arduino; no row.
- What auto-reset does in use and how the fuse behaves after a trip: those sentences exist only
  on the store page and a sibling board's retired page. The mechanism (C5 from DTR, the solder
  jumper, the MF-MSMF050) is on the page.
- Bootloader size: store page and sibling page only. The page gives 32256 bytes for sketches.
- Differences between board revisions R1, R2, R3 and the Rev3 sub-revisions.
- Why POWER pad 1 exists ("reserved for future purposes" is only on the sibling page).
- Pins read at reset or input-only pins: none named by Arduino or Microchip for this board.
- Body sizes and heights with no maker datasheet (estimates above).
- Weight 25 g (Tech Specs only, nothing to check it against).
- What D1 protects against: only its place between the jack and VIN is sourced.
- That the board has no radio (not stated in words anywhere).
- Printed labels for IOH pads 9 and 10.

Added while building:

- What lights the ON LED. The board file wires it from +5V, but `research.json` has no fact for
  that net, so the page says only that it is green and that the pinout labels it Power.
- That the op amp buffer keeps the L LED from loading pin 13: no fact says so; not on the page.
- What the TX and RX LEDs show (USB traffic): no fact says so; the page says only that the USB
  chip drives them.
- The shield headers' 8.5 mm height: sourced, but the format has no field for it.

Added in fix round 1:

- That the ATmega328P sits in a socket: no research fact says socket. The product page says
  only that the chip "is not soldered to the board" (F16), so the page uses those words. The
  `chip-dip` shape still draws a socket (recipe), and its size is an estimate above.
- That pressing the reset button starts the sketch again: F120 gives only the wiring and F76
  only that a low level on RESET resets the chip, and auto-reset behaviour sentences are out of
  bounds (`research.json` leftOut). The page says the button resets the ATmega328P.
- The voltage at which the op amp switches USB power: no Arduino document states it
  (`research.json` alsoWorthKnowing). The page says only that it compares half of VIN with 3.3 V.
- What ICSP stands for, and that the ATmega328P's ICSP header is for programming the chip with a
  separate programmer: no research fact says either. The page explains each ICSP header by its
  wiring (F56, F59, F70), one per chip, and calls ICSP1's pins programming pins on the strength
  of Microchip's names for them, PDI and PDO (F61).
- What happens to any signal pin above its 5.5 V absolute maximum: `research.json` has no
  general sentence for it. The first watch-out gives the one sourced case, the serial
  reference's warning that a ±12 V RS232 port can damage the board (F65).
- The auto-reset solder jumper's own silk name: the `.brd` gives element RESET-EN a NAME on
  layer 21, but `research.json` has no fact for that print. The page says the pinout labels the
  jumper RESET (F77), that it is not the reset button (F120), and where it sits, about 7 mm from
  the RX LED (F77 and F124 positions).

Added in fix round 2:

- "Arduino's classic starter board" in the board summary: no research fact calls the board
  classic or a starter board. The summary now says only what F5, F11, F14 and F16 support.
- The advice to use A4 and A5 either for I2C or for analog input, not both: no research fact says
  the two cannot be used together. The watch-out now gives the sourced wiring (F69: anything on A4
  is also on SDA, anything on A5 also on SCL) and the core's I2C pins (F27).
- That a sketch cannot use the ICSP1 pins: it follows from the nets (F59 runs them to the
  ATmega16U2), but no research fact says it. The pins carry no `code`, and their notes say only
  that they are wired to the USB chip and what Microchip names them (F61).
- A programming name for ICSP1's SCK: F61 names the ATmega16U2's PB1 "SCLK" (SPI bus serial
  clock) and gives it no programming role, so its bus role is "Clock (SCLK)". MISO and MOSI take
  Microchip's programming names, "Programming data out (PDO)" and "Programming data in (PDI)",
  seen from the ATmega16U2, the chip being programmed.
- What auto-reset does in use (when it fires) is still left out, as above. The page now explains
  the word only as far as the sources go: the USB chip's DTR line reaches RESET, the ATmega328P's
  reset line, through a capacitor (F78, F75), and the pinout's jumper turns off "auto-reset, an
  automatic reset of the ATmega328P" (F77; the jumper is on that RESET net, F75).
- That the 5V pin's output rating depends on the 5 V source: the round 2 reviewer quoted this from
  the power guide's USB section ("Output current rating from the 5V pin will vary, depending on
  the 5V power source."), but `research.json` had no fact for it, so the page did not say it. The
  drive table instead puts the USB-power row first and names the 1 A row "as Arduino's power guide
  gives it", with a note pointing back to the USB row. (Fix round 3: now facts F148 and F149, and
  in the 1 A row's note. No longer left out.)

Added in fix round 3:

- What DTR stands for, and when the USB chip drives it: no research fact says either. F78 gives
  only the net name in the board file, so the USB chip's body now says "one of its signals, which
  the board file names DTR" instead of using "DTR line" as a term.

## Conflicts between sources not shown on the page

The page shows fifteen of the eighteen in `research.json` (fix round 3 added the RESET row on
pinout page 3, `conflictsBetweenSources[12]`, as "RESET under I2C on the pinout", because it is a pin-function
disagreement and README rule 3 shows those). Not shown:

- The docs-content licence file names CC BY 4.0 in words but links CC BY-SA 4.0; nothing from
  docs-content is copied, so it does not touch the page.
- The old UNO R3 tutorial describes Diecimila parts (an FTDI 3.3 V supply, an SV1 jumper, I2C on
  pins 4 and 5). Its 40 mA figure is shown under "Current per pin"; the rest is ignored.
- The silk marks PWM pins with `#`, the poster with `~`; both mark the same six pins as the core.

## Notes for the coordinator

- `research.json`'s builder note says X2's footprint box "reaches about x -38.4" (centred at
  -30.48). Read with the tool's own placer, the PN61729 silk outline runs from x -40.63 to -24.88
  (centre -32.755): the package's outline is not centred on its shield pads (local y -10.15 to
  +5.6 about pads at y 0). The data uses the tool's numbers. The research file was not changed.
- The `cad-files` source in `board.json` links the hardware page, as the recipe says (the zip's
  `/static/HASH/` URL changes); `research.json` keeps the zip URL it was checked at.
- The `chip-soic` builder cannot draw an 8-leg package under 4 mm long (U5). Not blocking: the
  data is true, only the leg count in 3D is off.
- `eagle.py` prints pads only for through-hole and edge pads, and its boxes are pad areas, so the
  two overhanging sockets needed a helper that reused the tool's placer to read footprint
  outlines. An option in the tool to print outline boxes and all pads would remove that step.
- Fix round 1 added one entry to `research.json`: the source `store-page` in `sources`, marked
  conflict only. The validator requires every `board.json` source key to be in `research.json`,
  and recipe answer 1 asks the 6 to 20 V conflict entry to cite the store page as quoted on
  2026-11-24. Its URL and quotes come from the `research/board-sources.json` entry and the
  research file's own conflict entry. No fact, quote, conflict or list in `research.json` was
  changed, and the store page was not fetched (recipe decision).
- Fix round 2 changed one sentence in `research.json`: the last sentence of
  `conflictsBetweenSources[12]` (the RESET row on pinout page 3), which described what the page
  shows and had gone out of date. It now says the page lists RESET, PC6 (from F42) and PCINT[14]
  on both RESET positions. No fact, quote or source was changed.
- Fix round 3 added three facts to the end of `research.json`'s `facts`, F147 to F149, because the
  round 3 reviewer asked for the first and named the sentences behind the other two. All three
  are from `power-pins-guide`, fetched again on 2026-11-25 (page data
  `learn/04.electronics/10.power-pins/power-pins.md`, HTTP 200, git date 2024-04-16), with the
  quote copied from the page text: F147 the guide's list of five ways to power a board and its
  list of boards with a battery connector (the UNO Rev3 is not in it); F148 the sentence above
  the output-current table ("these currents can be provided by the 3V3 and 5V onboard voltage
  regulators, or from the power source connected to the board"); F149 "Output current rating
  from the 5V pin will vary, depending on the 5V power source." They have no `secondPass` entry:
  a second reader should confirm them. No existing fact, quote, source or conflict was changed.

## Fix round 1 (2026-11-24)

What changed after the reviewer's nineteen findings:

1. Op amp summary: it compares half of the VIN supply with 3.3 V, not VIN itself.
2. USB chip body: "It also drives the TX and RX LEDs; pins 0 and 1 do not."
3. "Sits in a socket" removed from the board summary, the ATmega328P summary and its Package
   fact; the product page's "not soldered to the board" is used instead, with a Fitting fact.
4. VIN: the warning gives only the missing reverse-polarity protection (with the term explained);
   where the pin sits relative to the jack diode moved to the note. `jack-diode` added to its
   `sharedWith`, and the part lists `vin`.
5. Reset button: "which starts your sketch again" removed. The RESET pin warnings say "resets",
   matching F76.
6. Supply capacitor height 7.7 mm changed to 5.4 mm, still an estimate.
7. The temperature row is now "Board temperature", with Arduino's "whole board" wording in a note.
8. ICSP SCK now carries the same Careful warning as D13.
9. One rule for every pin wired to a second header position: Careful, "anything on either one is
   on both". D11, D12, ICSP MISO and ICSP MOSI gained it, and D13 and ICSP SCK carry it with the
   L LED sentence. By the same rule the ICSP and ICSP1 +5V pins now repeat the 5V pin's warning
   about feeding power in.
10. Watch-outs reordered: 5 V signals, powering, AREF, pins 0 and 1, SDA and SCL.
11. First watch-out: the limit is for any pin except RESET, and it adds the sourced RS232 case
    for what happens above it.
12. The 3V3 current row's `src` now includes `power-pins-guide`.
13. Auto-reset jumper: the text says the pinout labels it RESET, that it is not the reset button,
    and where it sits.
14. U5 has one name, "op amp", in its part name, its summary and every text that mentions it.
    The USB socket's body now says "the USB power switch" rather than "a transistor switch".
15. Citations moved to the end of the sentence each one supports, in `pinIntro`, the power and
    I2C watch-outs, and every other field that had several sentences with different sources.
16. D1 has no `partNumber`; "M7" is a fact, "Value in the board file".
17. Bodies, and facts where missing, added for the op amp, USB power switch, USB fuse, jack
    diode, resonator and all four LEDs, and facts for the reset button.
18. ICSP is explained in `pinIntro`, in both header titles and in the feature line: six pins
    wired straight to one chip's SPI pins and RESET, one header per chip.
19. The input-voltage conflict cites the store page with its own source key and link.

## Fix round 2 (2026-11-25)

What changed after the reviewer's fourteen findings:

1. ICSP1 MISO and MOSI roles are named from the ATmega16U2's side, matching their PDO and PDI
   functions (F61): "Programming data out (PDO)" and "Programming data in (PDI)". SCK is
   "Clock (SCLK)".
2. The SDA and SCL watch-out drops the unsourced "use the pair for I2C or for analog input, not
   both". It now says anything on A4 is also on SDA and anything on A5 also on SCL (F69), and
   that the core uses them for I2C (F27). Listed under Left out.
3. The summary drops "Arduino's classic starter board" and opens "A board built around an
   ATmega328P, with 5 V pins." Listed under Left out.
4. Drive table: the USB-power row now comes before the 1 A row, which is named "Current from
   the 5V pin, as Arduino's power guide gives it", with a note pointing to the USB row.
5. U2's 2.8 mm across the legs is the middle of TI's E range (F107), not an estimate: parts table
   and estimate list corrected (eleven estimates now).
6. `research.json` conflict 12's sentence about the page now matches it (RESET, PC6,
   PCINT[14]).
7. One name per thing: ICSP RESET lists RESET, PC6 and PCINT[14] like the power header's RESET;
   ICSP1 functions are written PCINT[3], PCINT[1] and PCINT[2]; ICSP MOSI carries the same
   limited PWM tag as D11 (and `tone-ref` in its sources). A script checked that every pair of
   positions with the same `code` has the same functions and tags.
8. ICSP1 MISO, SCK and MOSI notes: "Wired to the USB chip, the ATmega16U2." cited to the board
   file, then Microchip's name for the pin cited to its datasheet. "A sketch cannot use it" is
   removed and listed under Left out.
9. `usb-chip` now lists `reset` and `icsp-reset`, and `regulator-5v` lists `icsp-5v` and
   `icsp1-5v`. A script checked every `sharedWith` against the parts' `pins`, both ways: no
   mismatch is left.
10. The USB chip's body no longer uses "auto-reset" unexplained. It gives the wiring (DTR through
    a capacitor to RESET, the ATmega328P's reset line) and explains the pinout's term as "an
    automatic reset of the ATmega328P". What triggers it stays under Left out.
11. Every citation now follows the full stop of the sentence it supports, in `pinIntro`, all
    five watch-outs and all fourteen conflicts, as in pins, parts and notes. Sentences that held
    two sources' claims were split so each citation ends its own sentence.
12. `modelNote` names the estimated sizes on the page: the 1.6 mm thickness, the USB-B socket,
    barrel jack, reset button, crystal, resonator, jack diode, supply capacitors and LEDs, and
    the outline and height drawn for the ATmega328P.
13. IOH's title is "Digital 8 to 13, GND, AREF, SDA and SCL, header IOH".
14. `pinIntro`: "Only pins 2 and 3 work with `attachInterrupt()`."

No geometry changed in this round, so the position tool was not run again.

## Fix round 3 (2026-11-25)

What changed after the reviewer's eleven findings:

1. Powering options (unsupported): the power guide was fetched again today and its list of five
   ways to power a board, with its list of boards that have a battery connector, is now F147 in
   `research.json`. The power watch-out's "Use USB, the barrel jack or the VIN pin." and the
   limits note's "Power the board through USB, the barrel jack or VIN." rest on it (with F79 for
   the 3V3/5V pins and F92 for the UNO's jack). The limits note now cites each of its two
   sentences.
2. 1 A row note (unsupported): "does not say which supply it assumes" is gone. The note now gives
   the guide's own words, F148 (the current can come from the board's regulator or from the power
   source connected to the board) and F149 (the 5V pin's rating varies with the 5 V source), then
   points to the USB-power row above.
3. First watch-out: "Each pin can supply or take at most 20 mA", and its title "Signals are 5 V,
   at most 20 mA per pin", so it reads as a limit, as the drive table does.
4. Features: the USB line is two lines now, so USB power no longer reads as passing through the
   ATmega16U2: "USB-B socket for power and for the link to your computer", then "An ATmega16U2
   USB chip links the USB socket to pins 0 and 1, which carry uploads and other communication
   with your computer".
5. `pinIntro` ends with one sentence citing the pinout: function names such as PCINT[0], OC0A,
   AIN[0], T0, XCK, CLKO and ICP1 come from the pinout's advanced pages, which warn that their
   information is for advanced use only and may not be officially supported by Arduino software
   (F146).
6. Conflicts: "RESET under I2C on the pinout" added (pinout page 3 against Microchip p.12), so the
   page shows fifteen conflicts. The "not shown" list above is updated.
7. Citations: round 2's item 11 said every sentence holding two sources' claims had been split;
   eight fields still were not. Now split, each citation ending its own sentence: the D5 and D6
   notes (980 Hz from the German reference, the duty-cycle caveat from the English one),
   `tagFootnote` (`tone()`, then Servo), the ATmega328P body (8-bit AVR from Microchip; clock and
   memory from Tech Specs) and the USB power switch body (P-channel MOSFET from onsemi; switching
   USB power from the board file). The op amp summary now cites only the board file, because F108
   (cad-files) states every part of that sentence; the schematic stays cited in its body. The
   barrel jack's plug-size sentence and the reset button's first sentence gained their own
   citations. A scan for the same pattern split two more sentences the reviewer did not list: the
   USB chip's summary (wiring from the board file; what pins 0 and 1 carry from the Serial
   reference) and its jumper sentence (the pinout's label; the position from the board file). The
   same scan split `pinIntro`'s "I2C, SPI and Serial pins are the core's defaults" into the I2C
   and SPI sentence (core) and "Serial uses pins 0 and 1." (Serial reference). Sentences whose two
   citations both state the whole claim (for example "Takes 7 to 12 V." from the pinout and the
   power guide) and the feature lines, which are not sentences, were left as they were.
8. ICSP1 MISO, SCK and MOSI have `type` "I/O", like the matching ICSP pins: they are port B pins
   PB3, PB1 and PB2 of the ATmega16U2 (F60, F61).
9. D8's functions split "CLKO/ICP1" into "CLKO" and "ICP1", like D4 ("T0", "XCK") and D5 ("OC0B",
   "T1"). No function list on the page has a slash pair now.
10. One name per thing: the VIN note says "the jack diode", like the part name; the USB fuse's
    Holds fact says "500 mA", like its summary.
11. Terms: the power watch-out now explains reverse-polarity protection where it first uses it,
    as the VIN warning does. "DTR line" is gone; the USB chip's body says "one of its signals,
    which the board file names DTR" (what DTR stands for is under Left out).

No geometry changed in this round, so the position tool was not run again. `board:validate`
prints OK.
