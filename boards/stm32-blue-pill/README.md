# STM32 Blue Pill: research notes

`board.json` in this folder is the board's data file. These notes record where its geometry
came from, how sure each number is, which values are estimates, the licence status of every
file used, and what was left out. Every fact on the page comes from `research.json` in this
folder (checked 2026-11-25, every fact confirmed by a second reader); the fact ids (F1 to
F209) below point into it.

The board modelled is VCC-GND's STM32F103C8T6 core board as its schematic of 2016-01-26 draws
it: the V1.0 layout, with a 2 × 3 BOOT jumper block, one RESET button, an RT9193-33 regulator,
the user LED on PC13, a 1 × 4 SWD header and two 1 × 20 headers (F1, F8). VCC-GND's V1.1
(BOOT0 and RST buttons) and clones with other parts are described on the page, not modelled.

Coordinates are millimetres from the centre of the outline's box, seen from above: `x` along
the long rows (USB end negative, SWD end positive), `z` across them (header P4 side positive,
P3 side negative). Shapes stand on the top face unless they say `face: "bottom"`; `h` is the
height away from that face.

## Files used for the model

None of these files is copied into this repository. They were downloaded to a scratch folder
outside it, looked at there, and only numbers and facts were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Straight-on top photo, 5011 × 2261 px (the geometry source, coordinator ruling Q1) | https://web.archive.org/web/20190317142852im_/http://wiki.stm32duino.com/images/1/19/STM32_Blue_Pill_top.jpg | Outline, both long header rows, SWD header, every top-side part | The wiki's file page states none. Treated as all rights reserved; nothing copied. |
| Underside photo of the same board, 1400 × 635 px | https://web.archive.org/web/20190316201946im_/https://wiki.stm32duino.com/images/thumb/4/4b/STM32_Blue_Pill_bottom.jpg/1400px-STM32_Blue_Pill_bottom.jpg | U1 and R10 on the underside, the BOOT and SWD solder joints, Y2's legs, the slot under the USB socket | As above. |
| VCC-GND schematic, 2016-01-26, copy kept by STM32-base | https://stm32-base.org/assets/pdf/boards/original-schematic-STM32F103C8T6-Blue_Pill.pdf | Header order of P1 to P4, every part and its wiring | No licence text on the sheet (F173). STM32-base says its `original-` files remain their owners' property (F174). Treated as all rights reserved. |
| VCC-GND photos V1.0 and V1.1 | archive links in `board.json` sources | Printed labels, fitted headers, the V1.1 differences | No licence; VCC-GND copyright on the page (F172). Read on screen only. |
| ST DS5319, RM0008, AN2606 | links in `board.json` sources | Chip pin functions, limits, boot modes, LQFP48 size | All rights reserved (F168 to F170). Numbers only. |
| Richtek RT9193 DS9193-18 | link in `board.json` sources | Regulator limits, SOT-23-5 height | All rights reserved (F171). Numbers only. |
| STM32duino core at commit 0bac153d | links in `board.json` sources | Pin names in code, default bus pins, PWM, menus | Variant files and `pins_arduino_*.h` BSD 3-Clause, the rest of `cores/arduino` LGPL 2.1, SrcWrapper's `pinmap.c` Apache 2.0 (F166, F167, F206). Nothing copied. |
| STM32-base pages and pictures | links in `board.json` sources | Community facts listed below | Text and pictures CC BY-NC 4.0 (F174; the page's wording says "CC BY 4.0", treated as the stricter BY-NC). Nothing copied. |

The three downloads were re-fetched for this build and match the sha256 values in
`research.json` (top photo 37aa7bfbe9053c46, underside photo 039186547f71bf94, schematic
cb8520d7f1b58d4e). For fix round 1, DS5319 was downloaded again (sha256 1e54ce18e6c34c5b, the same bytes as
the research's `linkNote` records) only to check the SMBus alert names in Table 5 ("Pin
choices" below).

## How positions were measured

No VCC-GND drawing, board file or dimension picture survives (F3, research `leftOut`), so every
position on the page is **measured** from the STM32duino wiki's photos. The research reader typed
the readings into `positions-readings.csv` (in this folder), in millimetres from the top photo's
top-left board corner, y counting down. The pixel readings were mapped with a plane perspective
fit to 39 of the 40 long-header holes at the 2.54 mm pitch (P4 pin 3, partly filled with solder,
left out), 0.015 mm rms (F178). A second, independent 40-hole fit agreed to 0.07 mm on the edges
and 0.03 mm on the chip (research `notesForBuilder`, second reading). Parts on the underside were
mapped through the underside photo's own 40-hole fit (F183, F201).

Positions in `board.json` come from the position tool, run from the repository root:

```
python3 -I tools/positions/table.py wip/boards/stm32-blue-pill/positions-readings.csv --board 53.282 22.386 --top left --y down
```

`--top left` because the USB socket is at the photo's left edge (recipe Geometry: "as the
DevKit V1", the edge where the USB is). The tool printed no warnings. Its anchors match the
recipe's: 20 pins per row, end pins 48.26 mm apart, chip 7 × 7 mm, board 53.28 × 22.39 mm
against the recipe's 53.0 × 22.5 mm.

How sure: about 0.1 mm along the rows. Across the rows the 15.28 mm row spacing is uncertain by
about 0.3 mm (F179 to F181; see "Row spacing" on the page). Centres were taken from legs, pads or
solder joints wherever they show (USB tabs, button legs, BOOT and SWD joints, Y2's legs, Y3's
pads), else from the top face (chip body, LEDs, U1, R10), because tall parts' top faces shift
outward by up to about 0.3 mm in the photo.

## Board and headers

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 53.282 × 22.386 mm | Measured from the top photo, edge fit (F182) | About 0.1 mm; see "Board size" conflict |
| Thickness | 1.6 mm | No source states it | **Estimate** (recipe rule) |
| Corners | `rounded-rect`, radius 0 | The photos show square corners; no radius was measured | **Estimate** |
| P3 pin 1 (VBAT) | x 24.098, z −7.534; pins step toward −x at 2.54 mm | Measured, top photo (F178, F179) | ±0.1 mm along, ±0.3 mm across |
| P4 pin 1 (VCC3V3) | x 24.098, z 7.746; pins step toward −x at 2.54 mm | Measured, top photo | As above |
| P2 pin 1 (VCC3V3) | x 20.412, z 3.896; pins step toward −z | Measured, top photo pads and underside joints (F194) | ±0.1 mm |
| P2 pitch | 2.54 mm | STM32-base states 2.54 mm (F155); measured 2.535 mm (F194) | Pins drawn at 2.54 mm land within 0.02 mm of the measured ones |

Pin 1 of both long rows is at the SWD end (square pads under VB and 3.3, F37). The long rows
are numbered as the schematic numbers its connector symbols (F25, F26; re-read for this build
from a fresh render of the sheet). P2 is numbered as the schematic numbers it (F27), pin 1 on
the square pad on the P4 side (F194).

Header styles: P3 and P4 `male-down`, as VCC-GND sells the board (F164; the geometry photo's
board has bare rows, F177). P2 `male-side`: every photo shows a right-angle header with its pins
pointing out past the SWD end (F164, F177), coordinator ruling Q3. P2's plastic body is drawn
by the `male-side` style itself, not as a part (research row `P2-BODY` is unused).

No mounting holes: none is visible on any photo (F163), so `holes` is left out.

## Pin choices

- **Careful on every pin that is not 5 V tolerant.** The recipe's per-board note lists "PA0-PA7,
  PB0, PB1 not FT" under Careful, so those ten pins carry a Careful warning ("Not 5 V tolerant:
  keep it at or below 3.6 V, because more than 4.0 V can damage the chip for good", F125, F128,
  F130). DS5319 Table 5 also leaves PB5 (F83) and NRST (F78) without the FT mark, so they get the
  same warning for the same reason; PB5 is the only P4 signal pin like this. PC13 to PC15 were
  already Careful for the LED and the crystal and keep "Not 5 V tolerant." in their notes (F63 to
  F65). The research's own note on 5 V tolerance said to tag only; the recipe's Careful list wins.
- **`I2C1_SMBAl` on PB5 and `I2C2_SMBAl` on PB12** are listed in `functions` as Table 5 prints
  them. Checked for this build on DS5319 Rev 20 downloaded again from st.com (HTTP 200,
  1,965,230 bytes, sha256 1e54ce18e6c34c5b) and rendered at 4x: p32 row 41 (PB5) reads
  `I2C1_SMBAl` in the default alternate-function column and p30 row 25 (PB12) reads
  `SPI2_NSS/ I2C2_SMBAl/ USART3_CK(9)/ TIM1_BKIN(9)`; the text layer gives a lowercase l as the
  last character in both cells, as F83 and F95 quote. The same datasheet's Figure 1 (p11) labels
  the I2C signals "SCL,SDA,SMBA", so this is the SMBus alert line. That figure label is not a
  research fact, so the page keeps the pin table's spelling.
- **Terms explained where they first appear**, using facts already in the research: SWD as "the
  chip's debug port" and JTAG as "the chip's JTAG debug port" (RM0008 Table 37, "Debug port
  mapping", F103); a pull-up or pull-down as "resistors inside the chip that can hold a pin high
  or low" (F136, F203); CDC as "the choice that runs `Serial` over USB" (F51); the resistor mark
  103 as 10 followed by three zeros, shown by R3, marked 104 where the schematic has 100 kΩ (F199,
  F28). No expansion of SWD, JTAG or CDC is in the research, so none is given.

## Parts

Centres are (x, z) in site coordinates from the tool. Sizes are `w` along x and `d` along z
before turning, then `h`.

| Part id | Designator | Centre | Size w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|
| `mcu` (`chip-leaded`) | U2, STM32F103C8T6 | 0.340, 0.052 | 9.0 × 9.0 × 1.6 | Centre measured from the body's four corners on the top photo (F187). Size from DS5319 Table 62 (F157): 9.00 mm across the leads (D, E) and a 7.00 mm body (D1, E1), 1.60 mm maximum height. The `chip-leaded` builder takes `w` and `d` across the legs, so 9.0 × 9.0 draws the 7.0 mm body with 1.0 mm legs on each side. `rot` 180 | Position ±0.1 mm. The chip sits turned 45 degrees with its pin-1 dimple in the corner toward the SWD end (F187); it is drawn square to the board (README "Turns"), with `rot` 180 so the pin-1 mark is at the SWD end on the P3 side, where VBAT and PC13 leave the board. The 1.6 mm is the datasheet's maximum, not a measured height. |
| `usb` (`usb-micro`) | U3 | −23.936, 0.166 | 6.316 × 7.469 × 2.6 | Shell outline measured on the top photo (F186), centre from the four shell tabs; front 0.45 mm past the board edge (up to about 0.2 mm of that is perspective), so `overhang: true`. Opening toward −x, `rot` 180 | Position ±0.1 mm. **Height 2.6 mm is an estimate.** |
| `reset-button` (`button`) | Schematic "REST", no designator (F115, F160); readings row `SW1` is a tool label only | −11.637, 2.852 | 6.46 × 4.875 × 1.5 | Centre from the four legs, top photo (F188). The metal body measures 5.17 mm along x and 4.875 mm across (F188). The `button` builder draws its body 0.8 × `w` long and its legs at the ends of `w`, so `w` is 5.17 / 0.8 = 6.46 to draw the measured body; the drawn legs then reach ±3.23 mm, short of the measured ±3.63 mm (legs 7.26 mm end to end, F188). `d` is the measured body | Position ±0.1 mm. **Height 1.5 mm is an estimate**, for the low gold cap on the geometry board; VCC-GND's own V1.0 photo shows a taller plunger (F200). |
| `boot-jumpers` (`box`) | P1 | −11.762, −2.541 | 7.62 × 5.08 × 8.5 | Centre of the six solder joints on the underside photo (F189); size is 3 × 2 positions at 2.54 mm | Position ±0.1 mm. **Height 8.5 mm (header plus jumper caps) is an estimate.** |
| `regulator` (`chip-soic`, bottom) | U1, RT9193-33 | −9.668, 2.714 | 2.96 × 2.7 × 1.1, `rot` 270 | Body centre and a 1.60 × 2.96 mm body measured on the underside photo (F196), three leads toward the USB end and two toward the chip | Position ±0.1 mm. `w` 2.96 is the measured body length along the lead rows. **`d` 2.7 mm across the leads is an estimate**: the photo measured the body only, and `chip-soic` draws five leads only when `d` is at least 0.9 of `w`. **Height 1.1 mm is an estimate** inside the RT9193's SOT-23-5 range of 0.889 to 1.295 mm (F158); the schematic names no package (F146). `rot` 270 on the bottom face puts the three-lead side toward −x, as on the photo. |
| `crystal` (`crystal`) | Y2, 8 MHz | 9.234, −0.025 | 4.806 × 10.685 × 3.5 | Centre from its two legs on the underside photo (F191); can outline from the top photo | Position ±0.1 mm. **Height 3.5 mm is an estimate.** |
| `rtc-crystal` (`crystal-smd`) | Y3, 32.768 kHz | 14.535, 0.053 | 3.308 × 7.975 × 2.0 | Centre of its four pads, body outline, top photo (F192) | Position ±0.1 mm. **Height 2.0 mm is an estimate.** |
| `power-led` (`led`) | D1 | 18.464, −3.553 | 1.34 × 1.91 × 0.8 | Body on the top photo, beside the PWR print (F193) | Position ±0.1 mm. **Height 0.8 mm is an estimate.** |
| `user-led` (`led`) | D2 | 18.430, 3.816 | 1.34 × 1.91 × 0.8 | Body on the top photo, beside the PC13 print (F193) | Position ±0.1 mm. **Height 0.8 mm is an estimate.** |
| `r10` (`box`, bottom) | R10, 4.7k 0603 | 1.966, 2.821 | 0.823 × 1.581 × 0.45 | Body on the underside photo (F201) | Position ±0.1 mm. **Height 0.45 mm is an estimate.** |

Every position above is measured from the STM32duino wiki photos named in the first table; none
comes from VCC-GND.

Mirror check, done on the photos for this build: with `--top left` the USB socket is at the top
(−x); P4 (B12 at the USB end down to 3.3) is on the left (+z) and P3 (G, G, 3.3, R ... VB) on the
right (−z); pin 1 of both rows (VB and 3.3, square pads) is at the bottom, by the SWD header; the
SWD header's pin 1 is on the P4 side; the BOOT block is on the P3 side and the RESET button on
the P4 side, below the USB socket; the PWR LED is on the P3 side and the user LED (printed
PC13) on the P4 side; U1 and R10 are under the P4 half. The core describes the same layout
("Bluepill USB connector on the top, MCU side", left side PB9 to PB12, right side PC13 to PB11,
F38). The coordinator's render check still applies.

### Box shapes, and why

- `boot-jumpers` is a `box`: P1 is a 2 × 3 header carrying two jumper caps, and the shape library's
  `jumper` is two pins with one shunt. The recipe's Shapes table names `box` for this part.
- `r10` is a `box`: R10 is the one passive a watch-out names (the USB D+ resistor), and the shape
  library has no resistor kind; the recipe's Shapes table has no resistor row either.

### Shape choices that differ from the recipe's Shapes table

- Y2 is `crystal`, not `crystal-smd`: its two legs go through the board on the underside photo
  (F191), so it is a through-hole can.
- The LEDs are `led` with measured bodies of 1.34 × 1.91 mm; the recipe's `led-0603` label is
  the research map's kind, and the schematic gives no LED package (F160, F193).
- The SWD header is `male-side`, not `male-down` (coordinator ruling Q3, F164).

## Estimates

Every value no source gives, in one place:

- Board thickness 1.6 mm.
- Corner radius 0 (square corners as seen on the photos, not measured).
- Heights: USB socket 2.6 mm, RESET button 1.5 mm, BOOT jumper block 8.5 mm, 8 MHz crystal
  3.5 mm, 32.768 kHz crystal 2.0 mm, both LEDs 0.8 mm, R10 0.45 mm, U1 1.1 mm (inside the
  SOT-23-5 range the RT9193 datasheet gives).
- U1's 2.7 mm across its leads.
- The chip drawn square to the board (`rot` 180), although it sits at 45 degrees.

The chip's 1.6 mm is the datasheet's maximum height, not an estimate. No pin position is an
estimate: all are measured.

## Facts from community references

The recipe allows the STM32duino wiki and STM32-base (kind `reference`) only for facts no maker
document states. Each one used on the page, and whether it touches a pin:

| Fact | Where on the page | Source | Pin |
|---|---|---|---|
| Every position, the outline and the row spacing | Whole drawing | Wiki photos (F178 to F201) | Measured values; coordinator ruling Q1: they make no pin Careful |
| Do not power from USB and the 5V pin at once | `5v` warning, watch-out `one-supply`, limits note | STM32-base (F150), wiki (F151) | `5v`, Careful |
| R10 is 10 kΩ on some boards; some computers accept the wrong value | provenanceNote, `r10`, watch-out `native-usb`, conflict | Wiki (F152), STM32-base (F153) | `pa12`, Careful |
| A TX6211B regulator, 3.6 V to 5.5 V in, on STM32-base's sample board; "some boards carry another regulator" | provenanceNote, `regulator` body, watch-out `one-supply`, limits (absolute maximum 5V row, recommended 5V row, table note), conflict "Regulator" | STM32-base (F149) | `5v` (regulator input), Careful |
| Fits a breadboard (card fact, `filters.shape`) | Card, filters | STM32-base (F22) | None |
| 2.54 mm pitch | Features, P2 pitch | STM32-base (F155) | None |
| Board sizes 53.0 × 22.5 and 23 × 53 mm, regulator named RT9193-33, ID pin not connected, header-name tables, 128 KB flash on tested chips | Conflicts only | Wiki, STM32-base | None |
| U1 (the regulator) and R10 are on the underside | `regulator` summary, `r10` summary | Wiki underside photo (F196, F201); STM32-base bottom photo for U1 (F162) | None |
| U1 has five leads | `regulator` fact "Package" | Wiki underside photo (F196); STM32-base bottom photo (F162) | None |
| The board prints PWR beside the power LED | `power-led` body | Wiki top photo (F165, F193) | None |
| The BOOT block prints 0 on the USB side and 1 on the chip side; the 0 side is ground and the 1 side 3.3 V | `boot-jumpers` body and fact "Printed", watch-out `boot-jumpers` | Wiki top photo (F190), with the schematic (F28) and the underside photo's square pad (F189); VCC-GND's V1.0 photo shows the two 0 marks (F190) | None: P1 is a part, and BOOT0 and BOOT1 reach no header pin |
| The board does not mark which row is BOOT0, so moving one jumper to 1 is safe | `boot-jumpers` body, watch-out `boot-jumpers` | Wiki top photo (F190), with RM0008 for what each setting does | None, as above |
| R10 marked 103 and R3 marked 104 on the photographed board | Conflict "USB D+ resistor" | Wiki underside photo (F199, F201) | `pa12`, already Careful |

The chip's 45-degree turn is cited to VCC-GND's own V1.0 and V1.1 photos (research
`alsoWorthKnowing`), not to the wiki photo, because a maker picture shows it.

Printed labels are cited to VCC-GND's own photos, not to STM32-base (coordinator ruling Q2): the
V1.0 photo for 36 of the 40 long-header pins (F31, F32), the V1.1 photo for B0, B1, B10 and B11,
which the V1.0 photo's jumper caps hide (F33), and for the SWD label DIO (F197; pin 4's GND
print is the same as its name, so it needs no `printed`). No pin is Careful for its label.

## Left out

- **Printed labels of SWD pins 1 and 3.** Hidden behind the header in VCC-GND's photos (F197);
  STM32-base's table (3V3, CLK) is not a picture of the board. `printed` is left out on those two.
- **Which BOOT row is BOOT0.** Not printed, and the footprint's numbering of pins 3 and 4 is not
  published (F190, research `alsoWorthKnowing`). The page says what 0 and 1 mean and that keeping
  both jumpers on 0 runs the sketch, never which row is which (coordinator ruling 2026-11-25).
- **The slot under the USB socket.** The underside photo shows a slot about 4.8 mm deep and 7.1 mm
  wide under the socket (F185). The outline is drawn as the plain measured rectangle, the
  research's default, because the socket hides the slot from above. If the coordinator wants it,
  it is the polygon from the tool's rows: (−26.641, −11.193), (26.641, −11.193), (26.641, 11.193),
  (−26.641, 11.193), (−26.641, 3.856), (−21.787, 3.856), (−21.787, −3.282), (−26.641, −3.282).
- **JTAG as a bus on PA15, PB3 and PB4.** Their JTAG names are in `functions` and their notes;
  they are not given `debug` bus entries, because the core turns JTAG off when a sketch uses them.
- **Row spacing as a stated number.** No document gives it; only measured values exist (F179 to F181).
- **Mounting holes.** No document says there are none; the photos show none (F163).
- **Current for your circuit from the 3.3 pins.** VCC-GND states none: the limits row says
  "Not specified by VCC-GND" beside the RT9193's 300 mA.
- **A board figure for the 5V pin, and a board temperature range.** VCC-GND states neither; the
  page gives the RT9193's and the chip's own.
- **LED colours, part numbers and forward voltage.** The schematic says only "LED"; the wiki's
  blue PC13 LED is community-only. So the current through PC13 when the LED is lit is not given.
- **Part numbers** of the RESET button, the micro-USB socket and both crystals, and the RT9193's
  package letter: not on the schematic.
- **Whether boards ship with a USB bootloader.** No VCC-GND statement. The page says only what is
  sourced: the chip's built-in bootloader uses USART1 and cannot take code over USB.
- **VCC-GND's PCB file, dimension drawing, pin-definition file and V1.0/V1.1 hardware archives:**
  not archived, not retrievable (F3, research `leftOut`).
- **The V1.1 schematic and parts list**, so the page does not say which pin drives the V1.1 LED.
- **The 10 kΩ R10 schematic image** the wiki links: never archived.
- **Clone microcontrollers:** no primary source; never stated (recipe).
- **The alias YD-STMF1:** it appears only in a VCC-GND test-program file name (F3, research notes).

## Known but not shown on the page

In `research.json` with sources, with no room on the page:

- The RT9193's 400 mW rating in SOT-23-5 at 25 °C (F145) is on the page (regulator summary, body
  and facts, and the 3.3 pins' drive row). What it means at 5 V in is not: dropping 5 V to 3.3 V
  at 300 mA would be about 510 mW, so the full 300 mA is not available from USB 5 V, but that is
  arithmetic, not a source statement. The page also does not say which of SOT-23-5 or TSOT-23-5
  the board's U1 is (both are rated 400 mW); the schematic names no package (F146).
- The RT9193's recommended input starts at 2.5 V (F143), but that is the family's range: the
  -33 part gives a full 3.3 V only with more than 3.3 V in (dropout up to 0.3 V at 300 mA, F144),
  so the page gives no minimum for the 5V pin and states the dropout instead.
- The wiki advises keeping the board's own 3.3 V load under 100 mA and says the micro-USB socket
  breaks off easily: community advice only.
- PC13 to PC15 keep their settings through a reset (backup domain, F101).
- The BOOT pins are read again when the chip leaves Standby mode (F110).
- ST's serial bootloader settings: 8 data bits, even parity, one stop bit, automatic baud rate (F112).
- The ADC reads 0 V to the 3.3 V rail on this board (F139, F121).
- The core's D numbers run against the header order (D0 is PB9, D16 is PB12) and PA0 is 192 as a
  macro but D20 in the pin array (F39, F42, F43); the page uses only PYn names.
- Injected-current limits (F127), BOOT0's 0 to 5.5 V range (F130), the 12-bit ADC's 2.4 V analog
  supply minimum (F132), and the junction range of −40 to 105 °C (F204).
- The core's upload menu lists SWD first, then J-Link, Serial, DFU and others (F59).
- The Blue Pill entry in `boards.txt` names STM32-base as its documentation page.

## Conflicts not shown on the page

The page shows ten. These stay here:

- **Schematic copies.** The recipe says the wiki's copy of the schematic is a 382-byte stub; two
  Wayback captures today returned the full PDF with the same sha256 as STM32-base's copy. The
  page cites STM32-base's copy, as recipe answer 3 says.
- **Provenance dates.** The forum thread's first post is dated 2015-07-18 but its files are
  undated (picture folder "1604", ReadMe "04-12 21:02"); the page gives no first-release date.
- **The research map against the documents.** The map lists only PA0 to PA7, PB0 and PB1 as not
  5 V tolerant; Table 5 adds PB5, PC13 to PC15 and NRST, and the page follows Table 5.
- **The geometry board against the schematic.** The photographed board's R9 and R11 are marked 220
  where the schematic has 20 Ω, and its rows are bare where VCC-GND sells them fitted (F199, F177).
  The page takes only positions from it.
- **STM32-base's licence wording** (CC BY 4.0 in words, BY-NC in the badge) and **DS5319's page
  footers** (1/114 on page 1, N/115 elsewhere).
- **Two numbers for one pin** and **printed labels against code names** are not disagreements;
  the second is the watch-out "Printed A8 is not A8 in code".
