# Basys 3: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
which values are estimates, which shapes were chosen and why, the licence status of every file
read, and what was left out. Built 2026-11-25 from `research.json` (checked 2026-11-25).

**Geometry replaced on 2026-12-22.** The first build measured a photo, because no drawing had been
found. Digilent does publish one, and it shows the photo made the board about 2 % too small. Every
position below now comes from that drawing. No pin, limit or sentence about electronics changed.

Coordinates are millimetres from the centre of the board outline, seen from above. The tool ran
with `--top up`, so the top edge of the drawing (VGA, USB and power switch) is the `-x` end and its
left edge (Pmods JA and JXADC) is `+z`. `x` runs along the Pmod rows; `z` runs along the board's long
side. Shapes stand on the top face; `h` is height above it (below it for `face: "bottom"`).

## Files read for the model

Nothing from these files is in the repository. Each was downloaded into the scratch folder
(`~/.cache/board-explorer-scratch/build/basys-3/downloads/<n>/`), read there, and only numbers
were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimensions zip: `Basys3_DXF.DXF` and `Mechanical_Basys3.pdf`, 2020-09-02 | https://digilent.com/reference/_media/reference/programmable-logic/basys-3/basys_3_dimensions.zip | Outline, holes, every header pin, every part position and body outline. 691,692 bytes. | None stated. Read, linked, not copied. |
| Reference manual PDF, page 2, Figure 1 (embedded JPEG, xref 43, 1000 × 627 px) | https://digilent.com/reference/_media/reference/programmable-logic/basys-3/basys3_rm.pdf | Which outline is which part. 1,047,939 bytes, same as the research copy. | "Copyright Digilent, Inc. All rights reserved." No open licence. Measured, linked, not copied. |
| Shop top photo (Rev C), PNG 1000 × 685 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/106/6259/Basys3-Rev.C-top-1000__75348.1779445973.png | Silk text; LD20, which JP2's shunt hides in Figure 1; cross-checks. 927,079 bytes. | No licence stated; shop page footer "© 2026 Digilent". Linked, not copied. |
| Shop bottom photo (Rev C), PNG 1000 × 644 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/106/6258/Basys3-Rev.C-bottom-1000__48198.1779445973.png | Which parts are on the underside: IC8, IC9, IC10, IC11. 914,640 bytes. | As above. |
| Shop angled photo (Rev C), PNG 1000 × 791 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/106/6255/Basys3-Rev.C-obl-1000__14394.1779445973.png | Which way the slide switches' sliders sit; which parts stand tall. Not measured. 839,569 bytes. | As above. |

The schematics, constraint file, Vivado board files and AMD documents were not reopened for
geometry; every fact on the page comes from `research.json`. Their licences, from the research:
schematics "Copyright 2021" / "Copyright 2014" with no licence; `digilent-xdc` MIT (2017);
`vivado-boards` MIT (2021); AMD DS181, UG480 and UG470 copyright AMD/Xilinx, no open licence.

## How positions were found

```
uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py Mechanical_Basys3.pdf Basys3_DXF.DXF \
  --out merged.dxf --pdf-box 53.631 58.0 834.83 513.52 --dxf-box 25.4 25.4 147.32 96.52
uv run --with ezdxf python3 -I tools/positions/dxf.py merged.dxf --top up --outline-layer outline --layers holes,parts
```

The DXF holds the board edge and every drilled pad. The PDF is a vector print of every part's outline,
both faces on top of each other. `pdfmech.py` lays one on the other by the board edge. Check: the
outline of each Pmod socket (from the PDF) is centred on its own holes (from the DXF) to 0.005 mm.

The drawing names no parts. Each was matched to the old photo reading of the same part, stretched to
the true board size: every one of them had a matching outline of the right size within 0.5 mm.
Faces come from the photos.

**Mirror check** against Digilent's photo: JA and JXADC on the left with pin 1 at their lower end and
pins 7 to 12 toward the edge; JB and JC on the right with pin 1 at their upper end; J4 micro-USB on the
top edge left of the VGA socket; J6 pin 1 (EXT) on the left.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 71.12 (x) × 121.92 (z) mm | Drawing (F124) | Exact |
| Thickness | 1.6 mm | No source | **Estimate** (recipe rule) |
| Outline | Rectangle, corner radius 0 | Drawing | Exact |
| Holes | (±31.75, ±57.15), d 3.66 | Drilled holes in the DXF, 3.658 mm (F125) | Exact |
| Colour | Blue mask, white silk, gold pads | Photos; bare holes are gold on the bottom photo | Seen |

## Headers

Pin positions are the drilled pads in the DXF (F126).

| Header | Pin 1 (x, z) | Axis, step | Second row |
|---|---|---|---|
| JA | (−10.09, 50.71) | x, −1 | `rowStep` +1, toward the left edge |
| JXADC | (12.71, 50.71) | x, −1 | `rowStep` +1, toward the left edge |
| JB | (−22.79, −50.79) | x, +1 | `rowStep` −1, toward the right edge |
| JC | (0.01, −50.79) | x, +1 | `rowStep` −1, toward the right edge |
| J6 | (−17.74, 41.93) | z, −1 | single row |

The two rows of each Pmod are 2.50 mm apart in the DXF. They are drawn 2.54 mm apart (0.04 mm off),
because `rowPitch` would also change the spacing of the holes in the front of the 3D socket.

Pmod pin 1 is the square pad, at the lower end of JA and JXADC and the upper end of JB and JC
(F57, and seen again on the bottom photo). Pins 1 to 6 are the footprint row farther from the
edge, as coordinator answer 3 says: on Figure 1 every leg runs from the socket to the farther
hole, and on the bottom photo the square pad sits in the column farther from the edge. Pmod pin
numbering is Digilent's (Table 6 and Figure 20); with no board file there is no pad numbering to
disagree with it.

J6 pin 1 is EXT: the board prints EXT beside the left pin and GND beside the right one (F27), and
the schematic gives J6 pin 1 as VEXT (F26). Its square pad is hidden under the header body. The
J6 pin spacing is 2.54 mm in the DXF. J6 is fitted with two upright pins on all three Digilent photos, so its style is
`male-up`.

The four Pmod sockets are `female-side` headers, as the recipe decided; the header draws its own
socket body, so there is no part for them.

## Parts

Centres are (x, z). Sizes are w along x × d along z × h, before `rot`. Centre and size are the part's
own outline in the drawing unless the note says otherwise. Every height is an **estimate**.

| Part | Designator | Shape | Centre | Size w × d × h | rot | Note |
|---|---|---|---|---|---|---|
| `fpga` | IC7 | chip | −6.45, −0.04 | 10 × 10 × 1.2 | 270 |  |
| `usb-bridge` | IC1 | chip | −22.84, 29.26 | 9 × 9 × 0.9 | 180 |  |
| `prog-usb` | J4 | usb-micro | −33.30, 29.26 | 5.9 × 8 × 2.6 | 180 | Front 0.7 mm past the edge |
| `usb-host-chip` | IC2 | chip | −12.84, −29.04 | 9 × 9 × 0.9 | 270 |  |
| `usb-host` | J2 | usb-a | −28.04, −29.04 | 14.6 × 13.4 × 7 | 180 | Centre and depth from the drawing. Its outline is 14.6 mm wide with the flanges; the shell is drawn 13.4 mm wide, from the photo |
| `vga` | J1 | vga | −31.79, −0.10 | 20.31 × 31.11 × 12.5 | 180 | Body and the D-shell, which reaches 6.4 mm past the edge in the drawing |
| `display` | DISP1 | seven-segment | 9.16, 27.97 | 33.02 × 10.16 × 7 | 270 |  |
| `switches` | SW0 to SW15 | 16 × switch | x 26.75, z −49.43 to 49.56 | 12.59 × 6.2 × 7.5 | 180 | 6.6 mm apart |
| `leds` | LD0 to LD15 | 16 × led | x 17.86, z −49.43 to 49.56 | 1.6 × 0.8 × 0.6 | 0 | Body 1.6 × 0.8 mm (usual 0603 size) at the outline's centre |
| `buttons` | BTNU, BTNL, BTNC, BTNR, BTND | 5 × button | −1.44, −29.04; 5.55, −20.54; 5.55, −29.04; 5.55, −37.54; 12.56, −29.04 | 6.25 × 5 × 4.3 | see `board.json` | Body 5.0 × 5.0 mm; `w` is 5.0 / 0.8 because the shape draws its body 0.8 of `w` |
| `power-switch` | SW16 | switch | −28.35, 40.97 | 12.59 × 6.2 × 7.5 | 180 |  |
| `power-jumper` | JP2 shunt | jumper | −29.67, 48.96 | 5.08 × 2.54 × 8.5 | 0 | Middle of the two pins the shunt covers (note below); size from the pitch, **estimate** |
| `power-led` | LD20 | led | −29.94, 52.17 | 1.6 × 0.8 × 0.6 | 0 | Body 1.6 × 0.8 mm (usual 0603 size) at the outline's centre |
| `mode-jumper` | JP1 shunt | jumper | −31.92, −40.54 | 5.08 × 2.54 × 8.5 | 0 | Middle of pins 1 and 2, which the shunt covers in both photos; size from the pitch, **estimate** |
| `prog-button` | BTNPROG | button | −29.95, −46.53 | 6.25 × 5 × 4.3 | 0 | As the other buttons |
| `done-led` | LD19 | led | −29.94, −52.04 | 1.6 × 0.8 × 0.6 | 0 | Body 1.6 × 0.8 mm (usual 0603 size) at the outline's centre |
| `busy-led` | LD16 | led | −31.94, −18.74 | 1.6 × 0.8 × 0.6 | 0 | Body 1.6 × 0.8 mm (usual 0603 size) at the outline's centre |
| `serial-leds` | LD17, LD18 | 2 × led | −32.94, 22.97; −32.94, 19.06 | 1.6 × 0.8 × 0.6 | 0 | Body 1.6 × 0.8 mm (usual 0603 size) at the outline's centre |
| `flash` | IC8 (bottom) | chip-soic | 4.96, −29.34 | 9.99 × 11.26 × 2.5 | 0 | Body 9.99 × 7.51 mm; `d` includes the legs and pads |
| `oscillator` | IC9 (bottom) | crystal-smd | 11.56, 10.07 | 2.51 × 3.2 × 0.85 | 0 |  |
| `regulator` | IC10 (bottom) | chip | −7.45, 35.96 | 4.1 × 5.09 × 0.75 | 0 |  |
| `regulator-1v8` | IC11 (bottom) | chip | 13.06, −11.04 | 3.19 × 3.2 × 1.1 | 0 | Body; legs not drawn |

JP2's shunt: Figure 1 and the shop top photo show it on the two lower pins of the three (the
middle pin and USB); the angled photo is too oblique to tell. The board ships with some setting;
the page draws the one in Digilent's straight photos and does not claim it is the default.

## Every estimate

- Board thickness 1.6 mm.
- Every height: FPGA 1.2, FT2232HQ 0.9, PIC24 0.9, flash 2.5, oscillator 0.85, LTC3633 0.75,
  LTC3621 1.1, VGA 12.5, micro-USB 2.6, USB-A 7.0, display 7.0, slide switches and SW16 7.5,
  buttons and PROG 4.3, LEDs 0.6, jumpers 8.5 mm. No Digilent document gives a height, and no part
  maker's datasheet was opened for one.
- Jumper shunt footprints 5.08 × 2.54 mm: two pins at the 2.54 mm pitch in the DXF.
- LED bodies 1.6 × 0.8 mm: the drawing's outline is 1.7 × 0.9 mm; drawn at the usual 0603 size.
- Button `w`: 0.8 of the drawn `w` is the body, so `w` is set from the measured body (see Parts).

Nothing else is an estimate. Positions and footprints are from the drawing, except the USB-A shell's
13.4 mm width, measured on the photo.

## Shapes: choices and why

- No `box` shape is used.
- IC11 (LTC3621, an 8-leg MSOP, body 3 × 3 mm) is drawn as `chip` at its body size, without legs.
  `chip-soic` would fit its legs, but a `chip-soic` under 4 mm long is drawn as a three-leg SOT-23,
  which is further from the real part than a plain body.
- IC8 is `chip-soic` (legs on two sides on the bottom photo), `rot` 0 so its legs are on ±z.
- JP1 (four pins) and JP2 (three pins) are each one `jumper` shape the size of the shunt, on the
  pins the shunt covers in Digilent's photos. The `jumper` shape is two pins with a shunt, so the
  bare pins beside it are not drawn.
- Chips: `rot` follows the direction of the printed text in Figure 1 where it can be read (IC7
  reads left to right, so 270; IC1 reads bottom to top, so 180). IC2's text cannot be read, so its
  `rot` (270) puts the shape's pin-1 corner where the photo shows the dot. Where text and dot both
  show (IC7, IC1), the shape convention cannot match both, and the pin-1 mark drawn is not
  measured. Underside chips use `rot` 0 and their pin-1 marks are not matched either.
- Sockets: `rot` 180 (opening toward the top edge, `-x`), as `table.py`'s `asSocket` gives for J1,
  J2 and J4. J1 and J4 have `overhang: true`; J2 ends at the board edge in the drawing.
- Slide switches and SW16: `rot` 180, so the slider is drawn at the end toward the board's bottom
  edge (SW0 to SW15) or toward OFF (SW16), where Digilent's photos show it.
- Seven-segment display: `rot` 270 puts the digits along `z` with their tops toward `-x`, the top
  of the photo.

## Left out

From the research's `leftOut` and this build:

- The HTML reference manual and resource center were not read (403 to scripts).
- Current per Pmod signal pin and total for all of them: "Not specified by Digilent" rows. Only
  AMD's drive settings, clamp-current limit and 200 mA-per-bank clamp total exist, shown as such.
- Whether a Pmod pin takes 5 V through Digilent's 200 Ω resistors and diode arrays: not stated;
  the page gives AMD's limit at the FPGA and says Digilent does not say how much more the parts in
  front allow.
- Current from the PROG USB port: a row with no number ("enough power for the vast majority of
  designs").
- Board air temperature: not given by Digilent; only the FPGA's 0 to 85 °C junction range is shown.
- Wireless: no sentence says "none". `filters.wireless` is empty because no radio part is on the
  Rev D schematic and no document mentions one.
- Processor core: no Digilent document names one. `filters.core` holds "AMD Artix 7", the FPGA
  family, as `tang-nano-20k` holds its FPGA's name, because the field is required and is used only
  for search. The research file's `leftOut` says the same.
- The alias "XC7A35T board" (removed in fix round 1): it names the FPGA part, which other boards
  carry too, and no source calls the Basys 3 that.
- Part numbers of J2, J4, the switches, SW16, the Pmod sockets, the LEDs, the buttons (only
  "PTA-142" on the schematic) and the diode arrays: not given in any opened source.
- IC3, IC4, IC5 and the rest of the USB programming circuit: schematic sheet 4 is published blank.
- Which display part a board carries: both part numbers are named.
- J5 (external JTAG) and J3 (PIC24 programming): bare footprints with no header, not drawn.
- Inductors L1 to L3, transistors Q1, Q2 and Q6, the resistor ladders, diode arrays D1 to D9, test
  points W1 to W3 and the rubber feet: passives or support parts no watch-out names.
- The 3D view's Pmod socket bodies: see "Notes for the coordinator".
- "No signal pin has a fixed job: your design decides what each one does" (removed from
  `pinIntro` in fix round 2): no fact in the research quotes either cited source saying it.
- That the four display digits share their segment lines, so a design shows four different digits
  by lighting them one at a time (removed from the display text in fix round 2): the manual says so
  in section 8.1, but the research does not quote that sentence. The page now says only what the
  constraint file lists (seven segment lines, a point line and four anode lines, F85) and the
  manual's 1 to 16 ms refresh (`alsoWorthKnowing[14]`).

## Conflicts

Eleven of the twelve entries of `conflictsBetweenSources` are on the page, some shortened: revision labels,
flash chip, power-select jumper name, 1.0 V current (page follows 1 A), external supply minimum
(limits follow 4.5 V to 5.5 V), J5, JP1 position names, the Table 6 "Pmod XDAC" heading, serial
port names, Vivado's button grouping, and the unread HTML manual. The twelfth, the board size, was settled by the
drawing on 2026-12-22 and is no longer on the page.

## Known but not shown

From `alsoWorthKnowing`, sourced but not on the page: JA's balls carry auxiliary analog names but
are wired as digital lines; which JB and JC balls are clock-capable; no Pmod ball is a
configuration pin; the diode arrays on every Pmod line; the FAT32 USB stick rules; the shipped
self-test design and its 9600 baud message; test points W1 to W3; the VGA 640 × 480 timing example;
the PS/2 self-test bytes; the rubber feet; and that J5 and J3 hide under the JA and JB sockets.

## Notes for the coordinator

- The "Pmod pins float until your design loads" watch-out is a `note` with the badge label "Every
  Pmod signal pin" (fix round 1), not `careful`. It applies to all 32 Pmod signal pins alike, as
  the 3.3 V watch-out does. A Careful warning on each pin would light all 32 under the Careful key,
  and JXADC's own catch would no longer stand out. As a note, the Careful key lights only the 8
  JXADC signal pins and J6's EXT pin, each with its own warning text.

## Fix round 1 (2026-11-25)

Changed in `board.json` after the review: the floating-pins watch-out badge (now `note`, see
above); the JXADC Careful text, which now says the pins are wired as analog pairs through a filter
for the analog converter whose capacitors C33 to C36 are not fitted; J6's EXT warning cut to one
sentence, with "5V Only" moved to its note; the limit and drive notes' citations and the JXADC
range wording; "No signal pin has a fixed job" in `pinIntro`, cited; JP1's condition on the
FPGA's flash sentence; "a little over 2 MB"; FPGA pins added to the facts of the switches, LEDs,
buttons, display, VGA port and flash (taken out of their body text); one name each for the
Spansion flash (S25FL032P) and the USB host socket; the alias "XC7A35T board" removed; the shop
page linked at its current address (the old one now answers 301); "No Digilent document opened
for this page" in `modelNote` and the board-size conflict; "on the sheets Digilent publishes" for
the Rev C and Rev D schematic comparison; and `modelNote` now gives the accuracy per kind of part
and says that every height and the thickness are estimates. In `research.json` only `leftOut`
(processor core) and the shop page's `url` and `linkNote` changed; no fact changed.

## Fix round 2 (2026-11-25)

Changed in `board.json` after the second review; `research.json` and every position are unchanged.

- `driveNote`: says "output current" for one pin and for the Pmod signal pins, so it no longer
  reads as contradicting the 1 A VCC and GND row or the 10 mA clamp row.
- JXADC limits: the per-pin row is now "Each JXADC pin, so neighbouring channels still read
  correctly", and its note says it is not the range a pair measures.
- `modelNote`, the board-size conflict and the size feature: both photo sizes, the 1 % gap and
  "known to about 1 mm" along the length, instead of "to about 0.5 %" and "about 0.2 mm"; "The shop
  photos show a Rev C board, and the manual's photo matches them part for part" (also "shop
  photos" in the revision conflict).
- `pinIntro`: the uncited "No signal pin has a fixed job" sentence removed; the constraint file
  and Vivado explained where they first appear in it.
- Display: the "same segment lines" claim replaced by what the constraint file lists, and the
  refresh sentence follows the manual's wording.
- PROG port: "set to USB" now also cites the top photo, where the silk names that position.
- J6: the EXT warning starts "An external supply must give ...", the note gives the battery's
  5.5 V maximum, the watch-out title is "J6 takes 5.5 V at most" (true for a supply and a battery
  alike), and the silk is quoted as "5V Only".
- JXADC Careful text: Digilent's cause (the coupled wiring and the filter) is now the subject, and
  the unfitted capacitors are a separate clause.
- JXADC watch-out and `tagFootnote`: "in unipolar mode", with the bipolar range beside it; the
  watch-out explains unipolar and is titled "JXADC measures only up to 1 V".
- Pmod voltage rows: renamed "Pmod signal voltage, at the FPGA"; the recommended row's note says
  Digilent gives no range at the socket.
- The 3.3 V watch-out now lights all 32 Pmod signal pins, and explains bank, constraint file and
  LVCMOS33. The summary explains Pmod; the USB host chip explains PS/2; the free-pins watch-out says
  "the PS/2 mouse and keyboard lines"; the LVCMOS33 limits note explains the term.
- FPGA part: the constraint file "has lines for" the parts it covers, not "every FPGA pin".
- Features: the slide switches line also cites the manual.
- `flash`: "48 %".
- Sources: the three photos moved after the code sources.
- Finding 18 (Pmod socket bodies in 3D) cannot be changed inside this folder; it stays under
  "Notes for the coordinator".

## Geometry from the drawing (2026-12-22)

Changed in `board.json`: `size`, `holes`, every header origin and every shape's position; most footprint
sizes; the size feature; `modelNote`; the "Board size" conflict removed; the source `mechanical-drawing`
added. In `research.json`: that source, facts F124 to F126, and the board-size conflict marked settled.
The old photo readings are in this file's git history. `checkedOn` is unchanged, because only the
geometry was checked again.
