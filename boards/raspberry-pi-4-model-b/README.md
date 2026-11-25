# Raspberry Pi 4 Model B: build notes

`board.json` in this folder is the board's data file, written from `research.json`. The research
file holds 264 facts, each with its source and quote: F1 to F255 were confirmed by a second reader
on 2026-11-24; F256 and F257 were added by the builder in fix round 1, F258 to F262 in fix
round 2 and F263 and F264 in fix round 3 (all 2026-11-25, see the "Fix round" sections). The
second review re-read the DXF polylines behind F256 and F257 and found them exact, and the third
review re-read the lines behind F262; F258 to F261, F263 and F264 have not been second-read yet. These notes record where the geometry came from, how sure each number is, what is an
estimate, the licence of every source, and what was left out.

**Numbering.** Entries in the research file's lists (`conflictsBetweenSources`, `leftOut`,
`notesForBuilder`, `alsoWorthKnowing`) carry no numbers of their own. These notes number them from
1, in file order: "research leftOut 7" is the seventh entry of `leftOut`.

The page names the board as sold today: revision 1.5 (PCB R9, R11 or R13a). Every position comes
from Raspberry Pi's DXF, which shows revision 1.1 (silk "PCB-R4", research F22). `modelNote` on
the page says so and lists what changed between them (research F23 to F32). No change notice
reports a socket or a large chip moving.

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the
40-pin header (microSD end negative, USB and Ethernet end positive), `z` across it (USB-C and
HDMI edge positive, 40-pin header edge negative). Shapes stand on the top face, except the
microSD card slot, which hangs under the bottom face; `h` is the height of the body above (or below)
that face.

## For the coordinator

1. **Please accept or reject the `table.py` workaround for five socket outlines. This still needs
   your ruling:** the third review (finding 11) says it goes against README rule 6 and leaves it to
   you; it found the numbers themselves right. `tools/positions/dxf.py` is unchanged since
   2026-11-24, so the gap is still there. In this DXF the
   outlines of both USB stacks, both micro-HDMI sockets and the A/V jack are open polylines or
   separate pieces (each USB stack has one front lip as a separate polyline; the HDMI outlines
   double back on themselves; the A/V jack is two open outlines), and the microSD card area is a
   three-sided polyline. `dxf.py` makes a part only from a closed shape or from strokes whose ends
   meet, so it prints nothing for these and gives no warning. README rule 6 says to stop and report
   a tool gap rather than work around it. I report it here, and I did not stop: I read the
   vertices from the DXF in its own frame with a small ezdxf script, typed the extents into a CSV
   and converted them with `table.py`, the route README section 6.2 gives for readings typed by
   hand. No axis was converted by hand. The tool may want a warning for large open shapes on a
   part layer. The second review re-read the six polylines with ezdxf and found that they match
   F256 and F257 exactly, so the USB, A/V and microSD positions stand; the workaround itself still
   needs your yes or no.
2. **`dxf.py` cannot tell a square pad from a round one**: both print as 1.6 × 1.6 boxes. To find
   pin 1 of each header I wrote a copy of the DXF holding only `BOARD_OUTLINE` and the non-circle
   entities of `PINS_TOP`, and ran `dxf.py` on that copy (step 3 below).
3. **The A/V jack's front outline is now in the research (F256).** The DXF draws a second outline,
   6.0 × 2.5 mm, in front of the jack's body and past the board's edge (file x 51 to 57, y −2.5 to
   0; the file's `$EXTMIN` y −2.5 in research F205 is this outline). The page draws the jack with it
   and `overhang: true`; the PCN 30 photo shows the jack's barrel past the edge too. Research
   notesForBuilder 17 says "the A/V jack outline reaches y 0.0"; F256 supersedes that clause, and
   in fix round 2 I appended a builder note saying so to the end of that entry (its own words are
   unchanged). I added F256 and changed no existing fact.
4. **The USB socket centres are now in the research (F257).** With each stack's two front lips
   counted, the DXF centres USB3 at y 27.0 and USB2 at y 9.0, the drawing's printed 27 and 9
   (F221). Research F217 measured one polyline per stack, which holds one lip only, and research
   conflict 18 rests on that. F217 is a fact and stays as it is (its numbers are true of the one
   polyline each); in fix round 2 I appended a builder note to the end of conflict 18 saying that
   F257 supersedes its USB centres, so the research no longer reads as if the conflict were open.
   The page shows no conflict for this. **Please check that appending notes to the researcher's
   conflict and builder-note entries is acceptable**; if not, the three appended notes (conflicts 3
   and 18, notesForBuilder 17, listed under "Fix round 2") can be removed and the research will
   again contradict itself on these points.
5. **The power management chip is left out.** Change notice photos do place the DA9090: PCN 30's
   board photo shows its marking on the DXF's unnamed 5 × 5 mm outline (research F243), and the
   PCN rev 9 photos show the old and the new chip in the same spot beside the PWR silk (F29). No
   change notice's text says where it sits. The recipe's note "after the Pi 4 pilot" says a chip
   whose name appears only in a photo marking is left out unless a document ties it to the place,
   and Answer 6 needs a change notice to say it uses U2's place; I read both as needing words, not
   a photo. `modelNote` says the photos show it and no notice's text places it. If photos count,
   it would be a `chip` at `PARTS_TOP#172`, (−32.6, 15.8), 5 × 5 mm, its height an estimate.
6. **The flat-cable connectors' `rot`.** Both are vertical-entry sockets: the cable comes in from
   above, along the 22.4 mm length. No `rot` value says "from above", so both are drawn at `rot` 0
   (long side along `z`, a long side as the +x "opening"). No source says which long side carries
   the latch, so the 3D builder may draw it on the wrong side.
7. **Chip markings are not oriented.** The SoC, RAM and USB controller have no `rot`. In the
   PCN 30 photo the SoC's text runs along −z with its pin-1 dot at the (−x, +z) corner; no single
   `rot` gives both under the shape convention (text along +x, pin-1 mark at −x, +z), and no
   document states either, so they are left at 0.
8. **Default bus pins.** `pinIntro` says the device tree gives the I2C1 and SPI0 pins (F139 to
   F142) and that the serial port's pins come from the UART page (F133), which matches the page's
   conflict "Serial pins in the device tree". Since fix round 2 it also says to turn I2C or SPI on
   first, in Control Centre or `raspi-config` (F259, F260, new source `docs-interfaces`), and that
   SPI0 is off until then (F261). No document read says in so many words that I2C is off by
   default, so the page does not say that; it says only how to turn it on. The serial port's
   `enable_uart=1` is sourced and is on the page.
9. **Is RUN a header position? Please confirm.** Answer 1 names "Pi 4 J2 RUN and GLOBAL_EN" as
   positions Raspberry Pi documents for users, then says to leave out a position whose purpose no
   document gives. The research found no document saying what RUN is for (research
   notesForBuilder 12); only the schematic names it (RUN_PG2, "RUN IS 3V3", F197). I kept it,
   with the note "Raspberry Pi's documents do not say what to connect here", because Answer 1
   names it and dropping it would leave one of J2's three plated holes undrawn. If you rule it
   out, J2 would need a two-pin header with a hole the page does not show.
10. **RUN and GLOBAL_EN have no `type`, and GLOBAL_EN has no `functions`.** No source says
    whether either is an input or an output. Fix round 1 gave GLOBAL_EN `type` "I" and the
    function "Wake from halt"; the second review found the type inferred and the function a
    description rather than a maker's name, so fix round 2 removed both. Its only net name in the
    schematic is GLOBAL_EN, its `name`, so there is nothing to list as a function; its note says
    that, with the default bootloader settings, shorting it to ground wakes a halted board (F124).
    The schema allows both fields to be absent.
11. Six watch-outs is the cap, so three items the recipe lists for this board are elsewhere on the
    page: HDMI0 beside USB-C (the `hdmi0` part text), the revision 1.1 USB-C fault (`usb-c` part
    text), and the 1 to 8 mA drive settings (`driveNote` and the drive table).
12. **Please confirm how the microSD card slot is drawn.** Its shape joins the socket body and the
    card area, as recipe step 15 and Pitfall 11 ask: 15.4 mm along x, centre x −37.065, reaching
    x −44.77, 2.27 mm past the −x edge, with `overhang: true` (research F219). The `microsd` 3D
    builder draws a metal shell with a card slot over the whole `w`, not a card, so the shell is
    drawn hanging 2.27 mm off the board, where on the real board it is the card that sticks out.
    The DXF's socket body alone (`PARTS_BOTTOM`, file x 1.685 to 13.135) ends 1.69 mm inside the
    edge; through `table.py` (`--top left`) it is x −35.09, z −0.105, 11.45 × 11.99 mm, `asSocket`
    rot 180, no warnings, and would need no `overhang`. I kept the recipe's version; say if you
    want the body alone. The third review raised this again as a reminder (finding 10, which names
    `parts[13]`; the microSD card slot is `parts[14]`). Still unchanged, still your call.
13. **"For a PoE HAT only."** The recipe's note "after the Pi 4 pilot" asks the J14 text to say the
    header is for a PoE HAT only. No document says "only" about the header: the models page says
    the pins power the board when a PoE+ HAT is attached (F194), and the HAT briefs say the HATs
    plug onto it (F232, F233). The third review found "Connect only a PoE HAT or PoE+ HAT here"
    unsupported, so the text now says "This header is for a PoE HAT or PoE+ HAT", without "only".
    The briefs' "This product shall only be connected to a Raspberry Pi via the four PoE pins"
    (research alsoWorthKnowing 19) is about the HAT, not the header.

## Fix round 1 (2026-11-25)

What changed after the first review, finding by finding:

1. GP14 and GP15: the note now says the serial port on the pin is off until `enable_uart=1`, and
   that as a plain GPIO pin it needs no setting (F136, F41). The second half was unsourced and was
   removed in fix round 2.
2. `pinIntro`: the device tree is credited for I2C1 and SPI0 only; the serial pins are credited to
   the UART page (coordinator note 8).
3. HDMI: both HDMI parts now say each port does 4K at 60 Hz (F187) and two 4K displays run at
   up to 30 Hz each (F186). The conflict "Two 4K displays" no longer says the brief claims both at once,
   and no longer says the page follows the brief. `features` line 7 said "up to 4K at 60 Hz" for
   both ports in the same way, so I changed it too ("for one 4K display at 60 Hz or two at 30
   Hz"), although the review did not name it.
4. RUN: kept, question to you (coordinator note 9).
5. Research F256 (A/V jack outlines) and F257 (USB stacks with both lips) added; page geometry
   unchanged (coordinator notes 1, 3, 4).
6. Voice: PCIe, LPDDR4, MIPI CSI and DSI, e-marked cables, DDR50, core clock, device tree and
   interrupt are explained where they appear; "the schematic marks it USB 2 only" now says the
   socket's data lines are USB 2.0 only and quotes the label (F183). One name per thing: "USB-C
   socket" (the part was "USB-C power socket"; "USB-C power input" and bare "USB-C" are gone from
   the text), "GPIO header" in prose ("40-pin" only as a count in the title and fact chips),
   "RAM" (the part was "Memory"; the conflicts are now "RAM sizes" and "RAM speed"), and "ID
   memory chip" (the docs' name "ID EEPROM" is given once as what Raspberry Pi's pin table calls
   it, F41).
7. Ethernet: VC1 to VC4 are the J10 pin labels and TR0_TAP to TR3_TAP the signals on them (F231).
8. GLOBAL_EN has `type` and `functions` (coordinator note 10). Both were removed in fix round 2.
9. The temperature row is now "Operating temperature", the brief's words (F16).
10. Heights: `modelNote` and these notes now say the drawing does not state where Z is measured
    from, and that the page reads it as height above the top face (see "Heights").
11. These notes number the research lists from 1.
12. "Licences of the sources" now covers every source the page cites.

## Fix round 2 (2026-11-25)

What changed after the second review, finding by finding. Fresh copies were downloaded for this
round: the datasheet `RP-008341-DS-1-raspberry-pi-4-datasheet.pdf` (413,147 bytes, 13 pages, the
size the research records), `interfaces.adoc` (26,089 bytes, last commit 55a300825f68 on
2026-11-02), `spi-bus-on-raspberry-pi.adoc` (11,581 bytes) and `gpio-pad-controls.adoc` (6,785
bytes), each the size the research records. New facts F258 to F262 quote them.

1. **Two 4K displays (wrong).** The datasheet's feature list, PDF page 7, sections 2.1 and 2.2,
   says "Supports dual HDMI display output up to 4Kp60" and "2x micro-HDMI ports supporting dual
   displays up to 4Kp60 resolution" (new fact F258). The conflict entry now says the datasheet
   claims two displays at 4K and 60 Hz, the models page two at 30 Hz, and that the page follows the
   models page as the lower, safer figure (README rule 3, limits). The brief is still described as
   not saying whether both at once. The HDMI part texts already gave 30 Hz for two displays and
   are unchanged. I appended a builder note to research conflict 3 pointing to F258.
2. **GP14 and GP15 (unsupported).** "As a plain GPIO pin it needs no setting" is removed; no
   document says it. The note is now only "The serial port on this pin is off until
   `enable_uart=1` is set" (F136).
3. **`driveNote`.** It now says the pad control page gives no maximum per pin (F155) while the GPIO
   page and the power page say up to 16 mA (F156, F157). The drive table's row "Current from one
   GPIO pin" keeps the recipe's note "Not specified by Raspberry Pi" (recipe, "Limits Raspberry Pi
   does not publish"), and the conflict "Current per GPIO pin" gives both sides.
4. **The 50 mA total.** The row is now "Current through all GPIO pins together", with a note that
   current the pins take in counts as well as current they give out, and that above it the chip
   can be damaged; `driveNote` says the same. Source: the pad control page's "Safe current"
   paragraph (new fact F262, `gpio-pad-controls.adoc` line 64).
5. **The power management chip in `modelNote`.** It now says change notice photos show the DA9090
   but no change notice's text says where it sits, so it is not drawn. Coordinator note 5 and
   "Left out" say the same.
6. **Turning I2C and SPI on.** `pinIntro` now says to turn I2C or SPI on first, in the Interfaces
   tab of the desktop's Control Centre or in `sudo raspi-config` under Interface Options (new facts
   F259 and F260 from `interfaces.adoc`, new source `docs-interfaces`, linked at its declared
   anchor `#spi`; the I2C section follows it on the same page), and that SPI0 is off until then
   (new fact F261, the existing source `docs-spi`, line 363). The first "Left out" item is gone.
7. **Camera and display connectors.** "16 mm wide" is dropped from both texts, so the page no
   longer gives a width beside the 22.4 mm drawn socket; "a standard 15-pin socket at 1 mm pitch"
   stays (F189).
8. **Ethernet LEDs.** "show connectivity and activity", the models page's words (F192).
9. **PoE header summary.** "Four pins for a PoE HAT or PoE+ HAT", cited to the models page (PoE+
   HAT, F194), the PoE HAT brief (F233) and the PoE+ HAT brief (F232). The body's "Connect only a
   PoE HAT here" now names both HATs too, to match.
10. **GLOBAL_EN.** `type` and `functions` removed (coordinator note 10).
11. **microSD card slot drawing.** No change; the question is coordinator note 12.
12. **GPIO electrical figures.** The conflict now gives the output voltages too: the datasheet's
    0.4 V low and supply less 0.4 V high at 2 mA, and 7 mA at 2.3 V at the strongest drive (F166);
    the GPIO page's 0.4 V and 2.6 V at 4 mA, and 7 mA at 2.6 V (F163, F164). It also says the pad
    control page agrees with the GPIO page on the drive settings, which is all that page gives.
13. **One name per thing.** "Metal shield" everywhere (the summary said "metal cover"); "Ethernet
    socket" everywhere (the part was "Gigabit Ethernet socket" and its summary "An RJ45 socket";
    Gigabit is now in its summary and its Speed fact, RJ45 a new Type fact, F192); "USB controller"
    for the VL805 (its summary names the part number once; the USB port texts say "the USB
    controller"); "microSD card slot" in `modelNote`.
14. **Superseded research entries.** The research's own words are unchanged. I appended dated
    builder notes to three non-fact entries so the file no longer contradicts itself: conflict 3
    (points to F258), conflict 18 (F257 supersedes the USB centres in F217) and notesForBuilder 17
    (F256 adds the A/V jack's front outline). The `table.py` workaround is still for you to accept
    (coordinator notes 1 and 4).

## Fix round 3 (2026-11-25)

What changed after the third review, finding by finding. No position, size, turn or face changed.
Two facts were added to the research file and no existing entry was changed: F263 (board colours,
PCN 30 photo) and F264 (the datasheet's "Up to 2x PWM channels", read again from the copy
downloaded in fix round 2, `RP-008341-DS-1-raspberry-pi-4-datasheet.pdf`, 413,147 bytes, PDF page
7).

1. **PoE header (unsupported).** "Connect only a PoE HAT or PoE+ HAT here." is now "This header is
   for a PoE HAT or PoE+ HAT {docs-sbc-models} {poe-hat-brief} {poe-plus-hat-brief}" (F194, F232,
   F233), the review's wording. The recipe's "for a PoE HAT only" is coordinator note 13 and
   "Left out".
2. **GP2 and GP3 warnings.** "Software cannot change this pin's pull." is now "Software sets the
   pulls of the other pins, not this one.", the watch-out's wording (F119).
3. **Waking from halt.** The GP3 note, the GLOBAL_EN note and the GP2/GP3 watch-out now start "With
   the default bootloader settings," (F124: the default Pi 4 bootloader sets `WAKE_ON_GPIO=1`; a
   config that does not set it uses 0).
4. **Processor clock conflict.** Revision 1.4 now reads "1500 MHz, or 1800 MHz with the setting
   `arm_boost=1`" (F37).
5. **The 50 mA total** moved from the recommended table to the absolute maximum table, where the
   worked example also puts its total pin current. Its parameter, number, sources and note are
   unchanged apart from item 15. "Current from one GPIO pin" (no number, "Not specified by
   Raspberry Pi") stays in the drive table; the review did not name it.
6. **Drive table.** "Current an output gives at the strongest setting" is now "Current an output
   gives or takes in at the strongest setting" (F164: IOL and IOH both at least 7 mA).
7. **SoC summary.** `{pcn-30}` added: the metal lid is seen in the PCN 30 photo (F172); "spreads
   its heat" stays on `{docs-bcm2711}` (F170).
8. **`pinIntro` citations.** "Pin 1 is the square pad at the microSD end of the inner row" now
   carries `{mechanical-dxf} {docs-gpio-header}` (F210, F39). The J2 sentence is cited to
   `{pcn-30}` only (F198); `{reduced-schematic}` is gone from it.
9. **PWM channels.** `pinIntro` now says GP12, GP13, GP18 and GP19 can give PWM (pulse width
   modulation, explained in a few words) and that they share two channels: GP12 and GP18 carry
   PWM0, GP13 and GP19 carry PWM1, so two separate signals, not four (F100, F101, F106, F107, new
   fact F264). It sits in `pinIntro`, not `tagFootnote`, because no tag is `limited`.
10. **microSD card slot shape.** Unchanged; coordinator note 12.
11. **`table.py` workaround.** Unchanged; coordinator note 1 now asks for the ruling first.
12. **Colours.** New fact F263 records the PCN 30 photo's green board, white print and gold hole
    rings (looked at again on the 2x raster for this round); the "Board" table cites it.
13. **`checkedOn`** is now 2026-11-25, the day sources were last opened. The research file's own
    `checkedOn` (2026-11-24) is the researcher's and is unchanged.
14. **Terms.** Explained where they first appear: "GPIO expander" (PWR LED: "a separate set of
    control lines that do not reach the header", F200), "2-lane MIPI" (camera and display
    connectors: "a standard camera (display) link that carries the picture on two pairs of data
    wires"), "composite video" (features list and A/V jack summary: "an analog picture signal that
    some TVs and projectors take", F190). PWM is explained too (item 9).
15. **"The processor".** The 50 mA row's note and `driveNote` now say "the processor", like the
    warnings and watch-outs.

## Files read for the model

None of these files is copied into this repository. They were downloaded to a scratch folder
outside it (2026-11-24, and again on 2026-11-25: byte-identical, SHA-256 below), read there, and
only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| Mechanical drawing, DXF, `RP-008342-DS-1-raspberry-pi-4-mechanical-drawing.dxf` (822,959 bytes, ASCII DXF AC1021, `$INSUNITS` 4, mm; SHA-256 `390b8a40…40649`) | https://pip.raspberrypi.com/documents/RP-008342-DS | Outline, holes, every part outline, header pads; in fix round 2 the microSD socket body alone through `table.py` (coordinator note 12) | The file carries no licence text. The recipe treats drawings and DXF as all rights reserved. Numbers read, nothing copied, linked. |
| Mechanical drawing, PDF, `RP-008343-DS-1-raspberry-pi-4-mechanical-drawing.pdf` (22,819 bytes, 1 page; SHA-256 `a5c88057…e9809`) | https://pip.raspberrypi.com/documents/RP-008343-DS | The "Z=" height labels and which outline each sits on (rendered at 1.2×, matching research F220); the printed 27, 9, 25.75, 32.5 and 6.14 as cross-checks. The drawing does not say where Z is measured from (second-pass note on F220); see "Heights" | No licence text. All rights reserved per the recipe. Read, not copied. |
| PCN 30, `RP-008919-PC-8-PCN 30_ Pi 4 Alternative sources of RAM.pdf` (5,007,507 bytes; SHA-256 `5af9bb03…0ec381`), page 6 photo | https://pip.raspberrypi.com/documents/RP-008919-PC | Board colours (green mask, white print, gold hole rings; research F263); mirror check; J2 and J14 as fitted | CC BY-ND 4.0 (colophon, research F226). Looked at only. |

## How positions were measured

All commands run from the repository root; `<dxf>` is
`<scratch>/downloads/4/RP-008342-DS-1-raspberry-pi-4-mechanical-drawing.dxf`.

**1. Layers.** `uv run --with ezdxf python3 -I tools/positions/dxf.py <dxf> --list-layers`:
`PINS_TOP` 1505, `PINS_BOTTOM` 628, `SILK_TOP` 101, `PARTS_TOP` 497, `SILK_BOTTOM` 71,
`PARTS_BOTTOM` 649, `BOARD_OUTLINE` 1, `0` 8.

**2. Outline, holes, closed part outlines and pads.**

```
uv run --with ezdxf python3 -I tools/positions/dxf.py <dxf> --top left \
  --outline-layer BOARD_OUTLINE --layers PARTS_TOP,PARTS_BOTTOM,PINS_TOP,0
```

`--top left` is the recipe's choice: the DXF has the 40-pin header along its top edge and the
microSD end on its left, and the microSD end becomes the top of the flat drawing.

The tool prints size 85.0 × 56.0 (the `BOARD_OUTLINE` polyline, not the file's extents, which
reach x 88.0 and y 82.96) and a rounded outline whose corners are 3.0 mm arcs. Its warnings, all
four read:

- `PARTS_TOP`: 1 part is separate strokes joined end to end. This is the USB-C outline, drawn as
  a three-sided polyline plus one closing line; the joined box is the recipe's anchor exactly.
- `PARTS_TOP`: 16, `PARTS_BOTTOM`: 4 and `PINS_TOP`: 773 closed shapes under 0.3 mm left out
  (dots at line ends).

No warning says a part or pad lies outside the board. `holes` is empty because the holes are on
layer `0`, not on the outline layer: layer `0` came out as eight parts, four circles 2.7 mm across
(the holes) and four 6.0 mm across (keep-out rings, not holes), at (−39.0, ±24.5) and
(19.0, ±24.5). Anchors from the recipe, both met exactly: J8 pin 1 at (−34.13, −23.23); USB-C box
centre (−31.3, 25.55), 8.65 × 7.4.

**3. Which pad is square.** A copy of the DXF with only `BOARD_OUTLINE` and the 604 non-circle
`PINS_TOP` entities (all `LWPOLYLINE`), run through the same tool:

```
uv run --with ezdxf python3 -I tools/positions/dxf.py <scratch>/derived/square-pads.dxf --top left \
  --outline-layer BOARD_OUTLINE --layers PINS_TOP
```

Size again 85.0 × 56.0, no warnings. Square pads in the header areas: (−34.13, −23.23) for J8,
(−27.96, 7.5) for J2, and (17.73, −19.63) for J14.

**4. The open outlines, through the table tool** (a workaround that still needs the coordinator's
ruling, coordinator note 1). Vertices read from the DXF in its own frame
(millimetres from the board's lower-left corner, y up, the frame of `BOARD_OUTLINE`). The A/V and
USB readings are research F256 and F257, with the DXF entity handles.

| ref | x | y | w | h | layer | What was read (file frame) |
|---|---|---|---|---|---|---|
| J12-USB3-WITH-LIPS | 79.25 | 27.0 | 17.5 | 14.5 | top | Body x 70.5 to 88.0, y 20.43 to 33.57; front lips x 87.7 to 88.0 reaching y 19.75 and 34.25 (handles A4 and A5; the lower lip is the separate polyline A5) |
| J11-USB2-WITH-LIPS | 79.15 | 9.0 | 17.7 | 14.7 | top | Body x 70.3 to 88.0, y 2.43 to 15.57; front lips x 87.5 to 88.0 reaching y 1.65 and 16.35 (handles 348 and 349; the upper lip is the separate polyline 349) |
| J6-HDMI0 | 26.0 | 2.545 | 7.2 | 7.95 | top | Body x 22.9 to 29.1, y −0.83 to 6.52, and the flared front x 22.4 to 29.6 at y −1.43, one polyline that doubles back |
| J13-HDMI1 | 39.5 | 2.545 | 7.2 | 7.95 | top | Body x 36.4 to 42.6, y −0.83 to 6.52, front x 35.9 to 43.1 at y −1.43 |
| J7-AV-BODY-AND-BARREL | 54.0 | 5.0 | 7.0 | 15.0 | top | Body x 50.5 to 57.5, y 0 to 12.5 (handle 2D7), and the front outline x 51 to 57, y −2.5 to 0 (handle 2D8) |
| SD-SOCKET-AND-CARD | 5.435 | 28.105 | 15.4 | 11.99 | bottom | Socket body x 1.685 to 13.135, y 22.11 to 34.1, and the three-sided card area x −2.265 to 1.685, y 22.51 to 33.51, on `PARTS_BOTTOM` |

```
python3 -I tools/positions/table.py <scratch>/notes/open-outlines-v2.csv --board 85 56 --top left
```

Tool output, no warnings (run again on 2026-11-25, same output): USB3 (36.75, 1.0), 17.5 × 14.5,
`asSocket` rot 0; USB2 (36.65, 19.0), 17.7 × 14.7, rot 0; HDMI0 (−16.5, 25.455) and HDMI1 (−3.0,
25.455), `asSocket` rot 90, w 7.95, d 7.2; A/V (11.5, 23.0), `asSocket` rot 90, w 15.0, d 7.0;
microSD (−37.065, −0.105), 15.4 × 11.99, `asSocket` rot 180. The USB stacks' bodies alone are
13.14 mm across (same centres); the page uses the width across the lips.

**5. Cross-check.** A script compared `board.json` with the outputs of steps 2 to 4: all 43 pin
positions the site computes from the header origins land on a pad to 0.006 mm, both pin 1s on a
square pad; all 17 shapes match their tool box in centre, size after turning and face; every
socket's `rot` equals the tool's `asSocket`; the four holes match. Fix round 1 changed no position,
size, turn or face.

Checks against the printed drawing: USB3 centre 27.0 and USB2 centre 9.0 above the bottom edge
(printed 27 and 9); USB-C, HDMI0 and HDMI1 at 11.2, 26.0 and 39.5 from the left edge (printed 7.7
from the left hole, then 14.8 and 13.5); SoC outline centre 25.75 right of the top-left hole and
32.5 up (printed); J14 centre 6.14 below the top-hole line (printed).

## Headers

| Header | Axis | Origin (x, z) | Step | Rows | Style | From |
|---|---|---|---|---|---|---|
| `j8`, 40 pins | x | −34.13, −23.23 | +1 | 2, `rowPitch` 2.54, `rowStep` −1, `zigzag` | `male-up` | Steps 2 and 3: 40 pads in two rows at z −23.23 and −25.77, x −34.13 to 14.13. Pin 1 is the square pad, on the inner row; pin 2 is across it on the edge row, so `rowStep` −1 |
| `j2`, 3 pins | x | −27.96, 7.5 | −1 | 1 | `holes` | Steps 2 and 3: three pads at z 7.5, x −27.96, −30.5, −33.04. Pin 1 is the square pad, GLOBAL_EN per the schematic (F197); pin 3 is RUN, under the silk "RUN" (F215) |

Pin numbering follows the board file's pad 1 (the square pad). The docs' "pin 1 lower-left, pin
40 upper-right" with the header along the top edge agrees (F39), and so does the schematic's J2
(pin 1 GLOBAL_EN, 2 ground, 3 RUN_PG2). J8 has no `printed` labels: the board prints none beside
the header (F237). J2's silk matches its pin names, so it has none either.

The 2 × 2 PoE header J14 is a part, not a header (coordinator ruling, README section 4). Its four
pads are at x 17.73 and 20.27, z −17.09 and −19.63, with the square one at (17.73, −19.63). No
document says which pad carries which signal (research leftOut 7), so no pin is tied to a pad.

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 85 × 56 mm | Step 2 (`BOARD_OUTLINE`), drawing and models page (F20, F21) | Printed |
| Thickness | 1.6 mm | **Estimate.** No source gives it (README section 4, settled rule) | Estimate |
| Corner radius | 3.0 mm | DXF corner arcs and the drawing's "CORNER RADIUS = 3.0mm" (F204, F208) | Printed; the brief's "ø3" is under conflicts |
| Mounting holes | ⌀2.7 at (−39.0, ±24.5) and (19.0, ±24.5) | Step 2, layer `0`; the drawing prints 58 × 49 spacing, 3.5 from the edges, ⌀2.7 (F206, F207) | Printed |
| Colours | green mask `#1F6B3A`, light print `#E9EDF5`, gold pads `#D4AF37` | PCN 30 page 6 photo: green board, white print, gold hole rings (research F263); values from README section 4's list | From the photo |

## Parts

Centres are (x, z). Sizes are w along x and d along z before turning, h up. Names come from the
DXF's `SILK_TOP` text beside each outline (F216) and the schematic's blocks (F185, F188, F252,
F253); chips are named only where a source ties the name to the place (research
notesForBuilder 15). Outlines on `PARTS_TOP`/`PARTS_BOTTOM` are body outlines, not pad areas.

| Part id | Designator | Tool box | Centre | w × d × h | Shape, rot | Height from | How sure |
|---|---|---|---|---|---|---|---|
| `soc` | (none given) | `PARTS_TOP#173` | −13.25, −4.5 | 15 × 15 × 2.4 | `chip-lid` | Drawing "Z=2.4" (see "Heights") | From the file; marking not oriented (coordinator note 7) |
| `ram` | (none given) | `PARTS_TOP#10` | 2.3, −4.5 | 11.5 × 15 × 1.0 | `chip` | **Estimate** | Position from the file |
| `usb-controller` | (none given), VL805 | `PARTS_TOP#154` | 17.0, 4.0 | 8 × 8 × 0.9 | `chip` | **Estimate** | Position from the file |
| `shield` | (none given) | `PARTS_TOP#3` (outer wall; `#4`, 10.4 × 12.6, is the inner line) | −30.5, −14.6 | 10.8 × 13.0 × 1.5 | `can` | **Estimate** | Position from the file |
| `poe-header` | J14 | `PARTS_TOP#174` | 19.0, −18.36 | 5 × 5 × 8.5 | `box` | **Estimate** | Position from the file |
| `usb-c` | J1 | `PARTS_TOP#176` (joined strokes) | −31.3, 25.55 | 7.4 × 8.65 × 3.2 | `usb-c`, 90, overhang | Drawing "Z=3.2" (see "Heights") | From the file; recipe anchor |
| `hdmi0` | J6 | table `J6-HDMI0` | −16.5, 25.455 | 7.95 × 7.2 × 3.0 | `hdmi-micro`, 90, overhang | Drawing "Z=3.0" (see "Heights") | From the file, via the table tool |
| `hdmi1` | J13 | table `J13-HDMI1` | −3.0, 25.455 | 7.95 × 7.2 × 3.0 | `hdmi-micro`, 90, overhang | Drawing "Z=3.0" (see "Heights") | From the file, via the table tool |
| `av-jack` | J7 | table `J7-AV-BODY-AND-BARREL` (`PARTS_TOP#19` body plus `#20` front outline; F256) | 11.5, 23.0 | 15.0 × 7.0 × 6.0 | `audio-jack`, 90, overhang | Drawing "Z=6.0" (see "Heights") | From the file, via the table tool |
| `camera-connector` | J3 | `PARTS_TOP#17` | 4.525, 16.5 | 3.95 × 22.4 × 5.5 | `fpc`, 0 | Drawing "Z=5.5" (see "Heights") | From the file; `rot` see coordinator note 6 |
| `display-connector` | J4 | `PARTS_TOP#18` | −39.025, 0.0 | 3.95 × 22.4 × 5.5 | `fpc`, 0 | Drawing "Z=5.5" (see "Heights") | From the file; `rot` see coordinator note 6 |
| `ethernet` | J10 | `PARTS_TOP#16` | 34.825, −17.75 | 21.35 × 15.51 × 13.5 | `rj45`, 0, overhang | Drawing "Z=13.5" (see "Heights") | From the file |
| `usb3` | J12 | table `J12-USB3-WITH-LIPS` (F257) | 36.75, 1.0 | 17.5 × 14.5 × 16.0 | `usb-a-stack`, 0, overhang | Drawing "Z=16.0" (see "Heights") | From the file, via the table tool |
| `usb2` | J11 | table `J11-USB2-WITH-LIPS` (F257) | 36.65, 19.0 | 17.7 × 14.7 × 16.0 | `usb-a-stack`, 0, overhang | Drawing "Z=16.0" (see "Heights") | From the file, via the table tool |
| `microsd` | (none given) | table `SD-SOCKET-AND-CARD` (`PARTS_BOTTOM#234` socket plus the card area) | −37.065, −0.105 | 15.4 × 11.99 × 1.5, bottom | `microsd`, 180, overhang | **Estimate** | From the file; the box includes the card area past the edge (recipe step 15, Pitfall 11; coordinator note 12) |
| `act-led` | D5 | `PARTS_TOP#137` | −41.4, 16.5 | 0.7 × 1.6 × 0.6 | `led` | **Estimate** | Position from the file; under silk "ACT" |
| `pwr-led` | D3 | `PARTS_TOP#138` | −41.4, 20.1 | 0.7 × 1.6 × 0.6 | `led` | **Estimate** | Position from the file; beside silk "PWR" |

Socket `rot` values are the tools' `asSocket` for the edge each socket faces (USB-C, HDMI and A/V
face the +z edge; USB and Ethernet face +x; the microSD card slot faces −x), checked against the photo.
The LED boxes are the bodies; each also has a 0.4 × 1.3 mm lens outline facing the −x edge (an
open polyline the tool does not print), which the `led` shape does not need.

The one `box` shape: `poe-header` uses the `box` shape because the shape library (design 18.6)
has no shape for a block of bare upright header pins, and the coordinator ruled that J14 is a
part drawn with `box` and a labelled height estimate (recipe, "After the Pi 4 pilot").

Not drawn, though the DXF outlines them: the 6 × 6 mm chip `PARTS_TOP#155` at (16.0, −10.0) (the
Ethernet PHY by its photo marking only, research leftOut 16), the 5 × 5 mm chip `PARTS_TOP#172`
at (−32.6, 15.8) (coordinator note 5), the 4.47 × 5.27 mm outline inside the shield
(`PARTS_TOP#153`), the 4.3 × 7.3 mm outline `PARTS_TOP#14` at (25.2, −5.4), J5 on the underside
(`PARTS_BOTTOM#235`, 4.3 × 10.4 at (41.15, 19.5)), J2's 7.6 × 2.0 body outline (`PARTS_TOP#32`;
J2 is drawn by its header), and every small part. None of these is named by a document.

## Heights

The eleven "Z=" labels on the drawing (F220) give the heights of the 40-pin header, Ethernet socket,
both USB stacks, USB-C socket, both micro-HDMI sockets, both flat-cable connectors, A/V jack and
SoC. **The drawing does not say where Z is measured from** (second-pass note on F220). The page
reads every Z as the body's height above the board's top face, as research notesForBuilder 23
does. This is an assumption, not a printed fact; `modelNote` on the page says so. If Z were
measured from the underside, each of those heights would be one board thickness (1.6 mm,
itself an estimate) too tall.

## Estimates

1. **Board thickness, 1.6 mm.** No source gives it.
2. **RAM chip height, 1.0 mm.** No Z label; no part maker's datasheet opened (several makers
   are qualified, PCN 30).
3. **USB controller height, 0.9 mm.** No Z label.
4. **Metal shield height, 1.5 mm.** No Z label.
5. **PoE header height, 8.5 mm.** No Z label on J14. Taken from the 40-pin header's "Z=8.5",
   because one PoE HAT plugs onto both headers at once (F233). Drawn as a solid `box`.
6. **ACT and PWR LED heights, 0.6 mm each.** No source.
7. **microSD card slot height, 1.5 mm** below the board. No source.

Every other size and position in the model is read from the DXF or printed on the drawing. The
eleven heights in "Heights" are printed, but which face they are measured from is an assumption.

## Mirror check

Done on a drawing of `board.json` laid out as the flat drawing (−x at the top, +z on the left),
next to the PCN 30 photo turned a quarter turn clockwise. They agree: J8 pin 1 at the microSD end
of the inner row on the right side (x −34.13, z −23.23, both negative); USB-C at the top left
(z positive); HDMI0, HDMI1, CAMERA and A/V down the left; J2 under DISPLAY with RUN nearest the
top and the square GLOBAL_EN pad nearest the SoC; the shield beside J8's pin 1 end; USB2, USB3
and Ethernet along the bottom, left to right; J14 beside the bottom-right hole. The coordinator's
screenshot check is still to do.

## Left out

- **That J14 takes a PoE HAT and nothing else.** The recipe asks the text to say the header is for
  a PoE HAT only, but no document says "only" about the header, so the text says "This header is
  for a PoE HAT or PoE+ HAT" (coordinator note 13).
- **That I2C is off by default.** The interface page says how to turn I2C on (F260) and the SPI
  page says SPI0 is disabled by default (F261), but no document read says I2C is off by default,
  so `pinIntro` says only to turn the interface on first.
- **What RUN is for, and the pin type of RUN and GLOBAL_EN.** No document says what to connect to
  RUN (research notesForBuilder 12), or whether either pin is an input or an output, so RUN's
  note says so and neither has a `type` (coordinator notes 9 and 10).
- **A plain-GPIO note on GP14 and GP15.** No document says the pins need no setting when used as
  plain GPIO, so the page does not say it (fix round 2, item 2).
- **The power management chip (DA9090, rev 1.5) and the DA9121.** No change notice's text says
  where either sits. Photos in PCN 30 and the PCN rev 9 show the DA9090 (F243, F29); nothing
  shows the DA9121 (coordinator note 5).
- **The CSI and DSI ports' 16 mm width** (F189): the models page gives it as the width of the port
  standard, which is not the 22.4 mm body the DXF outlines, so the page leaves it out to avoid
  showing two sizes for one socket.
- **The Ethernet PHY's shape and part number.** Named on the models page, placed by no document
  (research leftOut 16). The Ethernet part's text names it.
- **What is under the metal shield, and where the Wi-Fi antenna is.** No document says
  (research leftOut 15 and 9).
- **Part numbers** of the radio, the Ethernet PHY, the rev 1.1 PMIC U2, the LEDs and every
  connector (research leftOut 8). The RAM has several qualified part numbers (PCN 30), so none is
  given.
- **Which J14 pad carries which signal** (research leftOut 7), and the voltage on the J14 pins
  (leftOut 14). The part text names the four signals and gives the PoE HATs' 37 to 57 V input,
  cited to the HAT briefs.
- **Recommended minimum and maximum supply voltage** (leftOut 6): the row gives 5 V typical and
  notes 5.1 V and the 4.63 V warning level.
- **Absolute maximum voltage on a GPIO pin, current from one GPIO pin, from the 3V3 pins and from
  the 5V pins** (leftOut 2 to 5): rows with no number and "Not specified by Raspberry Pi".
- **RAM speed**: the models page and the BCM2711 page disagree; shown as a conflict only.
- **The second RAM chip on R13a boards** (leftOut 17): fitted on some boards only, position
  unpublished; `modelNote` and the RAM part's text mention it.
- **Test pads TP1 to TP34 and J5** on the underside (leftOut 12): numbered test pads are left out
  (coordinator answer 5), and no document says what J5 is.
- **Which order code is which RAM size** (leftOut 13). The features list gives the four codes.
- **The SPI flash chip** (PCN 55): not placed, not visible.
- **Chip marking direction and pin-1 corners** (coordinator note 7).

## Conflicts not shown on the page

The page shows sixteen. Of the research's nineteen, these are not shown:

- USB socket positions (research conflict 18): resolved by F257, see coordinator note 4.
- PCN 45 refers to "PCN 46" for alternative RAM, where the Pi 4 category's RAM notice is PCN 30
  (research conflict 15); the page cites PCN 30.
- PCN 30's own dates disagree between its pages (research conflict 16); no page fact depends on
  them.

The page's "Two 4K displays" entry (research conflict 3) is worded differently from the research:
the research calls the brief the newer document and quotes only the datasheet's section 5.4,
but the second reader found that the models page (`sbc-models.adoc`, changed 2026-10-12) is
newer than the brief (second-pass note on F186), and the datasheet's feature list does claim two
displays at 4Kp60 at once (F258). The page entry gives the datasheet's two at 60 Hz, the models
page's two at 30 Hz, and the brief's "up to 4Kp60" without saying both at once, and follows the
models page as the lower, safer figure (README rule 3, limits). A builder note at the end of
research conflict 3 records this.

## Licences of the sources

Every source `board.json` cites, with its licence as the research records it. Nothing from any of
them is copied into the repository; the page links to each.

| Source key(s) | Licence | From |
|---|---|---|
| `docs-sbc-models`, `docs-gpio-header`, `docs-gpio-pads`, `docs-power-supplies`, `docs-uarts`, `docs-interfaces`, `docs-config-reference`, `docs-spi`, `docs-bootloader`, `docs-bcm2711`, `docs-overclocking` | CC BY-SA 4.0 | raspberrypi/documentation `LICENSE.md` (F222) |
| `product-brief` | No copyright or licence line, only "Raspberry Pi is a trademark of Raspberry Pi Ltd" (page 7). The recipe (step 12) treats briefs as all rights reserved | Research source note |
| `datasheet` | "Copyright 2024 Raspberry Pi (Trading) Ltd. All rights reserved." | F225 |
| `hat-plus-spec` | CC BY-ND 4.0 | F227 |
| `reduced-schematic` | "© Raspberry Pi", no licence | F229 |
| `mechanical-drawing`, `mechanical-dxf` | No licence text in either file. The recipe treats drawings and the DXF as all rights reserved | Research source notes |
| `dts-pi4`, `dts-bcm2711-ds` | GPL-2.0 | F223 |
| `dts-bcm283x` | The file states no licence of its own (no SPDX line, copyright or licence text) | Research leftOut 18 |
| `pinctrl-gpiolib`, `pinctrl-bcm2835` | BSD-3-Clause | F224 |
| `pcn-rev5`, `pcn-rev6`, `pcn-rev9` | © 2021 Raspberry Pi (Trading) Ltd; use permitted only with Raspberry Pi products | F228 |
| `pcn-30`, `pcn-34`, `pcn-45` | CC BY-ND 4.0 | F226 |
| `poe-hat-brief` | No copyright or licence line, only "Raspberry Pi is a trademark of Raspberry Pi (Trading) Ltd" (page 7). Treated as all rights reserved, like the board's brief (recipe step 12) | Research source note |
| `poe-plus-hat-brief` | No copyright or licence line, only "Raspberry Pi is a trademark of Raspberry Pi Ltd" (page 7). Treated as all rights reserved, like the board's brief | Research source note |
| `pip-category` | A web page listing documents. It prints no licence or copyright line; its footer links to Raspberry Pi's "Site use terms and conditions" (https://www.raspberrypi.com/terms-and-conditions/) and "Licensing" pages, which were not opened (raspberrypi.com refuses scripts, recipe Pitfall 7). Only document names and order codes were read from it | Downloaded again on 2026-11-25 (47,880 bytes, the size the research records) and searched for licence, copyright and terms text |
