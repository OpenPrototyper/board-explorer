# Cmod A7: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and fact
with its quote. These notes record where the geometry came from, which values are estimates, which
shapes were chosen and why, the licence status of every file read, and what was left out. Built
2026-12-22.

Coordinates are millimetres from the centre of the board outline, seen from above. The tool ran with
`--top left`, so the left edge of Digilent's drawing and top photo (the USB socket) is the `-x` end,
and the bottom edge of the photo (pins 25 to 48) is `+z`. `x` runs along the breadboard rows.

## Departures from the recipe

1. **The Pmod socket is `female-up`, not `female-side`.** The recipe's decision covers the right-angle
   sockets of the other Digilent boards. On this board both the top and the angled photo show an
   upright socket whose openings face up. The manual's Pmod section says "right-angle"; that is a
   conflict on the page.
2. **Digilent's pin diagram (manual, Figure 8.1) has the Pmod at the top.** The shared rule would put
   that end at `-x`. The recipe and the coordinator's ruling say `--top left`, USB at `-x`, so the
   page's flat drawing is Digilent's diagram turned half way round. Pin numbers are not affected.

## Files read for the model

Nothing from these files is in the repository. They sit in
`~/.cache/board-explorer-scratch/digilent/cmod-a7/`.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimensions zip: `Cmod_A7_DXF.DXF` and `Mechanical_Cmod_A7.pdf`, 2020-09-03 | https://digilent.com/reference/_media/reference/programmable-logic/cmod-a7/cmod_a7_dimensions.zip | Outline, every header pin, every part position and body outline | None stated. Read, linked, not copied. |
| Schematic Rev C.0, 2019-04-25 | https://digilent.com/reference/_media/reference/programmable-logic/cmod-a7/cmod_a7_sch_rev_c0.pdf | Pin order, wiring, part numbers, notes | "Copyright 2019", no licence |
| Schematic Rev B.1, 2016-02-09 | https://digilent.com/reference/_media/reference/programmable-logic/cmod-a7/cmod_a7_sch.pdf | What changed between revisions | "Copyright 2015", no licence |
| Reference manual, revised 2019-10-04 | https://digilent.com/reference/_media/reference/programmable-logic/cmod-a7/cmod_a7_rm.pdf | Limits, power, pin diagram, parts | "Copyright Digilent, Inc. All rights reserved." |
| Top, bottom and angled photos (Rev B), PNG 600 × 600 | see `photo-*` in `board.json` | Which outline is which part, which face, printed labels | None stated. Linked, not copied. |
| `Cmod-A7-Master.xdc` | https://github.com/Digilent/digilent-xdc | FPGA pin and port name of every signal | MIT (2017) |
| Vivado board files, `cmod_a7-35t/B.0` | https://github.com/Digilent/vivado-boards | Second list of FPGA pins, reset button | MIT (2021) |
| AMD DS181 and UG470; Macronix MX25L3233F | see `board.json` | FPGA limits, state of the pins before loading; flash body size | Copyright AMD / Xilinx, Macronix. No open licence. |

## How positions were found

```
uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py Mechanical_Cmod_A7.pdf Cmod_A7_DXF.DXF \
  --out merged.dxf --pdf-box 89.151 225.16 834.11 414.64 --dxf-box 25.4 26.67 95.25 44.45
uv run --with ezdxf python3 -I tools/positions/dxf.py merged.dxf --top left --outline-layer outline --layers holes,parts
```

**Fit check.** The outlines of J1 and J2 (from the PDF) are centred on their own holes (from the DXF)
to 0.003 mm, and JA's to 0.006 mm.

**Which part is which.** The drawing names no parts and prints both faces on top of each other. Each
outline was matched by place to the two straight-on photos, scaled by the board edges. Two pairs lie
almost on top of each other:

- Four-pad outlines at x −15.62 and x −15.33, both at z −2.84. The top photo puts the fitted metal can
  at about −15.8 and the bottom photo puts the bare IC4 pads at about −15.4, so −15.62 is the can.
- Outlines at (−32.92, −5.34) and (−32.82, −5.24). The first is LD5 on top, the second D1 underneath.

**Mirror check.** The finished pins and parts were drawn over both photos (the bottom one mirrored).
Every pin number lands on its own pad. Pin 1's square pad is at the Pmod end of the `-z` row, pin 25's
square pad at the USB end of the `+z` row, JA's square pad (pin 1) in the inner row beside pin 1, and
the USB socket at `-x`. All as in Digilent's photos.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 69.85 (x) × 17.78 (z) mm | Drawing, 2.75 × 0.70 in | Exact |
| Thickness | 1.6 mm | No source | **Estimate** (recipe rule) |
| Outline | Rectangle, corner radius 0 | Drawing | Exact |
| Holes | None | No mounting holes in the DXF | Exact |
| Colour | Blue mask, white silk, tinned pads | Photos; the bare IC4 pads are silver | Seen |

## Headers

Pin positions are the drilled pads in the DXF.

| Header | First pin (x, z) | Axis, step | Notes |
|---|---|---|---|
| J1 | pin 1 (26.035, −7.62) | x, −1 | Pins 1 to 24, `male-down` |
| J2 | pin 25 (−32.385, 7.62) | x, +1 | `firstNumber` 25, pins 25 to 48, `male-down` |
| JA | pin 1 (29.865, −6.35) | z, +1 | `rowStep` +1 (pins 7 to 12 nearer the edge), `rowPitch` 2.5 as drilled, `female-up` |

**Numbering.** Schematic sheet 1 prints "DIP PIN#" beside J1 and J2. The manual's Figure 8.1 shows the
same count from above, and the board prints 1, 6, 10, 20, 24, VU and GND, 25, 29, 33, 39, 43, 48. J2's
own pad 1 is DIP pin 25. The page uses the DIP numbers.

**FPGA pins.** Each port was matched through its `Sch name` comment in the constraint file, never by
index. A script then matched 66 nets on schematic sheet 3 to the FPGA pin beside them, on both Rev C.0
and Rev B.1, with no difference. JA also agrees with the manual's Table 9.1 and with Vivado's list.
There is no `pio15`, `pio16`, `pio24` or `pio25` in the constraint file.

**AIN15 and AIN16** each reach two FPGA pins through a resistor divider. `code` holds the plus pin; the
minus pin is in `functions` and the note.

**`printed`** on JA is the photo's silk (1, 2, 3, 4, G, V and 7, G, V). Nothing readable is printed for
JA8, JA9 and JA10. The breadboard rows print only some position numbers, so only VU and GND have it.

## Parts

Centres are (x, z). Sizes are w × d × h, before `rot`. Centre and size are the part's own outline in the
drawing unless the note says otherwise. Every height is an **estimate** except the flash.

| Part | Designator | Shape | Centre | Size w × d × h | rot | Note |
|---|---|---|---|---|---|---|
| `fpga` | IC2 | chip | −4.92, −0.34 | 10 × 10 × 1.2 | 0 | |
| `usb-port` | J3 | usb-micro | −32.95, 0 | 5.9 × 8 × 2.6 | 180 | Front 1.0 mm past the edge |
| `usb-bridge` | IC6 | chip | −23.43, 0.16 | 9 × 9 × 0.9 | 0 | |
| `serial-led` | not named | led | −32.92, 5.16 | 1.6 × 0.8 × 0.6 | 0 | Body at the usual 0603 size, at the outline's centre |
| `sram` | IC9 | chip | 5.58, 1.16 | 8 × 6 × 1.2 | 90 | |
| `flash` | IC3 | chip | 11.78, −3.64 | 4 × 3 × 0.55 | 90 | Body from the Macronix data sheet; the drawing's outline is 4.1 × 3.1 |
| `oscillator` | not named | crystal-smd | −15.62, −2.84 | 3.2 × 5 × 0.85 | 0 | The photo's can is about 2.5 × 3.0 mm; conflict on the page |
| `buttons` | BTN0, BTN1 | 2 × button | 24.57, 0.16; 18.08, 0.16 | 6.25 × 5 × 4.3 | 90 | Body 5.0 × 5.0; `w` is 5.0 / 0.8 because the shape draws its body 0.8 of `w` |
| `leds` | LD1, LD2 | 2 × led | 12.58, 4.16; 9.68, 4.16 | 1.6 × 0.8 × 0.6 | 90 | As the serial LED |
| `rgb-led` | LD0 | led-rgb | 12.58, 0.16 | 1.6 × 1.6 × 0.6 | 0 | |
| `done-led` | LD3 | led | 9.58, 0.16 | 1.6 × 0.8 × 0.6 | 90 | As the serial LED |
| `power-led` | LD5 | led | −32.92, −5.34 | 1.6 × 0.8 × 0.6 | 0 | As the serial LED |
| `regulator` | IC10 (bottom) | chip | 19.58, 1.16 | 3.1 × 4.11 × 0.75 | 0 | |
| `vu-diode` | D1 (bottom) | diode | −32.82, −5.24 | 1.8 × 1.4 × 0.7 | 0 | Stripe end unknown |

## Every estimate

- Board thickness 1.6 mm.
- Every height except the flash. The same kinds of part have the heights used on the Basys 3.
- LED bodies 1.6 × 0.8 mm: the drawing's outline is 1.7 × 0.9 mm.
- The end of D1 that carries its stripe: the photo does not show it.

## Shapes: choices and why

- No `box` is used.
- The flash is `chip`, not `chip-soic`: its data sheet gives a leadless 8-USON body.
- `rot` follows the printed text where it can be read: the FPGA and USB chip read left to right in the
  photo (0), the SRAM reads downward (90). For the flash, `rot` 90 puts the pin 1 mark where the photo
  shows the dot. The pin 1 marks of the FPGA and USB chip cannot also match (the shape puts the mark in
  a fixed corner).
- The Pmod socket is a header, so it has no part of its own.

## Things a reviewer should know

- **The oscillator is named by elimination.** The manual gives a 12 MHz clock on L17. The schematic
  takes it from the USB circuit (net USB_12MHZ) and marks the separate oscillator IC4 as not fitted.
  The USB sheet is published blank, so no source names the metal can beside the USB chip.
- **The board photos are Rev B, the page is Rev C.** The two schematics differ only in the flash part,
  as far as Digilent publishes. No Rev C photo was found.
- **IC1 is not drawn** although Digilent's photo shows a chip there: both schematics say "No Load".

## Left out

- What happened to the 15T. No Digilent document that could be opened says whether it is still made.
- An absolute maximum for AIN15, AIN16 and VU; current per pin, in total, and from VU; the current a
  supply must give. Digilent gives none.
- IC5 and IC7 and the USB wiring: they belong to the blank schematic sheet.
- IC4 (bare pads), Q1, Q2, inductors, resistors and capacitors: support parts no watch-out names.
- The HTML reference manual and resource center (403 to scripts).
