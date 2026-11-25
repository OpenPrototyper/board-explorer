# Basys 3: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
which values are estimates, which shapes were chosen and why, the licence status of every file
read, and what was left out. Built 2026-11-25 from `research.json` (checked 2026-11-25).

Coordinates are millimetres from the centre of the board outline, seen from above. The tool ran
with `--top up`, so the top edge of Digilent's photo (VGA, USB and power switch) is the `-x` end
and the photo's left edge (Pmods JA and JXADC) is `+z`. `x` runs along the Pmod rows, which are
vertical in the photo; `z` runs along the board's long side. Shapes stand on the top face; `h` is
height above it (below it for `face: "bottom"`).

## Departures from the recipe

Two things here do not follow `docs/recipes/digilent-basys.md` as written. Neither changes a pin.

1. **`--top up`, not the Pmod edge.** The recipe's decision puts "the edge with the Pmod sockets"
   at the top of the flat drawing. That edge does not exist: JA and JXADC sit on the photo's left
   edge and JB and JC on its right edge. The coordinator ruled on 2026-11-25 that `table.py` runs
   with `--top up`, so the VGA and USB edge (the top of Digilent's Figure 1) becomes `-x`. The
   ruling is recorded in `research.json`, `notesForBuilder[0]`; this build follows it. As a result
   the Pmod rows run along `x`.
2. **The two-photo size check failed, and the coordinator has not ruled on the tiebreak.** The
   recipe's anchor asks that the board size from two independent photos agree within the accuracy.
   Figure 1 gives 119.22 mm and the shop top photo 120.45 mm across the long side, a 1.0 % gap
   against the research's accuracy of ±0.3 % (Figure 1) and ±0.5 % (shop photo); this build rates
   Figure 1's scale ±0.5 %, which the gap still exceeds. The heights agree (69.74 and
   69.76 mm). The recipe ranks the two photos equally. The researcher, not the coordinator, chose
   Figure 1 by the recipe's own test for straight-on (edges parallel in the picture): Figure 1's
   edges slope 0.12 px per 100 px at most and its left and right Pmods agree within about 0.1 %,
   while the shop photo's bottom edge slopes 0.39 px per 100 px and its right Pmods measure 0.74 %
   larger than its left ones (`conflictsBetweenSources[11]`, facts F109 and F110). This build kept
   that choice and shows both sizes on the page (conflict "Board size"). No ruling accepting it is
   recorded, and the recipe's anchor says the two sizes "must agree", so **this board waits for
   that ruling and should not be published before it** (see "Notes for the coordinator"). Since
   fix round 2 the page claims no accuracy the gap does not support: `modelNote`, the board-size
   conflict and the size feature give both sizes, say they differ by 1 %, and say a position along
   the board's length is known to about 1 mm (worked out under "How the photo was measured").

## Files read for the model

Nothing from these files is in the repository. Each was downloaded into the scratch folder
(`~/.cache/board-explorer-scratch/build/basys-3/downloads/<n>/`), read there, and only numbers
were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Reference manual PDF, page 2, Figure 1 (embedded JPEG, xref 43, 1000 × 627 px) | https://digilent.com/reference/_media/reference/programmable-logic/basys-3/basys3_rm.pdf | Board outline, holes, Pmod and J6 pin positions, every top part. 1,047,939 bytes, same as the research copy. | "Copyright Digilent, Inc. All rights reserved." No open licence. Measured, linked, not copied. |
| Shop top photo (Rev C), PNG 1000 × 685 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/106/6259/Basys3-Rev.C-top-1000__75348.1779445973.png | Silk text; LD20, which JP2's shunt hides in Figure 1; cross-checks. 927,079 bytes. | No licence stated; shop page footer "© 2026 Digilent". Linked, not copied. |
| Shop bottom photo (Rev C), PNG 1000 × 644 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/106/6258/Basys3-Rev.C-bottom-1000__48198.1779445973.png | Underside parts IC8, IC9, IC10, IC11; Pmod row spacing from the solder joints. 914,640 bytes. | As above. |
| Shop angled photo (Rev C), PNG 1000 × 791 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/106/6255/Basys3-Rev.C-obl-1000__14394.1779445973.png | Which way the slide switches' sliders sit; which parts stand tall. Not measured. 839,569 bytes. | As above. |

The schematics, constraint file, Vivado board files and AMD documents were not reopened for
geometry; every fact on the page comes from `research.json`. Their licences, from the research:
schematics "Copyright 2021" / "Copyright 2014" with no licence; `digilent-xdc` MIT (2017);
`vivado-boards` MIT (2021); AMD DS181, UG480 and UG470 copyright AMD/Xilinx, no open licence.

## How the photo was measured

**Figure 1.** Extracted with pymupdf as the embedded image (not a page render). The PDF draws it
with a negative vertical scale, so the stored JPEG is upside down: it was flipped top to bottom
(PIL `ImageOps.flip`) before any reading. After the flip the silk reads correctly and the layout
matches the shop's top photo part for part.

**Scale and origin.** As fixed in the research (fact F109): 7.726 px per mm from the 2.54 mm Pmod
pitch (pin 1 to pin 6 of a row is 12.7 mm, 98.12 px mean over the four sockets), origin at the
board's top-left corner (40.9, 75.2) px, board 119.22 × 69.74 mm. Independent checks made for this
build:

- Board edges by half-level crossings on 14 rows and 10 columns: left 41.0, right 962.0, top 75.6,
  bottom 613.3 px. Within 0.1 mm of the research's edges.
- Pmod span pin 1 to pin 6, measured on the gold legs: JA 98.3 to 98.7, JXADC 98.3 to 98.8,
  JB 97.8 to 98.1, JC 98.6 to 99.1 px; measured on the pads at board level: 96.7 to 98.9 px. The
  research's 98.12 lies between the two, so it was kept. Accuracy of the scale: about ±0.5 %.
- Row spacing of the Pmod footprint, on the bottom photo's JA solder joints: the two columns are
  about 19.3 px apart against 19.5 px per pin along the row, so the rows are one pitch apart, as
  the 100-mil socket implies. On the top photos the near row's joints are hidden under the far
  row's legs and cannot be measured.

**Perspective.** The camera was close, about 300 mm above the board at the board's scale, so a
feature `h` mm above the board shows displaced from the image centre by about `r × h / 300` px,
where `r` is its distance from the centre in px (calibrated on J2's shell
against its silk outline, and on J6's pin tips against its outline). So every centre was read from
something at board level: pads, solder tabs, silk outlines. Sizes of tall parts were read on their
top face, which shows them about 2 % to 4 % large; they are labelled ±0.5 mm.

**Readings.** Typed into `readings.csv` in millimetres from the board's top-left corner as
photographed (`ref,x,y,w,h,layer`), from pixel readings by `mm = (px − origin) / 7.726`. Two
exceptions, both by fraction of that photo's own board box and labelled below: LD20, from the shop
top photo (board box x 51.8 to 950.0 px, y 94.66 to 614.85 px); and the underside parts, from the
shop bottom photo mirrored left to right (board box x 32.63 to 968.40 px, y 66.94 to 617.84 px),
as the coordinator ruled on 2026-11-25. Then:

```
python3 -I tools/positions/table.py readings.csv --board 119.22 69.74 --top up --y down
```

No warnings. The board corners came out at (−34.87, 59.61) and (34.869, −59.611), so the frame
is right.

**What the two-photo gap means for positions.** Along the board's length (`z`) the shop top photo's
frame is 1.03 % larger than Figure 1's (120.45 against 119.22 mm); across it (`x`) the two agree to
0.02 mm. Scaled from the board centre, 1.03 % moves a point 0.5 mm at the Pmod pin 1 positions
(|z| about 50 mm) and 0.6 mm at the board's ends. The research's own cross-check (F113) puts Pmod pin 1
on the shop photo 0.1 mm (JA, JXADC) and 0.9 mm (JB, JC) from where Figure 1 puts it, counted from
the board's left edge; counted from each photo's centre the differences are about 0.7 mm (JA) and
0.3 mm (JB), unequal because the shop photo is keystoned. So the page says a position along the
board's length is known to about 1 mm, and the "How sure" figures below (±0.2 mm and so on) are
the reading accuracy on Figure 1 only, not the accuracy against the real board while the two photos
disagree.

**Mirror check** (on a scratch render of `board.json`, compared with Figure 1): JA and JXADC on the
left with pin 1 at their lower end and pins 7 to 12 toward the edge; JB and JC on the right with
pin 1 at their upper end; J4 micro-USB on the top edge left of the VGA socket; J6 pin 1 (EXT) on
the left. All as in Figure 1. The coordinator should repeat it on the first real render.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 69.74 (x) × 119.22 (z) mm | Measured from Figure 1 (F109) | ±0.5 % on Figure 1; the shop top photo gives 120.45 mm wide, 1.0 % more, so the recipe's two-photo check fails and the length is known only to about 1 % until the coordinator rules (see "Departures from the recipe"; conflict on the page) |
| Thickness | 1.6 mm | No source | **Estimate** (recipe rule) |
| Outline | Rectangle, corner radius 0 | Square corners on Figure 1 (F109) | Measured |
| Holes | (−31.08, 55.86), (−31.07, −55.93), (31.15, 55.81), (31.09, −56.02), d 3.5 | Centroids of the see-through discs, measured from Figure 1: 26.4 to 27.2 px across | ±0.15 mm centre, d ±0.2 mm |
| Colour | Blue mask, white silk, gold pads | Photos; bare holes are gold on the bottom photo | Seen |

## Headers

| Header | Pin 1 (x, z) | Axis, step | Second row | How measured | How sure |
|---|---|---|---|---|---|
| JA | (−9.85, 49.72) | x, −1 (pin 6 at −22.55) | `rowStep` +1, toward the left edge | Far-row pads: x = 117.3 px from the pads' edges; row centre 219.45 px from pad centroids, pin 1 = centre + 2.5 pitch | ±0.2 mm |
| JXADC | (12.68, 49.72) | x, −1 (pin 6 at −0.02) | `rowStep` +1 | Same method, row centre 393.54 px | ±0.2 mm |
| JB | (−22.62, −49.90) | x, +1 (pin 6 at −9.92) | `rowStep` −1, toward the right edge | Far-row x 887.0 px, row centre 218.90 px | ±0.2 mm |
| JC | (−0.09, −49.90) | x, +1 (pin 6 at 12.62) | `rowStep` −1 | Far-row x 887.0 px, row centre 393.01 px | ±0.2 mm |
| J6 | (−17.34, 41.41) | z, −1 (pin 2 at 38.88) | single row | Centre of J6's silk outline (191.3, 210.6) px, pins ±1.27 mm along the row | ±0.3 mm |

"How sure" is the reading accuracy on Figure 1. Against the shop top photo, pin 1 of JB and JC
lies 0.9 mm farther from the left edge and pin 1 of JA and JXADC 0.1 mm nearer (F113); see "What
the two-photo gap means for positions".

Pmod pin 1 is the square pad, at the lower end of JA and JXADC and the upper end of JB and JC
(F57, and seen again on the bottom photo). Pins 1 to 6 are the footprint row farther from the
edge, as coordinator answer 3 says: on Figure 1 every leg runs from the socket to the farther
hole, and on the bottom photo the square pad sits in the column farther from the edge. Pmod pin
numbering is Digilent's (Table 6 and Figure 20); with no board file there is no pad numbering to
disagree with it.

J6 pin 1 is EXT: the board prints EXT beside the left pin and GND beside the right one (F27), and
the schematic gives J6 pin 1 as VEXT (F26). Its square pad is hidden under the header body. The
J6 pin spacing measures 2.45 mm (Figure 1 tips) to 2.57 mm (shop photo tips) and is drawn at
2.54 mm. J6 is fitted with two upright pins on all three Digilent photos, so its style is
`male-up`.

The four Pmod sockets are `female-side` headers, as the recipe decided; the header draws its own
socket body, so there is no part for them.

## Parts

Centres are (x, z) from `table.py`. Sizes are w along x × d along z × h, before `rot`.
"Board level" means the centre was read from pads, solder tabs or a silk outline. "How sure" is the
reading accuracy on the photo named; along `z`, the two-photo gap adds up to about 0.6 mm (see
"What the two-photo gap means for positions").

| Part | Designator | Shape | Centre | Size w × d × h | rot | How obtained | How sure |
|---|---|---|---|---|---|---|---|
| `fpga` | IC7 | chip | −6.19, −0.17 | 10.04 × 10.04 × **1.2** | 270 | Package outline on Figure 1 | ±0.2 mm; height **estimate** |
| `usb-bridge` | IC1 | chip | −22.41, 28.73 | 9.0 × 9.0 × **0.9** | 180 | Package outline, 8.9 to 9.2 mm | ±0.2 mm; height **estimate** |
| `usb-host-chip` | IC2 | chip | −12.57, −28.74 | 8.93 × 8.93 × **0.9** | 270 | Package outline | ±0.2 mm; height **estimate** |
| `prog-usb` | J4 | usb-micro | −32.95, 28.79 | 5.44 × 7.4 × **2.6** | 180 | x from the two rear solder tabs; front 0.8 mm past the edge after the perspective allowance | ±0.3 mm; height **estimate** |
| `usb-host` | J2 | usb-a | −27.78, −28.69 | 14.4 × 13.1 × **7.0** | 180 | Centre across from its silk outline; width from the shell top, less 3 %; depth from the shell top corrected for perspective, front about 0.1 mm past the edge | ±0.5 mm; height **estimate** |
| `vga` | J1 | vga | −31.16, 0.19 | 22.3 × 31.0 × **12.5** | 180 | Across: centred between its two board-lock rivets (24.6 mm apart), width 31.0 from the body top (31.8 mm) less perspective. Along: from the body's back to the D-shell's front, which stands 7.4 mm past the edge (research F115, from the shop photo's silhouette: 8.5 mm) | ±1 mm; height **estimate** |
| `display` | DISP1 | seven-segment | 9.36, 27.61 | 32.84 × 10.19 × **7.0** | 270 | Top face, shifted back by the visible side faces | ±0.5 mm; height **estimate** |
| `switches` | SW0 to SW15 | 16 × switch | x 26.52, z −48.67 to 48.66, 6.47 mm apart | 12.0 × 5.7 × **7.5** | 180 | z from the centres of the 16 silk outlines (one bright row, 48 px segments); x centre of the outline; body size from the top face of SW7 | ±0.3 mm; height **estimate** |
| `leds` | LD0 to LD15 | 16 × led | x 17.56 to 17.71, z −48.61 to 48.78 | 1.6 × 0.8 × **0.6** | 0 | Centroids of each LED's bright body; 0.8 × 1.7 mm seen | ±0.2 mm; height **estimate** |
| `buttons` | BTNU, BTNL, BTNC, BTNR, BTND | 5 × button | see `board.json` | 6.0 × 4.8 × **4.3** | 90 for U, C, D; 0 for L, R | Centre of each button's four leg pads (board level). Body 4.7 to 4.85 mm seen; `w` is 4.8 / 0.8 = 6.0 because the button shape draws its body 0.8 of `w` with the legs beyond | ±0.2 mm; height **estimate** |
| `power-switch` | SW16 | switch | −27.71, 40.18 | 11.65 × 6.47 × **7.5** | 180 | Centre of its silk outline; size from the top face | ±0.3 mm; height **estimate** |
| `power-jumper` | JP2 shunt | jumper | −29.14, 48.23 | 5.08 × 2.54 × **8.5** | 0 | Header body between its silk lines (3 pins, 81 to 139 px); shunt on the middle and USB pins, as Figure 1 and the shop top photo show (note below) | ±0.3 mm; height **estimate**; shunt size from the 2.54 mm pitch, **estimate** |
| `power-led` | LD20 | led | −29.48, 51.29 | 1.6 × 0.8 × **0.6** | 0 | **Shop top photo**, by fraction of its board box (Figure 1 hides it under JP2's shunt) | ±0.3 mm; height **estimate** |
| `mode-jumper` | JP1 shunt | jumper | −31.43, −39.74 | 5.08 × 2.54 × **8.5** | 0 | Header base 82 to 161 px (4 pins, 10.0 mm); shunt on pins 1 and 2, as both straight photos show; shop top photo agrees within 0.1 mm across | ±0.3 mm; height **estimate**; shunt size **estimate** |
| `prog-button` | BTNPROG | button | −29.30, −45.81 | 6.4 × 5.0 × **4.3** | 0 | Centre of its four leg pads; body 5.0 × 5.2 mm seen | ±0.2 mm; height **estimate** |
| `done-led` | LD19 | led | −29.42, −51.08 | 1.6 × 0.8 × **0.6** | 0 | Bright-body centroid | ±0.2 mm; height **estimate** |
| `busy-led` | LD16 | led | −31.44, −18.53 | 1.6 × 0.8 × **0.6** | 0 | Bright-body centroid | ±0.2 mm; height **estimate** |
| `serial-leds` | LD17, LD18 | 2 × led | −32.40, 22.63 and −32.44, 18.72 | 1.6 × 0.8 × **0.6** | 0 | Bright-body centroids | ±0.2 mm; height **estimate** |
| `flash` | IC8 (bottom) | chip-soic | 4.87, −29.10 | 10.34 × 11.03 × **2.5** | 0 | **Bottom photo**, mirrored, by fraction of its board box: body 7.54 × 10.34 mm, legs 11.03 mm across | ±0.4 mm; height **estimate** |
| `oscillator` | IC9 (bottom) | crystal-smd | 11.41, 9.94 | 2.91 × 3.69 × **0.85** | 0 | **Bottom photo**, as above (package with pads) | ±0.4 mm; height **estimate** |
| `regulator` | IC10 (bottom) | chip | −7.37, 35.39 | 4.22 × 5.31 × **0.75** | 0 | **Bottom photo**, as above | ±0.4 mm; height **estimate** |
| `regulator-1v8` | IC11 (bottom) | chip | 12.86, −10.89 | 3.04 × 3.06 × **1.1** | 0 | **Bottom photo**, as above (body; legs 5.2 mm across not drawn) | ±0.4 mm; height **estimate** |

JP2's shunt: Figure 1 and the shop top photo show it on the two lower pins of the three (the
middle pin and USB); the angled photo is too oblique to tell. The board ships with some setting;
the page draws the one in Digilent's straight photos and does not claim it is the default.

## Every estimate

- Board thickness 1.6 mm.
- Every height: FPGA 1.2, FT2232HQ 0.9, PIC24 0.9, flash 2.5, oscillator 0.85, LTC3633 0.75,
  LTC3621 1.1, VGA 12.5, micro-USB 2.6, USB-A 7.0, display 7.0, slide switches and SW16 7.5,
  buttons and PROG 4.3, LEDs 0.6, jumpers 8.5 mm. No Digilent document gives a height, and no part
  maker's datasheet was opened for one.
- Jumper shunt footprints 5.08 × 2.54 mm: the header pitch is assumed to be 2.54 mm (JP1's bare pins
  measure about 2.6 mm apart at their raised tips on Figure 1); not stated by Digilent.
- LED bodies 1.6 × 0.8 mm: 0.8 × 1.7 mm seen, drawn at the usual 0603 size.
- Button `w`: 0.8 of the drawn `w` is the body, so `w` is set from the measured body (see Parts).

Every position and every footprint size above is **measured** from a Digilent photo, as the
recipe decided; none is from a drawing.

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
  J2 and J4; all three have `overhang: true`.
- Slide switches and SW16: `rot` 180, so the slider is drawn at the end toward the board's bottom
  edge (SW0 to SW15) or toward OFF (SW16), where Digilent's photos show it.
- Seven-segment display: `rot` 270 puts the digits along `z` with their tops toward `-x`, the top
  of the photo.

## Left out

From the research's `leftOut` (still true) and this build:

- A board size, a drawing, hole positions or a hole diameter from Digilent: none is in any Digilent
  document opened for this page (shop page, PDF manual, both schematics). The HTML reference manual
  and resource center were not read (403 to scripts) and may link a drawing or 3D file. All are
  measured.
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
- An accuracy for the board size or for pin and part positions tighter than about 1 mm along the
  board's length (removed from `modelNote` in fix round 2): the two straight-on photos disagree by
  1.0 % and no ruling settles which is right.

## Conflicts

All twelve entries of `conflictsBetweenSources` are on the page, some shortened: revision labels,
flash chip, power-select jumper name, 1.0 V current (page follows 1 A), external supply minimum
(limits follow 4.5 V to 5.5 V), J5, JP1 position names, the Table 6 "Pmod XDAC" heading, serial
port names, Vivado's button grouping, board size from the photos (page follows Figure 1), and the
unread HTML manual.

## Known but not shown

From `alsoWorthKnowing`, sourced but not on the page: JA's balls carry auxiliary analog names but
are wired as digital lines; which JB and JC balls are clock-capable; no Pmod ball is a
configuration pin; the diode arrays on every Pmod line; the FAT32 USB stick rules; the shipped
self-test design and its 9600 baud message; test points W1 to W3; the VGA 640 × 480 timing example;
the PS/2 self-test bytes; the rubber feet; and that J5 and J3 hide under the JA and JB sockets.

## Notes for the coordinator

- **Blocking: the board-size tiebreak needs a ruling before this board is published.** The
  recipe's anchor and step 19 say the sizes from two straight-on photos "must agree"; Figure 1
  gives 119.22 mm and the shop top photo 120.45 mm, a 1.0 % gap against ±0.3 % and ±0.5 %. The
  researcher, not the coordinator, chose Figure 1 by the recipe's straight-on test. Two outcomes:
  (a) accept Figure 1: nothing in `board.json` changes, and `modelNote` already states the gap;
  (b) prefer the shop photo: every reading is retaken on it with `--board 120.45 69.76`,
  7.457 px per mm, origin (51.8, 94.66) px (research `notesForBuilder[2]`). The fix-round-2
  reviewer wrote that the board should not publish before this ruling.
- The 3D `female-side` builder (`src/viewer/headers.ts`, `femaleSide`) draws each socket body
  8.5 mm long starting 1.27 mm behind the far row. On this board the far row is about 10.0 mm in
  from the side edge (F113), so the drawn bodies end about 2.8 mm inside the edge, while the real
  ones stick out 2.8 to 3.0 mm past it (F115): about 5.7 mm short. Pin positions and the flat view
  are right, and nothing else overlaps. The format has no field for a socket's length, so this
  cannot be fixed inside the board folder; the 3D view will not match the photo until the builder
  or the format changes.
- LD20's position comes from the shop top photo, not Figure 1, and the underside parts from the
  shop bottom photo; both are normalised by that photo's own board box.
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

## Readings

`readings.csv` as typed (millimetres from the board's top-left corner as photographed, y down;
`CORNER-*` rows are checks, `*-P1` and `*-P6` are Pmod pins 1 and 6, `J6-P1` and `J6-P2` J6's pins):

```
ref,x,y,w,h,layer
CORNER-TL,0.000,0.000,,,top
CORNER-BR,119.221,69.739,,,top
H1,3.751,3.792,,,top
H2,115.537,3.799,,,top
H3,3.795,66.021,,,top
H4,115.626,65.958,,,top
JA-P1,9.889,25.021,,,top
JA-P6,9.889,12.321,,,top
JXADC-P1,9.889,47.554,,,top
JXADC-P6,9.889,34.854,,,top
JB-P1,109.513,12.250,,,top
JB-P6,109.513,24.950,,,top
JC-P1,109.513,34.785,,,top
JC-P6,109.513,47.485,,,top
J6-P1,18.198,17.525,,,top
J6-P2,20.735,17.525,,,top
IC7,59.785,28.682,10.044,10.044,top
IC1,30.883,12.464,8.996,8.996,top
IC2,88.351,22.301,8.931,8.931,top
J1,59.423,3.708,31.000,22.301,top
J4,30.818,1.916,7.400,5.436,top
J2,88.299,7.086,13.100,14.400,top
JP1,99.353,3.443,2.540,5.080,top
JP2,11.377,5.734,2.540,5.080,top
SW16,19.428,7.158,6.472,11.649,top
DISP1,31.996,44.227,32.844,10.193,top
BTNU,88.247,33.497,4.854,4.692,top
BTNC,88.209,40.357,4.854,4.692,top
BTND,88.157,47.282,4.854,4.692,top
BTNL,79.873,40.500,4.854,4.692,top
BTNR,96.622,40.467,4.854,4.692,top
BTNPROG,105.423,5.572,5.016,5.177,top
SW15,10.950,61.390,5.700,12.000,top
SW14,17.422,61.390,5.700,12.000,top
SW13,23.893,61.390,5.700,12.000,top
SW12,30.365,61.390,5.700,12.000,top
SW11,36.837,61.390,5.700,12.000,top
SW10,43.308,61.390,5.700,12.000,top
SW9,49.909,61.390,5.700,12.000,top
SW8,56.381,61.390,5.700,12.000,top
SW7,62.853,61.390,5.700,12.000,top
SW6,69.389,61.390,5.700,12.000,top
SW5,75.925,61.390,5.700,12.000,top
SW4,82.397,61.390,5.700,12.000,top
SW3,88.869,61.390,5.700,12.000,top
SW2,95.340,61.390,5.700,12.000,top
SW1,101.812,61.390,5.700,12.000,top
SW0,108.284,61.390,5.700,12.000,top
LD15,10.834,52.511,0.800,1.600,top
LD14,17.422,52.511,0.800,1.600,top
LD13,23.803,52.550,0.800,1.600,top
LD12,30.326,52.576,0.800,1.600,top
LD11,36.811,52.550,0.800,1.600,top
LD10,43.321,52.550,0.800,1.600,top
LD9,49.780,52.524,0.800,1.600,top
LD8,56.329,52.498,0.800,1.600,top
LD7,62.892,52.563,0.800,1.600,top
LD6,69.311,52.511,0.800,1.600,top
LD5,75.822,52.524,0.800,1.600,top
LD4,82.345,52.459,0.800,1.600,top
LD3,88.830,52.485,0.800,1.600,top
LD2,95.276,52.472,0.800,1.600,top
LD1,101.812,52.472,0.800,1.600,top
LD0,108.219,52.433,0.800,1.600,top
LD16,78.139,3.430,0.800,1.600,top
LD17,36.979,2.472,0.800,1.600,top
LD18,40.888,2.433,0.800,1.600,top
LD19,110.691,5.449,0.800,1.600,top
LD20,8.322,5.395,0.800,1.600,top
IC8,88.711,39.739,11.033,10.343,bottom
IC9,49.674,46.277,3.695,2.912,bottom
IC10,24.219,27.504,5.313,4.216,bottom
IC11,70.505,47.733,3.058,3.038,bottom
```
