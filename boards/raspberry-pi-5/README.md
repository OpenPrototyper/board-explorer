# Raspberry Pi 5: build notes

`board.json` in this folder is the board's data file, written from `research.json` (318 facts, all
confirmed by a second reader on 2026-11-25). The research file was not changed. These notes record where
the geometry came from, how sure each number is, what is an estimate, the licence of every source, and
what was left out.

**Numbering.** Entries in the research file's lists (`conflictsBetweenSources`, `leftOut`,
`notesForBuilder`, `alsoWorthKnowing`) carry no numbers of their own. These notes number them from 1, in
file order: "research leftOut 7" is the seventh entry of `leftOut`. Facts are named by their ids (F1 to
F318).

The page names the board as sold now: revision 1.7 (PCB revision 7), per the coordinator's ruling of
2026-11-25 (research notesForBuilder 19). Every position comes from Raspberry Pi's STEP model, which shows
the revision 1.1 (PCB revision 4) layout (F314, research conflict 5), except the micro-HDMI sockets (the
1:1 drawing) and the J2 and J7 pads (PCN 65 photos). No change notice reports a socket or a large chip
moving, and the Ethernet PHY sits in the same place on revisions 4 and 7 (F43).

## Fix round 3 (2026-11-25)

The reviewer's four findings, and what changed. `board.json` is still written by the build script (the
round-2 copy kept beside it as `build_board.round2.py`); no file was downloaded, no position or shape
moved, and `research.json` was not changed.

| # | Finding | What was done |
|---|---|---|
| 1 | wrong: "smaller holes" are the larger pair | Conflict topic now "The two 3 mm holes"; the Board table row is now "3 mm holes". They are ⌀3.1 against the four ⌀2.7 mounting holes (F273, F274, F278) |
| 2 | polish: "Control Centre" and "`sudo raspi-config`" not in F164's quote | No change to the page: F164's claim names Control Centre and the reviewer found both lines in interfaces.adoc, so the fix is to extend F164's quote, which a builder may not do (coordinator note 13) |
| 3 | polish: GP3 note called WAKE_ON_GPIO "the Pi 4's setting" | Now "The bootloader setting that wakes a halted board when this pin is shorted to ground does not apply to the Pi 5, whose power button wakes it {docs-bootloader}" (F152) |
| 4 | polish: microSD `overhang`, RP1, UART socket style await rulings | No change; still for the coordinator to rule (coordinator notes 1 to 3). The page should not be published before those rulings |

## Fix round 2 (2026-11-25)

The reviewer's eleven findings, and what changed. `board.json` is still written by the build script (the
round-1 copy kept beside it as `build_board.round1.py`); no file was downloaded, no position or shape
moved, and `research.json` was not changed.

| # | Finding | What was done |
|---|---|---|
| 1 | unsupported: board colours | `appearance` is a required field, so the green mask and light print stay; they are now estimate 4, the Board table says so, and "Left out" lists a sourced colour (coordinator note 6). The gold pads are backed by F259 and F270 |
| 2 | polish: "up to 0.13 mm" | Now "Where both give a figure, the drawing and the 3D model differ by 0.12 mm or less" (F276, F221, F211, F212: largest 0.12 mm, CAM/DISP 4.1 against 3.98) |
| 3 | polish: 50 mA row with no note | Kept in the absolute-maximum table, as on the Pi 4 page, with the note "From Raspberry Pi's table of safe current limits for GPIO pins, which gives no figure for one pin {docs-gpio-pads}" (F174). The Pi 4 row's "can be damaged" wording is not in a Pi 5 research quote, so it is not copied |
| 4 | polish: two-sentence UART summary | "A 3-pin socket printed UART for a debug cable, which carries the board's main serial console {docs-uarts} {pcn-22}" |
| 5 | polish: ID_SD and ID_SC uncited | "Also called ID_SD {docs-gpio-header}." and the same for ID_SC (F57) |
| 6 | polish: fragment in the USB current note | "Only with a supply that can give 5 A at 5 V; with any other the board limits them to 600 mA {docs-power-supplies}" (F187) |
| 7 | polish: "this link" pointer sentence | Removed. The research has no `#i2c` source and the validator takes only research keys, so the I2C and SPI step still cites `docs-uarts` (coordinator note 11) |
| 8 | polish: two naming styles in bus signals | I2S bus signals now written like the SPI ones: `I2S0 SCLK`, `I2S0 WS`, `I2S0 SDI0`, `I2S0 SDO0`. The conflict now says the function lists use RP1's datasheet names, and the bus labels the GPIO page's names for SPI, UART and I2C and RP1's for I2S, which the GPIO page calls PCM |
| 9 | polish: stepping, kernel, HAT+ unexplained | `modelNote` "the D0 stepping of the BCM2712, a revision of the chip itself"; watch-out 6 "the log messages of the kernel, the core of Linux"; PCIe body "A HAT+ is a HAT made to Raspberry Pi's HAT+ specification {hat-plus-spec}" (`hat-plus-spec` added to the part's `src`) |
| 10 | polish: no "how sure" column in Parts | Added to every row |
| 11 | polish: PHY placed above the Ethernet socket | Mirror check now puts the PoE header above the Ethernet socket and the turned PHY above the USB 3.0 stack (F43, "between J14 and RP1") |

## Fix round 1 (2026-11-25)

The reviewer's fourteen findings, and what changed. `board.json` is still written by the build script
(`~/.cache/board-explorer-scratch/build/raspberry-pi-5/scripts/build_board.py`, the round-0 copy
kept beside it as `build_board.round0.py`); no new file was
downloaded, no position or shape moved, and `research.json` was not changed.

| # | Finding | What was done |
|---|---|---|
| 1 | wrong: 3V3 notes and the status LED used "standby" for two states | Both 3V3 notes now say: "With `POWER_OFF_ON_HALT=1` set, it goes off when the board shuts down, while the 5V pins stay on {docs-bootloader} {hat-plus-spec}" (F153, F142); `docs-bootloader` added to their `src`. The LED body now says it "changes to red to show that the board is in a low-power state" (F263), so the page no longer uses the word standby. The docs-leds soft-off NOTE is not a research fact, so it is not on the page (coordinator note 11) |
| 2 | unsupported: fan socket plug advice | Removed. The body now says no document shows which end is pin 1, "so this page does not mark the pins". Research alsoWorthKnowing 18 is not a fact, so it is listed under "Left out" (coordinator note 11) |
| 3 | unsupported: J7 "check with a meter" | Removed: "Raspberry Pi does not say which pad carries the signal, so this page does not mark them." |
| 4 | polish: PHY height shown as the MXL86110's | Height fact now "0.88 mm, the revision 1.1 chip in the 3D model"; a body sentence and `modelNote` say the chip is drawn at the revision 1.1 chip's size. Listed as estimate 3 |
| 5 | polish: drive rows read as permitted loads | The four rows (F183, F184) carry the note "Not a safe load: Raspberry Pi's safe current table gives no figure for one pin, and 50 mA for all pins together {docs-gpio-pads}" (F174); `docs-gpio-pads` added to their `src` |
| 6 | polish: 4.63 V without its tolerance | Now "below 4.63 V ±5 %" (F190) |
| 7 | polish: short press shuts down, not in F257's quote | Removed from the power button text and listed under "Left out", the same rule as F263's microSD flash (coordinator note 11) |
| 8 | polish: UART height "given" by the side view | Conflict now: "The drawing's side view labels none of its heights: its 4.4 mm, which lines up with the UART socket, is 4.33 mm in the model" (F221) |
| 9 | polish: sentences leaning on the next sentence's citation | All five named sentences now end with their citation (F4, F5, F8 to F11, then F228, F15 and F17 for the summary; F118 to F125; F177, F178; F227; F191). The same was done for every other factual sentence that had none (watch-outs 1, 2, 4 and 5, limit notes, UART, RTC battery, camera, Ethernet and PHY text, conflict 4, `modelNote`). Sentences left without one only say what the page does or that no source says something |
| 10 | polish: two names for two things | "Micro-HDMI port" everywhere on the page (`modelNote` said sockets); "RTC battery socket" everywhere (pin intro, features and the J2 text said BAT socket). BAT stays as the printed label in the part summary and on the drawing |
| 11 | polish: I2C and SPI steps cited to the #uarts anchor | The validator allows only research source keys, and the research cites F164 to `docs-uarts`, so a sentence was added: "The steps are in the SPI and I2C sections of the configuration page, above the UART section this link opens {docs-uarts}" (coordinator note 11) |
| 12 | polish: terms not explained | I2S ("a bus for digital audio", pin intro), MIPI ("the usual link between a processor and a camera or display", features and both CAM/DISP parts), JST-SH ("one of a family of small connectors for thin wires", UART, fan and RTC battery socket parts), M.2 HAT and NVMe SSD ("a fast solid-state drive on a small M.2 card", PCIe summary; features say "an add-on board for a solid-state drive") |
| 13 | polish: two-sentence warnings | All five are one sentence: GP2 and GP3 "A fixed 1.8 kΩ pull-up resistor on the board connects this pin to 3.3 V, and software cannot change it" (F60, F62, F137); GP0 and GP1 "Reserved for the ID memory chip on a HAT, so connect nothing else to it" (F139); RTC battery +3.3V "Never use a lithium-ion cell here, as Raspberry Pi's documentation warns" (F252) |
| 14 | polish: microSD `overhang` and board colour | No change; still for the coordinator to rule (coordinator notes 2 and 6) |

Coordinates are millimetres from the centre of the board outline, seen from above: `x` along the 40-pin
header (microSD and power-button end negative, USB and Ethernet end positive), `z` across it (USB-C and
micro-HDMI edge positive, 40-pin header edge negative). Shapes stand on the top face, except the microSD
card slot, which hangs under the bottom face; `h` is the height of the body above (or below) that face.

## For the coordinator

1. **The UART socket J16 is a `jst` part with no pins, not a header. Please rule.** Raspberry Pi's debug
   connector specification contradicts itself on which footprint has the 3, 2, 1 numbering (F315,
   research conflict 16), so no source places pin 1. README section 4's settled rule (a connector whose
   pin 1 no source places is a `jst` part) applies, as research notesForBuilder 9 and 25 say. The part's
   text names 1 RX, 2 GND, 3 TX and says the page does not mark them; the page shows the conflict. If you
   accept the figure's panel titles over the text (F245 with F247), the header would be: `id` `j16`, style
   `socket`, axis `x`, origin (−9.0, 23.175) (STEP contact OBJ3420), pitch 1.0, step −1, pins RX (pin 1),
   GND, TX (OBJ3418 at x −10.0, OBJ3416 at x −11.0).
2. **The microSD card slot has no `overhang`, against recipe step 15. Please confirm.** In the STEP the
   slot (OBJ8536, bottom face) ends 2.25 mm inside the −x edge and no card is modelled (F229, research
   notesForBuilder 7); `check_step.py` (below) found no bottom-face solid past any edge. Marking it
   `overhang` would say something the file does not show. The Pi 4 pilot drew the DXF's card area past the
   edge; no Pi 5 file has a card area.
3. **RP1 is not drawn. Please rule.** No document's text places it: the docs give RP1 as about 12 × 12 mm
   (F25), the STEP has exactly one 12 × 12 mm chip (F203), and "RP1-C0" appears only as a photo marking
   (F204). The recipe's note after the Pi 4 pilot leaves out a chip whose name only a photo marking gives.
   The text names RP1 where it matters (pin intro, Ethernet PHY, USB ports). If size plus marking is
   enough, add: `chip` at (16.0, −7.1), 12.0 × 12.0, `h` 1.23 (STEP OBJ4366), sources `docs-rp1` (in
   `research.json`, not yet in `board.json`) and `step-model`.
4. **Board thickness is 1.28 mm, from the STEP, not the 1.6 mm estimate.** README section 4's settled rule
   gives 1.6 mm only when no source states a thickness; the maker's STEP board solid is 1.276 mm thick
   (F277), and every height on the page is measured from that model's top face (research notesForBuilder
   6). Say if you prefer 1.6 mm.
5. **`modelNote` says the positions show the revision 1.1 (PCB revision 4) layout.** Your ruling of
   2026-11-25 said "revision 1.0"; the research's correction round found the STEP has revision 4's parts
   above the PMIC (F49, F314, research conflict 5) and asks you to confirm the change.
6. **The board colour is not in the research file.** `appearance.mask` green `#1F6B3A` and silk
   `#E9EDF5` were read by me from the PCN 22 page 5 board photo (downloaded today, see "Files read");
   gold pads `#D4AF37` match the "gold rings" and "gold pads" of F259 and F270. A second reader should
   confirm the green, or the researcher add a fact for it. Fix round 2 (finding 1) found the same; the
   format requires `appearance`, so the colours stay and are listed as estimate 4 and under "Left out".
7. **Turns of top-entry sockets and flat-cable connectors have no source.** The three JST-SH sockets are
   top-entry (F240, F247, F255) and the `jst` builder draws a side opening; no `rot` says "from above". I
   turned each so the drawn opening is a long face, on the side where the STEP puts the contacts: UART
   and BAT `rot` 270 (contacts on the −z side), fan `rot` 0 (contacts on the +x side). The CAM/DISP
   connectors are `rot` 0 like the Pi 4 pilot's, because an FPC's slot runs along its long side and no
   source says which long side carries the latch; the PCIe connector is `rot` 180, the tool's `asSocket`
   (it faces the −x edge). The 3D builder may draw any of these openings on the wrong side.
8. **J2 and J7 are parts with two `pad` shapes each, no pins** (coordinator ruling 2026-11-25, research
   notesForBuilder 1 and 24), which supersedes answers 1 and 5 (a `holes` header for J2, an `smt-pad`
   header for a documented output pad). The J7 text no longer gives meter advice (fix round 1, finding 3):
   it says Raspberry Pi does not say which pad carries the signal, so the page does not mark them.
9. **The BAT socket J5 is a 2-pin `socket` header.** Raspberry Pi's photo labels its contacts +3.3V
   (nearer USB-C) and GND (nearer HDMI0) (F251), so polarity is placed; no source numbers them, so they are
   numbered in reading order on that photo (README section 4, research notesForBuilder 10), and the pin
   intro says so.
10. Six watch-outs is the cap, so these recipe items sit elsewhere: PCIe 5 V at 500 mA per pin (drive
    table, PCIe part), 1 W to 1.4 W when off (power button part), camera cable and powering down first
    (CAM/DISP parts), drive strength is not a current limit (`driveNote`), 3.3 V off after shutdown with
    `POWER_OFF_ON_HALT=1` (3V3 pin notes), PoE header between Ethernet and CAM/DISP (PoE part), no A/V jack (not stated: the page draws
    none and the features list none; composite video is on the J7 part).
11. **Fix round 1 asked for research changes a builder may not make.** The task says not to change the
    research file's facts, so these are for the researcher; each would let a sentence come back:
    - F257's quote extended with power-button.adoc's "you can initiate a clean shutdown by briefly pressing
      the power button. A window will appear asking whether you want to shutdown, reboot, or logout. Select
      an option or press the power button again" (and the Lite case, one press). The power button part could
      then say a short press opens the shutdown menu on the desktop and a second press shuts down.
    - A fact for the led_blink_warnings.adoc NOTE that the soft-off state stops the CPU "but the power rails
      remain active", and one for research alsoWorthKnowing 10 (WARM-STANDBY, "all rails on, the default
      after sudo halt"). The 3V3 notes could then say the pins stay powered after an ordinary shutdown.
    - Research alsoWorthKnowing 18 (Active Cooler brief: "Take care to ensure the cable's connector is the
      correct way round when inserting it") promoted to a fact. The fan socket text could then repeat it.
    - A source keyed to `configuration.html#i2c` (interfaces.adoc declares `[[spi]]` on line 98 and `[[i2c]]`
      on line 121) with F164 moved to it. Fix round 2 (finding 7) removed the pointer sentence; with
      such a source the I2C and SPI step could cite it and the link would open the right section.
12. **The Ethernet PHY is drawn at the revision 1.1 chip's size** (fix round 1, finding 4). The STEP shows
    revision 4, which carried the BCM54213 (F39, F314); no source gives the MXL86110's size or height. The
    page says so in the PHY part and `modelNote`, and Estimates lists it.
13. **F164's quote should be extended by the researcher** (fix round 3, finding 2). The pin intro says
    "Turn I2C or SPI on in Control Centre or in `sudo raspi-config` under Interface Options"; F164's claim
    says this, but its quote holds only the two `3 Interface Options` menu lines. The reviewer found "go to
    *Preferences > Control Centre*" and "Open the Terminal and run `sudo raspi-config`" in both the
    `[[spi]]` and `[[i2c]]` sections of interfaces.adoc. Please have those lines added to F164's quote; if
    that is refused, the sentence should be cut to the menu path alone.

## Files read for the model

Downloaded on 2026-11-25 into new empty folders under the scratch directory, each with a generic
User-Agent. None is copied into this repository; only numbers were written down.

| File | Link | What was read | Licence |
|---|---|---|---|
| STEP zip `RP-010083-CA-1-rpi-5 3D STEP - No Graphics small file.zip` (13,270,704 bytes, SHA-256 `6841637b…f06f`), listed before extraction (2 entries); `rpi-5b_no_graphics.step` (77,627,469 bytes, SHA-256 `78164070…fb44`) and `LICENSE.txt` extracted into their own empty folder | https://pip.raspberrypi.com/documents/RP-010083-CA | Every part box, header pin and contact, heights, board size and thickness | MIT, "Copyright (c) 2026 Raspberry Pi Ltd" (`LICENSE.txt`, F280). The licence also says the model is for guidance only and may not reflect the current version |
| Mechanical drawing `RP-008347-DS-1-raspberry-pi-5-mechanical-drawing.pdf` (174,949 bytes, SHA-256 `5dd680d6…d7f2`) | https://pip.raspberrypi.com/documents/RP-008347-DS | Micro-HDMI outlines (vector path 24) and the board edges, to check the research's F220 readings | No licence or copyright text (F297). The recipe treats drawings as all rights reserved. Read, not copied |
| PCN 22 `RP-006041-PC-2-PCN Raspberry Pi 5B Rev 4.pdf` (4,227,515 bytes, SHA-256 `ed99cb72…fb62`), page 5 "New Part" photo | https://pip.raspberrypi.com/documents/RP-006041-PC | Board colour (coordinator note 6); mirror check | CC BY-ND 4.0 (F286). Looked at only |

All three match the sizes and SHA-256 prefixes the research records. The J2 and J7 positions come from
the research's own photo readings (F303 to F305, PCN 65); PCN 65 (51 MB) was not downloaded again.

## How positions were measured

All commands run from the repository root; `<scratch>` is
`~/.cache/board-explorer-scratch/build/raspberry-pi-5`.

**1. The STEP model.**

```
uv run --python 3.11 --with cadquery-ocp==7.7.2 python3 -I tools/positions/step.py \
  <scratch>/downloads/2/rpi-5b_no_graphics.step --top left
```

`--top left` is the recipe's choice: the STEP frame has its origin at the bottom-left corner with the
40-pin header along the top edge and the microSD end on the left, and the microSD end becomes the top of
the flat drawing. The output (2,688 parts) is byte-identical to the research's runs (SHA-256
`adb7c958…a0c0`). It prints size 85.0 × 56.0, `"holes": []` and one warning, read: "board: solid
'OBJ8572', 1.276 thick; its box is taken as the outline's box". That is the board (F277), not the file's
extents (x −0.45 to 88.05, y −1.2 to 56, F279). Recipe anchors met exactly: 40-pin body OBJ3742 at
(−10.0, −24.5); USB-C OBJ5144 at (−31.3, 25.54), 8.94 × 7.32.

A check script on that output found: exactly 40 header pin solids (0.64 × 0.64 mm, tips 8.57 mm), in two
rows at z −23.23 and −25.77, x −34.13 to 14.13, none off the 2.54 mm grid; and the only solids past the
board's edges are the two USB stacks, the Ethernet socket (and its contacts), the USB-C socket and the
power button's plunger. No bottom-face solid passes an edge.

**2. Holes, micro-HDMI sockets and the power button, through the table tool.** Readings typed in the
STEP and drawing frame (millimetres from the board's lower-left corner, y up):

| ref | x | y | w | h | From |
|---|---|---|---|---|---|
| H1-2.7 to H4-2.7 | 3.5 / 61.5 | 3.5 / 52.5 | 2.7 | 2.7 | Drawing ⌀2.7, 3.5 mm in, 58 × 49 apart (F273); STEP board faces (F278) |
| H5-3.1 | 3.5 | 9.5 | 3.1 | 3.1 | Drawing "Ø3", 6 mm above the bottom-left hole (F274); STEP ⌀3.1 (F278) |
| H6-3.1 | 61.5 | 46.5 | 3.1 | 3.1 | Same, 6 mm below the top-right hole |
| HDMI0-body | 25.785 | 3.005 | 6.49 | 7.69 | Drawing, x 22.54 to 29.03, y −0.84 to 6.85 (F220) |
| HDMI1-body | 39.175 | 3.005 | 6.53 | 7.69 | Drawing, x 35.91 to 42.44, same y (F220) |
| PSW-body-and-plunger | 1.25 | 18.4 | 3.4 | 4.1 | STEP body 2.6 × 4.1 at (1.65, 18.4) and plunger to x −0.45 (F261), as one box |

```
python3 -I tools/positions/table.py <scratch>/notes/file-frame.csv --board 85 56 --top left
```

No warnings. Holes (−39.0, ±24.5) and (19.0, ±24.5), ⌀2.7; (−39.0, 18.5) and (19.0, −18.5), ⌀3.1.
HDMI0 (−16.715, 24.995) and HDMI1 (−3.325, 24.995), `asSocket` rot 90; power button (−41.25, 9.6), 3.4 ×
4.1, `asSocket` rot 180. This frame is the same as step.py's (the board box 0..85 × 0..56): the hole and
USB-C positions agree with the STEP.

The micro-HDMI readings were checked on the downloaded drawing: path 24 has the verticals at 197.58,
215.98, 235.48 and 253.98 pt and the horizontals at 274.41, 296.21 and 298.61 pt, as F220 says. The scale
is 1:1 (the hole crosshairs are 164.41 pt apart, 58.00 mm at 0.35278 mm/pt, F275). The drawn board edges
are at x 133.68 pt and y 293.91 pt; the research took them from the hole crosshair (143.61, 283.92 pt)
less 3.5 mm, which gives 133.69 and 293.84 pt, so the drawn edges move the sockets by 0.025 mm at most.
The page uses F220's confirmed readings. Each socket is drawn as its body outline, which passes the
bottom edge by 0.84 mm; the narrower front lip, to 1.68 mm past the edge, is not included.

**3. The J2 and J7 pads, through the table tool**, from the research's measurements on the PCN 65 Table 1
photos (F303, F304; unchanged on revision 7, F305): the photo frame is x mm right from the USB-C and HDMI
edge, y mm down from the power-button end, with the two 3.1 mm holes as check rows.

| ref | x | y | w | h |
|---|---|---|---|---|
| J2-square | 1.50 | 17.92 | 1.7 | 1.7 |
| J2-round | 1.49 | 20.46 | 1.7 | 1.7 |
| J7-round | 1.72 | 44.99 | 1.7 | 1.7 |
| J7-square | 4.26 | 45.00 | 1.7 | 1.7 |
| CHECK-H5-3.1 | 9.5 | 3.5 | 3.1 | 3.1 |
| CHECK-H6-3.1 | 46.5 | 61.5 | 3.1 | 3.1 |

```
python3 -I tools/positions/table.py <scratch>/notes/photo-frame.csv --board 56 85 --top up --y down
```

No warnings. J2 at (−24.58, 26.5) square and (−22.04, 26.51) round; J7 at (2.49, 26.28) round and (2.5,
23.74) square. The check rows print (−39.0, 18.5) and (19.0, −18.5), where the STEP frame puts those
holes. The positions are measured from PCN 65 Table 1 photos, perspective corrected on the four mounting
holes (F303); the pads are flat on the board, so the correction holds for them.

**4. Cross-check.** A script compared `board.json` with the outputs of steps 1 to 3: all 42 pin positions
the site computes from the header origins land on their STEP pin or contact solid to 0.000 mm; every shape
matches its tool box in centre, size after turning and face (the Ethernet PHY excepted, see Parts); every
part that opens toward an edge (USB-C, micro-HDMI, Ethernet, USB, PCIe, microSD card slot, power button)
has the tool's `asSocket` turn, while the three top-entry JST sockets and the CAM/DISP connectors do not
(coordinator note 7); the six holes match.

## Headers

| Header | Axis | Origin (x, z) | Step | Rows | Style | From |
|---|---|---|---|---|---|---|
| `j8`, 40 pins | x | −34.13, −23.23 | +1 | 2, `rowPitch` 2.54, `rowStep` −1, `zigzag` | `male-up` | STEP pin solids (step 1): pin 1 OBJ3782 on the inner row at the microSD end; pin 2 OBJ3822 across it on the edge row, so `rowStep` −1 (F102). The drawing's square pad is the same position (F54), and the docs put pin 1 lower left with the header at the top (F53) |
| `j5`, 2 pins | x | −24.0, 22.375 | +1 | 1, pitch 1.0 | `socket` | STEP contacts OBJ1752 (x −24.0) and OBJ1754 (x −23.0) (F255). Each contact solid is 0.2 × 2.95 mm and includes its solder tail; its centre is inside the housing (z 21.8 to 24.7). Pin 1 is the contact the docs photo labels +3.3V, nearer USB-C (F251) |

J8 pin names are the GPIO page's (F58 to F97), checked by the build script against pinctrl's
`hdr_gpios[]` and power and ground map (F98, F99): no difference. `functions` are RP1 Table 4 (F106 to
F133), taken from the research values, blanks dropped, and checked against each quote's order. J8 has no
`printed` labels: the board prints only "J8" beside the header (F105).

Fan socket J17, PoE header J14, UART socket J16 and the J2 and J7 pads are parts, not headers (coordinator
notes 1 and 8, research notesForBuilder 11 and 12).

## Board

| Value | Data | From | How sure |
|---|---|---|---|
| Length × width | 85 × 56 mm | STEP board solid (F277), drawing (F30), models page (F29) | Printed |
| Thickness | 1.28 mm | STEP board solid, 1.276 mm (F277) | From the 3D model (coordinator note 4) |
| Corner radius | 3.0 mm | STEP corner arcs (F278); the drawing prints none (research leftOut 8) | From the 3D model |
| Mounting holes | ⌀2.7 at (−39.0, ±24.5) and (19.0, ±24.5) | Step 2 (F273, F278) | Printed |
| 3 mm holes | ⌀3.1 at (−39.0, 18.5) and (19.0, −18.5) | Step 2 (F274, F278); the drawing says ø3, shown as a conflict | From the 3D model |
| Colours | green mask `#1F6B3A`, light print `#E9EDF5`, gold pads `#D4AF37` | PCN 22 page 5 photo, looked at by me (coordinator note 6); gold also F259, F270; values from README section 4's list | **Estimate** for the green mask and light print (estimate 4, no research fact); gold backed by F259, F270 |

Four more holes in the STEP board solid (two 0.65 mm under the USB-C socket, two 3.3 mm under the Ethernet
socket) are fixing holes for those parts and are not drawn (F313, research notesForBuilder 3). The page
does not say what the two 3.1 mm holes are for (research notesForBuilder 3).

## Parts

Centres are (x, z). Sizes are w along x and d along z before turning, h up (down for the microSD card
slot). STEP solids have no names (F49); names come from the source named in the last column (recipe step
14).

| Part id | Designator | Tool box | Centre | w × d × h | Shape, rot | Height from | Named by | How sure |
|---|---|---|---|---|---|---|---|---|
| `soc` | (none given) | STEP OBJ1938 (package), OBJ1936 (lid) | −9.35, 5.25 | 17.0 × 17.0 × 2.35 | `chip-lid` | STEP lid top 2.348 | PCN 22 red box on the lidded chip's D0 marking (F200), F201 | From the 3D model, measured |
| `ram` | (none given) | STEP OBJ12 | −9.35, −11.2 | 14.5 × 10.0 × 1.03 | `chip` | STEP | PCN 46 Figure 1 red box (F46), F202 | From the 3D model, measured |
| `ethernet-phy` | (none given) | STEP OBJ3654 | 21.5, 4.5 | 6.0 × 6.0 × 0.88 | `chip` | STEP, the revision 1.1 chip (**stand-in**, estimate 3) | PCN 65 red box on the rev 7 chip (F43), F205 | Position from the 3D model; size and height a stand-in (estimate 3) |
| `pmic` | (none given) | STEP OBJ1828 | −31.3, 12.8 | 5.0 × 5.0 × 0.58 | `chip` | STEP | PCN 22 "the Dialog PMIC" and its photos (F36, F37), F207 | From the 3D model, measured |
| `shield` | (none given) | STEP OBJ3958 | −30.2, −14.7 | 10.8 × 13.0 × 1.73 | `can` | STEP | Photos (F208) | From the 3D model, measured |
| `usb-c` | J1 | STEP OBJ5144 | −31.3, 25.54 | 7.32 × 8.94 × 3.29 | `usb-c`, 90, overhang | STEP | F210, silk J1 (F310) | From the 3D model, measured |
| `hdmi0` | (silk HDMI0) | table HDMI0-body | −16.715, 24.995 | 7.69 × 6.49 × 3.4 | `hdmi-micro`, 90, overhang | **Estimate** (see Heights) | F217, F219, F220 | Position from the 1:1 drawing; height an estimate (estimate 1) |
| `hdmi1` | (silk HDMI1) | table HDMI1-body | −3.325, 24.995 | 7.69 × 6.53 × 3.4 | `hdmi-micro`, 90, overhang | **Estimate** (see Heights) | F217, F219, F220 | Position from the 1:1 drawing; height an estimate (estimate 1) |
| `uart-socket` | J16 | STEP OBJ3412 | −10.0, 24.05 | 2.9 × 5.0 × 4.33 | `jst`, 270 | STEP | F242, F247, silk UART and J16 (F248, F307) | From the 3D model, measured |
| `bat-socket` | J5 | STEP OBJ1748 | −23.5, 23.25 | 2.9 × 4.0 × 4.33 | `jst`, 270 | STEP | F249, F250, F255 | From the 3D model, measured |
| `fan-socket` | J17 | STEP OBJ1912 | 24.25, −24.0 | 2.9 × 6.0 × 4.33 | `jst`, 0 | STEP | F214, F240, silk FAN and J17 (F306) | From the 3D model, measured |
| `poe-header` | J14 | STEP OBJ3832 (body), OBJ3836 to OBJ3842 (pins) | 19.0, 18.5 | 5.08 × 5.08 × 8.57 | `box` | STEP pin tips | F230, F233, F234, photo J14 (F43) | From the 3D model, measured |
| `pcie` | J20 | STEP OBJ5010 | −39.895, −1.995 | 3.0 × 13.7 × 3.98 | `fpc`, 180 | STEP | F224, F226, silk J20 PCIe (F310) | From the 3D model, measured |
| `cam-disp-1` | J4 | STEP OBJ3640 | 6.105, 19.505 | 3.0 × 16.7 × 3.98 | `fpc`, 0 | STEP | F223, F224 | From the 3D model, measured |
| `cam-disp-0` | J3 | STEP OBJ3532 | 12.305, 19.505 | 3.0 × 16.7 × 3.98 | `fpc`, 0 | STEP | F223, F224 | From the 3D model, measured |
| `ethernet` | J10 | STEP OBJ4358 | 34.75, 17.75 | 21.6 × 15.93 × 13.33 | `rj45`, 0, overhang | STEP | F211, silk J10 (F309) | From the 3D model, measured |
| `usb3` | J12 | STEP OBJ3726 | 36.735, −1.0 | 17.53 × 14.5 × 16.22 | `usb-a-stack`, 0, overhang | STEP | F212, F308 | From the 3D model, measured |
| `usb2` | J11 | STEP OBJ3734 | 36.555, −19.0 | 17.45 × 14.5 × 16.055 | `usb-a-stack`, 0, overhang | STEP | F212, F214, F308 | From the 3D model, measured |
| `microsd` | (none given) | STEP OBJ8536, bottom | −34.55, −0.085 | 11.4 × 11.95 × 1.42 below the bottom face | `microsd`, 180, bottom | STEP (1.306 to 2.726 below the top face) | F228, F229 | From the 3D model, measured |
| `power-button` | (silk PSW) | table PSW-body-and-plunger (STEP OBJ4924 and OBJ4922) | −41.25, 9.6 | 3.4 × 4.1 × 3.33 | `button-side`, 180, overhang | STEP body top | F256, F261, F266 | From the 3D model, measured |
| `status-led` | (silk STAT) | STEP OBJ5148 | −41.6, 14.7 | 1.48 × 3.2 × 1.03 | `led` | STEP | F262, F265, F266 | From the 3D model, measured |
| `power-button-pads` | J2 | table J2-square, J2-round | −24.58, 26.5 and −22.04, 26.51 | 1.7 × 1.7 each | `pad` × 2 | flat | F258, F259, F303 | Measured from a photo (estimate 2) |
| `composite-pads` | J7 | table J7-round, J7-square | 2.49, 26.28 and 2.5, 23.74 | 1.7 × 1.7 each | `pad` × 2 | flat | F267, F270, F304 | Measured from a photo (estimate 2) |

Notes on the table:

- **Placement origin or body.** A STEP solid's box is the body itself, not a placement origin, so each
  centre above is the body's centre (README section 4, settled rule on part positions).
- **Ethernet PHY.** The chip is fitted turned 45 degrees (F205); the tool's 8.485 mm box is the turned
  6 mm square's extent (8.485 / √2 = 6.0). Per coordinator answer 4 it is drawn square to the board at the
  same centre, 6.0 × 6.0. The part text says it is turned. It is the one shape whose size differs from its
  tool box. The STEP chip is the revision 1.1 board's (BCM54213, F39, F314); the page names the revision 1.7
  MXL86110, whose size and height no source gives, so the size and the 0.88 mm height are the earlier chip's,
  and the part's height fact and a body sentence say so (estimate 3).
- **SoC height.** The chip-lid shape is the 17 × 17 mm package (OBJ1938) with the lid's top, 2.348 mm above
  the board (OBJ1936), as `h`.
- **PoE header height.** The block is 2.57 mm tall and its pins reach 8.57 mm (F234); the `box` is drawn
  to the pin tips, as the Pi 4 pilot drew J14 to the header height.
- **Power button.** The box joins the STEP body and the plunger, which passes the −x edge by 0.45 mm
  (F261, F279), so it is `overhang`; the `button-side` builder draws its cap at the box's +x end, which
  `rot` 180 turns to the edge. OBJ4926 (2.55 × 4.5 mm at the same centre, from 0.42 mm below the top
  face) is part of the same button and is not drawn separately.
- **Chip markings are not oriented.** The SoC, RAM, PHY and PMIC have no `rot`: no document gives which way
  their text runs or where their pin-1 mark is.
- **Not drawn, though the STEP has them:** RP1 (coordinator note 3), the four 1.96 × 1.3 mm parts and the
  small parts above the PMIC (F49, F314), and the rest of the 2,688 solids: none is named by a document.

The one `box` shape: `poe-header` uses the `box` shape because the shape library (design 18.6) has no
shape for a block of bare upright header pins, and the coordinator ruled that the PoE header is a part
drawn with `box` (recipe, "After the Pi 4 pilot"). Its height here is from the STEP, not an estimate
(research notesForBuilder 12).

## Heights

Every height comes from the STEP model, measured from the board's top face as `step.py` prints it (the
board solid is z 0.03 to 1.306, F277), except the micro-HDMI sockets, which are not in the model (F218).
Their 3.4 mm is the drawing side view's unlabelled "3.4", which lines up with HDMI0 by position only
(F221); HDMI1 is given the same value. Both are estimates, and `modelNote` says so.

## Estimates

1. **Micro-HDMI socket heights, 3.4 mm (HDMI0 and HDMI1).** No source names a height for either socket;
   the value is the drawing side view's "3.4", assigned to HDMI0 by position (F221, research leftOut 17),
   and copied to HDMI1.
2. **J2 and J7 pad size, 1.7 mm across.** Measured on the PCN 65 photo ("pads about 1.7 mm across", F303,
   F304); approximate, as any reading from a photo is.
3. **Ethernet PHY size and height, 6.0 × 6.0 × 0.88 mm, a stand-in.** These are the STEP model's chip, which
   is the revision 1.1 board's BCM54213 (F205, F39, F314). The page names the revision 1.7 MXL86110, which
   sits in the same place turned the same way (F43); no source gives its size or height.

4. **Board colours, green mask `#1F6B3A` and light print `#E9EDF5`.** No research fact gives the board's
   colour; I read them off the PCN 22 page 5 photo. The format needs a colour, so they stay, labelled
   here (fix round 2, finding 1; coordinator note 6). The gold pads `#D4AF37` are backed by F259 and F270.

Nothing else on the page is an estimate. Positions of pins are all from the STEP. The J2 and J7 pad
positions are measured from photos, perspective corrected (step 3).

## Mirror check

Done on a drawing of `board.json` laid out as the flat drawing (−x at the top, +z on the left), next to
the PCN 22 page 5 photo turned a quarter turn clockwise. They agree: J8 pin 1 at the microSD end of the
inner row on the right side (x −34.13, z −23.23, both negative, as recipe step 16 asks); USB-C at the top
left (z positive); PCIe, power button and status LED along the top; down the left edge USB-C, BAT with the
J2 pads between it and the edge (square pad toward USB-C), HDMI0, UART, HDMI1, the VID pads, CAM/DISP 1,
CAM/DISP 0; the PoE header above the Ethernet socket, and the turned PHY above the USB 3.0 stack; Ethernet, USB 3.0 and USB 2.0
along the bottom, left to right; the fan socket between the header and the USB 2.0 stack. The
coordinator's screenshot check is still to do.

## Left out

- **The UART socket's pins** (coordinator note 1, research conflict 16): a `jst` part, not a header.
- **The fan socket's pins** (research leftOut 10, notesForBuilder 11): no document shows which end is
  pin 1, so it is a `jst` part whose text names the four signals.
- **The PoE header's pin order and signals** (research leftOut 13): no Pi 5 schematic is published.
- **The signals on the J2 and J7 pads** (research leftOut 11 and 12): no document names or numbers them.
- **RP1 as a drawn part** (coordinator note 3).
- **Absolute maximum voltages, current from one GPIO pin, from the 3V3 pins and from the 5V pins, and a
  supply voltage range** (research leftOut 1 to 5): rows with no number and "Not specified by Raspberry
  Pi".
- **The default pull of each GPIO pin** (research leftOut 6): RP1's datasheet says "varies".
- **Part numbers** of the radio, the PMIC (only "Dialog PMIC" in text), the RAM, the MagJack, every
  connector, the LED and the button (research leftOut 9). The PHY's MXL86110 is given because PCN 65's
  text names it; photo markings such as DA9091 and BCM54213PE are not (research alsoWorthKnowing 4).
- **Where the RTC, the SPI flash chip, the Wi-Fi and Bluetooth antenna are, and what is under the metal
  shield** (research leftOut 14 to 16).
- **The second RAM chip on revision 1.7 boards** (research leftOut 18): fitted on some boards only, its
  position given only by a red rectangle in a photo; the RAM part's text mentions it.
- **Which order code is which memory size** (research leftOut 19), and **measured currents** other than
  the 800 mA typical figure (research leftOut 20).
- **The micro-HDMI sockets' front lip** (step 2): the body outline is drawn.
- **That the status LED flashes off during microSD activity.** F263's claim says so, but its quote does not
  contain that sentence, so the page leaves it out.
- **That a short press of the power button starts a clean shutdown** (fix round 1, finding 7). F257's claim
  says so, but its quote does not; the reviewer confirmed power-button.adoc says it, with a menu on the
  desktop first (coordinator note 11).
- **That the 3V3 pins stay powered after an ordinary shutdown** (fix round 1, finding 1). Only research
  alsoWorthKnowing 10 and a docs-leds NOTE say so, neither a fact; the page says only when they go off
  (coordinator note 11).
- **Checking the fan plug's way round** (fix round 1, finding 2): only research alsoWorthKnowing 18 says
  it, and the "check a plug's wiring" advice had no source.
- **Which J7 pad is ground, or meter advice for it** (fix round 1, finding 3): no source says either.
- **A sourced board colour** (fix round 2, finding 1): no research fact gives the green mask or the
  white print. `appearance` is a required field, so the values stay as estimate 4.
- **The pin intro's pointer to the SPI and I2C sections** (fix round 2, finding 7): removed; the link still
  opens the configuration page at its UART section, until a `configuration.html#i2c` source exists
  (coordinator note 11).
- **The fixing holes inside the USB-C and Ethernet footprints** (F313): not mounting holes.
- **What the two 3.1 mm holes are for** (research notesForBuilder 3).
- Research alsoWorthKnowing items with no place on the page: list prices, PCN 65's empty headings, PCN 22's
  typo, the CM5 debug connector part number, the Bluetooth driver binding, RP1's ADC, the fan schedule,
  PCIe cable rules, power states, USB-PD renegotiation, Active Cooler care, `i2c_vc`, SPI4 and SPI7, the
  power-on pulls pointer, flashrom, firmware dates, and the "J2 jumper" wording.

## Conflicts not shown on the page

The page shows fifteen of the research's sixteen. Not shown: research conflict 5, which revision the
geometry files show; the research says no source now disagrees, and `modelNote` states the result
(coordinator note 5).

## Licences of the sources

Every source `board.json` cites, with its licence as the research records it. Nothing from any of them is
copied into the repository; the page links to each.

| Source key(s) | Licence | From |
|---|---|---|
| `docs-sbc-models`, `docs-gpio-header`, `docs-gpio-pads`, `docs-power-supplies`, `docs-uarts`, `docs-spi`, `docs-fan`, `docs-rtc`, `docs-power-button`, `docs-pcie`, `docs-bootloader`, `docs-boot-gpio`, `docs-leds`, `docs-video`, `docs-camera`, `docs-bcm2712`, `docs-revision-codes` | CC BY-SA 4.0, images included | F281 |
| `product-brief` | No copyright or licence line, only a trademark line; the recipe (step 12) treats briefs as all rights reserved | F296 |
| `active-cooler-brief`, `poe-plus-hat-brief` | No licence line, only a trademark line; treated as all rights reserved, like the board's brief | F299; research source note |
| `mechanical-drawing` | No licence or copyright text; the recipe treats drawings as all rights reserved | F297 |
| `step-model` | MIT, Copyright (c) 2026 Raspberry Pi Ltd | F280 |
| `debug-connector` | No licence statement; its pages carry "RP-003139-SP - 4 Raspberry Pi Trading LTD" | F298 |
| `rp1-datasheet` | CC BY-ND 4.0, with portions copyright Synopsys | F291, F295 |
| `cm5-datasheet`, `hat-plus-spec`, `pcie-connector` | CC BY-ND 4.0 | F294, F292, F293 |
| `pcn-22`, `pcn-44`, `pcn-46`, `pcn-53`, `pcn-65` | CC BY-ND 4.0 | F286 to F290 |
| `dts-pi5` | GPL-2.0 OR MIT | F283 |
| `dts-bcm2712-rpi` | GPL-2.0 | F284 |
| `dts-rp1` | States no licence of its own | F285 |
| `pinctrl-gpiolib`, `pinctrl-rp1` | BSD-3-Clause | F282 |
| `pip-category` | A web page listing documents; the research records no licence for it. Only order codes were read from it | Research source note |

Source links: the documentation pages link the rendered raspberrypi.com page (coordinator answer 7), which
refuses scripted requests; the research records the GitHub `.adoc` copy read for each. The device tree and
pinctrl sources link the readable GitHub page of the file the research opened, and their labels name the
last commit to each device tree file, because the `rpi-6.18.y` branch moves.
