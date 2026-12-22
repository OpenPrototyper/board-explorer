# Arty A7: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
which values are estimates, which shapes were chosen and why, the licence status of every file
read, and what was left out. Built 2026-12-22 from `research.json` (checked 2026-12-22).

The board is the Arty A7-100T, the only variant Digilent still makes, as Rev E (schematic E.2).

Coordinates are millimetres from the centre of the board outline, seen from above. The tool ran
with `--top left`, so the edge with the USB port, Ethernet socket and power jack is the `-x` end
and the edge with the four Pmod ports is `-z`. The switches and buttons are at `+z`. Shapes stand on
the top face; `h` is height above it (below it for `face: "bottom"`).

## Departures from the recipe

- The FPGA sits at 45 degrees on the real board. The format allows right angles only, so it is
  drawn square at its true size and centre. The page says so in the FPGA's text and in `modelNote`.
- The reference manual is a copy hosted by a distributor (TestEquity). Digilent's own copies answer
  403 to scripts. The source's label says who hosts it.
- The two rows of each Pmod port are 2.50 mm apart in the DXF and drawn 2.54 mm apart, as on the
  Basys 3, because `rowPitch` would also change the holes in the front of the 3D socket. J1 has the
  same 2.50 mm and is drawn with it, since `female-up` has no front holes.

## Files read for the model

Nothing from these files is in the repository. Each was read in the scratch folder
(`~/.cache/board-explorer-scratch/digilent/arty-a7/`), and only numbers and facts were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimensions zip: `Arty_A7_DXF.DXF` and `Mechanical_Arty_A7.pdf`, 2020-09-02 | https://digilent.com/reference/_media/reference/programmable-logic/arty-a7/arty_a7.zip | Outline, every header pin, every part position and body outline. 870,125 bytes. | None stated. Read, linked, not copied. |
| Schematic E.2, 12 sheets, 1/25/2022 | https://digilent.com/reference/_media/programmable-logic/arty-a7/arty-a7-e2-sch.pdf | Pin order of every connector, FPGA pins, resistors, part numbers. 3,767,567 bytes. | "Copyright 2022", no licence. Read, linked, not copied. |
| Reference manual, printed 7/31/2019, 28 pages | https://assets.testequity.com/te1/Documents/pdf/digilent/Digilent_Arty_A7_Reference_Manual.pdf | Facts; page 11's straight-on photo, to name the outlines in the drawing. 5,553,981 bytes. | None stated. Read, linked, not copied. |
| `Arty-A7-100-Master.xdc` | https://github.com/Digilent/digilent-xdc/blob/master/Arty-A7-100-Master.xdc | FPGA pin and port of every signal. 21,223 bytes. | MIT (2017). |
| Vivado board files, arty-a7-100 E.0 | https://github.com/Digilent/vivado-boards/tree/master/new/board_files/arty-a7-100/E.0 | Part name; cross-check of pins. | MIT (2021). |
| Shop page | https://digilent.com/shop/arty-a7-100t-artix-7-fpga-development-board/ | Variant, memory, feature list. 214,066 bytes. | None seen in the saved copy. Linked, not copied. |
| Shop bottom photo (Rev C), PNG 600 × 600 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/471/2729/Arty_bottom_600__80385.1670977989.png | That the oscillator is on the underside. 138,034 bytes. | None stated. Linked, not copied. |
| AMD DS181, UG480, UG470 | see `research.json` | FPGA limits, converter range, pin state before a design loads. | Copyright AMD/Xilinx, no open licence. |

digilent.com began to answer 403 to every request from this machine later on 2026-12-22. The three
digilent.com files above were read from the copies saved earlier that day.

## How positions were found

```
uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py Mechanical_Arty_A7.pdf Arty_A7_DXF.DXF \
  --out merged.dxf --pdf-box 61.2 41.88 705.24 554.88 --dxf-box 25.4 25.4 134.4 112.4
uv run --with ezdxf python3 -I tools/positions/dxf.py merged.dxf --top left --outline-layer outline --layers holes,parts
```

The drawing names no parts. Each outline was matched by place to the photo on page 11 of the manual.

**Checks made by script on the finished `board.json`:**

- Each of the 112 header pins sits on its own drilled pad. The largest distance is 0.04 mm, on the
  second Pmod row, for the reason above. Every shield and SPI pin is exact.
- The 82 FPGA pins that are in the constraint file match it by port name, and the Pmod pins also by
  the schematic name in its comment. No FPGA pin is used twice. V_P and V_N are not in the
  constraint file; their FPGA pins come from schematic sheet 6.
- Constraint file against schematic: every FPGA pin's net agrees.

**Mirror check:** all pins and parts were drawn over the manual's photo. Pmod pin 1 lands on the
square pad at the left of each port, J2 and J4 start with IO8 and IO0 at their right ends, and each
part lands on its own body and printed name.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 109.0 (x) × 87.0 (z) mm | Drawing | Exact |
| Thickness | 1.6 mm | No source | **Estimate** (recipe rule) |
| Outline | Rectangle, corner radius 0 | Drawing | Exact |
| Holes | None. The board stands on four rubber feet | The largest drilled hole is 1.575 mm; bottom photo | Exact |
| Colour | White mask, dark silk, gold pads | Photos | Seen |

## Headers

Pin positions are the drilled pads in the DXF.

| Header | What | Pin 1 (x, z) | Axis, step | Second row | Style |
|---|---|---|---|---|---|
| JA | Pmod, standard | (−40.65, −30.50) | x, +1 | `rowStep` −1, toward the edge | `female-side` |
| JB | Pmod, high-speed | (−17.85, −30.50) | x, +1 | as JA | `female-side` |
| JC | Pmod, high-speed | (4.95, −30.50) | x, +1 | as JA | `female-side` |
| JD | Pmod, standard | (27.75, −30.50) | x, +1 | as JA | `female-side` |
| J3 | SDA, SCL | (4.99, −22.54) | x, −1 | single row | `female-up` |
| J2 | IO8 to IO13, G, A, IO34 to IO41 | (25.29, −22.54) | x, −1 | zigzag, `rowStep` +1 | `female-up` |
| J4 | IO0 to IO7, IO26 to IO33 | (47.10, −22.54) | x, −1 | zigzag, `rowStep` +1 | `female-up` |
| J7 | Power | (11.54, 25.72) | x, +1 | single row | `female-up` |
| J5 | V_P, V_N, XGND, XVREF | (21.70, 23.18) | x, +1 | single row | `female-up` |
| J1 | A0 to A11 | (34.40, 25.70) | x, +1 | zigzag, `rowStep` −1, `rowPitch` 2.5 | `female-up` |
| J6 | SPI | (47.10, −2.22) | z, +1 | zigzag, `rowStep` +1 | `male-up` |

112 pins: 48 on the Pmod ports, 58 in the shield sockets, 6 on the SPI header.

Header labels are Digilent's own (J1 to J7). The Pmod ports are not named J1 and so on in any source.

For A0 to A5 the Code column holds the digital FPGA pin, `ck_a0` to `ck_a5`. The analog input is on two
other FPGA pins, named in each pin's note. Every signal pin has one row in the table, so both
cannot be the code.

## Parts

Centres are (x, z). Sizes are w × d × h before `rot`. Centre and size are the part's own outline in the
drawing unless the note says otherwise. Every height is an **estimate**.

| Part | Designator | Shape | Centre | Size w × d × h | rot | Note |
|---|---|---|---|---|---|---|
| `fpga` | IC1 | chip | 12.5, 2.5 | 15 × 15 × 1.2 | 0 | Really turned by 45 degrees. The drawing's outline is 21.2 mm across its corners, so 15.0 mm a side |
| `usb-bridge` | IC8 | chip | −40.5, −20.5 | 9 × 9 × 0.9 | 0 | |
| `usb-port` | J10 | usb-micro | −52.55, −21.5 | 5.2 × 7.41 × 2.6 | 180 | Front 0.65 mm past the edge |
| `power-jack` | J13 | barrel-jack | −47.25, 22.01 | 14.5 × 8.99 × 11 | 180 | Front level with the edge in the drawing |
| `ethernet-jack` | J9 | rj45 | −41.84, −0.5 | 25.53 × 16.32 × 13.5 | 180 | Front 0.1 mm past the edge |
| `ethernet-chip` | IC6 | chip | −21.51, −1.5 | 6 × 6 × 0.8 | 0 | |
| `ram` | IC7 | chip | 36.51, 2.51 | 14 × 8 × 1.2 | 270 | Centre and length from the drawing. Its outline is 10 mm wide; the black body fills 8 mm of that in the photo. `rot` puts the pin-1 dot where the photo shows it |
| `flash` | IC4 | chip-soic | −24.5, −20.49 | 9.99 × 11.25 × 2.5 | 90 | Body 9.99 × 7.51 mm; `d` includes the legs and pads |
| `oscillator` | IC2 (bottom) | crystal-smd | 48.5, 12.51 | 3.19 × 5.01 × 0.85 | 0 | Face from the Rev C bottom photo; no part there in the top photo |
| `switches` | SW0 to SW3 | 4 × switch | x 9.5, 1.5, −6.5, −14.5; z 35.51 | 12.6 × 6.19 × 7.5 | 270 | Slider toward the board's edge, as in the photo |
| `buttons` | BTN0 to BTN3 | 4 × button | x 46.5, 38.5, 29.5, 20.5; z 36.5 | 6.25 × 5 × 4.3 | 90 | Body 5.0 × 5.0 mm; `w` is 5.0 / 0.8 because the shape draws its body 0.8 of `w` |
| `leds` | LD4 to LD7 | 4 × led | x −24.5, −31.5, −38.5, −45.5; z 33.5 | 1.6 × 0.8 × 0.6 | 0 | Body 1.6 × 0.8 mm (usual 0603 size) at the outline's centre |
| `rgb-leds` | LD0 to LD3 | 4 × led-rgb | x as above; z 39.51 | 2.2 × 2.6 × 0.9 | 0 | |
| `reset-button` | BTNR | button | 48.5, −38.49 | 6.25 × 5 × 4.3 | 0 | |
| `prog-button` | BTNP | button | −48.51, −38.49 | 6.25 × 5 × 4.3 | 0 | |
| `mode-jumper` | JP1 | jumper | 48.51, −30.51 | 5.08 × 2.54 × 8.5 | 0 | |
| `reset-jumper` | JP2 | jumper | 48.51, −11.5 | 5.08 × 2.54 × 8.5 | 0 | |
| `power-led` | LD11 | led | −51.5, 36.5 | 1.6 × 0.8 × 0.6 | 90 | |
| `done-led` | LD8 | led | −48.5, −33.5 | 1.6 × 0.8 × 0.6 | 0 | |
| `serial-leds` | LD10, LD9 | 2 × led | −51.5, −12.5; −51.5, −15.5 | 1.6 × 0.8 × 0.6 | 0 | |
| `regulator` | IC11 | chip | −12.5, 18.0 | 6.1 × 6.1 × 0.9 | 0 | |
| `regulator-5v` | IC12, L5 | chip, inductor | −30.01, 21.0; −33.0, 26.5 | 3.01 × 2.02 × 0.85; 7.62 × 6.9 × 2.8 | 0 | |

Both jumpers are fitted in the manual's photo and are drawn fitted. The page does not call that the default.

## Every estimate

- Board thickness 1.6 mm.
- Every height. Parts of the same kind use the Basys 3's heights: FPGA 1.2, FT2232HQ 0.9, flash 2.5,
  oscillator 0.85, micro-USB 2.6, switches 7.5, buttons 4.3, LEDs 0.6, jumpers 8.5 mm. New here:
  RJ45 13.5, power jack 11.0, memory 1.2, Ethernet chip 0.8, DA9062 0.9, MP8756 0.85, coil 2.8,
  RGB LEDs 0.9 mm. No Digilent document gives a height, and no part maker's datasheet was opened
  for one.
- LED bodies 1.6 × 0.8 mm: the drawing's outline is 1.7 × 0.9 mm; drawn at the usual 0603 size.
- The memory chip's 8 mm width, measured on the manual's photo.
- Button `w`, set from the measured body (see Parts).

## Shapes: choices and why

- No `box` shape is used.
- Chips have `rot` 0 where the printed text reads left to right. Only the memory chip's pin-1 dot
  was matched to the photo. The pin-1 marks of the other chips are not measured.
- Sockets have `rot` 180, opening toward `-x`.
- The four Pmod ports are `female-side` headers; the header draws its own socket body.

## Left out

- J8 (external JTAG), J11 (regulator I2C) and J12 (ground test point): bare holes, marked "No Load"
  on the schematic. J8 is explained under the conflicts on the page.
- IC17, the memory's AP2303 supply chip. The drawing has a likely outline at (36.5, −10.9). The top
  photo shows nothing there, and the only underside photo is of Rev C, which has no such part.
- IC13 (USB power switch), IC14 (1.25 V reference), IC15 and IC16 (current sensing), the four small
  coils round IC11, the transistors, the empty crystal place X1 and the rubber feet.
- The memory's FPGA pins: not in the constraint file.
- Current per signal pin, and the current the USB port gives: "Not specified by Digilent" rows.
- Board air temperature: not given by Digilent.
- Wireless: no radio part on the schematic, so `filters.wireless` is empty.
- Processor core: `filters.core` holds "AMD Artix 7", as on the Basys 3.

## Conflicts

On the page: IO10 and SS swapped in Vivado's board files; the 5 V wording against the 3.75 V table;
which shield pins have a series resistor; LED numbers; flash part; J8; revision labels; FPGA part
number; pin names; the 2019 manual. In `research.json` only: the two ways of stating the memory speed,
and the drawing's rounded inch sizes.

## Known but not shown

From `alsoWorthKnowing`: which JB and JC pins can take a clock; the values in the analog input circuit;
the flash clock's second pin E9; that writing the flash can take four to five minutes.

## Notes for the coordinator

- The second reading (recipe section 7) was done on 2026-12-22. Its largest correction: V_P and V_N take 1.9 V at
  most, and the first build had listed them among the 3.4 V shield pins.
- The "5 V shields" watch-out lights all 84 signal pins and is a `note`, as the Basys 3's is, so the
  Careful key stays for JB, JC, A6 to A11, V_P, V_N and VIN.
- The "pins float" watch-out leaves out RST (10 kΩ pull-up) and A0 to A5 (their analog resistors reach
  ground), as well as V_P and V_N.
- The 45 degree FPGA is the one thing the format cannot show.
- The page was not rendered. Only the validator and the checks above were run.
