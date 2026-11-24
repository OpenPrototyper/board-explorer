# Recipe: Arduino, classic line

Read `docs/recipes/README.md` first. Research map: `research/scouting/arduino-classic.json`
(every source in it was opened on 2026-11-24).

## Boards

| Page id | Board | Variant to model | Order |
|---|---|---|---|
| `arduino-uno-r3` | Arduino Uno R3 | A000066, Rev3: through-hole ATmega328P in a socket | Pilot. Already fact-checked in `research/board-sources.json`: start `research.json` from that entry and confirm it again. |
| `arduino-nano` | Arduino Nano | A000005: ATmega328P, FT232RL, Mini-B USB | |
| `arduino-mega-2560-r3` | Arduino Mega 2560 Rev3 | A000067 | |
| `arduino-leonardo` | Arduino Leonardo | A000057, with headers | |
| `arduino-due` | Arduino Due | A000062 (the downloads carry A000056 in their names: same board) | Last: most pins, most work. |

## Decisions already made

- **Number used in code:** what a sketch types. `13`, `A0`.
- **Top of the flat drawing:** the USB end, as on Arduino's own pinout posters. In the Eagle
  files the USB socket is on the left, so run the position tool with `--top left`, then do
  the mirror check.
- **Board size:** the Eagle outline. A Tech Specs figure that is the same number rounded is
  not a conflict. One that differs by more (the Nano's 45 mm against 43.18 mm) is recorded
  under "Where sources disagree".
- **Nano main chip:** `chip-leaded` (the TQFP in Arduino's datasheet drawing) at the board
  file's position, with a conflict entry saying the board file shows a QFN.
- **Heights:** the part maker's datasheet for the exact part number in the `.sch` counts as a
  primary source for that part's body size and height. Otherwise estimate and label.
- **Printed labels:** take pin labels from the silk layers into `printed`. No logo, wordmark
  or designer name goes anywhere in the data.
- **Empty footprints** (JP2, JP5, the Leonardo's spare QFN pads) are left out. Parts on the
  underside (the Nano's FT232RL and regulator) get `face: "bottom"`.
- **Shield headers** are `female-up`. The Nano's rows are `male-down`. Each 2x3 ICSP block is
  a real header (`rows: 2`, `male-up`) with its six pins listed. On the Leonardo and the Due
  it is the only place SPI comes out: say so in a watch-out.
- **Tags:** pins the board marks with `~` get `pwm`; pins that can trigger an interrupt get
  `interrupt`. A0 and up are category `analog`.
- **Arduino Due:** the page is "Arduino Due", `variant` A000062, with A000056 as an alias.
- **Leonardo:** Arduino publishes no datasheet for it. Limits come from the ATmega32U4
  datasheet and the Tech Specs tab; rows nobody states say "Not specified by Arduino".
- **Retired pages for sibling boards** may back up a fact but are never its only source.
- **Store pages and ftdichip.com** refuse scripted requests. Do not use them. A fact that
  lives only there is left out and listed in the README.

