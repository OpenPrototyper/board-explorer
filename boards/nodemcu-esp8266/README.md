# NodeMCU ESP8266 (NODE MCU DEVKIT V1.0): research notes

`board.json` in this folder is the board's data file. These notes record where its geometry came
from, how sure each number is, every estimate, the licence of every file used, and what was left
out. Pin facts, limits and conflicts come from `research.json` in this folder (checked on
2026-11-24); nothing on the page comes from memory. Fact numbers (F1 to F126) refer to that file.

This is a community board (`provenance: "community"`). The page models the NodeMCU team's
open-hardware DEVKIT V1.0 with an ESP-12E module and a CP2102 USB chip, the layout the recipe
names (F1). Ai-Thinker's CH340G NodeMCU-8266 V1.2 and the team's older V0.9 are described in text
only. Boards sold under other version names ("v3" and the like) are not described: no source in
`research.json` defines them, and the page says only that it does not model them (fix round 2).

Coordinates are millimetres from the centre of the outline's bounding box, seen from above: `x`
along the header rows (module and antenna end negative, USB end positive), `z` across them
(header J1, A0 to Vin, positive; header J2, D0 to 3V3, negative). Shapes stand on the top face;
`h` is height above it.

## Credit

Positions on this page were read from the NodeMCU team's board file and Gerber files, released
under the MIT licence: "Copyright (c) 2014 NODE MCU TEAM, Vowstar" (`LICENSE` in
https://github.com/nodemcu/nodemcu-devkit-v1.0, F107; the instruction sheet carries the same
licence line, F108). No NodeMCU file, picture or drawing is copied into this repository; only
numbers read from them are.

## Maker files used for the model

Each file was downloaded with a generic client into its own new, empty folder in the scratch
directory and read there. None is copied into the repository.

| File | Link | What was read | Licence |
|---|---|---|---|
| `NODEMCU_DEVKIT_V1.0.PcbDoc` (Altium binary, 3,975,168 bytes, commit 7cb0a33) | https://raw.githubusercontent.com/nodemcu/nodemcu-devkit-v1.0/7cb0a330a25fad85e701c768ef46064c17d54446/NODEMCU_DEVKIT_V1.0.PcbDoc | Outline, holes, header pads, every part's footprint box and pads, through `tools/positions/altium.py`; U1's pads in the file's own frame for the module readings | MIT, NODE MCU TEAM (F107). Numbers only. |
| `NODEMCU_DEVKIT_V1.0_GERBER_V4.rar` (234,168 bytes), unpacked with libarchive-c | https://raw.githubusercontent.com/nodemcu/nodemcu-devkit-v1.0/7cb0a330a25fad85e701c768ef46064c17d54446/NODEMCU_DEVKIT_V1.0_GERBER_V4.rar | `.GKO` outline and `RoundHoles-NonPlated.TXT` / `RoundHoles-Plated.TXT` drills, through `tools/positions/gerber.py`, as a check on the PcbDoc | MIT, as above. |
| ESP-12E datasheet V1.0, archived copy (736,709 bytes) | https://web.archive.org/web/20251206202942id_/https://aithinker-static.oss-cn-shenzhen.aliyuncs.com/docs/_media_old/esp12e_datasheet.pdf | Figure 4 on page 10 (top view with dimensions): where the module's edges sit relative to its pads, and the size and place of its metal can. Pages 3 and 11 for the module's chip (new fact F126, fix round 1) | "Copyright © 2015 AI-Thinker team. All rights reserved." (F112). Numbers only. |
| `NODEMCU_DEVKIT_V1.0_PINMAP.png` | https://raw.githubusercontent.com/nodemcu/nodemcu-devkit-v1.0/7cb0a330a25fad85e701c768ef46064c17d54446/Documents/NODEMCU_DEVKIT_V1.0_PINMAP.png | Which end is at the top, which row is on the left; mirror check | MIT (F107). Not copied. |
| `NodeMCU_DEVKIT_1.0.jpg` | https://raw.githubusercontent.com/nodemcu/nodemcu-devkit-v1.0/7cb0a330a25fad85e701c768ef46064c17d54446/Documents/NodeMCU_DEVKIT_1.0.jpg | Board colour, headers fitted pins down (F18), RST button on the A0 side and FLASH on the D0 side; mirror check | MIT (F107). Not copied. |

On 2026-11-25 (fix round 1) the ESP-12E datasheet was downloaded again into a new empty folder;
its SHA-256 (`bea07f3e...4e96bfc`) matched the first copy.

## Licence of every source the page cites

Nothing below is copied into the repository; every source is linked. Licences come from the
research file's facts where it records them.

| Source key | Licence as recorded |
|---|---|
| `nodemcu-repo`, `nodemcu-instruction`, `nodemcu-pinmap`, `nodemcu-schematic`, `nodemcu-pcb`, `nodemcu-gerber-v4`, `nodemcu-pin-mapping-txt`, `nodemcu-photo`, `nodemcu-license` | MIT, "Copyright (c) 2014 NODE MCU TEAM, Vowstar" (F107); the instruction sheet prints "License: MIT License" (F108). |
| `nodemcu-devkit-v09`, `nodemcu-v09-bom` | The older V0.9 repository. Its licence was not recorded in `research.json`; treated as all rights reserved and only linked. |
| `esp8266ex-datasheet` | "Copyright © 2025 Espressif Systems (Shanghai) Co., Ltd. All rights reserved." (F111). |
| `esp-12e-datasheet` | "Copyright © 2015 AI-Thinker team. All rights reserved." (F112). |
| `cp2102-datasheet` | "Copyright © 2017 by Silicon Laboratories" (F113). |
| `ncp1117-datasheet` | "© Semiconductor Components Industries, LLC, 2017" (F116). |
| `aithinker-nodemcu-v12`, `aithinker-esp8266-index` | No licence recorded; treated as all rights reserved. |
| `arduino-nodemcu-pins`, `arduino-generic-common`, `arduino-boards-txt` | LGPL 2.1 or later (F110). |
| `arduino-reference`, `arduino-boards-doc` | Pages of the core's documentation; no licence recorded in `research.json`. Linked only. |

## Which edge is the top (`--top up`)

NodeMCU's pin map puts pin 1 of both rows (A0 and D0) at the top, J1 (A0 to Vin) on the left and
J2 (D0 to 3V3) on the right; the USB socket is at the pin-15 end, at the bottom (F94, F97). In
the PcbDoc the USB socket is at the file's -y edge, so the file's +y edge becomes the top of the
flat drawing: `--top up`, as the recipe's Geometry line and its clarification of answer 5 say.
With that, J1 lands on the +z side and pin 1 of both headers at the -x end.

## The position tools

From the repository root, on the files above:

```
uv run --with olefile python3 -I tools/positions/altium.py NODEMCU_DEVKIT_V1.0.PcbDoc --top up
python3 -I tools/positions/gerber.py --outline NODEMCU_DEVKIT_V1.0.GKO --drill NODEMCU_DEVKIT_V1.0-RoundHoles-NonPlated.TXT --top up
python3 -I tools/positions/gerber.py --outline NODEMCU_DEVKIT_V1.0.GKO --drill NODEMCU_DEVKIT_V1.0-RoundHoles-Plated.TXT --top up
python3 -I tools/positions/table.py bodies.csv --board 25.4 48.26 --top up --y up
```

On 2026-11-25 the PcbDoc and the Gerber RAR were downloaded again, each into a new empty folder,
and their SHA-256 matched the copies first read (`007d603d...26ea74` and `8a53923e...16b0b3`).
`altium.py` was run again on the new copy: its output was byte for byte the same as the first run.

`altium.py` printed `"warnings": []`, size 48.26 × 25.4, a rounded outline with 2.286 mm corners,
four holes and 34 parts. Every anchor in the recipe matched:

| Anchor (recipe, research) | Tool output |
|---|---|
| Outline 25.40 × 48.26 mm, corner radius 2.29 | size x 48.26, z 25.4; corner arcs from ±21.844 to ±24.13 (radius 2.286) |
| Header rows 22.86 mm apart, end pins ±17.78 mm from centre | J1 pads 1 to 15 at z +11.43, x −17.78 to +17.78; J2 the same at z −11.43 |
| USB shell pegs ±2.43 mm across, 19.56 mm from centre | U3 pads 8 and 9 at x 19.558, z ±2.426 |
| Mounting holes (±10.414, ±21.844) mm, Ø2.921 (F92) | holes at x ±21.844, z ±10.414, d 2.921 |

`gerber.py` gave the same four holes from the non-plated drill file and, from the plated one, the
two rows of 15 header holes (0.889 mm, pitch 2.54, at z ±11.43, x −17.78 to 17.78) and the two USB
pegs. Its warnings: "outline: 3 inner closed shapes (cutouts or slots) left out of the outline"
and "outline: 2 pieces do not join into a closed shape; size uses them, outline is the largest
closed shape". The outline it printed is in fact one mounting-hole circle, so the outline was taken
from `altium.py`, which matches the .GKO's 0.09 in corner arcs (F91). The size from both tools
agrees.

**Surface pads.** `altium.py` prints `pads` only for through-hole parts, so it gives no pad 1 for
the CP2102, the regulator, the diode or the LED. To set those parts' turns, a scratch script
imported `altium.py` and `frame.py` from `tools/positions/`, read Pads6 with the tool's own
`pads6()` and converted each pad with the tool's `Frame.point()` (`--top up`). No axis was
converted by hand, and every part centre on the page is still the tool's printed one. The pads it
gave agree with each printed footprint box.

### Module, can and USB body: readings through `table.py` (fix round 1)

The first build placed the module and its can by working the offsets out by hand. In fix round 1
the readings were typed into a CSV and converted by `table.py`, as README section 6.2 asks. The CSV
is in the board file's own frame: millimetres from the outline's lower-left corner, file x to the
right and file y up, exactly as the PcbDoc stores it (no axis turned; only the origin moved to the
corner). U1's pads in that frame were printed by a scratch script that imports `altium.py`'s own
`board_outline()` and `pads6()`: side pads 1 to 8 at x 5.400 and pads 15 to 22 at x 20.000, at y
25.863 to 39.863 every 2 mm; end-row pads 9 to 14 at y 24.663, x 7.700 to 17.700.

```
ref,x,y,w,h,layer
U1,12.700,36.363,16.000,24.000,top
U1CAN,12.700,33.246,11.840,15.074,top
U3BODY,12.700,2.500,7.500,5.000,top
```

- **U1 (module).** 16 × 24 mm (F83), so 16 along file x and 24 along file y. Across: centred on the
  two pad columns, (5.4 + 20.0) / 2 = 12.7; its sides at 4.7 and 20.7 agree with Figure 4's "3 mm"
  from the side to the first end-row pad (7.7 − 3 = 4.7). Along: Figure 4's "1.5 mm" from the last
  side pad (pad 8, y 25.863) to the module's end puts the end at 24.363 and the centre 12 mm on, at
  36.363.
- **U1CAN (can).** Measured from Figure 4 (an embedded 229 × 260 px image, scaled by its 2 mm pad
  pitch: 104 px over 7 pitches, 7.43 px per mm; the module measures 24.1 × 15.9 mm on it). The
  can's white top face spans rows 85 to 196 (112 px, 15.074 mm) and columns 70 to 157 (88 px,
  11.84 mm); its centre column, 113.5, is the module's too, so it is centred across. Its USB-end
  edge is 10 px (1.346 mm) in from the module's end, so in the CSV its end is at 24.363 + 1.346 and
  its centre 7.537 mm further, at 33.246.
- **U3BODY (USB socket body).** No source gives the body (`research.json` leftOut). Estimated 5.0 mm
  along the plug and 7.5 mm across, with its front at the board's end (file y 0), so its centre is
  2.5 mm in.

`table.py` printed, with `"warnings": []`:

| Row | x | z | w | d | asSocket |
|---|---|---|---|---|---|
| U1 | −12.233 | 0.0 | 24.0 | 16.0 | rot 180 |
| U1CAN | −9.116 | 0.0 | 15.074 | 11.84 | (rot 270; the can has no front) |
| U3BODY | 21.63 | 0.0 | 5.0 | 7.5 | rot 0 |

The module's numbers are the same as the hand-worked ones of the first build; the can moved by
0.004 mm (−9.12 before). The page uses these printed positions; the can's sizes are rounded to
15.1 × 11.8 mm because they are measured from a small picture.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 48.26 × 25.40 mm | PcbDoc Board6 (1000 × 1900 mil, F17), `altium.py` | Exact |
| Thickness | 1.6 mm | No source states it (`research.json` leftOut). Settled rule | **Estimate** |
| Outline | Rounded rectangle, radius 2.286 mm | `altium.py`; .GKO arcs of 0.09 in (F91) | Exact |
| J1 pin 1 (A0) | x −17.78, z +11.43; pitch 2.54, step +1 | `altium.py` pads of J1 | Exact |
| J2 pin 1 (D0) | x −17.78, z −11.43; pitch 2.54, step +1 | `altium.py` pads of J2 | Exact |
| Holes | (±21.844, ±10.414), Ø2.921 | `altium.py` and `gerber.py` agree | Exact |
| Mask, silk, pads | black `#1B2333`, silk `#E9EDF5`, tinned `#C3CBD8` | The maker's photo (F18); no document states the colour or the pad finish | From a photo |

Both headers are placed on the bottom layer in the file, pins down (F89). They are written
`male-down` with no `face`, as the recipe says. Pads are numbered as the file numbers them, pad 1
at the module end, which is also the schematic's and the pin map's order (F19 to F22, F28, F29).

## Parts

Centres are (x, z) from `altium.py` (the centre of each part's footprint box, its pad area, which
the settled rule allows) or, for the module, its can and the USB socket's body, from `table.py`
on the readings above. Sizes are `w` along x and `d` along z before turning.

| Part id | Designator | Shape | Centre | w × d × h | How it was obtained | How sure |
|---|---|---|---|---|---|---|
| `module` | U1 ESP-12E | `module`, rot 180, overhang | −12.233, 0 | 24.0 × 16.0 × 0.8 | `table.py` on the U1 row above: size from the datasheet (F83), placed on the board file's pads by Figure 4's labels (page 10). Its antenna end is at −24.233, 0.10 mm past the board's end (−24.13), so `overhang: true`. `rot` 180 puts the printed antenna, the shape's +x end, at the board's −x end. | Size from the datasheet; position ±0.1; **module board thickness 0.8 estimate** |
| `module` (can) | U1 shield | `can` | −9.116, 0 | 15.1 × 11.8 × 3.0 | `table.py` on the U1CAN row above. Height 3.0 is the whole module's, from the datasheet (F83). | **Measured from a picture**, ±0.3 mm |
| `usb-bridge` ("USB chip" on the page) | U2 CP2102 | `chip`, rot 90 | 14.453, −1.194 | 5.0 × 5.0 × 1.0 | Footprint centre (6.0 × 6.0 pad area). Body 5 × 5 mm from the CP2102 datasheet (F84). Height 1.0 mm from the PcbDoc's ComponentBodies6 (F90), the datasheet's maximum. Pad 1 is at (11.953, −2.694), the −x, −z corner, so `rot` 90 puts the shape's pin-1 mark there. | Position exact; size from the datasheet |
| `regulator` | U4 NCP1117ST33T3G, SOT-223 | `regulator`, rot 90 | 4.216, −1.295 | 7.0 × 6.5 × 1.65 | Footprint centre (5.5 × 7.8 pad area): the three lead pads are at z +1.555 (x 1.916, 4.216, 6.516) and the tab pad at z −4.145, so the legs face +z and the tab −z. The viewer's `regulator` builder draws the three legs at the shape's front (+x) and the tab at its back (−x), so `rot` 90 turns the legs to +z; `w` 7.0 is legs to tab and `d` 6.5 the length along the leg row, both before turning. Height from ComponentBodies6 (F90). | Position exact; **body 7.0 × 6.5 estimate** (the usual SOT-223 with its legs) |
| `diode` ("USB diode" on the page) | D1 1N5819/SS14/S4, SOD-323 footprint | `diode`, rot 0 | 14.351, 7.798 | 1.7 × 1.25 × 1.1 | Footprint centre (2.86 × 0.83 pad area). Pad 2, the cathode on VDD5V (F73), is at x 15.466, the +x end, where the shape draws its band. Height from ComponentBodies6 (F90). Drawn because the Vin watch-out names it. | Position exact; **body 1.7 × 1.25 estimate** (the usual SOD-323) |
| `usb` | U3 USB_Micro_5S_B | `usb-micro`, rot 0 | 21.63, 0 | 5.0 × 7.5 × 2.675 | `table.py` on the U3BODY row above: an estimated body with its front at the board's end (x 24.13). `altium.py` gives the footprint: pad-area centre 21.011, 4.277 × 8.764 mm, signal pads at x 19.558 (18.872 to 20.244), shell legs at x 22.2; the estimated body runs from 19.13 to 24.13, over the shell legs, with the signal pads' back ends behind it. Height from ComponentBodies6 (F90). The maker's photo, taken at an angle, shows the socket's front at about the board's end but cannot measure it. No `overhang` is set. | **Body size and position estimate**; footprint exact |
| `rst-button` | S1 PTS 820 | `button` | 21.082, 6.223 | 4.2 × 3.2 × 2.05 | Footprint centre (pads at x 19.007 and 23.157). Height from ComponentBodies6 (F90). RST on the J1 side, as the top print and the photo show. | Position exact; **body 4.2 × 3.2 estimate** |
| `flash-button` | S2 PTS 820 | `button` | 21.082, −6.223 | 4.2 × 3.2 × 2.05 | As S1, on the J2 side. | Position exact; **body 4.2 × 3.2 estimate** |
| `led` | LED1, blue 0603 | `led` | 12.116, 4.089 | 0.8 × 1.6 × 0.6 | Footprint centre (pads at z 3.289 and 4.889, so the LED lies across the board). Size 1.6 × 0.8 × 0.6 mm from the README parts list (F55); height also in ComponentBodies6 (F90). | Exact |

All parts sit square to the board; none is turned at another angle.

## Estimates, all in one place

1. Board thickness 1.6 mm.
2. The ESP-12E's own circuit board, 0.8 mm (the `module` shape's `h`). The datasheet gives only
   the whole module's 3 mm.
3. Regulator body 7.0 mm legs to tab by 6.5 mm along the legs. The NCP1117 data sheet
   (`ncp1117-datasheet`, Case 318H) would give the real outline, but `research.json` does not
   record it.
4. USB diode (D1) body 1.7 × 1.25 mm.
5. Micro-USB body 5.0 × 7.5 mm, and its place: front at the board's end (x 24.13), so its centre
   is at x 21.63, 0.62 mm toward the end from the footprint's pad-area centre (21.011). Changed in
   fix round 1; the first build had the front 0.62 mm inside the board's end, where a plug could
   not seat.
6. Button bodies 4.2 × 3.2 mm. The repository's Documents folder holds a PTS820 data sheet
   (`research.json` alsoWorthKnowing), but its dimensions were not recorded, so the size stays
   an estimate.

Measured from a picture: the module's can (Figure 4 of the ESP-12E datasheet). Read from the
datasheet's dimension labels against the board file's pads: the module's position, and from it
the 0.10 mm overhang. Every height except the module's comes from the PcbDoc's ComponentBodies6
(F90). No pin position is estimated or measured from a picture: every header pin comes from the
board file's pads, checked against the drill file.

## Box shapes

None. Every part uses a named shape from the library.

## Pin decisions

- **Order.** J1 and J2 follow the board file's pad numbers, pin 1 at the module end, which agree
  with the schematic symbols and the pin map (F19 to F22, F28, F29).
- **`name`, `printed`, `code`.** The recipe decision: `code` is the GPIO number, the printed label
  goes in `printed`. Where NodeMCU's pin map gives a GPIO box (D0 to D10, SD3, SD2), `name` is that
  GPIO name, as the settled rule for community boards does (`GPIO16`, printed `D0`). Where the
  pin map gives no GPIO box (SD1, CMD, SD0, CLK, A0, RSV, EN, RST, Vin, 3V3, GND), `name` is the pin
  map's label, and the flash pins' `code` comes from Espressif's pin table (F34). `printed` is the
  board file's top print (F24, F25) and is left out where it equals `name`. `pinIntro` now says
  this in so many words (fix round 1): four flash pins keep their labels as names.
- **RX and TX.** The board file's top print says RX and TX; the pin map says D9 and D10 (F25, F29).
  `printed` follows the board file, as the recipe ranks CAD silk first. Both pins' notes say that
  `D9` and `D10` work in code, and the conflict is on the page.
- **J1 pin 2 (RSV).** The copper joins it to the ADC net, the chip's own 0 to 1.0 V input, with no
  divider (F21, F23, F67). It is `analog` (it can only be that input) and Do not use. It has no
  `code`: `analogRead(A0)` reads the same node. Its watch-out lights only this pin; A0 is named in
  the text as the pin to use (fix round 1). Since fix round 3 the watch-out no longer carries the
  `analogRead()` and Wi-Fi caveat, which is about A0 and now sits in A0's note.
- **J1 pin 3 (RSV)** has no net (F21) and is `nc`.
- **A0** is `analog` with no `analog-in` tag, as the worked example's VP. Its range, about 0 to
  3.2 V, is arithmetic on the divider and the chip's range (F68); every place the page gives it
  says so. Its note cites the core reference for `analogRead(A0)` (F69).
- **Flash pins.** SD3, SD2, SD1, CMD, SD0 and CLK are Do not use (recipe Careful list, README
  section 4). The core's note that GPIO9 and GPIO11 may be used in DIO mode is a conflict entry.
  Their warnings say using them "can crash your program" (F36 says "will likely"). Their notes no
  longer say "reserved for the flash memory, where your code is stored" (fix round 2: no fact says
  so, and it repeated the warning). SD3 and SD2 now have no note; SD1, CMD, SD0 and CLK give the
  GPIO number (F34) and say that the pin map's MOSI, CS, MISO and SCLK there are not the SPI pins for
  the user's devices, naming D7, D8, D6 and D5 (F39, F29).
- **Interrupt tags** are on the ten GPIO pins the core lets interrupt (D1 to D8, RX, TX); D0 has
  none, as the core's `digitalPinToInterrupt()` and reference single it out (F45, F46). The flash
  pins carry no tags.
- **PWM tags** are on D0 to D10. The core's `digitalPinHasPWM()` gives PWM to pins 0 to 16 except
  the flash pins (F37, F44), and six flash pins are on this header, so the core does single out
  some header pins. This differs from the LOLIN D1 mini page, where every header GPIO can do PWM
  and none is tagged. D0's tag still needs a ruling: see "Open for the coordinator".
- **D4's functions** are the pin map's only: `TXD1` (F29). Espressif's "UART TX during flash
  programming" (F123) is a description, and it stays in D4's warning only (fix round 1).
- **Careful pins.** D3, D4, D8 (read at start-up, 12 kΩ on the board, F49, F50); TX and RX (wired to
  the CP2102, F62); D0 (blue LED, F54); D1, D2 and D4 (Ai-Thinker's V1.2 puts an RGB LED on them, a
  factory difference, README section 9, F103); EN and RST (the factory difference in the upload
  circuit: this design's transistor VT1 pulls RST, F63, and the V1.2's VT1 pulls EN, which C8, 1 µF,
  joins to ground, F124; EN since fix round 2, RST since fix round 3); A0 (about 3.2 V); Vin (5 V
  against the printed 5 to 12 V, F75, F76). D8's warning cites the schematic for "must be low" and
  the 12 kΩ (F49, F50) and NodeMCU's instruction for "the board does not work after power-up"
  (F52); since fix round 3 it no longer cites the core's boards page, whose boot table is only an
  `alsoWorthKnowing` line. TX's warning cites the core reference for `Serial` sending on GPIO1
  (F40) and the schematic for the wiring (F62). Espressif's "U0TXD not pulled low at power-up" (F51)
  is no longer on the page (fix round 2): NodeMCU's notes name GPIO0, GPIO2, GPIO15, EN and RST, not
  TX (F49, F52), so under the settled rule it went to `research.json` alsoWorthKnowing.
- **EN and RST warnings** (fix round 3). README section 9 gives a Careful warning wherever a factory
  difference touches a pin, and the banner's "has its USB chip pull EN rather than RST for uploads"
  touches both. Each warning says which pin restarts the chip for uploads on which board (F63,
  F124; EN low switches the chip off, F71) and ends "Check which board you have before you wire
  anything to EN" (or RST). That last sentence is advice drawn from the two schematics, in the
  provenanceNote's own words, and carries no citation of its own. RST's note now says only how to
  restart the board, so it does not repeat the warning.
- **D4's Serial1 role.** The core sends Serial1 on GPIO2 (F41), so D4 has a default serial transmit
  role, with the signal name `TXD1` from the pin map (F29). D7 and D8 carry Serial's receive and
  transmit roles after `Serial.swap()` (F40), without `default`.
- **`sharedWith`.** D0 to the LED; D3 to the FLASH button and the CP2102; RST to the RST button and
  the CP2102; RX and TX to the CP2102; Vin to the regulator and the diode; the 3V3 pins to the
  regulator. The CP2102 reaches RST and D3 through the S8050 transistors VT1 and VT2 (F63), which
  are not drawn, so the link is written to the CP2102 part, whose `pins` now list RX, TX, RST and
  D3 (fix round 1). The divider R13/R14 is not a drawn part, so A0 and RSV have none.

## Left out

- **Breadboard filter.** No source says the board fits a breadboard, so `filters.shape` is empty.
- **Passives and transistors.** R13/R14 (the A0 divider) are named in text only. C2 (100 µF
  tantalum), the S8050 transistors VT1 and VT2, and the other resistors and capacitors are not
  drawn: no watch-out names them.
- **`ESP.getVcc()`.** The core says it needs the ADC pin unconnected, and here it is tied to the
  divider (`research.json` alsoWorthKnowing). True and sourced; no room in A0's two-sentence note.
- **Handling.** NodeMCU's instruction warns that the bare metal parts are sharp and that touching
  them can pass static to the board (F125). True and sourced; six watch-outs are the most a page
  takes, and the six on it are about damage from wiring and power.
- **USB reset quirk** (F64: plugging other USB devices into the computer resets the board while its
  serial port is closed) and the core's "hold FLASH and RST" tip (F100). Sourced, not on the page.
- **Total current, absolute maximum on a pin, board temperature, board power draw, current left on
  3V3 for the user.** Not published (`research.json` leftOut). The limits table has rows with no
  number where a beginner will ask.
- **USB and Vin at the same time.** No maker statement; the page says only that USB 5 V reaches Vin
  through the USB diode (D1).
- **I2C on D0 in the Arduino core.** No core file says either way. The page gives NodeMCU's "no
  I2C" in the D0 watch-out.
- **The "v3" or "LoLin" layout.** No primary source; no fact about it is stated (recipe decision).
  "NodeMCU v3" is not an alias. The recipe's decision that such layouts are "described in text and
  under 'Where sources disagree'" is therefore not met: see "Open for the coordinator", item 12.
- **Removed in fix round 3: "the zigzag copper at the end is the antenna" and "Under the can are
  ... ".** No fact gives the antenna's shape or says what sits under the module's cover. The
  module's summary now says only what F6, F10 and F126 say: Ai-Thinker's Wi-Fi module, carrying the
  ESP8266EX, 4 MB of flash and an antenna printed on the module's own circuit board ("PCB-on-board
  antenna", F10). "The part with the metal can" went too: no fact calls the cover metal.
- **The NCP1117's line regulation up to 15 V.** The second reader found it on page 3 of the data
  sheet (3.3 V part, 4.75 V to 15 V at no load), but it is not a fact in `research.json`, so the page
  does not give it. The page now says onsemi's 4.75 V to 10 V figure is for loads of 0 to 800 mA
  (F78), so it no longer reads as onsemi's whole input range.
- **What a pin's 12 mA means in practice** (which LEDs, relays or motors a pin can drive). No source
  says; the first watch-out gives the 12 mA limit (F80) and nothing more.
- **Removed in fix round 1: "The NodeMCU team published two boards".** No source says V0.9 and
  V1.0 are the only boards the team published. The conflict now says only that V0.9 came before
  V1.0 (F5, F119).
- **Removed in fix round 1: "Other version names, such as "v3", appear in no NodeMCU document".**
  Wrong as worded: the V1.0 repository's own Gerber sets are named V1 to V4 (F106).
- **Removed in fix round 2: "Sellers also use names such as "v1", "v2" and "v3"".** No fact in
  `research.json` supports it; the "Board names" conflict there quotes no source, and seller
  listings are not sources. The conflict now ends "This page models DEVKIT V1.0 only, and not boards
  sold under other version names", a statement about the page. The recipe's per-board conflicts
  ("V0.9/V1.0 against seller v1/v2/v3", "LoLin v3 in text only") have nothing sourced to say.
- **Removed in fix round 2: "where your code is stored"** (flash pins' notes and the flash watch-out).
  F34 and F36 say only that the pins connect the flash chip; F10 says only "4 MB SPI flash". The
  ESP-12E datasheet's page 3 has a line that would support it ("it boots up directly from an
  external flash"), but it is not a fact in `research.json`, so the words are gone rather than
  re-sourced.
- **Removed in fix round 2: TX at power-up.** Espressif's "U0TXD should not be pulled externally to
  a low logic level during the powering-up" (F51). NodeMCU's own notes name GPIO0, GPIO2, GPIO15, EN
  and RST, not TX (F49, F52), so under the settled rule for pins a chip samples at reset it is in
  `research.json` alsoWorthKnowing, not on the page. The start-up watch-out is now "Three pins matter
  at start-up" and lights D3, D4 and D8.
- **Removed in fix round 2: the recommended-limits row "Voltage on the RSV pin beside A0", 0 to
  1.0 V.** Beside the other recommended rows it read as an invitation to use a Do not use pin. The
  1.0 V stays in RSV's warning and in its watch-out; the absolute-maximum table was not used, because
  0 to 1.0 V is the ADC's input range, not an absolute maximum.
- **Boot messages at 74880 baud.** Espressif ties the rate to a 26 MHz crystal, and no source in the
  research file gives the ESP-12E's crystal.
- **The micro-USB body outline.** The PcbDoc's ComponentBodies6 holds body outlines as binary
  vertices that no tool reads; only heights were used (see Estimates).
- **Mask colour in words.** No document states it; the photo shows black.

## Open for the coordinator

1. **PWM on D0 needs a ruling.** The page follows README rule 3 (the maker's code decides PWM pins):
   the core's reference and `digitalPinHasPWM()` accept pin 16 (F37, F44). The recipe's per-board
   note says "D0/GPIO16: no PWM", which repeats NodeMCU's pin map and instruction (F30, F61); those
   notes are NodeMCU's and do not name the Arduino core. The fix-round reviewer agrees the tag
   follows rule 3 and asks for a ruling. If the coordinator rules for NodeMCU: remove D0's `pwm`
   tag, change `pinIntro` to "every pin from D1 to D10 can do PWM", and reword the "PWM on D0"
   conflict's last sentence to say the page follows NodeMCU. Since fix round 2 the page also says,
   in `pinIntro` and in the D0 watch-out, that NodeMCU gives D0 no PWM and points to the conflict;
   on a ruling for NodeMCU, drop the `pinIntro` sentence and the watch-out's "The Arduino core
   agrees about interrupts but allows PWM on D0, so this page tags it PWM" sentence.
2. **PWM tags.** Tagged here, not on the LOLIN D1 mini page (see Pin decisions). If the sites
   should match, the alternative is no `pwm` tags and the sentence already in `pinIntro`.
3. **Changes to `research.json` in fix round 1.** The task said not to change its facts, and the
   reviewer asked for these; no existing claim, value or quote was changed. (a) New fact **F126**
   (ESP-12E datasheet pages 3 and 11: the module's core processor is the ESP8266 / ESP8266EX),
   quoted from a fresh download (same SHA-256 as the first copy); the second reader has not checked
   it yet. (b) The **F5** locator now reads "lines 4 to 14" and the **F44** locator "134", as the
   second reader's notes say; both checked today against fresh copies of the V0.9 README (860 B)
   and `doc/reference.rst` at 7d5a4ce. (c) The "PWM on D0" conflict's "see recipeGaps" (no such
   key) now points to this list. In fix round 2, again at the reviewer's request and with no fact
   changed: (d) a `secondPass` entry for **F126**, "confirmed", recording the reviewer's check and the
   builder's own re-read of pages 3 and 11 from a fresh copy (736,709 B, same SHA-256 as both earlier
   copies); (e) one new `alsoWorthKnowing` line for Espressif's TX power-up rule (F51), which the
   settled rule moves off the page.
4. **The module's LED.** The recipe's watch-out line says "Two LEDs: GPIO16 on the board, GPIO2 on
   the module". Only the core's documentation says the module "usually" has one (F99); Ai-Thinker's
   module schematic shows none (F35 second-pass note). The D0 watch-out now gives both, attributed,
   and tells the reader that Blink with `LED_BUILTIN` lights the module's LED where there is one.
5. **`altium.py` and surface pads.** The tool prints pads only for through-hole parts, so the turns
   of the CP2102, the diode and the regulator, and U1's pads for the module readings, were read
   through the tool's own functions from scratch scripts. A `--pads` option, or pads for every
   part, would remove that step.
6. **`gerber.py` on this .GKO.** It reported that the edge pieces do not join and printed a
   mounting-hole circle as the outline. Size and holes were right. The PcbDoc's outline was used.
7. **The module's 0.10 mm overhang.** By the datasheet's labels the antenna end passes the board's
   end by 0.10 mm, which is within the figure's precision of flush. The shape keeps the numbers and
   sets `overhang: true`.
8. **Ai-Thinker V1.2, EN and RST.** EN has been Careful since fix round 2, citing
   `aithinker-nodemcu-v12` (the V1.2's VT1 pulls EN and C8, 1 µF, joins it to ground, F124). In fix
   round 3 RST became Careful too, under README section 9 (a factory difference gets a Careful
   warning where it touches a pin), instead of asking for a ruling. If the coordinator prefers RST
   without a warning, move its warning's first sentence back into its note.
9. **Aliases.** "NodeMCU v2" is an alias (recipe); "NodeMCU v3" is not, because the page does not
   model that layout. A person searching "v3" will not find this page.
10. **The regulator's turn, here and on the worked example.** The viewer's `regulator` builder
    (`.worktrees/viewer/src/viewer/shapes/chips.ts`) puts the three legs at the shape's front, +x,
    and the tab at the back. This page sets `rot` 90 so the legs face +z, where the board file's lead
    pads are. The worked example `boards/esp32-devkitc-v4` has its regulator's legs at +z too but
    writes no `rot`, so with that builder its legs would point at its USB end. Worth a look before
    other builders copy it; nothing outside this folder was changed.
11. **Vin's new minimum and USB power.** The recommended Vin row now starts at 4.75 V, the lowest
    input onsemi specifies for the 3.3 V NCP1117 (F78), as the reviewer asked (README rule 3, the
    narrower range). On USB the board feeds Vin itself through the USB diode, which the parts list
    gives a 0.45 V drop at 1 A (F88), so a USB-fed Vin can sit under 4.75 V. The page states both
    facts and the row's note says the board feeds Vin itself on USB; it does not say whether the
    regulator still holds 3.3 V there, because no source says so.
12. **The "v3 LoLin" layout needs a ruling.** The recipe's decisions say other layouts sold under
    the name (NodeMCU "v3 LoLin") are "described in text and under 'Where sources disagree'". No
    primary source in `research.json` describes that layout (its "Board names" conflict says so), and
    README rule 1 forbids describing it from seller pages or memory. The page's "Other boards called
    NodeMCU" entry names only V0.9 and Ai-Thinker's V1.2 and ends "not boards sold under other
    version names". Either find a primary source for the layout (a research task, not a builder's)
    or amend the recipe decision for this board.
13. **One name for the CP2102.** The part is now "USB chip" (it was "USB-to-serial chip"), the name
    every pin warning, note, the banner and the limits already used. Its summary says what the chip
    does. The source label "CP2102/9 USB-to-UART bridge data sheet" is the document's own title and
    is unchanged.

## Conflicts

The page shows sixteen: the highest Vin; the 3V3 current; the supply range of the 3V3 line (2.5 V
chip against 3.0 V module); the RX and TX labels; the two RSV pins; PWM on D0; `LED_BUILTIN`; the
"new version" D1/D2 list; the sleep-link resistor (R3 against R10); RAM (about 50 kB in Espressif's
2025 datasheet against about 36 kB in Ai-Thinker's 2015 one; the newer is used); the module's
height (3 mm in the datasheet against 2.75 mm in ComponentBodies6; 3 mm is drawn); the USB diode's
package (SOD-323 on the schematic and board file against SOD-123 in the README parts list; the
board file's footprint is drawn); the design files' dates and versions, with the Gerber sets V1 to
V4 and the OFFSET PcbDoc; Ai-Thinker's V1.2; the flash pins in DIO mode; and other boards called
NodeMCU. Five were added in fix round 1: the supply range of the 3V3 line, RAM, the module's
height, the USB diode's package, and the design files' dates and versions (from the research
conflicts "Supply minimum and RAM", "Module height", "D1's package", "Schematic dates and versions"
and "Gerber sets").

Fix round 2 changed three of them: the diode's entry is now titled "Package of the USB diode" (one
name per thing: D1 is also a pin); the DIO entry cites Espressif's pin table for GPIO9 = SD_D2 and
GPIO11 = SD_CMD and explains DIO mode; "Other boards called NodeMCU" no longer says what sellers
call their boards.

Also in `research.json` and not shown, because both are disagreements between the research map
and a source, and the map is not a source on the page: the map's description of the V1.2 LED, and
of the CP2102's supply.

## Fix round 1 (2026-11-25)

What changed for each reviewer finding:

1. Chip in the module (unsupported): new fact F126 in `research.json`; the module's "Chip" fact
   and the summary now cite `esp-12e-datasheet` for the link and `esp8266ex-datasheet` for the chip.
2. "Other boards called NodeMCU" (unsupported): the completeness claim and the "v3 in no NodeMCU
   document" claim are gone (see Left out).
3. Missing conflicts: five added (see Conflicts).
4. D0 LED watch-out: retitled "LED_BUILTIN is D4, and the board's own LED is on D0"; it now gives
   the core's "usually an LED on GPIO2" (F99) beside Ai-Thinker's schematic with none.
5. PWM on D0: unchanged; still open (coordinator item 1).
6. USB socket: front moved to the board's end through `table.py`; centre 21.011 to 21.63.
7. TX warning: the Serial sentence now cites `arduino-reference`.
8. A0 note: `analogRead(A0)` cites `arduino-reference`, now in A0's `src`.
9. D4 `functions`: only `TXD1`.
10. RSV watch-out: lights only `rsv-2`; A0 is named as the pin to use.
11. CP2102 links: `pins` add RST and D3; both pins' `sharedWith` add `usb-bridge`.
12. `pinIntro`: says that SD1, CMD, SD0 and CLK keep their labels as names.
13. 3.6 V: "Espressif's electrical table reads a high input up to 3.6 V"; the matching absolute
    maximum row note says the same.
14. Flash pins: "can crash your program" in all seven places.
15. Limits note: the V1.2 citation now supports only its own sentence (the CH340G); the sentence
    that other parts may lower the limits is the recipe's required caveat and carries none.
16. Module and can: readings typed into a CSV and run through `table.py` (above).
17. `research.json` leftovers: see coordinator item 3.

Also, in passing: the RAM line in `features` now cites the ESP-12E datasheet only for the flash
and Espressif only for the RAM, so it does not read as if Ai-Thinker gave 50 kB.

## Fix round 2 (2026-11-25)

No geometry changed: no position, size, turn or shape moved, so the mirror check below still holds.
What changed for each reviewer finding:

1. "Other boards called NodeMCU" (unsupported): the sellers' "v1", "v2", "v3" sentence is gone; the
   entry ends "This page models DEVKIT V1.0 only, and not boards sold under other version names"
   (see Left out).
2. Flash pins (unsupported): "Reserved for the flash memory, where your code is stored" is gone from
   SD3, SD2, CMD and CLK, and "where your code is stored" from the flash watch-out, which now says the
   pins are "wired to the flash memory chip inside the module". SD3 and SD2 have no note; SD1, CMD,
   SD0 and CLK say which pin the user's own SPI devices use instead (D7, D8, D6, D5), which the
   warning does not say.
3. EN (polish): Careful warning citing `aithinker-nodemcu-v12` (F124): on the V1.2 a transistor
   driven by the USB chip pulls EN for uploads and a 1 µF capacitor joins it to ground. RST's note now
   says that in this design the USB chip pulls RST for uploads but on the V1.2 it pulls EN. The
   banner adds that the V1.2 "has its USB chip pull EN rather than RST for uploads".
4. TX at power-up (polish): removed from TX's warning and the start-up watch-out (now three pins,
   D3, D4, D8); recorded in `research.json` alsoWorthKnowing. TX stays Careful for its USB wiring.
5. Module "Status" (polish): now "Chip status", "ESP8266EX: not recommended for new designs".
6. Diode name (polish): the part is "USB diode" everywhere in text (Vin note, Vin watch-out,
   regulator's Input fact, USB socket's body, the conflict's topic and text, `modelNote`). "D1"
   for the diode stays only in its own facts ("On the schematic: D1").
7. Vin on USB (polish): the Vin note, the Vin watch-out and the diode's body say Vin is "a little
   under 5 V" on USB, citing `nodemcu-repo` (F88, 0.45 V at 1 A), which is also a new fact row on the
   diode.
8. DIO conflict (polish): GPIO9 = SD_D2 and GPIO11 = SD_CMD now cite `esp8266ex-datasheet` (F34);
   the hold and chip-select inputs cite `esp-12e-datasheet` (F35).
9. PWM on D0 (polish): the tag stays, pending the ruling (coordinator item 1). The D0 watch-out now
   gives NodeMCU's whole sentence (no interrupts, PWM, I2C or one-wire) and says the core allows PWM,
   pointing to the conflict; `pinIntro` adds "NodeMCU's own pin map says D0 has no PWM; see Where
   sources disagree".
10. Vin minimum (polish): the recommended row is now 4.75 to 5 V; 4.75 V is onsemi's lowest specified
    input (F78), and `ncp1117-datasheet` is in the row's sources (see coordinator item 11).
11. RSV limits row (polish): removed (see Left out).
12. NRND sentence (polish): two sentences now, "Espressif marks the ESP8266EX as not recommended for
    new designs" (cited) and "A board you buy may carry a newer module than the one shown here". The
    second is recipe Pitfall 11's required caveat and carries no citation.
13. Terms (polish): ADC is explained in A0's note and in the RSV watch-out ("analog-to-digital
    converter, the part that turns a voltage into a number"); Schottky diode in the diode's summary
    ("a one-way valve for current that loses little voltage"); deep sleep in D0's note and the D0
    watch-out ("a power-saving mode in which the chip stops running until it is woken"); DIO mode in
    the conflict ("two data lines instead of four"). These are glosses of the words, not claims about
    the board.
14. LED size (polish): "0603 package {nodemcu-schematic}, 1.6 × 0.8 × 0.6 mm {nodemcu-repo}".
15. F126 second pass (polish): `secondPass` entry added (coordinator item 3d).
16. README conflicts paragraph (polish): the five round-1 additions are named (see Conflicts).

## Fix round 3 (2026-11-25)

No geometry changed, and `research.json` was not touched. What changed for each reviewer finding:

1. D8 warning (unsupported): now "Read at start-up: it must be low then, or the board does not work
   after power-up. The board pulls it low with 12 kΩ. {nodemcu-schematic} {nodemcu-instruction}"
   (F49, F50, F52). `arduino-boards-doc` left D8's `src`; it is still cited by the D0 LED watch-out
   and the `LED_BUILTIN` conflict (F99).
2. Module summary (unsupported): the zigzag antenna, "under the can" and "metal can" are gone (see
   Left out). It now reads "Ai-Thinker's Wi-Fi module, which carries Espressif's ESP8266EX chip, 4 MB
   of flash memory and an antenna printed on the module's own circuit board", citing
   `nodemcu-schematic` (F6), `esp-12e-datasheet` (F10, F126) and `esp8266ex-datasheet`. It is one
   sentence now, as README section 4 asks.
3. 10 V (polish): the recommended Vin note and the "Highest supply on Vin" conflict now say onsemi
   specifies the 3.3 V regulator's output "from 4.75 V to 10 V input for loads of 0 to 800 mA"
   (F78). The 15 V line-regulation figure is not in `research.json`, so it is not added (see Left out).
4. 3V3 current row (polish): the parameter is now "Current the 3.3 V regulator can give, module and
   USB chip included". Cells and note unchanged.
5. RST (polish): now Careful (see Pin decisions, "EN and RST warnings", and coordinator item 8).
6. EN warning (polish): now says what the V1.2 wiring means: "Ai-Thinker's NodeMCU-8266 V1.2
   restarts the chip for uploads through this pin, not RST", then the transistor and the 1 µF
   capacitor (F124, F71), then "Check which board you have before you wire anything to EN."
7. 12 mA (polish): folded into the first watch-out, now titled "Signals are 3.3 V, and each pin
   drives 12 mA at most", with "Each pin can drive at most 12 mA, and Espressif gives no limit for all
   pins together {esp8266ex-datasheet}" (F80). Still six watch-outs; the D0 LED one is unchanged.
8. `analogRead()` and Wi-Fi (polish): moved from the RSV watch-out to A0's note, which stays two
   sentences: "Read it with `analogRead(A0)`, but not too often: calling it too often stops Wi-Fi
   working" (F69, F70).
9. "v3 LoLin" (polish): not described, because no primary source does; raised as coordinator item 12.
10. One name (polish): the CP2102 part is now "USB chip", and the `features` line says "through the
    CP2102 USB chip" (coordinator item 13).
11. "Sold under the same name" (polish): gone from the EN, D1 and D2 warnings and from the USB
    chip's body. Each now says "Ai-Thinker's NodeMCU-8266 V1.2" (F103, F124), whose name already
    carries "NodeMCU"; the banner gives the context.
12. modelNote (polish): it now says the module's size and place come "from the dimensions in
    Ai-Thinker's datasheet" and that "the size and place of its can were measured from a small
    picture in the same datasheet, to about 0.3 mm", matching the Parts table's "Measured from a
    picture, ±0.3 mm".

## Mirror check

Rendered from `board.json` in the flat drawing's orientation (−x at the top, +z on the left) and
compared with NodeMCU's pin map and photo: the module and its antenna at the top; A0, RSV, RSV,
SD3 ... Vin down the left with A0 first; D0, D1 ... 3V3 down the right with D0 first; the four
holes in the corners; the USB socket at the bottom centre opening downward; RST at the lower left
(the A0 side) and FLASH at the lower right, as in the photo. The CP2102's pin-1 mark is at its
pad 1 corner, the diode's band at its cathode pad and the regulator's legs on the side of its
three lead pads. All match. Rendered again on 2026-11-25 after the regulator's turn was fixed, and
again after fix round 1: the USB socket's front now meets the board's bottom edge, and nothing
else moved. Fix rounds 2 and 3 changed text only, so nothing was rendered again. The site's own render has not been run here (`board:check` builds the site, which
this task does not run).

## Check

`npm run board:validate -- nodemcu-esp8266 --dir wip/boards/nodemcu-esp8266` prints:

```
nodemcu-esp8266: OK. pins 30, headers 2, parts 8, shapes 9, sources 22, watch-outs 6, limit rows 15
```
