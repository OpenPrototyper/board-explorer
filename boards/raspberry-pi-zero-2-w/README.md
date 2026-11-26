# Raspberry Pi Zero 2 W: build notes

`board.json` in this folder is the board's data file, written from `research.json`. The research
file holds 236 facts (F1 to F236), each with its source and quote, all confirmed by a second reader
(its `secondPass` list). The builder changed nothing in `research.json`. These notes record where
the geometry came from, how sure each number is, what is an estimate, the licence of every source,
and what was left out.

**Numbering.** Entries in the research file's lists (`conflictsBetweenSources`, `leftOut`,
`notesForBuilder`, `alsoWorthKnowing`) carry no numbers of their own. These notes number them from
1, in file order: "research leftOut 7" is the seventh entry of `leftOut`.

The page models the plain Raspberry Pi Zero 2 W, board revision 1.0 (research F31, F34), with the
40-pin footprint J8 as bare plated holes (F4, F6, F89). The Zero 2 W with headers is one sentence
in `modelNote` and an alias ("Zero 2 WH" appears only in `aliases`; the docs never use that name,
F5).

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
40-pin header (microSD end negative, camera connector end positive), `z` across it (mini HDMI and
micro USB edge positive, header edge negative). Shapes stand on the top face; the TV pad is on the
bottom face. `h` is the height of a body above the top face.

## For the coordinator

**Status after fix round 1: blocked on item 1 (a format question), with item 2 also needing a
ruling before publishing.** Every other review finding is fixed (see "Fix round 1" below), and
`board:validate` prints OK.

1. **The TV pad's category: the format cannot say what it is. Blocking.** Coordinator answer 5
   makes the TV pad a one-pin `smt-pad` header. A pin needs a `category`, and none fits. README
   section 4 puts "everything else" in `digital`, so the pad is `digital` now. The colour key
   (`src/lib/key.ts`) explains Digital as "On or off. Read a button, switch an LED.", which composite
   video, an analog picture signal (F17, F21, F203), is not. `analog` is for analog inputs
   ("Analog in" in the key), and `control` is for reset, enable, boot and reference pins. README
   section 8 says to stop when the format cannot express something true about the board, so this
   round stops here (review finding 3). The pin's note now says plainly that composite video is an
   analog signal, not an on or off one. Recommended ruling: keep `digital` and accept the note, because
   `control` is just as untrue and a new category changes the format for one pad. A ruling for
   `control` changes one field (`headers[1].pins[0].category`).
2. **Parts named from the maker's photo. Needs a ruling before publishing.** Review finding 2 checked
   the naming against the photo independently (re-downloaded, same SHA-256) and found it matches the
   drawing's outlines and the mirrored test pads, so "a reader is not misled. Only the recipe rule
   is at stake." The details follow. The drawing names none of its outlines
   (F210, F219). Research notesForBuilder 1 flags this as the biggest judgement on the page and
   recommends recipe step 14 ("Name the boxes against ... the drawing, the models page and the PCN
   photos"). I followed that: the RP3A0 (photo marking "RP3A0-AU", F182), the metal shield (F183),
   the microSD card slot and the camera connector (F185), and which micro USB socket is PWR IN and
   which is USB (silk, F184) are named from the photo on the models page (`zero2wandwh.jpg`, part of
   `zero-models.adoc`), matched to the drawing's outlines. The test-pad sheet agrees independently:
   mirrored into the top view, the SD pads sit under the microSD outline, the 5V pads beside PWR IN
   and USB_DP/USB_DM beside USB (research alsoWorthKnowing 12). The mini HDMI port's place is the
   drawing's dimensioned 12.4 mm socket, named by the same photo. The strict reading of the recipe's
   Zero 2 W decision ("settled from the schematic and the drawing together") would leave out all of
   these except J8. The note "after the Pi 4 pilot" says a chip whose name appears only in a photo
   marking is left out; the RP3A0's name is in the brief, the models page and the schematic (F7,
   F10, F181), and only its place comes from the photo, as the Pi 4 pilot's BCM2711 place came from a
   PCN photo. If you rule strictly, remove the parts `rp3a0`, `shield`, `microsd`, `camera`,
   `mini-hdmi`, `usb-otg` and `pwr-in`, and the `modelNote` sentence that names them.
   Recommended ruling: keep them, because step 14 names the models page as a source for naming
   boxes and the review confirmed the match.
3. **EDAC's 1 A rating is now only in the PWR IN socket's text, not in the limits.** Review finding 1:
   the absolute maximum row "Current through the PWR IN socket" had EDAC's 1 A (F209), but README
   rule 1 counts only the board and chip makers as primary sources and coordinator answer 3 allows
   the connector maker's datasheet for body size and height only. The row now has no number and
   "Not specified by Raspberry Pi". This departs from research conflict 13, which proposed the 1 A
   row; the research file is unchanged. As the review advised, the 1 A stays in the `pwr-in` part (a
   body sentence and the "Socket rating" fact) and in the "Current through the PWR IN socket"
   conflict, which now says the table gives no number. That is still a connector maker's figure
   beyond answer 3. If you rule that connector datasheets give size and height only, delete that
   body sentence, that fact and that conflict.
4. **Hole diameter.** Recipe step 15 says `d` 2.7, and the recipe's geometry section says the holes
   are "printed ø2.7, ø6". This drawing prints no diameter: its whole text layer is "Note: all
   dimensions in mm" and the numbers 3.5, 30, 3.5, 3.5, 3.5, 23, 29, 65, 12.4, 41.4 and 54 (F210),
   and the brief's page 4 repeats the same (F221; checked again on 2026-11-25). The circles measure
   2.68 mm with 5.99 mm keep-out rings (F214). The page uses 2.7, recipe step 15's value. The recipe's
   "printed" may want correcting.
5. **Camera connector's right end.** The connector's outline ends on the board's right edge line
   (both at page x 85.71). The vector outline is 65.03 mm wide and the page's board is the printed
   65 mm, so the measured outline reached 0.033 mm past the page's edge and failed the outline
   check. I typed its right end as u 65.000, the printed edge (w 3.354 instead of 3.387, centre
   63.323 instead of 63.340), and noted it in the CSV below. No other reading was changed.
6. **The TV pad was mirrored before the tool, as the recipe says.** The test-pad sheet is a bottom
   view (F205: square header pad at the right-hand end, ORIGIN at the lower-left; I re-rendered it on
   2026-11-25 and it shows the same). The recipe's geometry section says `x_top = 65 - x`, and
   `table.py` has no option for a bottom view, so the CSV row is x 65 − 45.58 = 19.42, y 3.17
   (research notesForBuilder 5). Everything else went through the tool with no hand conversion.
7. **Watch-outs.** The six are research notesForBuilder 14's, in its order. The HAT ID pins and the
   GP2/GP3 pull-ups, watch-outs on the Pi 4, carry pin warnings here instead.
8. **`checkedOn` is 2026-11-24**, the date the research opened every source. On 2026-11-25 I
   downloaded again only the five files in "Files read for the model"; each matched the size the
   research records.

## Fix round 1

What changed after the first review, by finding number. No position, size, pin or source changed,
and nothing was re-measured; `board:validate` prints OK.

| Finding | Kind | Change |
|---|---|---|
| 1 | wrong | `limits.absoluteMax[4]` "Current through the PWR IN socket": no number, note "Not specified by Raspberry Pi.", sources `product-brief` and `docs-power-supplies` (F22, F176), which give the supply but no socket limit. The conflict's last sentence now says the table gives no number and the page follows the brief for the supply. The `pwr-in` body gains "The bare board typically draws 350 mA" (F176), so the 1 A rating does not read as a limit on the 2.5 A supply. See coordinator item 3 |
| 2 | polish | No data change: needs a ruling (coordinator item 2) |
| 3 | polish | Category stays `digital`: needs a ruling, and this round stops on it (coordinator item 1) |
| 4 | polish | TV pad note is now "Composite TV out {test-pads}. Composite video is an analog picture signal, not an on or off one." The unsourced "that some TVs take" is gone. The brief's test-point sentence left the note to keep it at two sentences; it stays in `features` and the "Composite video" conflict, and `product-brief` stays in the pin's sources (F17) |
| 5 | polish | "at the corner" is now "nearer the corner" (F184) in the watch-out and the `pwr-in` body. The watch-out names the sockets "the PWR IN socket" and "the USB OTG socket", as the parts do. The two `features` lines now use the same names ("USB OTG socket: a micro USB On-The-Go (OTG) port ...", "through the PWR IN socket (micro USB)") |
| 6 | polish | The 5V watch-out now says the schematic wires pins 2 and 4 straight to the PWR IN socket with no fuse or diode drawn, so the two supplies are joined (F132), and gives both halves of the HAT+ rule in plain words: give current to the Pi, never draw it back, and cope if the Pi is also plugged into USB power by mistake (F133) |
| 7 | polish | "can potentially be overclocked" is now "can be overclocked, run faster than its normal clock, to 1.2 GHz" (F12) |
| 8 | polish | Revision codes conflict: "The table defines the digit for Sony Japan, 3, but lists only 902120, so it leaves 932120 out rather than contradicting PCN 21. This page follows PCN 21 and names both codes." (F31, F32, F36; research conflict 9) |
| 9 | polish | Composite video conflict: both sources "list a TV pad"; a separate sentence credits only the test-pad sheet, a view of the underside, with placing it there (F205) |
| 10 | polish | VIH note: "This figure holds with hysteresis on, a small margin that keeps a slowly changing signal from flickering between low and high." (F160) |
| 11 | polish | `pwr-in` fact renamed "Shell height" (F208) |

## Files read for the model

None of these files is copied into this repository. They were downloaded on 2026-11-25 to a
scratch folder outside it (each into its own new folder, with a generic user agent), read there,
and only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Mechanical drawing, `RP-008358-DS-1-raspberry-pi-zero-2-w-mechanical-drawing.pdf` (163,618 bytes, 1 page 110 × 100 mm, vector; SHA-256 `58a9cb55…5692d`) | https://pip.raspberrypi.com/documents/RP-008358-DS | Board outline, holes, J8 pads, every part outline (241 vector paths, pymupdf `get_drawings()`, 1 pt = 25.4/72 mm) | No licence or copyright text (F229). The recipe treats drawings as all rights reserved. Numbers read, nothing copied. |
| Test pad locations, `RP-008361-DS-1-raspberry-pi-zero-2-w-test-pads.pdf` (118,587 bytes; SHA-256 `1ed75848…205cb6`) | https://pip.raspberrypi.com/documents/RP-008361-DS | The TV pad row (F203); the bottom-view picture, rendered at 2x and 5x (F205) | Names Raspberry Pi (Trading) Ltd, no copyright or licence (F229). Read, not copied. |
| Product brief, `RP-008359-DS-1-raspberry-pi-zero-2-w-product-brief.pdf` (1,597,167 bytes; SHA-256 `503f3488…a2bff`) | https://pip.raspberrypi.com/documents/RP-008359-DS | Page 4 text layer, to check that no hole diameter is printed | No copyright or licence line (F228); treated as all rights reserved. |
| EDAC drawing `690-005-298-486.pdf` (175,041 bytes; SHA-256 `4bbb9cf0…ed908`, the prefix the research records) | https://files.edac.net/edac/content/1/690-005-298-486.pdf | Front view: shell height 2.45, overall (2.94); top view: flange (0.60) and width (8.00), to match the drawing's outline (F208) | "THESE DRAWINGS AND SPECIFICATIONS ARE THE PROPERTY OF EDAC INC." (F232). Numbers read only. |
| Models page photo `zero2wandwh.jpg` (91,558 bytes; SHA-256 `823d9a2f…2fac3`) | https://www.raspberrypi.com/documentation/computers/zero.html#zero2w | Mirror check; which outline is which part (F182 to F186) | Documentation images are CC BY-SA 4.0 (F222). Looked at only. |

## How positions were measured

No file a position tool reads exists for this board (no DXF, STEP or board file; F210 and the PIP
category). Per coordinator answer 2, readings from the drawing were typed into a CSV in the
drawing's own frame and converted with `tools/positions/table.py`.

**1. The frame.** The drawing shows the board from above with the 40-pin header along the top edge
and the microSD end on the left. The board outline is paths 142 to 152 (four bottom-edge segments
between the sockets, two side lines, the top line and four corner arcs): page x 20.681 to 85.714 mm,
y 28.680 to 58.691 mm, so 65.033 × 30.011 mm. Readings are millimetres from the outline's lower-left
corner, u to the right and v up: u = page x − 20.681, v = 58.691 − page y, done by the script that
read the paths. That is the drawing's frame as it appears on screen, which `table.py` takes with its
default `--y up`.

**2. Scale.** The drawing is full size: printed 65 and 30 against 65.033 and 30.011 measured; hole
centres measured 58.039 × 23.018 apart against 58 (65 − 2 × 3.5) and 23 printed (F211, F213). All
within 0.08 %. The page uses the printed 65 × 30 for the outline and the printed 3.5 mm from each
edge for the holes (research conflict 12), and the measured outlines for everything the drawing does
not dimension.

**3. The CSV** (`ref,x,y,w,h,layer`; drawing frame; sizes are each outline's extent along u and v):

```
ref,x,y,w,h,layer
J8,32.516,26.514,50.826,5.011,top
J8-P1,8.356,25.261,1.625,1.625,top
J8-P2,8.356,27.795,1.583,1.583,top
J8-P39,56.649,25.262,1.583,1.583,top
J8-P40,56.649,27.795,1.583,1.583,top
J6-MINI-HDMI,12.404,3.194,10.876,7.489,top
USB-OTG,41.423,1.735,8.067,5.947,top
J1-PWR-IN,54.034,1.735,8.067,5.947,top
MICROSD,7.379,16.905,11.454,12.004,top
RP3A0,27.354,14.056,15.005,15.005,top
SHIELD,43.777,13.629,12.225,12.225,top
J12-CAMERA,63.323,15.005,3.354,16.134,top
HOLE-LOWER-LEFT,3.5,3.5,2.7,2.7,top
HOLE-LOWER-RIGHT,61.5,3.5,2.7,2.7,top
HOLE-UPPER-LEFT,3.5,26.5,2.7,2.7,top
HOLE-UPPER-RIGHT,61.5,26.5,2.7,2.7,top
TV-PAD,19.42,3.17,,,bottom
```

Where each row comes from (drawing paths, research facts):

| Row | Paths | Extent u × v (mm) | Note |
|---|---|---|---|
| J8 | 95–98 | 7.103..57.930 × 24.009..29.020 | Header outline (F215) |
| J8-P1 | 175, 176 | square 1.625 | The only square pad: pin 1 (F216) |
| J8-P2, P39, P40 | 169, 159, 6 | round 1.583 | Pin 2 is across from pin 1 on the edge row; P39 and P40 the far column |
| J6-MINI-HDMI | 122–125 | 6.966..17.841 × −0.551..6.938 | Centre u 12.404 against the printed 12.4 (F217) |
| USB-OTG | 134–141 | 37.390..45.457 × −1.239..4.708 | Body 7.52 × 5.31 plus an 8.07 × 0.63 front flange; centre u 41.423 against the printed 41.4 (F218) |
| J1-PWR-IN | 126–133 | 50.000..58.067 × −1.239..4.708 | Same shape; centre u 54.034 against the printed 54 (F218) |
| MICROSD | 102, 103, 108, 109 | 1.652..13.106 × 10.903..22.907 | Starts 1.65 mm inside the left edge; no card area drawn (F219) |
| RP3A0 | 76 | 19.851..34.857 × 6.553..21.558 | The 15 mm square (F219) |
| SHIELD | 72–75 | 37.665..49.890 × 7.516..19.741 | Outer of the double square; the inner line (68–71) is 11.40 mm (F219) |
| J12-CAMERA | 110–121 | 61.646..65.033 × 6.938..23.073 | Right end typed as 65.000, the printed edge (coordinator item 5) |
| HOLE-* | 57, 59, 61, 63 | measured centres (3.483, 3.510), (61.522, 3.510), (3.483, 26.528), (61.522, 26.528) | Typed as the printed 3.5 from each edge; diameter 2.7 (coordinator item 4) |
| TV-PAD | test-pad sheet | — | Bottom-view X 45.58, Y 3.17 (F203), mirrored to u 19.42 (coordinator item 6); size not published |

**4. The tool.** From the repository root:

```
python3 -I tools/positions/table.py <scratch>/notes/zero2w-readings.csv --board 65 30 --top left
```

`--top left` is the recipe's choice: the microSD end, on the drawing's left, becomes the top of the
flat drawing. Output, with `"warnings": []`:

| Row | x | z | w | d | nearestEdge | asSocket rot |
|---|---|---|---|---|---|---|
| J8 | 0.016 | −11.514 | 50.826 | 5.011 | −z | |
| J8-P1 | −24.144 | −10.261 | | | | |
| J8-P2 | −24.144 | −12.795 | | | | |
| J8-P39 | 24.149 | −10.262 | | | | |
| J8-P40 | 24.149 | −12.795 | | | | |
| J6-MINI-HDMI | −20.096 | 11.806 | 10.876 | 7.489 | +z | 90 (w 7.489, d 10.876) |
| USB-OTG | 8.923 | 13.265 | 8.067 | 5.947 | +z | 90 (w 5.947, d 8.067) |
| J1-PWR-IN | 21.534 | 13.265 | 8.067 | 5.947 | +z | 90 (w 5.947, d 8.067) |
| MICROSD | −25.121 | −1.905 | 11.454 | 12.004 | −x | 180 |
| RP3A0 | −5.146 | 0.944 | 15.005 | 15.005 | | |
| SHIELD | 11.277 | 1.371 | 12.225 | 12.225 | | |
| J12-CAMERA | 30.823 | −0.005 | 3.354 | 16.134 | +x | 0 |
| holes | ±29.0 | ±11.5 | | | | |
| TV-PAD (bottom) | −13.08 | 11.83 | | | | |

Recipe anchors: J8 centre site (0.0, −11.5), tool (0.016, −11.514); mini HDMI centre x −20.1, tool
−20.096. The research's own scratch run (notesForBuilder 3) printed the same to 0.02 mm.

**5. Every pin.** A second CSV held all 40 J8 pad centres (pymupdf, numbered by column, inner row
odd), run through the same command with no warnings. The 40 pin positions the site computes from
the header's origin, pitch and row pitch land within 0.036 mm of the drawn pads.

`board.json` was written by a script that reads the tool's output file, so no position was typed
by hand. Values keep the tool's three decimals; header origins are rounded to 0.01 mm.

## Headers

| Header | Axis | Origin (x, z) | Step | Rows | Style | From |
|---|---|---|---|---|---|---|
| `j8`, 40 pins | x | −24.14, −10.26 | +1 | 2, `rowPitch` 2.54, `rowStep` −1, `zigzag` | `holes` | Tool rows J8-P1, P2, P39, P40. Pin 1 is the square pad, on the inner row at the microSD end; pin 2 across it on the edge row, so `rowStep` −1. Pitch 2.54 (F39; the pads measure 2.542) |
| `tv`, 1 pin | x | −13.08, 11.83 | +1 | 1 | `smt-pad`, bottom face | Tool row TV-PAD; coordinator answer 5 |

Pin numbering follows the drawing's square pad as pin 1, and the docs (pin 1 lower-left, pin 40
upper-right with the header along the top edge, F41), the schematic's J8 (F88) and pinctrl's
`hdr_gpios[]` (F85, F86) all agree on every pin. Names are the docs table's (F45 to F84), `code` the
bare GPIO number (recipe), and no pin has `printed`: the photo shows only "GPIO" beside the header
(F90, research leftOut 13). Functions are Table 6-31's names with `<reserved>` and blank cells
skipped (F93 to F120). Default buses are the device tree's I2C1 and SPI0 (F137, F141) and the UART
page's UART1 (F150 to F152); SPI1 (F146) and PCM (F56, F79, F82, F84, F158) carry no `default`, as on
the Pi 4. `pwm` tags on GP12, GP13 (ALT0) and GP18, GP19 (ALT5) (F105, F106, F111, F112). No
`interrupt` tag: every input can interrupt (F126), said once in `pinIntro`.

The TV pad's drawn size is not a measurement: the site draws an `smt-pad` with radius 0.34 × pitch,
and a one-pin header has no real pitch, so 2.54 was chosen (a 1.73 mm pad, close to the 1.58 mm
header pads). The test-pad sheet gives its position only (research leftOut 12).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 65 × 30 mm | Printed on the drawing and in the brief (F25, F211) | Printed |
| Thickness | 1.6 mm | **Estimate.** No source gives it (README section 4, settled rule; research leftOut 1) | Estimate |
| Corner radius | 3.0 mm | Corner arcs measure 3.00 × 3.00 and 2.97 mm (F212). Not printed | Measured |
| Mounting holes | ⌀2.7 at (±29.0, ±11.5) | Printed 3.5 from the edges (F213); diameter from recipe step 15, measured 2.68 (F214; coordinator item 4) | Position printed; diameter the recipe's |
| Colours | green mask `#1F6B3A`, light print `#E9EDF5`, gold pads `#D4AF37` | Models page photo: green board, white print, gold plated holes (F186); values from README section 4's list | From the photo |

## Parts

Centres are (x, z). Sizes are w along x and d along z before turning, h up. Outlines on the drawing
are body outlines, not pad areas, and carry no names (see coordinator item 2 for how each was
named). The centre used is the centre of each outline's box, not a placement origin.

| Part id | Designator | Tool row | Centre | w × d × h | Shape, rot | Height from | How sure |
|---|---|---|---|---|---|---|---|
| `rp3a0` | U1 (F181) | RP3A0 | −5.146, 0.944 | 15.005 × 15.005 × 1.2 | `chip` | **Estimate** | Position from the drawing; name from the photo (F182) |
| `shield` | (none given) | SHIELD | 11.277, 1.371 | 12.225 × 12.225 × 1.5 | `can` | **Estimate** | Position from the drawing; photo (F183); README section 4 settled rule for shields |
| `microsd` | (none given) | MICROSD | −25.121, −1.905 | 11.454 × 12.004 × 1.5 | `microsd`, 180 | **Estimate** | Position from the drawing; photo (F185). Top face, as the recipe's shape table says for the Zero 2 W |
| `mini-hdmi` | J6 (F194) | J6-MINI-HDMI | −20.096, 11.806 | 7.489 × 10.876 × 3.2 | `hdmi-mini`, 90, overhang | **Estimate** | From the drawing; centre printed (12.4) |
| `usb-otg` | (none: not on the reduced schematic, F193) | USB-OTG | 8.923, 13.265 | 5.947 × 8.067 × 2.45 | `usb-micro`, 90, overhang | **Estimate** (J1's shell height) | From the drawing; centre printed (41.4) |
| `pwr-in` | J1, 690-005-298-486 (F192, F207) | J1-PWR-IN | 21.534, 13.265 | 5.947 × 8.067 × 2.45 | `usb-micro`, 90, overhang | EDAC drawing, shell 2.45 (F208; see "Heights") | From the drawing; centre printed (54) |
| `camera` | J12, M00-718-001-022 (F196) | J12-CAMERA | 30.823, −0.005 | 3.354 × 16.134 × 1.5 | `fpc`, 0 | **Estimate** | From the drawing; right end at the printed edge (coordinator item 5) |

Socket `rot` values are the tool's `asSocket` for the edge each socket faces: the mini HDMI and both
micro USB sockets face the +z edge, the microSD card slot the −x end, and the camera connector, whose
cable comes in from the board's end, the +x end. The micro USB and mini HDMI boxes include the front
flange that reaches past the bottom edge: 1.24 mm for the micro USB sockets and 0.55 mm for the mini
HDMI (F217, F218), hence `overhang: true`. The microSD card slot starts 1.65 mm inside the edge and
the drawing shows no card area, so it has no `overhang` (research notesForBuilder 17).

The micro USB outline on the drawing (body 7.52 × 5.31 plus an 8.07 × 0.63 flange) is a little larger
than EDAC's socket (6.90 wide, 5.00 deep, (8.00) across the flange, (0.60) flange depth; F208). The
page uses the board drawing's outline, as the Pi 4 pilot used its board file's outlines.

No `box` shape is used.

Chip markings are not oriented: the RP3A0 has no `rot`, and no document states its pin-1 corner.

Not drawn, though the drawing outlines them: six small outlines, 2.42 × 3.22 at (15.01, 16.26),
1.79 × 2.81 at (21.71, 3.19), a 4.02 mm octagon at (52.86, 7.93), 3.00 × 3.00 at (55.52, 13.50),
2.51 × 1.98 at (57.15, 17.21) and 2.01 × 1.60 at (53.24, 22.69), in the drawing frame (F220). No
document names any of them (research leftOut 11).

## Heights

No Raspberry Pi document gives any height (research leftOut 2). Coordinator answer 3 allows the
connector maker's datasheet for the exact part number. Only J1 has one: EDAC's drawing of
690-005-298-486 gives the shell as 2.45 mm high and (2.94) mm overall, a reference value that
includes the legs below the shell, and it does not mark where the board surface is (F208). The page
uses 2.45, the shell's own toleranced height. If the legs stand the shell off the board, the top of
the socket is up to 0.49 mm higher. No datasheet was found for J6 JTHDC-19F02A or J12
M00-718-001-022 (research source `edac-micro-usb`, link note), and the USB OTG socket, the microSD
slot and the shield have no part number (research leftOut 8). Their heights are estimates.

## Estimates

1. **Board thickness, 1.6 mm.** No source gives it (README section 4).
2. **RP3A0 height, 1.2 mm.** No source.
3. **Metal shield height, 1.5 mm.** No source.
4. **microSD card slot height, 1.5 mm.** No source; no part number.
5. **Mini HDMI port height, 3.2 mm.** No datasheet found for JTHDC-19F02A.
6. **USB OTG socket height, 2.45 mm.** Taken from J1's EDAC shell height, because the two outlines
   on the drawing are identical (F218); the OTG socket has no part number, so this is an estimate.
7. **Camera connector height, 1.5 mm.** No datasheet found for M00-718-001-022.
8. **TV pad size, 1.73 mm across** (drawn from the chosen pitch 2.54; see "Headers"). Not published.

Every position and every other size in the model is read from the drawing, printed on it, or taken
from the EDAC drawing (J1's height). The corner radius (3.0) and the measured part outlines are
measurements, not printed values.

## Mirror check

Done on a plot of `board.json` laid out two ways: in the drawing's view (+x right, −z up), next to the
rendered drawing and the models page photo; and as the flat drawing (−x at the top, +z on the left).
They agree: J8 along the top edge in the drawing view with the square pin 1 at the left end of the
inner row; the microSD card slot at the left end and the mini HDMI port beside it on the bottom edge;
the RP3A0, then the metal shield, then USB and PWR IN along the bottom edge, PWR IN nearer the corner;
the camera connector on the right edge. In the flat drawing J8 pin 1 is at the microSD end on the
right side, x −24.14 and z −10.26, both negative (recipe step 16), and the micro USB and mini HDMI
sockets are on the left (z positive). Every socket's front points at the edge it opens on. The
coordinator's screenshot check is still to do.

## Left out

- **Positions of the radio chip (SYN43436), its antenna, the regulators U3, U16 and U20, the crystal
  X1, the inductors and the ACT LED D7.** No document places them (research leftOut 9 and 10). The
  radio is named in `features`, the ACT LED in `features` and `modelNote`.
- **What is under the metal shield** and what the six small outlines are (research leftOut 11).
- **The RUN test pad and the other 21 test pads** (coordinator answer 5; research alsoWorthKnowing
  11), and the J5 JTAG footprint, marked not fitted (F200).
- **Part numbers of the USB OTG socket, the microSD slot, the shield and the ACT LED** (research
  leftOut 8).
- **Which order code is which version** (research leftOut 7). `features` lists the four codes.
- **Absolute maximum GPIO voltage and the 5 V input's range** (research leftOut 3 and 4): rows with
  no number and "Not specified by Raspberry Pi".
- **A current limit for the PWR IN socket from Raspberry Pi.** None is published, so that absolute
  maximum row has no number and "Not specified by Raspberry Pi". EDAC's 1 A (F209) is in the
  `pwr-in` part and the conflicts only (fix round 1, finding 1).
- **Current from the 3V3 pins, the 5V pins and the USB OTG socket** (research leftOut 5 and 6): rows
  with no number.
- **The GPU clock.** The models page gives 400 MHz and the config.txt defaults give 300 MHz for the
  3D block (research conflict 11). The page names the VideoCore IV without a clock, as the research
  suggests.
- **The camera port's "11.5 mm-wide"** (F19): the quote does not make clear whether the port or the
  cable is 11.5 mm wide, and the drawn socket is 16.13 mm long, so the page gives no width.
- **The 17 mA and 18 mA output currents at the strongest drive** (F162) are not a limits row; they
  are in `driveNote` and the "Current per GPIO pin" conflict.
- **Input leakage (5 µA) and input capacitance (5 pF)** (F163) and the power-on pulls of each pin
  (F93 to F120; research leftOut 16): not on the page.
- **The mini UART's weaknesses and how to move UART0 to pins 8 and 10** (F234, F235): the watch-out
  is already long; the page says only what turns the port on and how to free it from the console.
- **The HAT ID pins have no pull-ups on the board, and a HAT brings its own 3.9 kΩ** (F125, F128):
  the pins' do-not-use warning covers what a beginner needs.
- **The LED and motor warning** (F173), **the safety instructions** (F179, F180) and
  **back-powering through a USB hub** (F134): no room among six watch-outs.
- **Typical HDMI current, 50 mA** (F178), the multimedia codecs, the performance claims and the
  SPI0 125 MHz device setting (research alsoWorthKnowing 1, 2 and 15).
- **That no header pin is a boot-strap pin** (F131; research alsoWorthKnowing 8): nothing to warn
  about, so nothing on the page.

## Conflicts not shown on the page

The page shows eleven. Of the research's thirteen, these are not shown:

- GPU clock (research conflict 11): the page gives no GPU clock (see "Left out").
- Hole spacing and outline size, printed against measured (research conflict 12): differences under
  0.05 mm within one drawing; the page uses the printed values (see "How positions were measured").

## Licences of the sources

Every source `board.json` cites, with its licence as the research records it. Nothing from any of
them is copied into the repository; the page links to each.

| Source key(s) | Licence | From |
|---|---|---|
| `docs-zero-models`, `docs-gpio-header`, `docs-gpio-pads`, `docs-power-supplies`, `docs-uarts`, `docs-enable-i2c-spi`, `docs-config-reference`, `docs-spi`, `docs-rp3a0`, `docs-revision-codes` | CC BY-SA 4.0, images included | raspberrypi/documentation `LICENSE.md` (F222) |
| `product-brief` | No copyright or licence line, only the trademark notice. The recipe (step 12) treats briefs as all rights reserved | F228 |
| `bcm2835-peripherals` | "© 2012 Broadcom Corporation. All rights reserved" | F226 |
| `hat-plus-spec` | CC BY-ND 4.0 | F225 |
| `edac-micro-usb` | EDAC's property, not to be reproduced or copied | F232 |
| `reduced-schematic` | "© Raspberry Pi 2017", no licence | F227 |
| `mechanical-drawing`, `test-pads` | No licence or copyright text. The recipe treats drawings and the test-pad sheet as all rights reserved | F229 |
| `dts-zero2w` | States no licence of its own; two files it includes say GPL-2.0, and the kernel is GPL-2.0 WITH Linux-syscall-note | F230; research leftOut 15 |
| `dts-bcm283x`, `dts-bcm270x-rpi` | No SPDX line or licence text in either file | Research source link notes |
| `pinctrl-gpiolib`, `pinctrl-bcm2835` | BSD-3-Clause | F231 |
| `pcn-21` | "© 2020-2025 Raspberry Pi Ltd", use permitted only with Raspberry Pi products, no open licence | F224 |
| `pcn-38` | CC BY-ND 4.0, use only with Raspberry Pi products | F223 |
| `pip-category` | A web page listing documents; the research records no licence for it. Only document names and order codes were read | Research source link note |

## Coordinator rulings (2026-11-25)

- The TV test pad is left off the page: no colour category fits a composite video output, and it is an underside test pad a beginner does not wire to. Its fact stays in research.json.
- Parts named from the maker's photo on the models page are accepted (recipe step 14 allows it).
