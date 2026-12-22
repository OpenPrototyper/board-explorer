# Nexys A7: build notes

`board.json` in this folder is the board's data file and `research.json` holds every source and
fact with its quote. These notes record where the geometry came from, how sure each number is,
which values are estimates, which shapes were chosen and why, the licence status of every file
read, and what was left out. Built 2026-12-22 from `research.json` (checked 2026-12-22).

The page is the **Nexys A7-100T**, Rev D, schematic D.3. The shop page says the 50T is discontinued.

Coordinates are millimetres from the centre of the board outline, seen from above. The tool ran
with `--top up`, so the top edge of the drawing (power jack, USB host, Ethernet, VGA, audio) is the
`-x` end and its left edge (PROG port, microSD, JD, JC) is `+z`. `x` runs along the Pmod rows; `z`
runs along the board's long side. Shapes stand on the top face; `h` is height above it (below it for
`face: "bottom"`).

## Files read for the model

Nothing from these files is in the repository. Each was read in the scratch folder
(`~/.cache/board-explorer-scratch/digilent/nexys-a7/`) and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Dimensions zip: `Nexys_A7_DXF.DXF` and `Mechanical_Nexys_A7.pdf`, 2020-09-03 | https://digilent.com/reference/_media/reference/programmable-logic/nexys-a7/nexys_a7_dimensions.zip | Outline, holes, every header pin, every part position and body outline. 119,531 bytes. | None stated. Read, linked, not copied. |
| Shop top photo, JPEG 600 × 559 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/629/5236/NexysA7-top-600__89503.1670980013.jpg | Silk text, which outline is which part, jumper positions, colours. 97,534 bytes. | No licence stated; shop page footer "© 2026 Digilent". Linked, not copied. |
| Shop bottom photo (REV D on the silk), JPEG 600 × 556 | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/629/5237/NexysA7-bottom-600__62357.1670984385.jpg | Which parts are on the underside. 101,579 bytes. | As above. |
| Shop angled photo, JPEG 600 px wide | https://cdn11.bigcommerce.com/s-7gavg/images/stencil/original/products/629/5235/NexysA7-obl-600__85101.1670975737.jpg | Which pins are fitted upright, how the slide switches sit. Not measured. 58,430 bytes. | As above. |

Other licences: manual and schematics "Copyright Digilent, Inc. All rights reserved" with no open
licence; `digilent-xdc` and `vivado-boards` MIT; AMD DS180, DS181, UG470 and UG480 copyright
AMD/Xilinx, no open licence.

## How positions were found

```
uv run --with ezdxf --with pymupdf python3 -I tools/positions/pdfmech.py Mechanical_Nexys_A7.pdf Nexys_A7_DXF.DXF \
  --out merged.dxf --pdf-box 140.03 39.64 706.43 546.28 --dxf-box 25 12.3 147 121.52
uv run --with ezdxf python3 -I tools/positions/dxf.py merged.dxf --top up --outline-layer outline --layers holes,parts > parts.json
```

The DXF holds the board edge and every drilled pad. The PDF is a vector print of every part's outline,
both faces on top of each other, with no names. Each part was matched to its outline by place, with
the photos and the schematic. Faces come from the photos.

**Check of the fit:** the finished positions were drawn over the top and the bottom photo (scale from
the green board edge). Every part and pin lands on its picture; tall parts at the top edge look up to
about 1 mm off there, because they stand toward the camera.

**Mirror check** against Digilent's photos: JXADC, JA and JB on the right with pin 1 at their upper
end and pins 7 to 12 toward the edge; JD and JC on the left with pin 1 at their lower end; the
micro-USB port on the left edge; the VGA socket on the top edge right of Ethernet.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Size | 109.22 (x) × 122.0 (z) mm | Drawing. It prints 4.30 × 4.80 in; 4.80 in is 121.92 mm, the DXF edge is 122.0 | Exact to 0.1 mm |
| Thickness | 1.6 mm | No source | **Estimate** (recipe rule) |
| Outline | Rectangle, corner radius 0 | Drawing | Exact |
| Holes | (±50.8, 57.19) and (±50.8, −57.11), d 3.66 | Drilled holes in the DXF, 3.658 mm | Exact |
| Colour | Green mask `#1F6B3A`, white silk, gold pads | Photos | Seen; the exact green is an **estimate** |

## Headers

Pin positions are the drilled pads in the DXF.

| Header | Pin 1 (x, z) | Axis, step | Second row |
|---|---|---|---|
| JXADC | (−29.35, −50.85) | x, +1 | `rowStep` −1, toward the right edge |
| JA | (−6.35, −50.85) | x, +1 | `rowStep` −1, toward the right edge |
| JB | (16.65, −50.85) | x, +1 | `rowStep` −1, toward the right edge |
| JD | (6.35, 50.9) | x, −1 | `rowStep` +1, toward the left edge |
| JC | (29.35, 50.9) | x, −1 | `rowStep` +1, toward the left edge |
| J12 | (−34.19, 53.0) | one pin | none |

The two rows of each Pmod are 2.50 mm apart in the DXF, so `rowPitch` is 2.5. The Basys 3 page has the
same holes and leaves `rowPitch` at the pitch.

Pins 1 to 6 are the row farther from the edge, pin 1 where the board prints a 1 (JD and JC also show a
square pad there). Pmod pin numbering is the manual's (Table 10.1 and Figure 10.1). The five sockets
are `female-side` headers; the header draws its own socket body, so there is no part for them.

J12 is one upright pin on ground, for a battery's minus wire. It is fitted in all photos and has no
"No Load" mark on the schematic, so it is a header of one pin.

**Balls and ports** are read by script from `Nexys-A7-100T-Master.xdc`, matched by the `Sch=` name.
Here the port number is the Pmod pin number (`JA[7]` is JA7), which is not so on the Basys 3. All 40
balls agree with the Vivado board files and with the schematic. The manual's table agrees for 35 and
has no row for pin 10, so those five pins do not cite the manual.

## Parts

Centres are (x, z). Sizes are w along x × d along z × h, before `rot`. Centre and size are the part's
own outline in the drawing unless the notes under the table say otherwise. Every height is an
**estimate**.

| Part | Designator | Face | Shape | Centre | Size w × d × h | rot |
|---|---|---|---|---|---|---|
| `fpga` | IC8 | top | chip | 0.01, 0 | 15 × 15 × 1.2 | 270 |
| `ddr2` | IC16 | top | chip | 16.62, 0 | 12.51 × 7.99 × 1.2 | 270 |
| `flash` | IC11 | bottom | chip-soic | −14.62, −31.75 | 10 × 11.25 × 2.5 | 270 |
| `oscillator` | IC9 | bottom | crystal-smd | −21.78, 8.59 | 3.21 × 2.51 × 0.85 | 0 |
| `prog-usb` | J6 | top | usb-micro | −27.84, 58.75 | 5.9 × 8 × 2.6 | 90 |
| `usb-bridge` | IC7 | bottom | chip | −29.93, 41.25 | 9 × 9 × 0.9 | 0 |
| `serial-leds` | LD20, LD19 | top | 2 × led | −17.99, 52.2; −17.99, 48.19 | 0.8 × 1.6 × 0.6 | 0 |
| `usb-host` | J5 | top | usb-a | −47.69, 23.2 | 14.62 × 13.4 × 7 | 180 |
| `usb-host-chip` | IC2 | bottom | chip | −30.29, 20.1 | 9 × 9 × 0.9 | 0 |
| `busy-led` | LD18 | top | led | −25.79, 22 | 0.8 × 1.6 × 0.6 | 0 |
| `microsd` | J1 | bottom | microsd | −15.79, 51.85 | 14.68 × 15.6 × 1.85 | 90 |
| `ethernet` | J4 | top | rj45 | −44.02, 0.3 | 21.6 × 15.74 × 13.5 | 180 |
| `ethernet-phy` | IC4 | bottom | chip | −28.9, −1.1 | 4.14 × 4.16 × 0.9 | 0 |
| `ethernet-leds` | LD24, LD23 | top | 2 × led | −32.39, 10.09; −32.39, −9.5 | 0.8 × 1.6 × 0.6 | 0 |
| `vga` | J2 | top | vga | −50.85, −26.36 | 20.31 × 31.12 × 12.5 | 180 |
| `audio-jack` | J8 | top | audio-jack | −48.89, −49.56 | 12 × 7.47 × 6 | 180 |
| `microphone` | IC1 | bottom | microphone | 10.87, 45.98 | 3.98 × 3 × 1 | 0 |
| `accelerometer` | IC13 | bottom | chip | 0.01, −24.61 | 3.08 × 3.31 × 1 | 0 |
| `temp-sensor` | IC14 | top | chip | 35.12, −54.8 | 3.98 × 4.01 × 0.75 | 270 |
| `display` | DISP2, DISP1 | top | 2 × seven-segment | 29.41, 23.95; 29.41, −9.34 | 33.01 × 10.14 × 7 | 270 |
| `switches` | SW0 to SW15 | top | 16 × switch | x 46.91, z −48.71 to 48.79 | 12.6 × 6.2 × 7.5 | 180 |
| `leds` | LD0 to LD15 | top | 16 × led | x 36.41, z −48.71 to 48.79 | 0.8 × 1.6 × 0.6 | 0 |
| `rgb-leds` | LD16, LD17 | top | 2 × led-rgb | 12.62, −16.1; 12.62, −11.3 | 1.6 × 1.6 × 0.6 | 0 |
| `buttons` | BTNU, BTNL, BTNC, BTNR, BTND | top | 5 × button | 3.61, −34; 12.61, −25; 12.61, −34; 12.61, −43; 21.61, −34 | 6.25 × 5 × 4.3 | 90 (BTNL and BTNR 0) |
| `cpu-reset` | BTNRES | top | button | −13.39, −25 | 6.25 × 5 × 4.3 | 90 |
| `prog-button` | BTNPROG | top | button | −13.39, −43 | 6.25 × 5 × 4.3 | 90 |
| `done-led` | LD21 | top | led | −11.09, −16.6 | 0.8 × 1.6 × 0.6 | 0 |
| `mode-jumper` | JP1 cap | top | jumper | −26.67, −29.17 | 2.54 × 5.08 × 8.5 | 0 |
| `media-jumper` | JP2 cap | top | jumper | −12.6, 41.5 | 5.08 × 2.54 × 8.5 | 0 |
| `power-jack` | J13 | top | barrel-jack | −47.44, 48 | 14.49 × 9 × 11 | 180 |
| `power-jumper` | JP3 cap | top | jumper | −36.73, 54.27 | 2.54 × 5.08 × 8.5 | 0 |
| `power-switch` | SW16 | top | switch | −47.15, 38.49 | 12.6 × 6.2 × 7.5 | 180 |
| `power-led` | LD22 | top | led | −37.54, 38.6 | 0.8 × 1.6 × 0.6 | 0 |
| `input-protection` | R287, D16 | bottom | fuse, diode | −40.19, 54.4; −44.09, 47.79 | 1.7 × 0.9 × 0.9; 4.5 × 2.82 × 2.3 | 0; 90 |
| `regulator` | IC17 | bottom | chip | −9.44, 28.76 | 4 × 4 × 0.75 | 0 |
| `regulator-1v0` | IC22 | bottom | chip | 5.81, 30.15 | 4 × 4 × 0.75 | 0 |
| `regulator-1v8` | IC23 | bottom | chip | 16.65, 33.01 | 0.96 × 1.45 × 0.6 | 0 |

Notes on single parts:

- **`usb-host`**: its outline is 14.6 mm wide with the flanges; the shell is drawn 13.4 mm wide, as on
  the Basys 3, which has the same outline.
- **`prog-usb`**: the outline is 7.4 × 5.2 mm with pads. Drawn at the Basys 3's 5.9 × 8.0 mm, with its
  back on the drawing's back line and its front 0.7 mm past the edge, as the photo shows.
- **Overhang**: VGA reaches 6.4 mm past the edge in the drawing. USB host, Ethernet, audio and the power
  jack reach 0.1 to 0.4 mm past it. The photo shows the jack and the audio barrel going further
  than that; the page follows the drawing.
- **`flash`**: body 7.5 × 10.0 mm; `d` includes the legs and pads (11.25). `rot` 270 puts pin 1 where
  the bottom photo shows it.
- **Buttons**: body 5.0 × 5.0 mm; `w` is 5.0 / 0.8 because the shape draws its body 0.8 of `w`.
- **LEDs**: the outline is 1.7 × 0.9 mm; drawn at the usual 0603 size, 1.6 × 0.8 mm.
- **`rgb-leds`**: drawn at the 1.6 × 1.6 mm outline.
- **Jumpers**: the shape is the cap, on the pins it covers in the photos: JP1 on QSPI, JP2 on SD, JP3 on
  USB. The page does not say these are the settings as sold.
- **`input-protection`**: `rot` 90 puts the diode's band (cathode) on the edge side. The schematic puts the
  cathode on VU5V0 (sheet 11), and the bottom photo shows that copper on the edge side.

## Every estimate

- Board thickness 1.6 mm, and the exact green of the board.
- Every height: FPGA and DDR2 1.2, FT2232HQ, PIC24 and LAN8720A 0.9, flash 2.5, oscillator 0.85,
  ADP2118 and ADT7420 0.75, ADXL362 1.0, ADP2138 0.6, microphone 1.0, microSD 1.85, VGA 12.5,
  Ethernet 13.5, power jack 11.0, audio jack 6.0, micro-USB 2.6, USB-A 7.0, display 7.0, slide
  switches and SW16 7.5, buttons 4.3, LEDs and RGB LEDs 0.6, jumpers 8.5, fuse 0.9, diode 2.3 mm.
  The same kind of part has the same height as on the Basys 3 page; the others follow the same kind of
  part on other pages. No part maker's datasheet was opened for one. Digilent lists a 3D model of this
  board, which might give them; it was not opened (403).
- Jumper caps 5.08 × 2.54 mm: two pins at the pitch in the DXF.
- The micro-USB body size, the LED body size and the button `w` (see the notes above).

Nothing else is an estimate: positions and footprints are from the drawing.

## Shapes: choices and why

- No `box` shape is used.
- Chips: `rot` follows the printed text where the photo shows it (FPGA, DDR2 and temperature sensor
  read left to right, so 270). Underside chips other than the flash use `rot` 0, and their pin-1
  marks are not matched, as on the Basys 3.
- Sockets on the top edge: `rot` 180, opening toward `-x`. PROG port: `rot` 90, opening toward `+z`.
  The microSD slot is on the bottom face with `rot` 90, which also opens toward `+z`.
- Slide switches and SW16: `rot` 180, slider toward the bottom edge, as on the Basys 3. The top photo
  shows the levers in the lower half of each slot; at 600 px SW16 is harder to read than the rest.
- The two displays are one part with two `seven-segment` shapes, because they work as one display.
- JP1 (four pins), JP2 and JP3 (three pins) are each one `jumper` shape. The bare pin or pins beside
  the cap are not drawn.
- The fuse and diode are drawn because the supply watch-out names them.

## Left out

- The HTML reference manual and resource center: 403 to scripts. A distributor's print of Digilent's
  product page (July 2025) was read instead for two facts.
- Rows with no number, marked "Not specified by Digilent": current per Pmod signal pin, total Pmod
  signal current, current from the PROG port. No air temperature range for the board either.
- Whether a Pmod pin takes 5 V through its resistor and diodes: not stated by Digilent.
- Bare footprints with no header fitted: J3 (VGA test points), J7, J9 (PIC24 programming, factory use),
  J10 (external JTAG), J11, J14 and J15 (supply test points), X1 and IC10.
- Support parts: audio amplifier IC3, IC12, IC15 (the converter's 1.25 V reference), IC18, IC25,
  inductors L1 to L3, crystal X2, transistors, diode arrays D1 to D10, rubber feet.
- Wireless: `filters.wireless` is empty because no radio part is on the schematic.
- `filters.core` holds "AMD Artix 7", the FPGA family, as on the Basys 3.

## Conflicts

All thirteen are on the page. The one that can do harm is the first: the shop page says "any 7V-15V
source" and the manual, the board and the schematic say 5 V. The page follows 4.5 V to 5.5 V and makes
it the first watch-out. The others: plug size (2.1 or 2.5 mm), block RAM (4,860 or 1,188 Kbits), flash
chip, DDR2 chip, microphone, 1.8 V regulator, J10, revision labels, the manual's Pmod table, mode
jumper names, battery voltage, and a newer HTML manual that could not be read.

## Known but not shown

The D.2 schematic exists and was not opened; the board prints the FPGA pin beside almost every switch,
LED and button, and prints the display's pins on the underside; the Ethernet hardware address is on a
label underneath; the constraint file has no `CONFIG_VOLTAGE` or `CFGBVS` line; the PIC24 shares the
microSD lines until a design loads; JB1, JB8 and JC10 sit on FPGA pins with analog names, but
Digilent calls only JXADC analog, so they have no tag.

## Notes for the coordinator

- `digilent.com` answered 403 to every request from about 13:00 on 2026-12-22, after too many
  requests from this build. The files saved before that were used, also for the second reading
  (recipe section 7), done the same day.
- The supply watch-out has the `careful` badge and points at J12, the only drawn pin on the supply
  side. The power jack has no pins in the format, so it cannot be lit from the watch-out.
- JXADC pins carry `printed` (AD3P and so on), which the Basys 3 page does not, because this board
  prints those names beside the socket.
